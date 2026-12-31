import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as transport from "../lib/viator-transport.ts";
import * as links from "../lib/viator-links.mjs";
import { createMeasurementClient } from "../lib/measurement-client.mjs";
import { affiliateLinkEvent, affiliateSourceFromSearch, validateAffiliateEvent, summarizeAffiliateEvents, AFFILIATE_STORE } from "../lib/affiliate-events.mjs";
import { selectRoatanProducts, roatanProductGroup } from "../lib/roatan-products.ts";
import { createHandler } from "../netlify/functions/affiliate-click.mjs";
import { removeExpiredClicks } from "../netlify/functions/affiliate-retention.mjs";
import { compareTransportQuotes, isCozumelDriverOption } from "../lib/cozumel-transport.ts";
import { isTokyoToYokohamaPortTransfer } from "../lib/tokyo-yokohama-transfer.ts";
import { portIntentGuides } from "../lib/port-intent-guides.ts";

const event = { type: "click", page: "/ports/roatan/west-bay-beach-from-cruise-port", product: "123P4", campaign: "pdg-roatan-west-bay-from-port", placement: "roatan-beach", source: "unspecified" };
const context = { deploy: { context: "production" } };
const endpoint = "https://portdayguide.com/.netlify/functions/affiliate-click";
function request(body = event, headers = {}, url = endpoint) {
  return new Request(url, { method: "POST", headers: { origin: "https://portdayguide.com", "content-type": "application/json", "user-agent": "Mozilla/5.0", ...headers }, body: JSON.stringify(body) });
}

test("recognizes attributed product/destination links without rewriting their tracking", () => {
  const url = "https://www.viator.com/tours/Roatan/Tour/d4132-123P4?pid=P123&mcid=42383&medium=api&campaign=pdg-roatan-west-bay-from-port";
  assert.deepEqual(affiliateLinkEvent(url, event.page, event.placement), event);
  assert.equal(affiliateLinkEvent("https://www.viator.com/Roatan/d4132-ttd?pid=P123", "/", "other-link").product, "destination");
  for (const bad of [url.replace("www.viator.com", "viator.com.evil.test"), url.replace("https:", "http:"), "javascript:alert(1)", "https://www.viator.com/tours/Roatan/Tour/d4132-123P4"]) {
    assert.equal(affiliateLinkEvent(bad, event.page, event.placement), null);
  }
});

test("rejects private paths, query strings and oversized dimensions; discards extra data", () => {
  for (const page of ["/share", "/planner?ship=name", "/ports/roatan#email", "https://portdayguide.com/", "/ports/../share"]) {
    assert.equal(validateAffiliateEvent({ ...event, page }), null);
  }
  assert.equal(validateAffiliateEvent({ ...event, product: "x".repeat(121) }), null);
  assert.deepEqual(validateAffiliateEvent({ ...event, email: "do-not-store@example.com", ip: "192.0.2.1", itinerary: "private" }), event);
});

test("source tags and recognized AI referrals stay bounded and never change the Viator campaign", () => {
  const href = "https://www.viator.com/tours/Roatan/Tour/d4132-123P4?pid=P123&campaign=pdg-roatan-west-bay-from-port";
  for (const source of ["pinterest", "checklist"]) {
    const tag = affiliateSourceFromSearch(`?utm_source=${source}&utm_campaign=do-not-store@example.com&email=private`);
    assert.equal(tag, source);
    assert.deepEqual(affiliateLinkEvent(href, event.page, event.placement, undefined, tag), { ...event, source });
  }
  assert.equal(affiliateSourceFromSearch("?utm_source=chatgpt.com&utm_medium=referral"), "ai-search");
  assert.deepEqual(affiliateLinkEvent(href, event.page, event.placement, undefined, "ai-search"), { ...event, source: "ai-search" });
  for (const referrer of ["https://chatgpt.com/c/example", "https://www.chatgpt.com/share/example"]) {
    assert.equal(affiliateSourceFromSearch("", referrer), "ai-search");
  }
  for (const referrer of ["http://chatgpt.com/c/example", "https://chatgpt.com.evil.test/", "not a URL", `https://chatgpt.com/${"x".repeat(4096)}`]) {
    assert.equal(affiliateSourceFromSearch("", referrer), "unspecified");
  }
  // An explicit unknown or ambiguous tag is not replaced by a referring host.
  assert.equal(affiliateSourceFromSearch("?utm_source=unknown", "https://chatgpt.com/"), "unspecified");
  assert.equal(affiliateSourceFromSearch("?utm_source=chatgpt.com&utm_source=chatgpt.com", "https://chatgpt.com/"), "unspecified");
  for (const search of ["", "?utm_source=someone@example.com", "?utm_source=Pinterest", "?utm_source=pinterest&utm_source=checklist", "?utm_source=pinterest&utm_source=pinterest", "?utm_medium=pinterest", `?utm_source=pinterest&extra=${"x".repeat(4096)}`, null]) {
    assert.equal(affiliateSourceFromSearch(search), "unspecified");
  }
  // No previous source is retained after leaving a tagged page.
  affiliateSourceFromSearch("?utm_source=pinterest");
  assert.equal(affiliateSourceFromSearch(""), "unspecified");
});

test("legacy and invalid sources become unspecified without retaining submitted identifiers", () => {
  const legacy = { ...event };
  delete legacy.source;
  assert.deepEqual(validateAffiliateEvent(legacy), event);
  for (const source of ["https://example.com/private", "someone@example.com", "x".repeat(10000), ["pinterest"], { source: "pinterest" }, null]) {
    assert.deepEqual(validateAffiliateEvent({ ...legacy, source, utm_source: "private", referrer: "https://example.com/private" }), event);
  }
});

