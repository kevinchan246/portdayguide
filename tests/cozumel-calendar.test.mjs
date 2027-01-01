import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const { parse } = createRequire(import.meta.url)("next/dist/compiled/node-html-parser");
const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:4173";
const calendar = 'a[href="https://servicios.apiqroo.com.mx/programacion/"]';

async function guide(path) {
  const response = await fetch(new URL(path, base), {
    headers: { "X-PDG-Test": "1", "User-Agent": "PDG-QA/1.0" },
  });
  assert.equal(response.status, 200, path);
  return parse(await response.text());
}

test("the Cozumel pier guide pairs the official calendar with the ship's boarding deadline", async () => {
  const page = await guide("/ports/cozumel/which-cruise-terminal");
  const answer = page.querySelector("#coz-guide");
  assert.ok(answer);
  assert.equal(page.querySelectorAll(calendar).length, 1);
  const link = answer.querySelector(calendar);
  assert.ok(link);
  assert.match(link.text, /cruise schedule/i);
  assert.match(link.getAttribute("rel"), /noopener/);
  assert.doesNotMatch(link.getAttribute("rel"), /sponsored/);
  assert.match(answer.text, /Terminal SSA Mexico.*International Pier/i);
  assert.match(answer.text, /ETD.*all-aboard time.*cruise line/i);
  assert.equal(page.querySelectorAll("#ride-planner").length, 1);
  assert.ok(page.querySelector('a[href="/ports/cozumel/taxi-rates"]'));
});

test("the arrival calendar stays off the taxi guide and other ports", async () => {
  for (const path of ["/ports/cozumel/taxi-rates", "/ports/grand-cayman/tender-guide"]) {
    const page = await guide(path);
    assert.ok(page.querySelector("#coz-guide"), path);
    assert.equal(page.querySelectorAll(calendar).length, 0, path);
  }
});
