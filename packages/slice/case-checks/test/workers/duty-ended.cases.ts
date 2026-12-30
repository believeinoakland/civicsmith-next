// What a case says of a cited duty whose law had ended before it fell due: by which of its documents that is shown, or that
// what shows it was left out; and what its owners are told.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { begun, ENDED, type OnDuty } from "./ended-duty.ts";
import { judged, kept, wants } from "./support.ts";
import { checksOf, world } from "./world.ts";

const NOTHING = { rules: [], evidence: [], suggestions: [], events: [], ends: [], others: false, othersAside: false };

/** What the case says of the duty's end, and of what it leaves out; what its owner is told of that; and its own faults of
 *  either kind. */
async function said(w: World, made: C.CaseComposed) {
  const whole = made.document ?? assert.fail(wants(made).join(", "));
  const { due, ended } = (whole.chain[0]?.legs[0] as OnDuty).occurrence;
  assert.equal(due, null);
  const { notices, faults } = await judged(w, made);
  return {
    ended,
    leftOut: whole.leftOut ?? NOTHING,
    told: notices.flatMap((one) => (one.notice === "duty_ended" ? [one] : [])),
    faults: faults.filter(({ check }) => ["left_out_inconsistent", "material_unlisted"].includes(check)),
  };
}

export const Cases = casesObject({
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a cited duty whose law had ended says so and on what day, and which document of the case shows it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question, code, compose } = await begun(w, null);
    const made = await compose();
    const shownIn = [made.document?.materials[0]?.sha256];
    assert.deepEqual(await said(w, made), {
      ended: { ...ENDED, shownIn },
      leftOut: NOTHING,
      told: [{ notice: "duty_ended", finding: question, leg: 0, ...ENDED, of: code, thing: null, stated: "shown" }],
      faults: [],
    });
  },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "what shows it is named as left out where the case doesn't carry it, and once that is gone the case stands no more":
    async (state, env) => {
      const w = world(state, env);
      const { document: paper } = await capture(w, "https://port.example.gov/repeal", "The code ends on November 15.");
      const { question, compose } = await begun(w, paper);
      const made = await compose();
      const { ended, leftOut, told, faults } = await said(w, made);
      assert.deepEqual([ended, faults], [{ ...ENDED, shownIn: [] }, []]);
      const { ends, ...rest } = leftOut;
      const [end] = ends;
      assert.deepEqual({ ...rest, ends: [] }, NOTHING);
      assert.deepEqual([ends.length, end?.finding, end?.leg], [1, findingKey(question), 0]);
      assert.ok(end?.thing.is === "document" && end.thing.title.includes("repeal") && end.thing.place === null);
      assert.deepEqual(told, [
        { notice: "duty_ended", finding: question, leg: 0, ...ENDED, of: paper, thing: end.thing, stated: "named" },
      ]);

      const of = kept(made);
      assert.ok(!JSON.stringify(of.pins).includes(ENDED.lastDay));
      assert.deepEqual(C.whatMoved(checksOf(w), of, null).causes, []);
      const again = (await judged(w, of)).faults.map(({ check }) => check);
      assert.ok(!again.includes("left_out_misstated") && !again.includes("finding_moved"), again.join(", "));
      const why = { ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." };
      await w.done("ann", expungeDocument, { document: paper, ...why } as never);
      await w.settle();
      const { causes, expunged } = C.whatMoved(checksOf(w), of, null);
      assert.deepEqual([causes.includes("left_out_changed"), expunged], [true, true]);
    },

  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a copy for review says only that something was left out, where nobody looked through the paper that shows the end":
    async (state, env) => {
      const w = world(state, env);
      const composer = composerOf(checksOf(w) as unknown as State);
      const made = await (await begun(w, null, true)).compose();
      const duty = ({ facts }: { readonly facts: { readonly chain: unknown } }) =>
        (facts.chain as readonly ChainFinding[] | null)?.[0]?.legs[0] as OnDuty | undefined;
      assert.equal(duty(made.evidence)?.occurrence.ended?.shownIn.length, 1);
      const { evidence } = value(await composer.compose(await w.as("ann"), made.asked.draft));
      const cut = duty(evidence)?.occurrence ?? assert.fail("the copy has no chain");
      assert.deepEqual([cut.due, "ended" in cut], [null, false]);
      assert.deepEqual(evidence.facts.leftOut, { ...NOTHING, others: true });
    },

  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "where its title has a name kept inside the case says only that something was left out, and its owner what that is":
    async (state, env) => {
      const w = world(state, env);
      const { document: paper } = await capture(w, "https://port.example.gov/tom-davis", "The code ends on that day.");
      const { question, compose } = await begun(w, paper);
      const cites = [{ to: "finding", question }];
      const told = { is: "by_title", title: "the head" };
      const people = [{ key: "a", name: "Tom Davis", basis: "act", beside: null, cites, told }];
      const its = { notice: "duty_ended", finding: question, leg: 0, ...ENDED, of: paper, thing: null };
      assert.deepEqual(await said(w, await compose({ people })), {
        ended: undefined,
        leftOut: { ...NOTHING, others: true },
        told: [{ ...its, stated: "others" }],
        faults: [],
      });
    },
});
