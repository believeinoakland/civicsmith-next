// How a subject with no recorded look is read, over every opening, entry and trace.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type EarlierTrace, type MissingCause, type MissingLook, readMissing } from "../contract.ts";

const T0 = Date.UTC(2026, 11, 21, 9, 30, 0, 0);
const ms = (seconds: number): Instant => instantAt(T0 + seconds * 1000, "millisecond");
const whole = (seconds: number): Instant => instantAt(T0 + seconds * 1000, "second");

const NEVER_PURGED = { first: ms(100), since: ms(100) };
const PURGED = { first: ms(100), since: ms(500) };

const read = (opened: typeof PURGED, entered: Instant | null, trace: EarlierTrace): string => {
  const { missing, notRuledOut, atOpening }: MissingLook = readMissing(opened, entered, trace);
  return `${missing}${missing === "undetermined" ? `: ${notRuledOut.join(", ")}` : ""}${atOpening ? " (opening)" : ""}`;
};

const TRACES = ["held", "none", "positive_only"] as const;

// canon:t3e882 — A subject with no recorded look has three possible causes, read in order
// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
// canon:b59qa5 — Where an earlier look would have left only a positive trace, the earlier period is undetermined
test("each subject is read by the causes its entry and its trace leave", () => {
  const table: readonly [string, typeof PURGED, Instant | null, readonly [string, string, string]][] = [
    [
      "before the log, never purged",
      NEVER_PURGED,
      ms(1),
      ["before_log", "nobody_looked", "undetermined: before_log, purged, nobody_looked"],
    ],
    [
      "not said when, never purged",
      NEVER_PURGED,
      null,
      ["before_log", "nobody_looked", "undetermined: before_log, purged, nobody_looked"],
    ],
    ["after the log, never purged", NEVER_PURGED, ms(300), ["nobody_looked", "nobody_looked", "nobody_looked"]],
    [
      "before the log, purged since",
      PURGED,
      ms(1),
      [
        "undetermined: before_log, purged",
        "undetermined: before_log, purged, nobody_looked",
        "undetermined: before_log, purged, nobody_looked",
      ],
    ],
    [
      "between the log and the purge",
      PURGED,
      ms(300),
      ["purged", "undetermined: purged, nobody_looked", "undetermined: purged, nobody_looked"],
    ],
    ["after the purge", PURGED, ms(700), ["nobody_looked", "nobody_looked", "nobody_looked"]],
  ];
  for (const [label, opened, entered, answers] of table)
    TRACES.forEach((trace, at) => assert.equal(read(opened, entered, trace), answers[at], `${label}, ${trace}`));
});

// canon:ms7dgg — A subject entering within the stored precision of the first recorded look is undetermined, by name
test("a subject that came in within the coarser precision of the opening is undetermined, and only the causes left are named", () => {
  assert.equal(read(NEVER_PURGED, whole(101), "none"), "undetermined: before_log, nobody_looked (opening)");
  assert.equal(read(NEVER_PURGED, whole(102), "none"), "nobody_looked");
  assert.equal(
    read(NEVER_PURGED, instantAt(T0 + 100_001, "millisecond"), "held"),
    "undetermined: before_log, nobody_looked (opening)",
  );
  assert.equal(read(NEVER_PURGED, instantAt(T0 + 100_002, "millisecond"), "held"), "nobody_looked");
  assert.equal(read(PURGED, whole(501), "none"), "undetermined: purged, nobody_looked (opening)");
});

// canon:ny4mmn — Where the causes cannot be excluded, the answer is undetermined and names them on the row
test("over every opening, entry and trace some cause is left, one alone is the answer, and near an opening two are left", () => {
  const order: readonly MissingCause[] = ["before_log", "purged", "nobody_looked"];
  const entries = [null, ...[0, 99, 100, 101, 300, 499, 500, 501, 900].flatMap((at) => [ms(at), whole(at)])];
  const openings = [
    NEVER_PURGED,
    PURGED,
    { first: ms(100), since: ms(100.5) },
    { first: whole(100), since: whole(101) },
  ];
  for (const opened of openings)
    for (const entered of entries)
      for (const trace of TRACES) {
        const label = JSON.stringify({ opened, entered, trace });
        const { missing, notRuledOut, atOpening } = readMissing(opened, entered, trace);
        assert.ok(notRuledOut.length > 0, label);
        assert.equal(missing, notRuledOut.length === 1 ? notRuledOut[0] : "undetermined", label);
        assert.deepEqual(
          notRuledOut,
          order.filter((cause) => notRuledOut.includes(cause)),
          label,
        );
        if (atOpening) assert.ok(notRuledOut.length > 1, label);
      }
});
