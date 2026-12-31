// What of the places in a reading is kept: each by the place's own form, and never by words that were sent.
import assert from "node:assert/strict";
import { test } from "node:test";
import { workersSuite } from "@civicsmith/workers-test";
import type { ReadingProposal } from "../contract.ts";
import { placesRead } from "../src/kept.ts";

workersSuite(new URL("./workers/places.cases.ts", import.meta.url));

type Proposes = ReadingProposal["proposes"];
/** One reading of each kind, every place in it under a form given for it. */
const readings = (ref: string): readonly Proposes[] => {
  const place = { kind: "doc-para", ref, para: 5 };
  const said = { place, quote: "Final count" };
  return [
    { of: "names", names: [{ kind: "institution", key: null, label: "Harbor Trust", ...said, facts: {} }] },
    {
      of: "data",
      data: [
        {
          part: place,
          measures: { what: "votes cast", of: [{ name: "Harborview" }], ...said },
          period: { unit: "day", start: "2026-11-03", end: "2026-11-03", ...said },
          standing: { is: "final", ...said },
        },
        { part: null, measures: null, period: null, standing: null },
      ],
    },
    { of: "table", place, rows: 1, columns: 1, cells: [] },
    { of: "cleaned", place, text: "Final count" },
    { of: "parts", for: { question: null, project: null }, parts: [{ part: place, quote: "Final count" }] },
  ];
};

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("every place in a reading of each kind is kept as it was read, and one that is none is left to be refused", () => {
  assert.deepEqual(readings("Jane Doe, 12 Elm Street").map(placesRead), readings("¶6"));
  const none: Proposes = { of: "cleaned", place: { page: 1 }, text: "Final count" };
  assert.deepEqual(placesRead(none), none);
});
