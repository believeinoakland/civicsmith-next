// How a template and a version of it stand and what moves each, each table walked whole.
import assert from "node:assert/strict";
import { test } from "node:test";
import { TEMPLATE_MOVES, VERSION_MOVES, versionState } from "../src/stands.ts";

/** What each state comes to by each move, `null` where the move is not open to it. */
const walked = <S extends string, M extends string>(
  table: Readonly<Record<S, Readonly<Partial<Record<M, S>>>>>,
  moves: readonly M[],
) =>
  Object.fromEntries(
    (Object.keys(table) as S[]).map((state) => [state, moves.map((move) => table[state][move] ?? null)]),
  );

test("a template and a version of it move by nothing but what their tables name", () => {
  assert.deepEqual(walked(VERSION_MOVES, ["put_in_use", "taken_out", "expunged"]), {
    in_use: [null, "out", "expunged"],
    out: ["in_use", null, "expunged"],
    expunged: [null, null, null],
  });
  assert.deepEqual(walked(TEMPLATE_MOVES, ["retired"]), { in_use: ["retired"], retired: [null] });
  const uses = [true, false].flatMap((held) => [true, false].map((inUse) => versionState({ held, inUse })));
  assert.deepEqual(uses, ["in_use", "out", "expunged", "expunged"]);
});
