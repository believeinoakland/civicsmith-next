// What a detector notices of a money trail is told to who may be told of the trail.
import assert from "node:assert/strict";
import { actInSet, createSet } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { defineDetector, detectorResults, recordDetectorGate } from "../../contract.ts";
import { document, fact, fireOnce, looked, PROJECT_A, PROJECT_B, world, wrote } from "./support.ts";

/** What each trail includes over itself, against half, so that every trail is noticed. */
const IN_TRAIL = {
  detector: null,
  label: "In a trail",
  population: { subject: "set", kinds: ["payment"], phases: ["actual"] },
  condition: {
    method: "bio-calc/1",
    inputs: [
      { name: "facts", kind: "table" },
      { name: "half", kind: "figure" },
    ],
    steps: [
      { op: "sum", as: "paid", from: "facts", field: "amount" },
      { op: "ratio", as: "portion", numerator: "paid", denominator: "paid" },
      { op: "compare", as: "past", a: "portion", b: "half" },
    ],
    output: "past",
  },
  parameters: [{ name: "half", value: "0.5", cites: { memberWord: "Half." } }],
  denominator: "what was paid",
  derivation: "what was paid over itself",
};

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a result about a trail of a hidden project is withheld from who isn't in it, though they see its figures": async (
    s,
  ) => {
    const w = await world(s);
    w.positions.set(`ada ${PROJECT_B}`, "joined");
    const trail = async (focus: string | null, ctx: typeof w.ctx.ann) => {
      const paid = await fact(w, document(w));
      const begun = { purpose: "trail", label: "Paving", concerns: null, focus, reason: "To follow it." };
      const { set } = await wrote(w, createSet, begun, ctx);
      await wrote(w, actInSet, { set, fact: paid, act: "include", reason: "The same job." }, ctx);
      return set;
    };
    const [hidden, open] = [await trail(PROJECT_B, w.ctx.admin), await trail(null, w.ctx.ann)];
    const { detector } = await wrote(w, defineDetector, IN_TRAIL);
    await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);
    await fireOnce(w);
    const told = async (ctx = w.ctx.ann) => {
      const page = await looked(w, detectorResults, { project: PROJECT_A, after: null, limit: 10 }, ctx);
      return [page.items.map(({ subject }) => subject as string).sort(), page.undetermined];
    };
    assert.deepEqual(
      [await told(w.ctx.admin), await told()],
      [
        [[hidden, open].sort(), 0],
        [[open], 0],
      ],
    );
  },
});