test("saves concurrent clicks with unique keys and only permitted fields", async () => {
  const records = new Map();
  const handler = createHandler(name => { assert.equal(name, AFFILIATE_STORE); return { async setJSON(key, value) { records.set(key, value); } }; });
  const responses = await Promise.all(Array.from({ length: 8 }, () => handler(request({ ...event, ip: "192.0.2.1" }), context)));
  assert.ok(responses.every(result => result.status === 204 && result.headers.get("cache-control") === "no-store"));
  assert.equal(records.size, 8);
  for (const [key, value] of records) {
    assert.match(key, /^\d{4}-\d{2}-\d{2}\/[a-f0-9-]{36}$/);
    assert.deepEqual(value, { ...event, date: key.slice(0, 10) });
  }
});

test("previews, opt-outs, cross-origin requests and invalid payloads never reach storage", async () => {
  const handler = createHandler(() => { assert.fail("must not access storage"); });
  assert.equal((await handler(request(), { deploy: { context: "deploy-preview" } })).status, 204);
  assert.equal((await handler(request(), {})).status, 204);
  for (const headers of [{ dnt: "1" }, { "sec-gpc": "1" }]) assert.equal((await handler(request(event, headers), context)).status, 204);
  assert.equal((await handler(request(event, { origin: "https://evil.test" }), context)).status, 403);
  assert.equal((await handler(request(event, {}, endpoint.replace("portdayguide.com", "preview.netlify.app")), context)).status, 403);
  assert.equal((await handler(request({ type: "click" }), context)).status, 400);
  assert.equal((await handler(request(event, { "content-type": "text/plain" }), context)).status, 415);
  assert.equal((await handler(new Request(endpoint), context)).status, 405);
});

test("body size is enforced even without Content-Length and storage errors are visible", async () => {
  const handler = createHandler(() => { throw new Error("unavailable"); });
  assert.equal((await handler(request({ ...event, extra: "x".repeat(3000) }), context)).status, 413);
  const original = console.error;
  const logs = [];
  console.error = message => logs.push(message);
  try { assert.equal((await handler(request(), context)).status, 503); }
  finally { console.error = original; }
  assert.deepEqual(logs, ["Affiliate click storage unavailable"]);
});

test("aggregate separates placements and counts clicks rather than inventing visitor counts", () => {
  const rows = summarizeAffiliateEvents([event, event, { ...event, placement: "roatan-private-island" }, { type: "booking" }]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].clicks, 2);
  assert.equal(rows[1].clicks, 1);
  assert.ok(rows.every(row => !("visitors" in row) && !("revenue" in row)));
});

test("aggregate groups source-tagged clicks separately and combines legacy with unspecified", () => {
  const legacy = { ...event };
  delete legacy.source;
  const rows = summarizeAffiliateEvents([legacy, event, { ...event, source: "pinterest" }, { ...event, source: "checklist" }, { ...event, source: "ai-search" }, { ...event, source: "private@example.com" }]);
  assert.deepEqual(rows.map(({ source, clicks }) => ({ source, clicks })), [
    { source: "unspecified", clicks: 3 }, { source: "pinterest", clicks: 1 }, { source: "checklist", clicks: 1 }, { source: "ai-search", clicks: 1 },
  ]);
  assert.ok(rows.every(row => row.campaign === event.campaign && !("visitors" in row) && !("bookings" in row)));
});

test("retention processes pagination and leaves the 90-day boundary and other keys intact", async () => {
  const removed = [];
  const cutoff = new Date(Date.parse("2026-09-07T12:00:00Z") - 90 * 86400000).toISOString().slice(0, 10);
  const count = await removeExpiredClicks({
    async *list() { yield { blobs: [{ key: "2026-01-01/a" }, { key: `${cutoff}/boundary` }] }; yield { blobs: [{ key: "2026-02-01/b" }, { key: "2026-09-07/new" }, { key: "unknown" }] }; },
    async delete(key) { removed.push(key); },
  }, new Date("2026-09-07T12:00:00Z"));
  assert.equal(count, 2);
  assert.deepEqual(removed, ["2026-01-01/a", "2026-02-01/b"]);
});

test("Roatán selection reserves both choices, excludes unrelated tours and never duplicates", () => {
  const products = [
    { productCode: "a", title: "West Bay Beach day pass" },
    { productCode: "b", title: "Bananarama beach transfer" },
    { productCode: "c", title: "West Bay snorkeling" },
    { productCode: "d", title: "Roatan private customizable chocolate Rum History" },
    { productCode: "e", title: "Roatán Private Cultural Island Tour" },
    { productCode: "f", title: "Shared chocolate tour" },
    { productCode: "g", title: "Private scuba dive" },
  ];
  assert.deepEqual(selectRoatanProducts([...products, products[0]]).map(product => product.productCode), ["a", "b", "d", "e"]);
  assert.equal(roatanProductGroup({ title: "Private chocolate and West Bay beach", productCode: "x" }), "beach");
  assert.deepEqual(selectRoatanProducts(products.slice(0, 3)).map(product => product.productCode), ["a", "b", "c"]);
  assert.deepEqual(selectRoatanProducts(products.slice(5)), []);
  assert.deepEqual(selectRoatanProducts([products[3]]), [products[3]]);
});

test("Roatán terminal comparison exposes one verified private-driver product with its pricing context", () => {
  const guide = portIntentGuides.find(candidate => candidate.topic === "mahogany-bay-vs-coxen-hole");
  assert.ok(guide);
  assert.deepEqual(guide.viator.productCodes, ["113828P11"]);
  assert.deepEqual(guide.viator.searchQueries, ["Roatan Private Transfers Airport Cruise Port or Hotel"]);
  assert.match(guide.viator.copy, /per group for up to six travelers, not per person/i);
  assert.match(guide.viator.copy, /Mahogany Bay\/Isla Tropicale or Coxen Hole/i);
  assert.ok(guide.sources.some(source => source.url.endsWith("d4132-113828P11") && /checked October 9, 2026/.test(source.note)));
});

