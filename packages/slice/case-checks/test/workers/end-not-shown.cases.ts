// What a case says where only a paper limited to another project shows that the law behind a cited duty had ended: that a
// record not shown is in conflict with the finding, and no more; what each owner is told; and when it holds no longer.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { begun, ENDED, type OnDuty } from "./ended-duty.ts";
import { judged, kept, wants } from "./support.ts";
import { checksOf, world } from "./world.ts";

/** A case that rests on such a duty, whose end stands in a paper that Ann alone of the project may see. */
async function hidden(w: World) {
  const { document: paper } = await bring(w, "The code ends on November 15.");
  const on = await begun(w, paper);
  await limit(w, paper, [DUES]);
  await w.settle();
  return { ...on, paper };
}
const wanted = ({ wants: all }: Pick<C.CaseComposed, "wants">) => {
  const one = all.find(({ want }) => want === "conflict_acknowledged");
  return one?.want === "conflict_acknowledged" ? one : assert.fail("no conflict is wanted acknowledged");
};
/** What the case states of it, which nobody has acknowledged yet. */
const stated = (question: string) => ({
  ...{ findings: [findingKey(question)], acknowledged: null, publisherSays: null, standing: "not_shown" },
  sides: [{ at: { to: "leg", finding: findingKey(question), leg: 0 }, says: "Inspect every pier" }],
});

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an end that only a paper limited to another project shows is a conflict with a record not shown, whoever composes the case":
    async (state, env) => {
      const w = world(state, env);
      const { question, paper, compose } = await hidden(w);
      const last = { day: ENDED.lastDay, exact: true, of: paper };
      const shown: string[] = [];
      for (const [who, unseen] of [
        ["ann", false],
        ["bo", true],
      ] as const) {
        const made = await compose({}, who);
        const want = wanted(made);
        assert.deepEqual([want.stated, want.unseen], ["record_not_shown", unseen]);
        assert.deepEqual(want.end, { leg: 0, last: unseen ? null : last });
        shown.push(String(want.shown));
        const { facts } = made.evidence;
        assert.deepEqual([facts.contradictions, facts.leftOut], [[stated(question)], undefined]);
        // The day it was due stands, as by every paper that the project may see.
        const { due, ended } = (facts.chain?.[0]?.legs[0] as unknown as OnDuty).occurrence;
        assert.deepEqual([due?.value, ended], ["2026-12-01", undefined]);
        for (const told of [paper, ENDED.lastDay, DUES])
          assert.ok(!JSON.stringify([facts, made.pins]).includes(told), `${who}: ${told}`);
      }
      assert.equal(shown[0], shown[1], "what is acknowledged is the same whatever an owner sees");
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "acknowledged, the case says it and stands, a copy for review says it too, and it is void once the paper is open to all":
    async (state, env) => {
      const w = world(state, env);
      const { question, paper, draft, compose } = await hidden(w);
      const { conflict, shown } = wanted(await compose());
      const of = { conflict, finding: question };
      await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: String(shown), of });
      await w.settle();

      const made = await compose();
      assert.deepEqual(wants(made), []);
      const [one] = made.document?.contradictions ?? [];
      assert.deepEqual({ ...one, acknowledged: null }, stated(question));
      assert.deepEqual(one?.acknowledged.by, { level: "team" });
      assert.ok(!made.text?.includes(ENDED.lastDay) && !made.text?.includes(paper));
      const composer = composerOf(checksOf(w) as unknown as State);
      const { evidence } = value(await composer.compose(await w.as("ann"), made.asked.draft));
      assert.deepEqual(evidence.facts.contradictions, [one]);

      const { faults, notices } = await judged(w, made);
      const checks = faults.map(({ check }) => check);
      for (const check of ["contradiction_undisclosed", "reference_unlisted"] as const)
        assert.ok(!checks.includes(check), checks.join(", "));
      const told = notices.flatMap((each) => (each.notice === "conflict_stated" ? [[each.conflict, each.end]] : []));
      assert.deepEqual(told, [[conflict, { leg: 0, last: { day: ENDED.lastDay, exact: true, of: paper } }]]);
      assert.ok(!notices.some(({ notice }) => notice === "duty_ended"));

      const its = kept(made);
      assert.deepEqual(C.whatMoved(checksOf(w), its, null).causes, []);
      await w.done("ann", openToTeam, { documents: [paper], reason: "They let me." });
      await w.settle();
      assert.ok(C.whatMoved(checksOf(w), its, null).causes.includes("conflict_moved"));
      const again = (await judged(w, its)).faults.map(({ check }) => check);
      assert.ok(again.includes("contradiction_undisclosed"), again.join(", "));
    },
});
