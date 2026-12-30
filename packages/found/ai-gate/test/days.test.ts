import assert from "node:assert/strict";
import { test } from "node:test";
import { daysWithin, holds } from "../src/text.ts";

test("a day stands in a source only where its number and its month stand together there", () => {
  for (const [source, right, wrong] of [
    ["Minutes, Page 3 March 17, 2024", "March 17, 2024", "March 3, 2024"],
    ["Minutes, Page 3 March 17, 2024", "17 March 2024", "3 March 2024"],
    ["Page 12\n3\nMarch 17", "March 17", "March 3"],
    ["The vote was on March 17. See 3\n\nMarch 2024", "March 17", "March 3"],
    ["Page 3 March 2024. It met on 4 March 2024", "4 March 2024", "3 March 2024"],
    ["Item No. 3 March 2024. It met on 4 March 2024", "4 March 2024", "3 March 2024"],
    ["Pages 3 and 5 March 2024. It met on 4 March 2024", "4 March 2024", "5 March 2024"],
    ["Página 3 marzo de 2024. Se reunió el 4 de marzo de 2024", "4 de marzo de 2024", "3 de marzo de 2024"],
    ["The vote was on 4 March. 17 members came", "4 March", "March 17"],
  ] as const) {
    assert.ok(daysWithin(right, source), `${right} in: ${source}`);
    assert.ok(!daysWithin(wrong, source), `${wrong} in: ${source}`);
    assert.ok(holds(source, right) && !holds(source, wrong), `held: ${source}`);
  }
});

test("a day as papers write it still stands in its source", () => {
  for (const [source, right] of [
    ["on 3 March 2024", "March 3, 2024"],
    ["on 3\nMarch 2024", "March 3, 2024"],
    ["on March\n3, 2024", "3 March 2024"],
    ["on Mar. 3, 2024", "March 3, 2024"],
    ["on March 3rd, 2024", "3 March 2024"],
    ["on the 3rd of March, 2024", "March 3, 2024"],
    ["on 3-Mar-2024", "3-Mar-2024"],
    ["el 3 de marzo de 2024", "3 March 2024"],
    ["Page 3, 4 March 2024", "4 March 2024"],
    ["Approved | Number\n15 July 2053 | $586,284", "July 15, 2053"],
    ["on 3 March 9:30 a.m.", "March 3"],
    ["on 3 March 10 a.m.", "March 3"],
    ["on March 17, 9:30 a.m.", "17 March"],
    ["on March 3, 17 and 24, 2024", "17 March 2024"],
    ["on 3 March, 4 April and 5 May 2024", "3 March"],
  ] as const)
    assert.ok(daysWithin(right, source), `${right} in: ${source}`);
});

test("what the closer reading leaves out lets no answer pass that failed", () => {
  // The source's other 3 March still leaves open which year is meant.
  assert.ok(!daysWithin("4 March", "Page 4 March 2023. It met on 4 March 2024."));
});