test("Cozumel driver selection rejects self-drive adventures and unrelated transport", () => {
  assert.ok(isCozumelDriverOption({ title: "Explore Cozumel your Way Private Island Tour with Pro Guide", description: "Your own air-conditioned vehicle and professional driver-guide." }));
  assert.ok(isCozumelDriverOption({ title: "Private Driver and Custom Tour", description: "Choose your stops." }));
  for (const product of [
    { title: "Private Jeep Tour", description: "Driver available." },
    { title: "Customizable Private Buggy Tour", description: "Guide and driver." },
    { title: "Private Island Tour", description: "Take the wheel and drive yourself with a driver-guide leading the way." },
    { title: "Private Island Tour", description: "Driver not included." },
    { title: "Private Airport Transfer", description: "Professional driver." },
    { title: "Private Walking Food Tour", description: "Meet your guide downtown." },
  ]) assert.equal(isCozumelDriverOption(product), false, product.title);
});

test("whole-party comparison adds unequal return fares and separate extras without multiplying vehicle totals", () => {
  const result = compareTransportQuotes({ passengers: "5", outward: "30.10", back: "40.20", taxiExtras: "100", driver: "160", driverExtras: "50" });
  assert.deepEqual(result, { people: 5, taxiTotal: 170.3, driverTotal: 210, difference: 39.7 });
  assert.equal(compareTransportQuotes({ passengers: "4", outward: "10", back: "10", taxiExtras: "0", driver: "20", driverExtras: "0" }).difference, 0);
});

test("Tokyo transfer selection requires a stated city or hotel departure toward Yokohama port", () => {
  for (const product of [
    { title: "Tokyo City to Yokohama Cruise Port - Private Transfer", description: "A private one-way departure transfer." },
    { title: "Private transfer from your hotel in Tokyo to Yokohama Port", description: "Reserve your pickup time." },
    { title: "Yokohama Port Private Transfer from Tokyo hotels", description: "Your driver meets you at your hotel." },
    { title: "Private port transfer", description: "Travel from Tokyo city to Yokohama cruise port in a private vehicle." },
    { title: "Private hotel transfer", description: "Pickup at your Tokyo hotel and drop-off at Yokohama port." },
    { title: "Tokyo hotel → Yokohama Osanbashi terminal transfer", description: "One-way transfer." },
  ]) assert.equal(isTokyoToYokohamaPortTransfer(product), true, product.title);
});

test("Tokyo transfer selection rejects reverse, ambiguous and conflicting directions", () => {
  for (const product of [
    { title: "Yokohama Cruise Port to Tokyo City - Private Transfer", description: "Your driver meets your ship." },
    { title: "Private Tokyo hotel transfer from Yokohama port", description: "One-way transfer." },
    { title: "Tokyo and Yokohama port private transfers", description: "Comfortable transport between your hotel and the terminal." },
    { title: "Tokyo hotel to/from Yokohama Port transfer", description: "Choose a direction." },
    { title: "Tokyo city to Yokohama port round-trip transfer", description: "Return included." },
    { title: "Tokyo hotel to Yokohama port transfer", description: "Available in either direction." },
    { title: "Tokyo hotel to Yokohama port transfer", description: "Yokohama port to Tokyo city transfers also available." },
    { title: "Tokyo hotel to Yokohama port transfer", description: "Pickup at Yokohama port and drop-off at your Tokyo hotel." },
    { title: "Private transfer", description: "Start in Tokyo city. Travel to Yokohama port." },
  ]) assert.equal(isTokyoToYokohamaPortTransfer(product), false, product.title);
});

test("Tokyo transfer selection excludes airport variants, wrong terminals, sightseeing and rentals", () => {
  const products = [
    { title: "Tokyo Narita Airport to Yokohama Port Transfer", description: "Airport pickup." },
    { title: "Private port transfer", description: "Tokyo hotel or Haneda airport to Yokohama port." },
    { title: "Tokyo hotel to Yokohama port transfer", description: "Also offers airport pickup." },
    { title: "Tokyo hotel to Tokyo International Cruise Terminal transfer", description: "Yokohama port is another destination." },
    { title: "Tokyo cruise port to Yokohama port transfer", description: "Port-to-port transport." },
    { title: "Tokyo hotel to Yokohama port sightseeing transfer", description: "A full day guided tour." },
    { title: "Tokyo hotel to Yokohama port walking tour", description: "Includes a private transfer." },
    { title: "Tokyo hotel to Yokohama port car rental", description: "Self-drive transfer." },
    { title: "Private hotel transfer", description: "No transfers from Tokyo hotel to Yokohama port are included." },
  ];
  assert.deepEqual(products.filter(isTokyoToYokohamaPortTransfer), []);
  assert.equal(isTokyoToYokohamaPortTransfer({ title: "", description: "" }), false);
});

