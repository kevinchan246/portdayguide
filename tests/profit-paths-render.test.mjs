import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as React from "react";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { viatorPriceUnitLabel } from "../lib/viator.ts";

const origin = process.env.TEST_BASE_URL || "http://127.0.0.1:4173";

async function compilePrice(react, fetch) {
  const priceSource = await readFile(new URL("../components/ViatorPrice.tsx", import.meta.url), "utf8");
  const priceExports = {};
  runInNewContext(ts.transpileModule(priceSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText, {
    exports: priceExports, fetch, AbortSignal, require: name => ({ react, "react/jsx-runtime": jsx, "@/lib/viator": { viatorPriceUnitLabel } })[name],
  });
  return priceExports;
}

test("a mounted price resolves automatically, shares lookups and rejects mismatched or unavailable units", async () => {
  const calls = [];
  const effects = [];
  let state = null;
  const { ViatorPrice } = await compilePrice({
    useEffect: effect => effects.push(effect),
    useState: () => [state, result => { state = result; }],
  }, async url => {
    calls.push(url);
    if (url.endsWith("failed")) throw new Error("unavailable");
    return Response.json({
      productCode: url.endsWith("wrong") ? "OTHER" : "123P1",
      pricingPackageType: url.endsWith("person") ? "PER_PERSON" : "UNIT",
    });
  });
  const product = { productCode: "123P1", unitSelection: "issued.group", pricingPackageType: null, price: 72, currency: "USD" };
  const render = () => {
    effects.length = 0;
    return renderToStaticMarkup(React.createElement(ViatorPrice, { product }));
  };
  assert.match(render(), /aria-busy="true"/);
  const cleanup = effects[0]();
  cleanup();
  effects[0]();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ["/api/viator/products?selection=issued.group"]);
  assert.match(render(), /\$72.*per group/);
  for (const [selection, expected] of [["person", /\$72.*per person/], ["wrong", /Pricing unit unavailable/], ["failed", /Pricing unit unavailable/]]) {
    product.unitSelection = selection;
    assert.doesNotMatch(render(), /per group|per person|<button|\$72/);
    effects[0]();
    await new Promise(resolve => setImmediate(resolve));
    assert.match(render(), expected);
  }
  product.pricingPackageType = "PER_PERSON";
  assert.match(render(), /\$72.*per person/);
  effects[0]();
  assert.equal(calls.length, 4);
});

