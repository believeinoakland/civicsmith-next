// What a prepared case's owners aren't told that it moved by: that somebody looked again at what only another project's
// paper did, and what such a paper does to a connection that the project's own papers don't have.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { lookedAgain, readStance } from "@civicsmith/slice-project-stances";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { derivedMoveTold } from "../../src/cited.ts";
import type { Pins } from "../../src/pins.ts";
import type { State } from "../../src/state.ts";
import { lookedAt } from "./judged-act.ts";
import { derivedOf, dutyOf, matched } from "./matched-duty.ts";
import { day, first, saysIt } from "./rules-by.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

/** A duty that an inspection met, by the paper given of it, as the connection of the two. */
async function metBy(w: World, paper: string) {
  const { entity: office } = await w.done("ann", createEntity, { kind: "office", label: "Port Board", aliases: [] });
  const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
  const duty = await dutyOf(w, office, await normIn(w, code, {}));
  const passage = first(paper);
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "inspection", status: "scheduled", passage, directness: "direct", where: null },
    ...{ concerns: [office], within: null },
    date: { passage, kind: "meeting", value: day("2026-11-20"), method: "typed" },
  } as never);
  await matched(w, duty, String(id));
  return { code, event: String(id), target: await derivedOf(w, duty, "metBy") };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "that a member looked again at what another project's paper did is no cause to a case, which is judged again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document: page } = await capture(
      w,
      "https://port.example.gov/inspection",
      "The inspection was on 2026-11-20.",
    );
    const { code, event, target } = await metBy(w, page);
    const question = await finding(w, [{ target } as never]);
    const draft = await drafted(w, [question], [code, page]);
    const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
    await pause();
    await w.pass(SECOND);
    const made = kept(await composed(w, draft, { as }, "ann", worded(question)));
    assert.deepEqual(lookedAt(w, made), [[], false]);

    await saysIt(w, event, "2026-11-25", DUES);
    assert.deepEqual(lookedAt(w, made), [["conflict_moved"], false]);
    const on = { project: TIPS, question };
    const { stance, lookAgain } = await w.done("ann", readStance, { ...on, after: null, limit: 20 });
    assert.ok(lookAgain.causes.length > 0, "Ann is told of it");
    const note = { words: "Nothing changes by it.", drafted: null };
    await w.done("ann", lookedAgain, { ...on, note, seen: lookAgain.stamp, was: stance.act } as never);
    await w.settle();
    assert.deepEqual(lookedAt(w, made), [["conflict_moved"], true]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a connection that only a paper of the case shows moved, to its owners, by what the case carries and by no further paper":
    async (state, env) => {
      const w = world(state, env);
      const { document: paper } = await bring(w, "The inspection was on 2026-11-20.", { limitedTo: [DUES] });
      const { event, target } = await metBy(w, paper);
      const told = (...carried: readonly string[]) => {
        const pins = { materials: carried.map((material) => ({ material })) } as unknown as Pins;
        const of = { pins, draft: { project: TIPS as Id<string> } };
        return derivedMoveTold(checksOf(w) as unknown as State, of, { target } as never);
      };
      assert.deepEqual([told(paper), told()], [true, false]);
      const further = await saysIt(w, event, "2026-11-25", DUES);
      assert.deepEqual([told(paper), told(paper, further)], [false, true]);
    },
});
