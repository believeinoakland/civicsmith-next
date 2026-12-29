// How a duty stood to an act, by what obligations derives of it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Occurrence } from "@civicsmith/substrate-obligations";
import { coveredOf } from "../src/occurrence-acts.ts";

const [IN, OUT, UNTOLD] = ["in_force", "not_in_force", "undetermined"].map((answer) => ({ answer: { answer } }));
const of = (sourceInForce: unknown, more: object = {}) =>
  coveredOf({ derivation: { sourceInForce, ...more } as unknown as Occurrence["derivation"] });

// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
test("an act that nothing was asked of, or nothing any more, or of which that isn't known, is told from one that a rule covered", () => {
  const ended = { sourceEnded: OUT };
  const lies = (told: string) => ({ heldAgainst: { facts: [], lies: told } });
  assert.deepEqual(
    [
      coveredOf(null),
      of(IN),
      of({ source: "dependency" }),
      of(IN, lies("within")),
      of(UNTOLD),
      of(IN, lies("undetermined")),
      of(IN, ended),
      of(IN, { ...ended, ...lies("undetermined") }),
    ],
    ["no", "yes", "yes", "yes", "not_told", "not_told", "ended", "not_told"],
  );
});