test("Tokyo transfer API searches both catalogs and only returns forward transfers with source pricing", async () => {
  const guide = {
    sourcePortSlug: "yokohama-tokyo", urlPortSlug: "tokyo", topic: "tokyo-to-yokohama-cruise-terminal",
    viator: { query: "Tokyo hotel to Yokohama cruise port private transfer", searchQueries: ["Tokyo hotel to Yokohama cruise port private transfer", "Tokyo city to Yokohama port transfer", "unused extra query"], matchTerms: ["transfer"], campaign: "pdg-tokyo-to-yokohama-cruise-terminal" },
  };
  const product = (productCode, title, description = "One-way transfer.") => ({
    productCode, title, description, productUrl: `https://www.viator.com/tours/Tokyo/Transfer/d0-${productCode}?pid=${links.PARTNER_ID}&campaign=${guide.viator.campaign}`,
    images: [{ variants: [{ width: 720, height: 480, url: "https://example.com/transfer.jpg" }] }],
    pricing: { currency: "USD", summary: { fromPrice: 123 } },
  });
  let bulkAttempts = 0;
  const forward = product("forward", "Tokyo City to Yokohama Cruise Port - Private Transfer");
  const searches = [];
  const exports = {};
  const imports = {
    "@/lib/viator-transport": transport,
    "@/lib/viator-links.mjs": links,
    "@/lib/shorepath": { profilesBySlug: { "yokohama-tokyo": { name: "Yokohama (Tokyo)", country: "Japan" } } },
    "@/lib/port-intent-guides": { portIntentGuides: [guide] },
    "@/lib/roatan-products": { selectRoatanProducts },
    "@/lib/cozumel-transport": { isCozumelDriverOption },
    "@/lib/tokyo-yokohama-transfer": { isTokyoToYokohamaPortTransfer },
  };
  const source = await readFile(new URL("../app/api/viator/products/route.ts", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: name => { assert.ok(name in imports, name); return imports[name]; },
    URL, Response, AbortSignal, console,
    process: { env: { VIATOR_API_KEY: "test-only", VIATOR_API_ROOT: "https://api.sandbox.viator.com/partner" } },
    fetch: async (url, options) => {
      const path = new URL(url).pathname;
      if (path === "/partner/destinations") return Response.json({ destinations: [
        { destinationId: 1, name: "Japan", type: "COUNTRY" },
        { destinationId: 2, name: "Tokyo", type: "CITY", parentDestinationId: 1 },
        { destinationId: 3, name: "Yokohama", type: "CITY", parentDestinationId: 1 },
      ] });
      const body = JSON.parse(options.body);
      if (path === "/partner/search/freetext") {
        searches.push({ destination: body.productFiltering.destination, query: body.searchTerm });
        assert.equal(new URL(url).searchParams.get("campaign-value"), guide.viator.campaign);
        return Response.json({ products: { results: body.productFiltering.destination === "2" ? [forward,
          product("reverse", "Yokohama Port to Tokyo City Private Transfer"),
          product("ambiguous", "Tokyo and Yokohama port private transfer"),
        ] : [forward,
          product("airport", "Tokyo Narita Airport to Yokohama Port Transfer"),
          product("mixed", "Tokyo hotel to Yokohama port transfer", "Also available from Yokohama port to Tokyo hotels."),
          product("other-port", "Tokyo hotel to Tokyo International Cruise Terminal transfer"),
        ] } });
      }
      assert.equal(path, "/partner/availability/schedules/bulk");
      bulkAttempts++;
      assert.deepEqual(body.productCodes, ["forward"]);
      return Response.json({ availabilitySchedules: [] });
    },
  });
  const response = await exports.GET(new Request(`https://example.com/api/viator/products?port=${guide.sourcePortSlug}&intent=${guide.topic}`));
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.deepEqual(searches, [
    { destination: "2", query: guide.viator.searchQueries[0] },
    { destination: "3", query: guide.viator.searchQueries[1] },
  ]);
  assert.deepEqual(payload.products.map(item => item.productCode), ["forward"]);
  assert.equal(payload.products[0].price, 123);
  assert.equal(bulkAttempts, 0);
  assert.ok(payload.products[0].unitSelection);
  assert.equal(payload.products[0].pricingPackageType, null);
});

