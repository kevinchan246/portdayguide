import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const { parse } = createRequire(import.meta.url)("next/dist/compiled/node-html-parser");
const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:4173";
const origin = "https://portdayguide.com";

async function page(path) {
  const response = await fetch(new URL(path, base), {
    headers: { "X-PDG-Test": "1", "User-Agent": "PDG-QA/1.0" },
  });
  assert.equal(response.status, 200, path);
  const doc = parse(await response.text());
  const canonical = doc.querySelector('link[rel="canonical"]').getAttribute("href");
  const schemas = doc.querySelectorAll('script[type="application/ld+json"]').map(node => JSON.parse(node.rawText));
  return { doc, canonical, schemas };
}

test("the free planner has one canonical WebApplication alongside both planning tools", async () => {
  const { doc, canonical, schemas } = await page("/planner");
  const apps = schemas.filter(item => item["@type"] === "WebApplication");
  assert.equal(apps.length, 1);
  const [app] = apps;
  assert.equal(app["@context"], "https://schema.org");
  assert.equal(canonical, origin + "/planner");
  assert.equal(app.url, canonical);
  assert.equal(app.description, doc.querySelector('meta[name="description"]').getAttribute("content"));
  assert.equal(app.provider["@id"], origin + "/#organization");
  assert.equal(app.applicationCategory, "TravelApplication");
  assert.equal(app.isAccessibleForFree, true);
  assert.deepEqual(app.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" });
  assert.ok(doc.querySelector('input[type="date"]'));
  assert.equal(doc.querySelectorAll("#ride-planner").length, 1);
});

test("one directory ItemList matches the names, order and canonical URLs of all 64 rendered cards", async () => {
  const { doc, canonical, schemas } = await page("/ports");
  const collections = schemas.filter(item => item["@type"] === "CollectionPage");
  assert.equal(collections.length, 1);
  assert.equal(canonical, origin + "/ports");
  assert.equal(collections[0].url, canonical);
  const list = collections[0].mainEntity;
  const cards = doc.querySelectorAll("#port-directory a.guide-card");
  assert.equal(cards.length, 64);
  assert.equal(list["@type"], "ItemList");
  assert.equal(list.numberOfItems, cards.length);
  assert.deepEqual(list.itemListElement, cards.map((card, index) => ({
    "@type": "ListItem", position: index + 1, name: card.querySelector("h3").text.trim(),
    url: new URL(card.getAttribute("href"), origin).href,
  })));
  for (const slug of ["cozumel", "grand-cayman", "singapore"]) {
    assert.ok(list.itemListElement.some(item => item.url === origin + "/ports/" + slug), slug);
  }
});

test("a filtered directory keeps its canonical and breadcrumbs without claiming the full collection", async () => {
  const { doc, canonical, schemas } = await page("/ports?q=Japan");
  const cards = doc.querySelectorAll("#port-directory a.guide-card");
  assert.ok(cards.length > 0 && cards.length < 64);
  assert.equal(canonical, origin + "/ports");
  assert.equal(schemas.filter(item => item["@type"] === "BreadcrumbList").length, 1);
  assert.ok(!schemas.some(item => item["@type"] === "CollectionPage" || item["@type"] === "ItemList"));
});
