// Which days a source states: where a number and a month stand together there, and the number is no page's or item's.

import assert from "node:assert/strict";
import { test } from "node:test";
import { keysInWords } from "../src/figures.ts";
import { formed, wholeOf } from "../src/form.ts";
import { answered, document, held, says, why, words } from "./support.ts";

test("a source states a day only where its number and its month stand together and the number is no label's", () => {
  for (const [source, key, isStated] of [
    ["See page 3 March 17", "d:--03-17", true],
    ["See page 3 March 17", "d:--03-03", false],
    ["Minutes, Page 3 March 2024", "d:2024-03-03", false],
    ["Minutes, Page 3 March 2024", "d:--03-03", false],
    ["Minutes, Page 3 March 2024", "d:sunday", false],
    ["Minutes, Page 3 March 2024", "d:2024-03", true],
    ["Item No. 3 March 2024", "d:2024-03-03", false],
    ["Page 1 of 3 March 2024", "d:2024-03-03", false],
    ["Pages 2 and 3 March 2024", "d:2024-03-03", false],
    ["pages 2-3 March 2024", "d:2024-03-03", false],
    ["Total 3\n\nMarch 2024", "d:2024-03-03", false],
    ["March\n\n3, 2024", "d:2024-03-03", false],
    ["on 3\nMarch 2024", "d:2024-03-03", true],
    ["on the 3rd of March, 2024", "d:2024-03-03", true],
    ["Page 2 - 3 March 2024", "d:2024-03-03", true],
    ["Page 2, 3 March 2024", "d:2024-03-03", true],
    ["Resolution No. 12 — 3 March 2024", "d:2024-03-03", true],
    ["Approved | Number\n15 July 2053", "d:2053-07-15", true],
    ["Page 3 March 2024. It met on 3 March 2024", "d:2024-03-03", true],
    ["Page 3/4/2024", "d:2024-03-04", true],
  ] as const)
    assert.equal(keysInWords(wholeOf(formed(source))).has(key), isStated, `${key} in: ${source}`);
  // What stands about a stretch tells of it too.
  const of = formed("Minutes 3 March 17, 2024");
  assert.ok(!keysInWords({ of, from: 8, to: 15 }).has("d:--03-03"));
});

test("an answer's day stands by a source that states it, and not by a page's number", () => {
  const paged = document("DOC-paged", "Page 3 March 2024 The Council approved the lease.");
  const dated = document("DOC-dated", "The Council approved the lease on 3 March 2024.");
  const listed = document("DOC-listed", "The Council approved the lease on page 3 March 2024.");
  const approved = "The Council approved the lease on March 3, 2024.";
  for (const [expected, sentence, read] of [
    [
      "figure_not_read",
      says("quote", approved, words("DOC-paged", "Page 3 March 2024 The Council approved the lease.")),
      paged,
    ],
    // The label is left out of what is quoted.
    [
      "figure_not_read",
      says("quote", approved, words("DOC-paged", "3 March 2024 The Council approved the lease.")),
      paged,
    ],
    [
      "figure_not_read",
      says("figure", "The header is March 3, 2024.", held("T")),
      answered({ id: "T", header: "Page 3 March 2024" }),
    ],
    [null, says("quote", approved, words("DOC-dated", "The Council approved the lease on 3 March 2024.")), dated],
    // The source's own words may be said again.
    [
      null,
      says(
        "quote",
        "The Council approved the lease on page 3 March 2024.",
        words("DOC-listed", "The Council approved the lease on page 3 March 2024."),
      ),
      listed,
    ],
  ] as const)
    assert.equal(why(sentence, [read]), expected, sentence.words);
});
