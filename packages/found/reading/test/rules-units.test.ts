import assert from "node:assert/strict";
import { test } from "node:test";
import * as formats from "@civicsmith/found-formats";
import { pg } from "./rules-support.ts";

// `pageUnits` cuts by `found/formats`' `textRuns`; until that package binds it, importing the rule fails.
const skip = "textRuns" in formats ? false : "found/formats declares textRuns and does not bind it yet";

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
test("a page is one unit at its page, and a page of white space none", { skip }, async () => {
  const { pageUnits } = await import("../src/rules/units.ts");
  assert.deepEqual(
    pageUnits([pg(0, "Item 3.1 heard"), pg(1, " \n"), pg(2, "last")]).map((u) => [u.seq, u.text]),
    [
      [0, "Item 3.1 heard"],
      [2, "last"],
    ],
  );
  assert.deepEqual(pageUnits([pg(3, "two words")]), [
    {
      seq: 3,
      kind: "body",
      place: { kind: "pdf-page", ref: "page 4", page: 3 },
      text: "two words",
      lead: "",
      words: 2,
      hidden: false,
      level: null,
      cell: null,
      anchor: null,
      lineRows: null,
    },
  ]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a long page is several units of one page, their runs counted from zero and their text the page's", {
  skip,
}, async () => {
  const { pageUnits } = await import("../src/rules/units.ts");
  const text = Array.from({ length: 60_000 }, (_, i) => `w${i}`).join(" ");
  const units = pageUnits([pg(7, text)]);
  assert.ok(units.length > 2);
  assert.equal(units.map((u) => u.text).join(""), text);
  assert.equal(
    units.reduce((n, u) => n + u.words, 0),
    60_000,
  );
  assert.deepEqual(
    units.map((u) => [u.seq, u.place.kind === "pdf-page" ? u.place.run : null]),
    units.map((_, run) => [7, run]),
  );
});

// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
test("a run of white space alone is no unit, and the run after it keeps its number", { skip }, async () => {
  const { pageUnits } = await import("../src/rules/units.ts");
  const units = pageUnits([pg(0, `first${" ".repeat(400_000)}last`)]);
  assert.deepEqual(
    units.map((u) => u.text.trim()),
    ["first", "last"],
  );
  const runs = units.map((u) => (u.place.kind === "pdf-page" ? u.place.run : null));
  assert.ok(runs[0] === 0 && (runs[1] ?? 0) > 1, JSON.stringify(runs));
});
