// What an action's date says where its day, or that of the event a rule counts it from, wasn't found in the words cited for
// it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn } from "@civicsmith/ui-shell";
import { datesStanding } from "../src/dating.ts";
import { clockSaid } from "../src/shown.ts";
import { clock } from "./drawn.ts";

// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
test("what a rule counts from a day that wasn't found isn't told as set by the law, and the rule stays named", () => {
  const told = (more: object) => {
    const view = clockSaid({ liking: { language: "en" } }, clock(more) as unknown as Parameters<typeof clockSaid>[1]);
    const keys: readonly string[] = keysIn(view);
    const which = ["screen.due-date.set-by-law", "screen.action.day-not-found"].filter((key) => keys.includes(key));
    return [which, JSON.stringify(view).includes("Gov. Code § 7922.535")];
  };
  assert.deepEqual(told({}), [["screen.due-date.set-by-law"], true]);
  assert.deepEqual(told({ isDueUnfound: true }), [["screen.action.day-not-found"], true]);
});

// canon:9080e6 — The member sees the due date's basis
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("how such a date was worked out says that its day wasn't found too, and never whose day it is", () => {
  const THEIRS: string = codeWord("civil-time", "body");
  const UNFOUND = "screen.action.day-not-found";
  const LAW = "screen.due-date.set-by-law";
  const date = { value: "2026-12-15", precision: "day", zone: "America/Los_Angeles" };
  const due = { due: date, basisKind: "commitment", lawSet: false, statedBy: "body", trace: { date, citation: null } };
  /** Once for the line above, and once for the working beneath it. */
  const told = (more: object) => {
    const clocks = [clock(more)] as unknown as Parameters<typeof datesStanding>[1];
    const keys: readonly string[] = keysIn(datesStanding({ liking: { language: "en" } }, clocks));
    return keys.filter((key) => [THEIRS, LAW, UNFOUND].includes(key));
  };
  assert.deepEqual(told({ due }), [THEIRS, THEIRS]);
  assert.deepEqual(told({ due, isDueUnfound: true }), [UNFOUND, UNFOUND]);
  assert.deepEqual(told({ isDueUnfound: true }), [UNFOUND, UNFOUND]);
});
