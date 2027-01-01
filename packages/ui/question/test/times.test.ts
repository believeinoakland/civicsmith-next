// What the list of the times that a duty falls due says of how each stands, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { AT, drawn, read, yes } from "./given.ts";

const order = (answer: object) => ({ source: "court", answer: { version: null, ...answer } });
const ENDLESS = { answer: "undetermined", reason: { boundNotStated: "end" } };
const time = (key: string, state: string, reason: string | null, sourceInForce: object) => ({
  ...{
    key,
    trigger: { label: key, ref: key, when: null },
    state,
    reason,
    derivation: { dueDate: null, sourceInForce },
  },
  ...{ triggerRemoved: [], matchRemoved: [] },
});
/** The words of how the times stand, and of what was removed, in order. */
const listed = (...occurrences: readonly object[]): readonly string[] =>
  drawn({
    readings: { ...read(), times: yes({ occurrences, undated: [], removed: [] }) },
    memory: { citing: { words: "report", picked: { is: "duty", id: "OBLG-1", name: "The report", at: AT } } },
  }).keys.filter((key) => WORDS.some((one) => key.startsWith(one)));
const stands = (code: "overdue" | "met_late" | "pending" | "undetermined" | "trigger_undated"): string =>
  codeWord("obligations", code);
const WORDS = [
  ...(["overdue", "met_late", "pending", "undetermined", "trigger_undated"] as const).map(stands),
  ...["screen.due-date.", "screen.standard.end-untold", "screen.subject.removed-"],
];

// canon:8ghvb1 — Undetermined is a first-class answer
test("a time of a duty says why its state can't be told, and of a late one that the order may not have been in force", () => {
  assert.deepEqual(
    listed(
      time("k1", "overdue", null, order(ENDLESS)),
      time("k2", "undetermined", "trigger_undated", order(ENDLESS)),
      time("k3", "met_late", null, order({ answer: "in_force", reason: { knownThrough: "FACT-1" } })),
      time("k4", "overdue", null, { source: "practice", heldAs: "practice" }),
    ),
    [
      ...[stands("overdue"), "screen.due-date.force-beside", "screen.standard.end-untold"],
      ...[stands("undetermined"), stands("trigger_undated")],
      ...[stands("met_late"), stands("overdue")],
    ],
  );
});

// canon:tnxf4b — The removal of cited material is never silent
test("what was removed of the answer on an order is told where that answer is shown, and there alone", () => {
  const went = order({ ...ENDLESS, removed: [{ went: "document", document: "INFO-9", on: "2026-09-01" }] });
  const gone = (state: string) =>
    listed(time("k1", state, null, went)).filter((key) => key === "screen.subject.removed-with-document").length;
  assert.deepEqual([gone("overdue"), gone("pending")], [1, 0]);
});
