import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { intent } from "../components/rides/intent.mjs";
import { detectPort } from "../components/rides/ports.mjs";
import { chooseRoute } from "../components/rides/route-choice.mjs";

test("Cozumel return requests keep the requested direction in both languages", () => {
  const trip = intent.parse("4 people from Chankanaab back to Punta Langosta");
  assert.equal(trip.pier, "langosta");
  assert.equal(trip.dest, "chank");
  assert.equal(trip.people, 4);
  assert.equal(trip.direction, "return");
  assert.equal(intent.parse("从 Chankanaab 回到 Punta Langosta").direction, "return");
  assert.equal(intent.parse("From Punta Langosta to Chankanaab. Back on board at 4:30 pm").direction, "out");
});

test("unqualified ship time requires a choice before calculating the return", () => {
  const ambiguous = intent.clock("4 people from Punta Langosta to Chankanaab. All aboard at 4:30");
  assert.equal(ambiguous.deadline, null);
  assert.equal(ambiguous.confirm, true);
  assert.equal(ambiguous.am, "04:30");
  assert.equal(ambiguous.pm, "16:30");
  for (const [request, expected] of [
    ["All aboard at 4:30 pm", "16:30"], ["All aboard at 16:30", "16:30"],
    ["下午4点半回船", "16:30"], ["All aboard at 04:30", "04:30"],
    ["All aboard at 12:30 am", "00:30"], ["All aboard at 12:30 pm", "12:30"]
  ]) assert.equal(intent.deadline(request), expected, request);
});

test("explicit port overrides the article, and terminal selection stays directional", async () => {
  const ports = [{slug:"cozumel",name:"Cozumel"},{slug:"yokohama-tokyo",name:"Yokohama (Tokyo)"}];
  assert.equal(detectPort("Yokohama 的 plan","cozumel",ports).port,"yokohama-tokyo");
  assert.equal(detectPort("两个港口 Cozumel 和 Yokohama","cozumel",ports).ambiguous,true);
  const all = JSON.parse(await readFile(new URL("../components/rides/places.json",import.meta.url),"utf8"));
  const jp = all.filter(route => route.port === "yokohama-tokyo");
  assert.equal(chooseRoute("Tokyo Station to Yokohama cruise port",jp).index,-1);
  for (const route of all) {
    const choices = all.filter(item => item.port === route.port);
    const text = "Three people from " + route.from + " to " + route.to;
    assert.equal(choices[chooseRoute(text,choices).index], route, text);
  }
});
