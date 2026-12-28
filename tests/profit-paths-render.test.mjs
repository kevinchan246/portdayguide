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

test("scoped cards preserve attributed destinations and distinguish missing, person and group price units", async () => {
  const source = await readFile(new URL("../components/IntentViatorCards.tsx", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const priceSource = await readFile(new URL("../components/ViatorPrice.tsx", import.meta.url), "utf8");
  const priceExports = {};
  runInNewContext(ts.transpileModule(priceSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText, {
    exports: priceExports, require: name => ({ react: React, "react/jsx-runtime": jsx, "@/lib/viator": { viatorPriceUnitLabel } })[name],
  });
  const product = { productCode: "test", productUrl: "https://www.viator.com/tours/Cozumel/Driver/d632-test?pid=P00311056&campaign=pdg-cozumel-taxi-rates", title: "Driver", duration: "5 hrs", price: 100, currency: "USD", imageUrl: "/test.jpg", imageAlt: "Test", rating: null, reviewCount: 0 };
  const render = (pricingPackageType, portSlug = "cozumel", topic = "taxi-rates", status = "available") => {
    let state = 0;
    const exports = {};
    const imports = { "react": { ...React, useEffect() {}, useState: () => [state++ === 0 ? { products: status === "available" ? [{ ...product, pricingPackageType }] : [] } : status === "failed", () => {}] }, "react/jsx-runtime": jsx, "./ViatorPrice": priceExports, "@/lib/roatan-products": {} };
    runInNewContext(compiled, { exports, require: name => { assert.ok(name in imports, name); return imports[name]; } });
    return renderToStaticMarkup(exports.IntentViatorCards({ portSlug, topic, portName: "Test", heading: "Options" }));
  };
  const unknown = render(null);
  assert.match(unknown, /Confirm per-person or group pricing/);
  assert.match(unknown, /From <strong>\$100/);
  const selectable = renderToStaticMarkup(React.createElement(priceExports.ViatorPrice, { product: { ...product, unitSelection: "issued" } }));
  assert.match(selectable, /<button .*Per person or group\?/);
  assert.doesNotMatch(selectable, /href=|per adult/);
  assert.match(unknown, /data-affiliate-placement="cozumel-driver-options"/);
  assert.match(unknown, /pid=P00311056&amp;campaign=pdg-cozumel-taxi-rates/);
  assert.match(unknown, /rel="sponsored nofollow noopener"/);
  assert.doesNotMatch(render("UNIT"), /Confirm per-person or group pricing/);
  assert.match(render("UNIT"), /per group/);
  assert.match(render("PER_PERSON"), /per person/);
  assert.match(render(null, "yokohama-tokyo", "tokyo-to-yokohama-cruise-terminal"), /Confirm per-person or group pricing/);
  for (const [slug, topic, campaign, code] of [
    ["cozumel", "taxi-rates", "pdg-cozumel-taxi-rates", "22191P1"],
    ["george-town-grand-cayman", "tender-guide", "pdg-grand-cayman-tender-guide", "10309P20"],
    ["george-town-grand-cayman", "seven-mile-beach-from-port", "pdg-grand-cayman-seven-mile-beach", "5697779P5"],
  ]) {
    assert.match(render(null, slug, topic), /Confirm per-person or group pricing/);
    const failed = render(null, slug, topic, "failed");
    assert.match(failed, /data-inventory="request-failed"/);
    assert.ok(failed.includes(`campaign=${campaign}&amp;pid=P00311056`));
    assert.ok(failed.includes(`data-affiliate-product="${code}"`));
    assert.match(failed, /fallback"[^>]+rel="sponsored nofollow noopener"/);
    assert.match(failed, /return timing/);
    assert.doesNotMatch(failed, /From |\$|viator-card-skeleton/);
    assert.equal(render(null, slug, topic, "empty"), "");
  }
  assert.match(render(null, "roatan", "mahogany-bay-vs-coxen-hole"), /Confirm per-person or group pricing/);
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
