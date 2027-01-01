// What the list of the times that a duty falls due says of each, where a phase of a plan is to wait for one.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn, type View } from "@civicsmith/ui-shell";
import type { Laying } from "../src/plan-seen.ts";
import { AT, yes } from "./given.ts";
import { planOn } from "./plan-drawn.ts";

const ENDLESS = {
  source: "court",
  answer: { answer: "undetermined", reason: { boundNotStated: "end" }, version: null },
};
const DAY = { value: "2026-09-01", precision: "day", zone: "America/Los_Angeles" };
const time = (key: string, state: string, reason: string | null, more: object = {}, dueDate: object | null = DAY) => ({
  ...{ key, trigger: { label: key, ref: key, when: null }, state, reason, ...more },
  ...{ derivation: { dueDate, sourceInForce: ENDLESS }, triggerRemoved: [], matchRemoved: [] },
});
const laying: Laying = {
  ...{ scenario: null, began: "", nth: 0, since: AT, choosing: 0, owes: null, sought: null },
  phases: [{ key: "one", nth: 0, on: "occurrence", hangs: {}, duty: { id: "OBLG-1", name: "The report" } }],
};
/** The words of each time in the list, after the way to wait for the first. */
function listed(occurrences: readonly object[], undated: readonly object[]): readonly (readonly string[])[] {
  const times = yes({ occurrences, undated, unread: [] });
  const { fields } = planOn({}, "joined", { laying }, undefined, undefined, { times });
  const list = fields.find(({ name }) => name === "time-0-0") ?? assert.fail("the list is drawn");
  const { one } = list.takes as { readonly one: readonly { readonly words: View }[] };
  return one.slice(1).map(({ words }) => keysIn(words));
}

// canon:8ghvb1 — Undetermined is a first-class answer
test("a time of a duty says why its state can't be told, that its day wasn't found, and that its order may not have been in force", () => {
  const isDueUnfound = { isDueUnfound: true };
  assert.deepEqual(
    listed(
      [
        time("k1", "overdue", null),
        time("k2", "pending", null, isDueUnfound),
        time("k3", "undetermined", "due_day_not_found", isDueUnfound),
        time("k4", "undetermined", "source_unread", isDueUnfound),
      ],
      [time("k5", "undetermined", "trigger_undated", {}, null)],
    ),
    [
      [codeWord("obligations", "overdue"), "screen.due-date.force-beside", "screen.standard.end-untold"],
      [codeWord("obligations", "pending"), "screen.due-date.day-not-found"],
      [codeWord("obligations", "undetermined"), codeWord("obligations", "due_day_not_found")],
      [
        codeWord("obligations", "undetermined"),
        codeWord("obligations", "source_unread"),
        "screen.due-date.day-not-found",
      ],
      [
        "screen.plan.duty-time-undated",
        codeWord("obligations", "undetermined"),
        codeWord("obligations", "trigger_undated"),
      ],
    ],
  );
});