test("Kaiyukan API only offers the verified nearby theater products and preserves source pricing", async () => {
  const guide = portIntentGuides.find(item => item.sourcePortSlug === "osaka" && item.topic === "kaiyukan-from-cruise-port");
  assert.ok(guide);
  const product = (productCode, title, price = 35) => ({
    productCode, title, description: "An experience in Osaka.",
    productUrl: `https://www.viator.com/tours/Osaka/Experience/d333-${productCode}?pid=${links.PARTNER_ID}&campaign=${guide.viator.campaign}`,
    images: [{ variants: [{ width: 720, height: 480, url: "https://example.com/experience.jpg" }] }],
    duration: { fixedDurationInMinutes: 60 },
    pricing: { currency: "USD", summary: { fromPrice: price } },
  });
  const workshop = product("467011P1", "WA-DAIKO RHYTHM QUEST Japanese drum experience", 45);
  let lookups = 0;
  let detail = { productCode: "467011P3", status: "ACTIVE", pricingInfo: { type: "UNIT" } };
  const performance = product("467011P3", "UTAGE Japanese Music Show at Tempo Harbor Theater", 28);
  const searches = [];
  const exports = {};
  const imports = {
    "@/lib/viator-transport": transport,
    "@/lib/viator-links.mjs": links,
    "@/lib/shorepath": { profilesBySlug: { osaka: { name: "Osaka", country: "Japan" } } },
    "@/lib/port-intent-guides": { portIntentGuides: [guide] },
    "@/lib/roatan-products": { selectRoatanProducts },
    "@/lib/cozumel-transport": { isCozumelDriverOption },
    "@/lib/tokyo-yokohama-transfer": { isTokyoToYokohamaPortTransfer },
  };
  const source = await readFile(new URL("../app/api/viator/products/route.ts", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: name => { assert.ok(name in imports, name); return imports[name]; },
    URL, Response, AbortSignal, console,
    process: { env: { VIATOR_API_KEY: "test-only", VIATOR_BULK_PRICING: "true", VIATOR_API_ROOT: "https://api.sandbox.viator.com/partner" } },
    fetch: async (url, options) => {
      const path = new URL(url).pathname;
      if (path === "/partner/destinations") return Response.json({ destinations: [
        { destinationId: 1, name: "Japan", type: "COUNTRY" },
        { destinationId: 333, name: "Osaka", type: "CITY", parentDestinationId: 1 },
      ] });
      if (path === "/partner/products/467011P3") {
        assert.equal(options.method, "GET");
        lookups++;
        return Response.json(detail);
      }
      const body = JSON.parse(options.body);
      if (path === "/partner/search/freetext") {
        assert.equal(body.productFiltering.destination, "333");
        assert.equal(new URL(url).searchParams.get("campaign-value"), "pdg-osaka-kaiyukan-from-cruise-port");
        searches.push(body.searchTerm);
        // Similar words alone cannot turn an unverified ticket or another venue into a match.
        return Response.json({ products: { results: [workshop, performance,
          product("unverified-aquarium", "Osaka Kaiyukan Aquarium Admission Ticket"),
          product("generic-tour", "Osaka City Tour with Tempo Harbor Theater stop"),
          product("wrong-venue", "UTAGE Japanese drum experience at another Osaka theater"),
        ] } });
      }
      assert.equal(path, "/partner/availability/schedules/bulk");
      assert.deepEqual([...body.productCodes].sort(), ["467011P1", "467011P3"]);
      return Response.json({ availabilitySchedules: [
        { productCode: "467011P1", bookableItems: [{ seasons: [{ pricingRecords: [{ pricingDetails: [{ pricingPackageType: "PER_PERSON" }] }] }] }] },
      ] });
    },
  });
  const response = await exports.GET(new Request(`https://example.com/api/viator/products?port=osaka&intent=${guide.topic}`));
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.deepEqual(searches, guide.viator.searchQueries);
  assert.deepEqual(payload.products.map(item => item.productCode).sort(), ["467011P1", "467011P3"]);
  assert.equal(payload.campaign, "pdg-osaka-kaiyukan-from-cruise-port");
  const token = payload.products.find(item => item.productCode === performance.productCode).unitSelection;
  assert.ok(token && !token.includes("test-only"));
  assert.equal(payload.products.find(item => item.productCode === workshop.productCode).unitSelection, undefined);
  const choose = (selection = token) => exports.GET(new Request("https://example.com/api/viator/products?selection=" + encodeURIComponent(selection)));
  assert.equal((await choose(token.replace("467011P3", "467011P1"))).status, 400);
  assert.equal((await choose(transport.unitSelection("test-only", "467011P3", 0))).status, 400);
  assert.equal(lookups, 0);
  const responses = await Promise.all([choose(), choose()]);
  assert.equal(lookups, 1);
  assert.deepEqual(await responses[0].json(), { productCode: "467011P3", pricingPackageType: "UNIT" });
  detail.pricingInfo.type = "PER_PERSON";
  assert.equal((await (await choose()).json()).pricingPackageType, "PER_PERSON");
  for (const update of [{ status: "INACTIVE" }, { productCode: "other" }, { pricingPackageType: "UNIT" }, { pricingInfo: {} }]) {
    detail = { productCode: "467011P3", status: "ACTIVE", pricingInfo: { type: "PER_PERSON" }, ...update };
    const missing = await choose();
    assert.equal((await missing.json()).pricingPackageType, null);
    assert.equal(missing.headers.get("cache-control"), "no-store");
  }
  assert.doesNotMatch(response.headers.get("cache-control"), /stale/);
  for (const item of payload.products) {
    const original = item.productCode === workshop.productCode ? workshop : performance;
    assert.equal(item.price, original.pricing.summary.fromPrice);
    assert.equal(item.currency, "USD");
    assert.equal(item.productUrl, original.productUrl);
    assert.equal(item.pricingPackageType, item.productCode === workshop.productCode ? "PER_PERSON" : null);
  }
});

test("Mahahual transport API excludes inland trips and beach admission without transport", async () => {
  const guide = portIntentGuides.find(item => item.sourcePortSlug === "costa-maya" && item.topic === "to-mahahual");
  assert.deepEqual(guide.viator.productCodes, ["420443P5"]);
  assert.equal(guide.modified, "2026-10-16");
  assert.match(guide.viator.copy, /not a taxi-only transfer/);
  assert.match(guide.viator.copy, /only with the appropriate option/);
  assert.match(guide.viator.copy, /prices per person/);
  const product = (productCode, title) => ({
    productCode, title, description: "Costa Maya port excursion with transportation.",
    productUrl: `https://www.viator.com/tours/Costa-Maya/Experience/d4345-${productCode}?pid=${links.PARTNER_ID}&campaign=${guide.viator.campaign}`,
    images: [{ variants: [{ width: 720, height: 480, url: "https://example.com/beach.jpg" }] }],
    duration: { fixedDurationInMinutes: 300 },
    pricing: { currency: "USD", summary: { fromPrice: 95 } },
  });
  const exports = {}, searches = [];
  const imports = {
    "@/lib/viator-transport": transport,
    "@/lib/viator-links.mjs": links,
    "@/lib/shorepath": { profilesBySlug: { "costa-maya": { name: "Costa Maya", country: "Mexico" } } },
    "@/lib/port-intent-guides": { portIntentGuides: [guide] },
    "@/lib/roatan-products": { selectRoatanProducts },
    "@/lib/cozumel-transport": { isCozumelDriverOption },
    "@/lib/tokyo-yokohama-transfer": { isTokyoToYokohamaPortTransfer },
  };
  const source = await readFile(new URL("../app/api/viator/products/route.ts", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: name => { assert.ok(name in imports, name); return imports[name]; },
    URL, Response, AbortSignal, console,
    process: { env: { VIATOR_API_KEY: "test-only", VIATOR_BULK_PRICING: "true", VIATOR_API_ROOT: "https://api.sandbox.viator.com/partner" } },
    fetch: async (url, options) => {
      const path = new URL(url).pathname;
      if (path === "/partner/destinations") return Response.json({ destinations: [
        { destinationId: 1, name: "Mexico", type: "COUNTRY" },
        { destinationId: 4345, name: "Costa Maya", type: "CITY", parentDestinationId: 1 },
      ] });
      const body = JSON.parse(options.body);
      if (path === "/partner/search/freetext") {
        assert.equal(body.productFiltering.destination, "4345");
        assert.equal(new URL(url).searchParams.get("campaign-value"), guide.viator.campaign);
        searches.push(body.searchTerm);
        return Response.json({ products: { results: [
          product("420443P5", "Costa Maya Shore Excursion: All-Inclusive Beach Break & Open Bar"),
          product("223651P3", "Lagoon of 7 colors from Costa Maya - Boat Tour and transportation"),
          product("441202P5", "Bacalar Lagoon 7 Colors Excursion from Costa Maya Cruise Port"),
          product("5562311P1", "Costa Maya Private Beach Club Tour From Mahahual"),
          product("unreviewed", "Mahahual beach with transportation"),
        ] } });
      }
      assert.equal(path, "/partner/availability/schedules/bulk");
      assert.deepEqual(body.productCodes, ["420443P5"]);
      return Response.json({ availabilitySchedules: [] });
    },
  });
  const response = await exports.GET(new Request(`https://example.com/api/viator/products?port=costa-maya&intent=to-mahahual&content=${guide.modified}`));
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.deepEqual(searches, guide.viator.searchQueries);
  assert.deepEqual(payload.products.map(item => item.productCode), ["420443P5"]);
  assert.equal(payload.products[0].pricingPackageType, null, "missing API unit must not be invented");
  assert.equal(payload.campaign, "pdg-costa-maya-to-mahahual");
});

