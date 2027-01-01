// What a member says of words they covered that can still be read elsewhere. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
test("words that still stand elsewhere are answered for one by one or together, but for what can't stay, and each can be taken back", () => {
  const stands = [
    { key: "jdoe", says: "J. Doe", mayStay: true, at: [0, 1], many: 2 },
    { key: "*", says: null, mayStay: true, at: [1], many: 1 },
    { key: "9lanternsteps", says: "9 Lantern Steps", mayStay: false, at: [0], many: 1 },
  ];
  const shownAt = [0, 1].map((page) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page }));
  const refused = { at: AT, why: "still_shown", detail: "still_shown", place: null, shownAt, stands };
  const readings = { redactions: yes({ candidates: [], redactions: [], refused }) };
  const covers = [{ place: { at: "page" as const, page: 0 }, class: "identity", reason: "A source." }];
  const [name, untold] = [
    { key: "jdoe", says: "J. Doe" },
    { key: "*", says: null },
  ];

  const asked = drawn(BROUGHT, { readings, memory: { covers } });
  assert.ok(asked.text.includes("J. Doe") && asked.text.includes("9 Lantern Steps"));
  assert.ok(asked.keys.includes("screen.document.stands-untold") && asked.keys.includes("screen.document.stays-not"));
  assert.deepEqual(
    ["stays-0", "stays-1", "stays-2", "stays-all"].map((key) => asked.presses.has(key)),
    [true, true, false, true],
  );
  asked.presses.get("stays-0")?.();
  asked.presses.get("stays-all")?.();
  assert.deepEqual(asked.kept, [{ stays: [name] }, { stays: [name, untold] }]);

  const said = drawn(BROUGHT, { readings, memory: { covers, stays: [name] } });
  // One that is answered for is asked no more, and one that is left has no press for all.
  assert.ok(said.keys.includes("screen.document.stays-said") && !said.presses.has("stays-all"));
  said.presses.get("staying-0")?.();
  assert.deepEqual(said.kept, [{ stays: [] }]);
  // With nothing left to cover no answer lasts.
  said.presses.get("drop-0")?.();
  assert.deepEqual(said.kept.at(-1), { covers: [], stays: [] });
  assert.deepEqual(said.acts.get("redact_document")?.args({}), {
    document: "INFO-1",
    removals: covers,
    copy: { made: "here", stays: ["jdoe"] },
  });
});
