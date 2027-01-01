import assert from "node:assert/strict";
import { test } from "node:test";
import { POLICY_STATEMENTS_WORK } from "@civicsmith/slice-bias";
import { WORK_TAKEN } from "../src/assisting.ts";

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
test("a run that reads a policy into statements, which the whole team is shown, is given nothing to look with", () => {
  const taken = WORK_TAKEN.filter(({ kind }) => kind.name === POLICY_STATEMENTS_WORK.name);
  assert.deepEqual(
    taken.map(({ part, only }) => ({ part, only })),
    [{ part: "extract", only: [] }],
  );
});
