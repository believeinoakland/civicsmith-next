// What a release may carry in Civicsmith's library.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CIVICSMITH_GUIDES, type LibraryGuide, type LibraryGuideId } from "../contract.ts";
import { libraryOf } from "../src/library.ts";

const entry = (given: Partial<LibraryGuide> = {}): LibraryGuide => ({
  id: "minutes" as LibraryGuideId,
  body: {
    purpose: "reading",
    document: { by: "recognized", key: "meeting_minutes" },
    items: [{ label: "Quorum", lookFor: "Look for who was present", where: null }],
  },
  approvedBy: "Bob",
  measured: { summary: "found every roll call in 40 minutes", on: "2026-11-30" },
  current: true,
  ...given,
});

// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
test("the library ships empty until a guide is approved", () => {
  assert.deepEqual(CIVICSMITH_GUIDES, []);
  assert.ok(Object.isFrozen(CIVICSMITH_GUIDES));
});

// canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
test("an entry with no approver, no measured use, a bad text, an id of a team's form or a rival stops the load", () => {
  const { body, measured } = entry();
  const id = (text: string) => text as LibraryGuideId;
  assert.equal(libraryOf([entry(), entry({ id: id("minutes-2"), current: false })]).length, 2);
  const bad: readonly (readonly [string, readonly LibraryGuide[]])[] = [
    ["approver", [entry({ approvedBy: " " })]],
    ["summary", [entry({ measured: { ...measured, summary: "" } })]],
    ["day", [entry({ measured: { ...measured, on: "2026-02-30" } })]],
    ["day's form", [entry({ measured: { ...measured, on: "30 November" } })]],
    ["items", [entry({ body: { ...body, items: [] } })]],
    ["kind", [entry({ body: { ...body, document: { by: "recognized", key: "poetry" } } })]],
    ["id", [entry({ id: id("GUD-2026-0001") })]],
    ["same id", [entry(), entry({ current: false })]],
    ["two current", [entry(), entry({ id: id("minutes-2") })]],
  ];
  for (const [what, entries] of bad) assert.throws(() => libraryOf(entries), TypeError, what);
});