test("Costa Maya comparison API excludes inland excursions and keeps one reviewed Mahahual option", async () => {
  const guide = portIntentGuides.find(item => item.sourcePortSlug === "costa-maya" && item.topic === "port-vs-mahahual");
  assert.deepEqual(guide.viator.productCodes, ["420443P5"]);
  assert.equal(guide.modified, "2026-10-23");
  assert.match(guide.viator.copy, /not admission to the Costa Maya port complex/);
  assert.match(guide.viator.copy, /not a taxi-only transfer/);
  assert.match(guide.viator.copy, /only when that option is selected/);
  assert.match(guide.viator.copy, /prices per person/);
  assert.match(guide.viator.copy, /not wheelchair-adapted/);
  const product = (productCode, title) => ({
    productCode, title, description: "Costa Maya port excursion with transportation.",
    productUrl: `https://www.viator.com/tours/Costa-Maya/Experience/d4345-${productCode}?pid=${links.PARTNER_ID}&campaign=${guide.viator.campaign}`,
    images: [{ variants: [{ width: 720, height: 480, url: "https://example.com/beach.jpg" }] }],
    duration: { fixedDurationInMinutes: 300 },
    pricing: { currency: "USD", summary: { fromPrice: 95 } },
  });
  const exports = {}, searches = [];
  const imports = {
    "@/lib/viator-transport": transport,
    "@/lib/viator-links.mjs": links,
    "@/lib/shorepath": { profilesBySlug: { "costa-maya": { name: "Costa Maya", country: "Mexico" } } },
    "@/lib/port-intent-guides": { portIntentGuides: [guide] },
    "@/lib/roatan-products": { selectRoatanProducts },
    "@/lib/cozumel-transport": { isCozumelDriverOption },
    "@/lib/tokyo-yokohama-transfer": { isTokyoToYokohamaPortTransfer },
  };
  const source = await readFile(new URL("../app/api/viator/products/route.ts", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: name => { assert.ok(name in imports, name); return imports[name]; },
    URL, Response, AbortSignal, console,
    process: { env: { VIATOR_API_KEY: "test-only", VIATOR_BULK_PRICING: "true", VIATOR_API_ROOT: "https://api.sandbox.viator.com/partner" } },
    fetch: async (url, options) => {
      const path = new URL(url).pathname;
      if (path === "/partner/destinations") return Response.json({ destinations: [
        { destinationId: 1, name: "Mexico", type: "COUNTRY" },
        { destinationId: 4345, name: "Costa Maya", type: "CITY", parentDestinationId: 1 },
      ] });
      const body = JSON.parse(options.body);
      if (path === "/partner/search/freetext") {
        assert.equal(body.productFiltering.destination, "4345");
        assert.equal(new URL(url).searchParams.get("campaign-value"), guide.viator.campaign);
        searches.push(body.searchTerm);
        return Response.json({ products: { results: [
          product("6112PRTCTMCHA", "Costa Maya Shore Excursion Chacchoben Day Trip"),
          product("420443P5", "Costa Maya Shore Excursion: All-Inclusive Beach Break & Open Bar"),
          product("420443P3", "Costa Maya Shore Excursion: Chacchoben Ruins & Bacalar Lagoon"),
          product("420443P1", "Costa Maya Shore Excursion: Bacalar Lagoon and Mayan Experience"),
        ] } });
      }
      assert.equal(path, "/partner/availability/schedules/bulk");
      assert.deepEqual(body.productCodes, ["420443P5"]);
      return Response.json({ availabilitySchedules: [] });
    },
  });
  const response = await exports.GET(new Request(`https://example.com/api/viator/products?port=costa-maya&intent=port-vs-mahahual&content=${guide.modified}`));
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.deepEqual(searches, guide.viator.searchQueries);
  assert.deepEqual(payload.products.map(item => item.productCode), ["420443P5"]);
  assert.equal(payload.products[0].pricingPackageType, null, "missing API unit must not be invented");
  assert.equal(payload.campaign, "pdg-costa-maya-port-vs-mahahual");
});

test("quote comparison never treats missing or invalid amounts as a free fare", () => {
  const quote = { passengers: "4", outward: "", back: "", taxiExtras: "0", driver: "", driverExtras: "0" };
  assert.deepEqual(compareTransportQuotes(quote), { people: 4, taxiTotal: null, driverTotal: null, difference: null });
  for (const passengers of ["0", "-1", "2.5", "31", ""]) assert.equal(compareTransportQuotes({ ...quote, passengers }), null);
  for (const outward of ["-5", "1e2", "1.234", "100001", "NaN"]) assert.equal(compareTransportQuotes({ ...quote, outward, back: "5" }).taxiTotal, null);
  assert.equal(compareTransportQuotes({ ...quote, outward: "0", back: "0" }).taxiTotal, 0);
});

