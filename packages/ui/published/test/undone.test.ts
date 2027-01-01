// An act that the office undid, as a published case tells it: by the office's own words, and never as the rule followed.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, together } from "@civicsmith/ui-shell";
import { restOf, undoingShown } from "../src/about.ts";
import { cameShown } from "../src/rules.ts";

const read = (page: number, words: string) => ({
  passage: { document: "a".repeat(64), extent: { kind: "pdf-page", ref: `page ${page + 1}`, page } },
  words,
  text: "own",
});
const [SHOWS, DATED] = [read(1, "The contract is canceled."), read(0, "7 April 2026")];
const keys = (dated: typeof DATED) =>
  keysIn(together(...undoingShown({ materials: null }, { on: "2026-04-07", shows: SHOWS, dated } as never))).filter(
    (key) => key.startsWith("screen.published.outcome-"),
  );
const at = (...names: readonly string[]) => names.map((name) => `screen.published.outcome-${name}`);

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("what shows an act undone stands with its day, once where one place gives both, and with what that doesn't say", () => {
  assert.deepEqual(keys(DATED), at("undone_by", "undone_dated", "undone_is_not"));
  assert.deepEqual(keys(SHOWS), at("undone_by", "undone_is_not"));
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("at the act the undoing is told with the office's words and the way to it, and of a draft without outcomes nothing is", () => {
  const breach = { determination: 0, norm: 1 };
  const undone = { is: "undone", on: "2026-04-07", says: "It was canceled", shownBy: [], shows: SHOWS, dated: DATED };
  const outcome = { ...undone, breach, carriedBy: { level: "team" }, carriedAt: "2026-05-01T10:00:00Z" };
  const facts = { findings: [], chain: [], materials: [], determinations: [], outcomes: [outcome] };
  const brought: unknown[] = [];
  const stated = { facts, corrected: [], gone: new Set(), published: true, printing: false, shown: null };
  const at = (norm: number | null, over: object = {}) =>
    cameShown({ ...stated, toRule: (to: unknown) => brought.push(to), ...over } as never, { determination: 0, norm });
  for (const norm of [0, 1, null]) {
    const view = together(...(at(norm) ?? []));
    assert.ok(keysIn(view).includes("screen.published.rule-came_of-undone"), String(norm));
    assert.ok(keysIn(view).includes("screen.published.outcome-see"));
    assert.ok(JSON.stringify(view).includes("The contract is canceled."));
  }
  assert.deepEqual(at(null, { facts: { ...facts, outcomes: [] } }), []);
  assert.equal(at(null, { facts: { ...facts, outcomes: null } }), null);
  const open = (shown: unknown) =>
    JSON.stringify(restOf({ ...facts, determinations: [] } as never, false, shown as never));
  assert.ok(open(null).includes('"details"') && !open({ outcome: 0, times: 1 }).includes('"details"'));
  assert.ok(open({ outcome: 0, times: 1 }).includes("outcome-0-1"));
});
