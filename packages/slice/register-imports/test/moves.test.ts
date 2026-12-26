// The table by which a reading and a plan's count go on, walked whole.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ALERT_MOVES, DOING, MOVES, moveOf, type RunEvent, type RunState } from "../src/moves.ts";

const EVENTS: readonly RunEvent[] = [
  "given",
  "unchanged",
  "unsaid",
  "stretch",
  "last_stretch",
  "held_off",
  "failed",
  "failed_out",
  "file_refused",
  "part_free",
  "settled_otherwise",
  "compared",
  "all_compared",
  "stale",
  "kept",
  "all_kept",
  "released",
  "held_from_use",
  "all_taken",
  "begun_anew",
  "ended_early",
];
const STATES = Object.keys(MOVES) as RunState[];

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("every state answers every event, each has a way to an end, and nothing leads out of one", () => {
  for (const kind of ["reading", "count"] as const) {
    const ways = new Map<RunState, Set<RunState>>();
    for (const state of STATES) {
      const reached = new Set<RunState>();
      for (const event of EVENTS) {
        for (const isLast of [true, false]) {
          for (const hasKept of [true, false]) {
            const move = moveOf({ kind, state, isLast, hasKept }, event);
            if (move === null) continue;
            assert.ok(state !== "done" && state !== "cut", `${event} leads out of ${state}`);
            assert.equal(move.ends, move.to === "done" || move.to === "cut");
            assert.ok(!move.nextFile || (!isLast && move.to === "to_do"));
            // What begins anew counts from nothing, and does so nowhere once rows are being kept.
            assert.ok(!move.anew || (move.to === "to_do" && DOING[state] !== "taking_rows" && state !== "keeping"));
            // No failure is counted twice, and anything that comes counts them anew.
            assert.equal(move.failures, event === "failed" ? "add" : event === "held_off" ? null : "clear");
            reached.add(move.to);
          }
        }
      }
      ways.set(state, reached);
    }
    for (const state of STATES) {
      const from = new Set<RunState>([state]);
      for (const one of from) for (const next of ways.get(one) ?? []) from.add(next);
      const isKeeping = ["keeping", "verdict", "taking"].includes(state);
      if (kind === "reading" || !isKeeping)
        assert.ok(from.has("done") || state === "cut", `${kind}: ${state} never ends whole`);
      if (state !== "done") assert.ok(from.has("cut"), `${kind}: ${state} can't be stopped`);
    }
  }
  const after = (kind: "reading" | "count", hasKept: boolean) =>
    moveOf(
      { kind, state: kind === "count" ? "comparing" : "keeping", isLast: true, hasKept },
      kind === "count" ? "all_compared" : "all_kept",
    )?.to;
  assert.deepEqual(
    [after("count", true), after("reading", true), after("reading", false)],
    ["done", "verdict", "done"],
  );
});

// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
test("an alert is stopped or ends once, and only a member's asking has it stand again", () => {
  const ways = Object.entries(ALERT_MOVES).flatMap(([from, moves]) =>
    Object.entries(moves).map(([by, to]) => `${from} ${by} ${to}`),
  );
  assert.deepEqual(ways, [
    "standing stopped stopped",
    "standing day_passed ended",
    "stopped asked standing",
    "ended asked standing",
  ]);
});