test("catalogue reads bound retries and respect provider cooldowns without retaining failed promises", async () => {
  const url = "https://api.viator.com/partner/search/freetext";
  let now = 0;
  let calls = 0;
  const wait = async ms => { now += ms; };
  const read = transport.createCatalogueReader(async () => {
    calls++;
    if (calls === 1) return new Response(null, { status: 502 });
    if (calls === 3) return new Response(null, { status: 429, headers: { "Retry-After": "12" } });
    if (calls === 5) return new Response(null, { status: 401 });
    return Response.json({ ok: true });
  }, wait, () => now);
  assert.deepEqual(await read(url, {}), { ok: true });
  assert.equal(calls, 2);
  await assert.rejects(read(url, {}), { retryAfter: 12 });
  await assert.rejects(read(url, {}), { retryAfter: 12 });
  assert.equal(calls, 3);
  now += 12000;
  assert.deepEqual(await read(url, {}), { ok: true });
  await assert.rejects(read(url, {}), /401/);
  await assert.rejects(read("https://api.viator.com/partner/bookings", {}), /Unsupported/);
  assert.equal(calls, 5);
  let failed = 0;
  const down = transport.createCatalogueReader(async () => { failed++; throw Error("private detail"); }, wait, () => now);
  await assert.rejects(down(url, {}), { message: "/search/freetext transport failure" });
  assert.equal(failed, 2);
  await assert.rejects(down(url.replace("search/freetext", "availability/schedules/bulk"), {}));
  assert.equal(failed, 3);
});

test("concurrent guide requests share a lookup, distinguish outage from empty and recover with attributed inventory", async () => {
  const campaign = "pdg-grand-cayman-tender-guide";
  const slug = "george-town-grand-cayman";
  const guide = { sourcePortSlug: slug, urlPortSlug: slug, topic: "tender-guide", viator: { campaign, query: "reef" } };
  const destinationUrl = "https://www.viator.com/Grand-Cayman/d50485-ttd?pid=P00311056&campaign=pdg-destination-links";
  const product = { productCode: "10309P20", title: "Reef", pricingPackageType: "UNIT",
    images: [{ variants: [{ width: 720, height: 480, url: "https://example.com/test.jpg" }] }],
    productUrl: `https://www.viator.com/tours/Grand-Cayman/Reef/d50485-10309P20?pid=P00311056&campaign=${campaign}`,
    pricing: { currency: "USD", summary: { fromPrice: 100 } } };
  let now = 0;
  let directories = 0;
  let searches = 0;
  const exports = {};
  const imports = {
    "@/lib/viator-transport": { ...transport, createCatalogueReader: send => transport.createCatalogueReader(send, async ms => { now += ms; }, () => now) },
    "@/lib/viator-links.mjs": links,
    "@/lib/shorepath": { profilesBySlug: { [slug]: { name: "Grand Cayman", country: "Cayman Islands" } } },
    "@/lib/port-intent-guides": { portIntentGuides: [guide] },
    "@/lib/roatan-products": {}, "@/lib/cozumel-transport": {}, "@/lib/tokyo-yokohama-transfer": {},
  };
  const source = await readFile(new URL("../app/api/viator/products/route.ts", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: name => { assert.ok(name in imports, name); return imports[name]; }, URL, Response, console: { error() {} },
    process: { env: { VIATOR_API_KEY: "test-only", VIATOR_API_ROOT: "https://api.sandbox.viator.com/partner" } },
    fetch: async value => {
      const url = new URL(value);
      if (url.pathname.endsWith("/destinations")) {
        directories++;
        assert.equal(url.searchParams.get("campaign-value"), links.DIRECTORY_CAMPAIGN);
        return Response.json({ destinations: [{ destinationId: 1, name: "Grand Cayman", destinationUrl }] });
      }
      searches++;
      if (searches === 1) return new Response(null, { status: 503 });
      if (searches === 2) return Response.json({ products: { results: [] } });
      const invalid = { ...product, productCode: "bad", productUrl: product.productUrl + "&pid=wrong" };
      return Response.json({ products: { results: searches === 3 ? [invalid] : [invalid, product] } });
    },
  });
  const get = () => exports.GET(new Request(`https://example.com/api/viator/products?port=${slug}&intent=tender-guide`));
  for (const response of await Promise.all([get(), get()])) {
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("retry-after"), "60");
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  assert.equal((await get()).status, 503);
  assert.equal(searches, 1);
  now += 60000;
  const empty = await get();
  assert.equal(empty.status, 200);
  assert.equal(empty.headers.get("cache-control"), "no-store");
  assert.deepEqual((await empty.json()).products, []);
  assert.equal((await get()).status, 503);
  const fresh = await get();
  assert.equal(fresh.status, 200);
  assert.match(fresh.headers.get("cache-control"), /s-maxage/);
  const data = await fresh.json();
  assert.equal(data.destinationUrl, destinationUrl);
  assert.deepEqual(data.products.map(card => card.productUrl), [product.productUrl]);
  assert.equal((await get()).status, 200);
  assert.equal(directories, 1);
  assert.equal(searches, 4);
});

