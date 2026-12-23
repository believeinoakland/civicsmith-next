// What acquisition declares of its tables and its ops, held to what its contract says may leave, what a purge clears
// and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.ACQUISITION_PACKAGE;
const where = (holds: (table: (typeof tables)[number]) => boolean) =>
  tables
    .filter(holds)
    .map((table) => String(table.name))
    .sort();
const ops = Object.values(contract).flatMap((item) =>
  typeof item === "object" && item !== null && "description" in item && "classes" in (item.description as object)
    ? [describeOp(item as unknown as Op<unknown, never, never, "look">)]
    : [],
);
const named = (holds: (op: (typeof ops)[number]) => boolean) =>
  ops
    .filter(holds)
    .map(({ name }) => String(name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what waits, what a machine proposed and what a part was interpreted for never leave; all else does", () => {
  assert.deepEqual(
    where(({ exportClass }) => exportClass === "never"),
    ["asker", "ladder", "mark", "part", "proposal", "reason", "term", "told", "work"],
  );
  assert.deepEqual(
    Object.keys(contract.ACQUISITION_READINGS.tables).sort(),
    where(({ exportClass }) => exportClass !== "never"),
  );
});

// canon:0c6kn6 — Purge
test("every row about a document names it, so that a purge of one takes them; measurements name none", () => {
  assert.deepEqual(
    where(({ bundleColumn }) => bundleColumn === null),
    ["calibration", "engine", "mark", "signal"],
  );
});

// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
test("the assistant reads and proposes; it opens, asks, reads again and accepts nothing", () => {
  assert.deepEqual(
    named(({ classes, nature }) => classes.includes("assistant") && nature !== "look"),
    ["propose_reading"],
  );
  assert.deepEqual(
    named(({ classes }) => classes.includes("scheduler")),
    ["compare_captures"],
  );
  assert.deepEqual(
    named(({ classes }) => classes.includes("operator") || classes.includes("stranger")),
    [],
  );
});

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("each act carries the rung its contract states, and only a transcription has an effect outside", () => {
  const rungs = Object.fromEntries(
    ops.flatMap(({ name, weight }) => (weight === null ? [] : [[String(name), weight.rung ?? weight.ground]])),
  );
  assert.deepEqual(rungs, {
    open_part: "machinery",
    interpret_part: "reversible",
    read_again: "reasoned",
    transcribe_pages: "reasoned",
    ask_for_reading: "reversible",
    accept_reading: "reversible",
    decline_reading: "reasoned",
    state_reading: "reasoned",
    withdraw_stated: "reasoned",
    record_calibration: "reasoned",
    measure_engine: "reversible",
    signal_engine: "observation",
  });
  assert.deepEqual(
    named(({ weight }) => weight?.effectOutside === true),
    ["transcribe_pages"],
  );
});
