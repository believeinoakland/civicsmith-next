// What a member may do where the two sides are two projects' conclusions, and how such a conflict is taken up.
import assert from "node:assert/strict";
import type * as L from "@civicsmith/slice-contradiction";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DUES, sideTold, TIPS, type World, world } from "./support.ts";

const LAWFUL = "The lease was put to a vote.";
const UNLAWFUL = "The lease was signed with no vote.";
/** Two projects that conclude otherwise on one question, and a member who sees both saying that they conflict. */
async function concluded(w: World) {
  const question = await w.open("Was the lease lawful?");
  await w.cite(question, { document: await w.read("The lease, signed.\n"), place: null });
  for (const [name, claim] of [
    ["yes", LAWFUL],
    ["no", UNLAWFUL],
  ] as const) {
    await w.version(question, name, claim);
    await w.move(question, name, "accepted");
  }
  const tips = await w.concludes(TIPS, question, "yes", LAWFUL, "bo");
  const dues = await w.concludes(DUES, question, "no", UNLAWFUL, "cy");
  return { question, candidate: await w.flag(tips, dues) };
}

export const Cases = casesObject({
  // canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
  "no project's conclusion is found wrong while it stands on it, dismissed, or said twice to differ in nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, candidate } = await concluded(w);
    // No one project sees both conclusions, so a member says how they differ, and no run is asked.
    const ann = await w.as("ann");
    const may = [null, TIPS, DUES].map((project) => C.mayHandOver(w.acts, ann, project, { candidate }));
    assert.deepEqual(await Promise.all(may), [false, false, false]);
    for (const wrong of ["a", "b"] as const)
      assert.equal(await w.refused("ann", C.sayOneIsWrong, { candidate, wrong, reason: "It is." }), "no_wrong_side");
    const dismissing = { candidate, as: "real_not_pursued", words: null } as const;
    assert.equal(await w.refused("ann", C.dismissLead, dismissing), "not_a_lead");
    const duty = await w.done("ann", C.sayNoDifference, { candidate, reason: "Both speak of the one lease." });
    assert.equal(duty.weight, "duty");
    assert.deepEqual(await w.told("ann"), [["member_duties", "no_difference_found"]]);
    assert.equal(await w.refused("ann", C.sayNoDifference, { candidate, reason: "Again." }), "not_plurality");
    assert.equal(
      (await w.done("ann", C.reopenCandidate, { candidate, reason: "One is of the pier." })).weight,
      "plurality",
    );

    // One that its project has left may be named as the wrong one.
    await w.concludes(TIPS, question, "no", UNLAWFUL, "bo");
    const { held } = await w.shown(candidate);
    const [left, stands] = held.a ? (["b", "a"] as const) : (["a", "b"] as const);
    const none = await w.ask("ann", C.sayNoDifference, { candidate, reason: "None." });
    const gone = [sideTold(left)];
    assert.deepEqual(none.ok ? null : [none.code, none.facts], ["side_not_held", gone]);
    const say = (wrong: L.SideName) => ({ candidate, wrong, reason: "The project changed its mind." });
    assert.equal(await w.refused("ann", C.sayOneIsWrong, say(stands)), "no_wrong_side");
    assert.equal((await w.done("ann", C.sayOneIsWrong, say(left))).state, "resolved");
  },

  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  // canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
  "two conclusions taken up are cited as their one question in each role, and neither project's is found wrong": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, candidate } = await concluded(w);
    const taken = await w.takeUp(candidate);
    const { basis } = await w.done("ann", readQuestion, { question: taken });
    assert.deepEqual(
      basis.legs.map((leg) => [leg.role, "inquiry" in leg.target && leg.target.inquiry]),
      [
        ["supports", question],
        ["cuts_against", question],
      ],
    );
    const wrong = { kind: "corrected", wrong: "a", reason: "It misread the lease.", error: "misread" } as const;
    const args = await w.conclude(taken, wrong);
    assert.equal(await w.refused("ann", C.concludeCandidate, args), "no_wrong_side");
    const respects = [{ respect: "weighing", accepted: null, shownBy: [] }] as const;
    const said = { a: null, b: null };
    const turnedOut = { kind: "differ", respects, said, wrongSubject: [] } as const;
    await w.done("ann", C.concludeCandidate, { ...args, turnedOut });
    assert.equal((await w.shown(candidate)).state, "resolved");
  },
});