test("Cozumel product and destination clicks remain distinct through the in-memory reporting path", async () => {
  const rows = [];
  const pending = [];
  const handler = createHandler(() => ({ async setJSON(key, value) { rows.push(value); } }));
  const page = "/ports/cozumel/taxi-rates";
  const send = createMeasurementClient({
    location: { hostname: "portdayguide.com", pathname: page, search: "?private=discard" },
    document: { referrer: "" }, navigator: {},
    fetch: (path, options) => {
      assert.equal(path, "/.netlify/functions/affiliate-click");
      const response = handler(request(JSON.parse(options.body)), context);
      pending.push(response);
      return response;
    },
  });
  const product = "https://www.viator.com/tours/Cozumel/Driver/d632-22191P1?pid=P00311056&campaign=pdg-cozumel-taxi-rates";
  const destination = "https://www.viator.com/Cozumel/d632-ttd?pid=P00311056&campaign=pdg-destination-links";
  for (const [href, placement] of [[product, "cozumel-driver-options"], [product, "cozumel-driver-fallback"], [destination, "directory-cozumel"]]) {
    const click = affiliateLinkEvent(href, page, placement);
    assert.equal(send(click), true);
    assert.equal(send(click), false);
  }
  assert.deepEqual((await Promise.all(pending)).map(response => response.status), [204, 204, 204]);
  const summary = summarizeAffiliateEvents(rows);
  assert.equal(summary.length, 3);
  assert.equal(summary.filter(item => item.product === "22191P1" && item.campaign === "pdg-cozumel-taxi-rates").length, 2);
  assert.ok(summary.some(item => item.product === "destination" && item.campaign === links.DIRECTORY_CAMPAIGN));
  assert.doesNotMatch(JSON.stringify(rows), /private|discard/);
});

test("cold workers share one deploy-scoped refresh, respect cooldowns and recover from an expired lease", async () => {
  let version = 0;
  const records = new Map();
  const open = () => ({
    async getWithMetadata(key) { return records.get(key) || null; },
    async setJSON(key, data, options) {
      const entry = records.get(key);
      if (options.onlyIfNew ? entry : options.onlyIfMatch !== entry?.etag) return { modified: false };
      const etag = String(++version);
      records.set(key, { data, etag });
      return { modified: true, etag };
    },
  });
  let now = 1000;
  let requests = 0;
  const read = async () => {
    requests++;
    return { items: { cozumel: { destinationId: 632 } }, expiresAt: now + 5000 };
  };
  const lookup = (load = read) => transport.sharedDirectory("production", load, open, async () => {}, () => now);
  const values = await Promise.all([lookup(), lookup(), lookup()]);
  assert.ok(values.every(item => item.items.cozumel.destinationId === 632));
  assert.equal(requests, 1);
  now += 5001;
  await assert.rejects(lookup(async () => { throw new transport.CatalogueError("/destinations", "throttled", 11); }), /throttled/);
  await assert.rejects(lookup(), { retryAfter: 11 });
  assert.equal(requests, 1);
  now += 11000;
  await lookup();
  assert.equal(requests, 2);
  records.set("production", { etag: "abandoned", data: { loadingUntil: now - 1 } });
  await lookup();
  assert.equal(requests, 3);
  assert.ok((await transport.sharedDirectory("production", read, () => { throw Error("offline"); })).items.cozumel);
});

test("timed stops reuse direct matches, skip conflicting locations and keep each original partner URL", async () => {
  const profilesBySlug = {
    cozumel: { name: "Cozumel", country: "Mexico", highlights: ["San Miguel"] },
    "george-town-grand-cayman": { name: "Grand Cayman", country: "Cayman Islands", highlights: ["Seven Mile Beach"] },
  };
  const imports = {
    "@/lib/viator-transport": { ...transport, sharedDirectory: (_, load) => load() },
    "@/lib/viator-links.mjs": links, "@/lib/shorepath": { profilesBySlug },
    "@/lib/port-intent-guides": { portIntentGuides: [] },
    "@/lib/roatan-products": {}, "@/lib/cozumel-transport": {}, "@/lib/tokyo-yokohama-transfer": {},
  };
  const exports = {};
  let searches = 0;
  const source = await readFile(new URL("../app/api/viator/products/route.ts", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, {
    exports, require: name => imports[name], URL, Response, console,
    process: { env: { VIATOR_API_KEY: "test-only", VIATOR_API_ROOT: "https://api.sandbox.viator.com/partner" } },
    fetch: async value => {
      const url = new URL(value);
      if (url.pathname.endsWith("/destinations")) return Response.json({ destinations: [
        { destinationId: 1, name: "Cozumel" }, { destinationId: 2, name: "Grand Cayman" },
      ] });
      if (url.pathname.endsWith("/products/search")) return Response.json({ products: [] });
      assert.ok(url.pathname.endsWith("/search/freetext"));
      searches++;
      const campaign = url.searchParams.get("campaign-value");
      const card = (code, title, minutes) => ({
        productCode: code, title, pricingPackageType: "UNIT", duration: { fixedDurationInMinutes: minutes },
        images: [{ variants: [{ width: 720, height: 480, url: "https://example.com/tour.jpg" }] }],
        productUrl: `https://www.viator.com/tours/Test/Walk/d1-${code}?pid=P00311056&campaign=${campaign}`,
        pricing: { currency: "USD", summary: { fromPrice: 50 } },
      });
      return Response.json({ products: { results: campaign.endsWith("cozumel") ? [
        card("1P1", "San Miguel glass bottom boat", 90), card("1P2", "San Miguel food walk", 210),
        card("1P3", "San Miguel downtown walk", 80), card("1P4", "San Miguel market walk", 80),
      ] : [card("2P1", "Seven Mile Beach from Negril", 120), card("2P2", "Seven Mile Beach Grand Cayman", 150)] } });
    },
  });
  const get = async slug => {
    const response = await exports.GET(new Request(`https://example.com/api/viator/products?port=${slug}`));
    assert.equal(response.status, 200);
    return (await response.json()).recommendations[0];
  };
  const town = await get("cozumel");
  assert.equal(town.product.productCode, "1P2");
  assert.equal(town.itineraryAlternatives.length, 1);
  assert.equal(town.itineraryAlternatives[0].duration, "1 hr 20 min");
  assert.equal(town.itineraryAlternatives[0].productUrl, "https://www.viator.com/tours/Test/Walk/d1-1P3?pid=P00311056&campaign=portdayguide-cozumel");
  const beach = await get("george-town-grand-cayman");
  assert.equal(beach.product.productCode, "2P2");
  assert.equal(beach.itineraryAlternatives, undefined);
  assert.equal(searches, 2);
});
