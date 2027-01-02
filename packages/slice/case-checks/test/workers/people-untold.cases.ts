// That a case gives no figure by people's race where it can't be told what else the figure was made of, though every document
// that is told was public.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { freezeSet } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import { calculated, column, composed, drafted, finding, sheet } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  "a count by race over a public list is stated, and isn't once it rests too on what no document is told of": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const columns = [column("Race"), column("outcome")];
    const asked = await sheet(w, "asked.csv", columns, ["Black,denied", "White,granted"], true);
    // Of a question nothing here tells what it rests on (`restsOn` of `substrate/analysis`: "a finding").
    const other = await finding(w, [asked.document]);
    const findings = await w.done("ann", freezeSet, {
      query: "what was asked",
      ids: [other as Id<string>],
      focus: null,
    });
    const steps = [{ as: "n", op: "group", from: "a", by: ["Race"], measure: { op: "count" } }];
    const why = async (...others: readonly object[]) => {
      const inputs = [{ name: "a", ref: asked.ref }, ...others.map((ref) => ({ name: "b", ref }))];
      const names = inputs.map(({ name }) => ({ name, kind: "table" }));
      const calculation = await calculated(w, {
        inputs,
        recipe: { method: "bio-calc/2", inputs: names, steps, output: "n" },
      });
      const question = await finding(w, [{ target: { kind: "calculation", calculation } } as never]);
      const draft = await drafted(w, [question], [asked.document]);
      const cites = [{ to: "calculation", calculation }];
      const person_facts = [{ key: "f", fact: "Race", why: "The rule is of it.", cites }];
      const { wants } = await composed(w, draft, {}, "ann", { person_facts });
      return wants.flatMap((one) =>
        one.want === "calculation_stated" && one.calculation === calculation ? [one.why] : [],
      );
    };
    assert.deepEqual(await why(), []);
    assert.deepEqual(await why({ set: findings.key }), ["people_list"]);
  },
});
