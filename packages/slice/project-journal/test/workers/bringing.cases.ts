import assert from "node:assert/strict";
import { drawOn } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { chosen, drawn, FIRST, milestone, milestonesFor, paper, planned } from "./support.ts";
import { joiningOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8q1yq0 — A fork does not disclose the original
  "a project is brought another's selection and milestones once, and nothing it took off comes back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [a, b, own] = [await paper(w, "one"), await paper(w, "two"), await paper(w, "ours", MINE)];
    const [question, undrawn] = [await drawn(w, "Who took the tips?"), await drawn(w, "Who else?")];
    const step = await planned(w, "Ask for the rolls", { on: "team" });
    await w.done("ann", C.changeSelection, {
      ...{ project: TIPS, remove: [], why: null },
      add: [a, b, own].map((record) => ({ record })),
    });
    await milestone(w, [{ question }, { question: undrawn }, { step }]);
    await milestone(w, [{ question: undrawn }], "2027-03-01", "Hearing");
    const bring = async (who: string, into = DUES, from = TIPS) =>
      C.bringJournal(joiningOf(w), await w.as(who), into, from, "The same matter.");
    await w.done("ann", drawOn, { project: DUES, question });
    assert.deepEqual(await bring("bo", TIPS, DUES), { ok: false, code: "not_an_owner" });
    // The hearing waits only for a question that the second doesn't draw on, and the vote for that one too.
    const without = { withheld: false, noRoom: false, stayed: ["waits_for", "milestone"] };
    assert.deepEqual(await bring("ann"), { ok: true, value: without });
    // What its members may not see is brought too, still limited: they read that something is withheld.
    assert.deepEqual(await chosen(w, "cy", DUES), { ids: [a, b], withheld: true });
    const [one, ...more] = await milestonesFor(w, "cy", DUES);
    assert.deepEqual([one?.name.words, one?.day, more.length], ["Budget vote", "2027-02-01", 0]);
    assert.deepEqual(one?.waitsFor, [
      { question, stands: "not_yet" },
      { step, stands: "not_yet" },
    ]);
    const taken = { project: DUES, add: [], remove: [{ record: a }], why: null };
    await w.done("cy", C.changeSelection, taken);
    const off = { project: DUES, milestone: one?.milestone ?? "", item: null, reason: "No.", was: one?.act ?? "" };
    await w.done("cy", C.takeOffMilestone, off);
    assert.deepEqual(await bring("ann"), { ok: true, value: without });
    assert.deepEqual((await chosen(w, "cy", DUES)).ids, [b]);
    assert.deepEqual(
      (await milestonesFor(w, "cy", DUES)).map(({ stands }) => stands),
      ["taken_off"],
    );
    assert.equal((await w.done("cy", C.selectionHistory, { project: DUES, ...FIRST })).items.length, 2);
    const now = C.selectedNow(joiningOf(w), await w.as("cy"), DUES, null, 10);
    assert.deepEqual(now, { selected: [{ record: b }], next: null });
    const standing = await C.milestonesNow(joiningOf(w), await w.as("ann"), TIPS);
    assert.deepEqual([standing.milestones.length, standing.withheld], [2, false]);
  },
});
