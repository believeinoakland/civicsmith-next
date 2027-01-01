// A statement that accuses somebody, or says whether a rule was followed, in the team's own words: free in a draft, and
// refused from "proposed" on.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { checkBiasSet, createBiasSet, moveBiasSet, reviseBiasSet } from "../../contract.ts";
import {
  act,
  adoptedSet,
  content,
  portEllery,
  refusedWith,
  statement,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const CROOK = "Tobias Fenn is a crook who hides things on purpose.";
/** The codes found in a new set of the team's, each as `code@position`. */
async function codes(w: World, given: unknown, standsAt: string): Promise<readonly string[]> {
  const asked = { set: null, project: null, content: given, standsAt };
  return value(await act(w, checkBiasSet, asked)).findings.map(({ code, at }) => `${code}@${at ?? "set"}`);
}

export const Cases = casesObject({
  // canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a statement past its draft accuses nobody, in its text or its justification": async (state) => {
    const w = await world(state);
    for (const over of [
      { text: CROOK },
      { justification: CROOK },
      { text: "The office violated the charter." },
      { text: CROOK, justification: CROOK },
    ]) {
      const given = content([statement(over)]);
      assert.deepEqual(await codes(w, given, "draft"), [], JSON.stringify(over));
      for (const standsAt of ["proposed", "adopted"])
        assert.deepEqual(await codes(w, given, standsAt), ["words_accuse@0"], `${standsAt} ${JSON.stringify(over)}`);
    }
    // A verdict on what somebody says is told of once, and by its own code.
    const liar = content([statement({ text: "The spokesman is a liar." })]);
    assert.deepEqual(await codes(w, liar, "adopted"), ["verdict_stated@0"]);
  },

  // canon:b85yvp — Nothing is refused because a lens exists or changed; only a set's own structure is
  // canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
  "a draft that accuses can't be proposed, and a set adopted before such words were looked for can be retired": async (
    state,
  ) => {
    const w = await world(state);
    const accusing = [statement({ text: CROOK })];
    const draft = { project: null, content: content(accusing), standsAt: "draft" };
    const { set } = await wrote(w, createBiasSet, draft);
    refusedWith(await act(w, moveBiasSet, { set, revision: 1, to: "proposed", reason: "Ready." }), "set_refused");

    // No words are looked for in a language that has no list of them.
    w.setJurisdiction(portEllery({ language: { value: "cy", basis: "TEST" }, language_words: undefined }));
    const before = await adoptedSet(w, accusing);
    w.setJurisdiction(portEllery());
    const revised = { from: before.revision, content: content(accusing), standsAt: "proposed", reason: "Said anew." };
    refusedWith(await act(w, reviseBiasSet, { set: before.set, ...revised }, w.ctx.ada), "set_refused");
    const retired = { set: before.set, revision: before.revision, to: "retired", reason: "Done." };
    assert.equal((await wrote(w, moveBiasSet, retired, w.ctx.ada)).standsAt, "retired");
  },
});
