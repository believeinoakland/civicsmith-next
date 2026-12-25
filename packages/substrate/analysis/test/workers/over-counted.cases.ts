// Counts over a frozen set and over a draw's visits as calculations: what they come to, how they are graded, and that one
// over what the call may not see is absent.
import assert from "node:assert/strict";
import { freezeSet, recordDraw, recordVisit } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import { createCalculation, readCalculation } from "../../contract.ts";
import { act, captured, looked, refusedWith, type World, world, wrote, YEAR } from "./support.ts";

/** A calculation counting the rows of its one input. */
const counted = (w: World, ref: unknown) =>
  wrote(w, createCalculation, {
    question: "How many?",
    terms: { counts: "requests", population: null, definition: null, measuresOn: null },
    period: YEAR,
    kind: "count",
    inputs: [{ name: "requests", ref }],
    recipe: null,
    threshold: null,
    methodNote: null,
    evidenceOf: [],
    focus: null,
  });

const frozen = (w: World, ids: readonly string[]) =>
  wrote(w, freezeSet, { query: "requests answered late", ids, focus: null });

export const Cases = casesObject({
  // canon:vja5dn — A count over the team's own record is a recipe over a frozen set, with its denominator
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a frozen set is counted by a recipe, and a count over a set that holds a hidden id is absent": async (s) => {
    const w = await world(s);
    const ids = [captured(w), captured(w), captured(w)];
    const count = await counted(w, { set: (await frozen(w, ids)).key });
    assert.deepEqual(count.results.value, { figure: { value: "3", sign: "+", precision: "exact" } });
    assert.deepEqual(count.grade.grade, { scale: "capture", letter: null });
    const hidden = await counted(w, { set: (await frozen(w, [...ids, captured(w, true)])).key });
    refusedWith(await act(w, readCalculation, { calculation: hidden.id }, w.ctx.bo), "calculation_unknown");
    assert.equal((await looked(w, readCalculation, { calculation: count.id }, w.ctx.bo)).id, count.id);
  },

  // canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
  "a count over a draw's visits is graded as the first visitor's account, never that of who drew the sample": async (
    s,
  ) => {
    const w = await world(s);
    const set = await frozen(w, [captured(w), captured(w)]);
    const question = "Was the request answered?";
    const draw = await wrote(w, recordDraw, { set: set.key, n: 2, seed: "2025-04-01 lottery", question, focus: null });
    const graded = async () => (await counted(w, { draw: draw.key })).grade.grade;
    assert.deepEqual(await graded(), { scale: "capture", letter: null }, "nobody has visited yet");
    const visited = (n: number, finding: string, ctx = w.ctx.ada, author = "ada") =>
      wrote(
        w,
        recordVisit,
        {
          draw: draw.key,
          item: draw.sample[n],
          testimony: captured(w, false, author),
          finding,
          exhibits: [],
          observedAt: null,
        },
        ctx,
      );
    await visited(0, "could_not_tell");
    await visited(1, "yes", w.ctx.bo, "bo");
    assert.deepEqual(await graded(), { scale: "testimony", letter: "D", author: "ada" });
  },
});
