// What a row of uses rests on where its power passed over something by a day that only some must see.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import { Stated } from "../src/stated.ts";
import { coveredBy } from "../src/uses.ts";

const ids = (...all: readonly string[]) => all as readonly Id<string>[];
const on = (holds: "yes" | "no", own: string, beside: Parameters<typeof coveredBy>[0][number]["beside"] = []) => ({
  ...{ holds, on: [own], beside },
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("of one power in force, whoever lacks what it passed over is told it; of several, whoever sees the days alone", () => {
  const passed = [{ seeing: ids("STD-2"), needs: ids("INFO-9") }];
  const rests = (...stood: Parameters<typeof coveredBy>[0]) => {
    // Nothing here is an event, so neither the state nor the call is asked.
    const stated = new Stated(
      {} as ConstructorParameters<typeof Stated>[0],
      {} as ConstructorParameters<typeof Stated>[1],
    );
    return [coveredBy(stood, stated), stated.all()];
  };
  assert.deepEqual(rests(on("yes", "INFO-1", passed), on("no", "INFO-3")), [
    "yes",
    [[["INFO-1"]], [["!STD-2"], ["INFO-9"]]],
  ]);
  assert.deepEqual(rests(on("yes", "INFO-1", passed), on("yes", "INFO-3")), [
    "yes",
    [[["INFO-1", "INFO-9"], ["INFO-3"]]],
  ]);
  assert.deepEqual(rests(on("no", "INFO-1", passed)), ["no", [[["INFO-1"]], [["!STD-2"], ["INFO-9"]]]]);
});