test("scoped cards preserve attributed destinations and distinguish missing, person and group price units", async () => {
  const source = await readFile(new URL("../components/IntentViatorCards.tsx", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const priceExports = await compilePrice(React);
  const notices = {};
  const notice = await readFile(new URL("../components/AffiliateNotice.tsx", import.meta.url), "utf8");
  runInNewContext(ts.transpileModule(notice, {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText, {exports:notices, require:()=>jsx});
  const product = { productCode: "test", productUrl: "https://www.viator.com/tours/Cozumel/Driver/d632-test?pid=P00311056&campaign=pdg-cozumel-taxi-rates", title: "Driver", duration: "5 hrs", price: 100, currency: "USD", imageUrl: "/test.jpg", imageAlt: "Test", rating: null, reviewCount: 0 };
  const render = (pricingPackageType, portSlug = "cozumel", topic = "taxi-rates", status = "available") => {
    let state = 0;
    const exports = {};
    const imports = { "react": { ...React, useEffect() {}, useState: () => [state++ === 0 ? { products: status === "available" ? [{ ...product, pricingPackageType }] : [] } : status === "failed", () => {}] }, "react/jsx-runtime": jsx, "./ViatorPrice": priceExports, "@/lib/roatan-products": {}, "@/components/AffiliateNotice": notices };
    runInNewContext(compiled, { exports, require: name => { assert.ok(name in imports, name); return imports[name]; } });
    return renderToStaticMarkup(exports.IntentViatorCards({ portSlug, topic, portName: "Test", heading: "Options" }));
  };
  const unknown = render(null);
  assert.equal((unknown.match(/data-commission/g) || []).length, 1);
  assert.match(unknown, /Pricing unit unavailable/);
  assert.match(unknown, /From <strong>\$100/);
  const selectable = renderToStaticMarkup(React.createElement(priceExports.ViatorPrice, { product: { ...product, unitSelection: "issued" } }));
  assert.match(selectable, /aria-busy="true"/);
  assert.doesNotMatch(selectable, /<button|href=|per adult|Per person or group|From |\$100/);
  assert.match(unknown, /data-affiliate-placement="cozumel-driver-options"/);
  assert.match(unknown, /pid=P00311056&amp;campaign=pdg-cozumel-taxi-rates/);
  assert.match(unknown, /rel="sponsored nofollow noopener"/);
  assert.doesNotMatch(render("UNIT"), /Pricing unit unavailable/);
  assert.match(render("UNIT"), /per group/);
  assert.match(render("PER_PERSON"), /per person/);
  assert.match(render(null, "yokohama-tokyo", "tokyo-to-yokohama-cruise-terminal"), /Pricing unit unavailable/);
  for (const [slug, topic, campaign, code] of [
    ["cozumel", "taxi-rates", "pdg-cozumel-taxi-rates", "22191P1"],
    ["george-town-grand-cayman", "tender-guide", "pdg-grand-cayman-tender-guide", "10309P20"],
    ["george-town-grand-cayman", "seven-mile-beach-from-port", "pdg-grand-cayman-seven-mile-beach", "5697779P5"],
  ]) {
    assert.match(render(null, slug, topic), /Pricing unit unavailable/);
    const failed = render(null, slug, topic, "failed");
    assert.match(failed, /data-inventory="request-failed"/);
    assert.ok(failed.includes(`campaign=${campaign}&amp;pid=P00311056`));
    assert.ok(failed.includes(`data-affiliate-product="${code}"`));
    assert.match(failed, /fallback"[^>]+rel="sponsored nofollow noopener"/);
    assert.match(failed, /return timing/);
    assert.doesNotMatch(failed, /From |\$|viator-card-skeleton/);
    assert.equal(render(null, slug, topic, "empty"), "");
  }
  assert.match(render(null, "roatan", "mahogany-bay-vs-coxen-hole"), /Pricing unit unavailable/);
});

test("decision links resolve to visible sections and preserve the two Yokohama travel directions", async () => {
  const paths = ["/ports/cozumel/taxi-rates", "/ports/yokohama-tokyo/things-to-do-near-yokohama-cruise-terminal", "/ports/yokohama-tokyo/tokyo-to-yokohama-cruise-terminal"];
  const html = await Promise.all(paths.map(async path => {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200);
    const text = await response.text();
    assert.ok(text.includes(`href="https://portdayguide.com${path}"`));
    assert.equal((text.match(/<h1\b/g) || []).length, 1);
    return text;
  }));
  for (const anchor of ["cozumel-fare-references", "transport-budget-title", "cozumel-driver-checks"]) {
    assert.ok(html[0].includes(`href="#${anchor}"`));
    assert.ok(html[0].includes(`id="${anchor}"`));
  }
  for (const anchor of ["yokohama-park-food", "yokohama-waterfront"]) {
    assert.ok(html[1].includes(`href="#${anchor}"`));
    assert.ok(html[1].includes(`id="${anchor}"`));
  }
  assert.ok(html[1].includes(`${paths[2]}#tokyo-transfer-checklist`));
  assert.ok(html[2].includes('id="tokyo-transfer-checklist"'));
  assert.match(html[1], /Daikoku requires a vehicle connection/);
  assert.match(html[2], /Already arriving by ship for a shore visit/);
  assert.ok(html[2].includes(`href="${paths[1]}"`));
});

test("Seven Mile Beach shows the return margin before the offer", async () => {
  const response = await fetch(new URL("/ports/grand-cayman/seven-mile-beach-from-port", origin));
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /id="beach-return".*Example only.*2:00 pm.*2:45 pm.*3:00 pm.*15 minutes.*id="intent-booking-title"/s);
  assert.match(html, /data-article-photo="seven-mile-beach-resorts"/);
});

test("Yokohama states each rollover in the live caption", async () => {
  const source = await readFile(new URL("../components/PickupWindow.tsx", import.meta.url), "utf8");
  let arrival = "07:00";
  const components = {};
  runInNewContext(ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } }).outputText, {
    exports: components,
    require: name => ({
      react: { useState: () => [arrival, () => {}] },
      "react/jsx-runtime": jsx,
      "./YokohamaRouteMap": { TravelIcon: () => null },
      "./YokohamaArrivalArticle.module.css": { default: {} },
    })[name],
  });
  const render = () => renderToStaticMarkup(React.createElement(components.PickupWindow));
  assert.match(render(), /Overnight call.*Pickup 09:00–10:00.*11:00/s);
  assert.doesNotMatch(render(), /next day/);
  arrival = "14:30";
  assert.match(render(), /Pickup 16:30–17:30/);
  arrival = "21:30";
  assert.match(render(), /aria-live="polite".*Pickup 23:30–00:30 \(next day\).*01:30 \(next day\).*<\/figcaption>/s);
  arrival = "22:00";
  assert.match(render(), /Pickup 00:00 \(next day\)–01:00 \(next day\)/);
});

