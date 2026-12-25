import assert from "node:assert/strict";
import { test } from "node:test";
import { type HeldVersion, legKeyOf, QUESTION_KEEPING_PACKAGE, textJudged, versionRole } from "../contract.ts";

// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
test("a version counts by its state, and one hidden loses its notices alone", () => {
  const rows: readonly [HeldVersion["state"], boolean, boolean][] = [
    ["considering", false, true],
    ["accepted", true, true],
    ["rejected", false, false],
  ];
  for (const [state, stands, counts] of rows) {
    assert.deepEqual(versionRole({ state, hidden: false }), { stands, counts, notices: counts });
    assert.deepEqual(versionRole({ state, hidden: true }), { stands, counts, notices: false });
  }
});

test("a text over its bound is refused with its size, and one blank or on two lines with its field", () => {
  const sizes = [
    { name: "field", code: "note", owner: QUESTION_KEEPING_PACKAGE.name },
    { name: "size", value: 501 },
    { name: "bound", value: 500 },
  ];
  assert.deepEqual(textJudged("\u{1F333}".repeat(500), "note").ok, true);
  assert.deepEqual(textJudged("a".repeat(501), "note"), { ok: false, code: "text_malformed", facts: sizes });
  for (const text of ["  ", "one\ntwo", "\ud800"])
    assert.deepEqual(textJudged(text, "claim"), {
      ok: false,
      code: "text_malformed",
      facts: [{ name: "field", code: "claim", owner: QUESTION_KEEPING_PACKAGE.name }],
    });
});

test("a leg is named by what it rests on and its role, however its target's fields are ordered", () => {
  const one = { kind: "published_case", case: "CASE-1", edition: 1, finding: "INQ-1" } as never;
  const same = { finding: "INQ-1", edition: 1, case: "CASE-1", kind: "published_case" } as never;
  assert.equal(legKeyOf(one, "supports"), legKeyOf(same, "supports"));
  assert.notEqual(legKeyOf(one, "supports"), legKeyOf(one, "cuts_against"));
});