test("the ride planner coexists with both return and pickup checks", async () => {
  for (const [path, check, booking] of [
    ["/ports/grand-cayman/seven-mile-beach-from-port", "beach-return", "intent-booking-title"],
    ["/ports/yokohama-tokyo/yokohama-cruise-port-to-tokyo", "pickup-window", "port-to-hotel-transfer"],
  ]) {
    const response = await fetch(new URL(path, origin));
    assert.equal(response.status, 200);
    const html = await response.text();
    for (const id of ["ride-planner", check, booking]) {
      assert.equal(html.split(`id="${id}"`).length - 1, 1, `${path} #${id}`);
    }
    assert.ok(html.indexOf(`id="${check}"`) < html.indexOf(`id="${booking}"`), path);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.ok(html.includes(`href="https://portdayguide.com${path}"`));
  }
});

test("a late ride form keeps the requested article section in view until reader input", async () => {
  const src = await readFile(new URL("../components/RidePlanner.tsx", import.meta.url), "utf8");
  const compiled = ts.transpileModule(src, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } }).outputText;
  const components = {}, events = new EventTarget();
  const shell = { compareDocumentPosition: () => 4 };
  const aligned = [];
  const target = { isConnected: true, scrollIntoView: opts => aligned.push(opts.behavior) };
  let resized, cleanup;
  const hooks = { useRef: () => ({current: shell}), useEffect: run => { cleanup = run(); } };
  class Observer {
    observe() {}
    disconnect() {}
  }
  Object.assign(events, { setTimeout: () => 1, clearTimeout() {}, IntersectionObserver: Observer });
  runInNewContext(compiled, {
    exports: components, window: events, AbortController, location: {hash: "#beach-return"},
    document: { querySelector: () => target, fonts: {ready: Promise.resolve()} },
    Node: { DOCUMENT_POSITION_FOLLOWING: 4 }, IntersectionObserver: Observer,
    ResizeObserver: class extends Observer { constructor(callback) { super(); resized = callback; } },
    require: name => ({ react: hooks, "react/jsx-runtime": jsx })[name],
  });
  components.RidePlanner({port: "grand-cayman", topic: "seven-mile-beach-from-port"});
  await Promise.resolve();
  resized();
  assert.deepEqual(aligned, ["instant", "instant"]);
  events.dispatchEvent(new Event("wheel"));
  resized();
  assert.equal(aligned.length, 2);
  cleanup();
});
