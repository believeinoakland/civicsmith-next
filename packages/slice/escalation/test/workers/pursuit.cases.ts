import assert from "node:assert/strict";
import { endCure, linkCure } from "@civicsmith/slice-breach-effects";
import { readDetermination } from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { canceled } from "@civicsmith/world-determinations/cases";
import {
  beforeEscalating,
  changePursuit,
  type EscalationShown,
  type EscalationState,
  endEscalation,
  escalations,
  openEscalation,
  type PursuitChange,
  readEscalation,
  takeUpEscalation,
  whetherEscalated,
} from "../../contract.ts";
import {
  breach,
  change,
  changed,
  cured,
  ended,
  ending,
  type Finds,
  harmless,
  judgedAnew,
  laterAct,
  open,
  WHY,
} from "./breaches.ts";
import { world } from "./world.ts";

const CHANGES: readonly PursuitChange[] = ["suspend", "resume", "stop", "reopen"];
/** Where each change is legal, and what a member is told of any other. */
const LEGAL: Readonly<Record<EscalationState, readonly PursuitChange[]>> = {
  open: ["suspend", "stop"],
  suspended: ["resume", "stop"],
  stopped: ["reopen"],
  ended: [],
};
async function onlyLegal(w: World, one: EscalationShown, state: EscalationState) {
  assert.equal(one.state, state);
  for (const to of CHANGES)
    if (!LEGAL[state].includes(to)) {
      const code = to === "stop" ? "escalation_over" : "pursuit_not_so";
      assert.equal(await w.refused("ann", changePursuit, change(one, to)), code, `${to} from ${state}`);
    }
}
const all = { project: null, determination: null, stage: null, state: null, after: null, limit: 20 };

export const Cases = casesObject({
  // canon:c9dcdt — State and its transitions are legal for the type
  // canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
  // canon:kx7enk — An escalation can end with "no breach", which says who judged anew, when and why
  "an escalation stands as its table says, and ends for good with who judged anew that there was no breach": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const first = await open(w, one.determination);
    await onlyLegal(w, first, "open");
    const waiting = await changed(w, first, "suspend");
    await onlyLegal(w, waiting, "suspended");
    assert.equal(await w.refused("ann", changePursuit, change(first, "stop")), "escalation_moved");
    const stopped = await changed(w, await changed(w, await changed(w, waiting, "resume"), "suspend"), "stop");
    await onlyLegal(w, stopped, "stopped");
    assert.equal(await w.refused("ann", endEscalation, ending(stopped, "no_breach")), "escalation_over");
    assert.equal(await w.refused("ann", takeUpEscalation, { escalation: stopped.escalation }), "escalation_over");
    // While it is stopped another may be opened, and then this one isn't reopened.
    const second = await open(w, one.determination);
    assert.equal(await w.refused("ann", changePursuit, change(stopped, "reopen")), "already_escalated");
    await changed(w, second, "stop");
    const again = await changed(w, stopped, "reopen");
    assert.equal(again.stage, "documentation");
    const anew = await judgedAnew(w, one, { publish: "compliant", vote: "compliant" }, "bo");
    const over = await ended(w, await changed(w, again, "suspend"), "no_breach");
    await onlyLegal(w, over, "ended");
    assert.equal(await w.refused("ann", endEscalation, ending(over, "restored")), "escalation_over");
    assert.deepEqual([over.ended, over.exit, over.judgedAnew?.determination], ["no_breach", null, anew]);
    assert.deepEqual([over.judgedAnew?.by, over.judgedAnew?.why.words], ["bo", "We looked again."]);
  },

  // canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
  // canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
  "an escalation goes on with each determination that takes the last one's place, and ends only once every norm it pursues is shown complied with":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      let last = one.determination;
      const { escalation } = await open(w, last);
      const now = async () => (await w.done("ann", readEscalation, { escalation })).escalation;
      const refusals = async () => {
        const read = await now();
        const asked = async (as: "restored" | "no_breach") => {
          const answer = await w.ask("ann", endEscalation, ending(read, as));
          assert.ok(!answer.ok);
          const at = [...(answer.items ?? [])].map((norm) => (String(norm) === one.norm ? "publish" : "vote"));
          return [answer.code, ...at.sort()];
        };
        return { read, restored: await asked("restored"), noBreach: await asked("no_breach") };
      };
      const lines: readonly (readonly [Finds, readonly string[], readonly string[]])[] = [
        [{ publish: "noncompliant", vote: "noncompliant" }, ["publish", "vote"], ["noncompliant", "noncompliant"]],
        [{ publish: "noncompliant", vote: "compliant" }, ["publish"], ["noncompliant", "compliant"]],
        // One that the last determination leaves out is pursued still, and reads as the evidence has it.
        [{ vote: "compliant" }, ["publish"], ["compliant", "not_judged"]],
        [{ publish: "unclear", vote: "compliant" }, ["publish"], ["unclear", "compliant"]],
      ];
      for (const [finds, open_, reads] of lines) {
        last = await judgedAnew(w, one, finds, "ann", last);
        const { read, restored, noBreach } = await refusals();
        assert.deepEqual([read.determination, read.state], [last, "open"]);
        assert.deepEqual(restored, ["compliance_not_restored", ...open_]);
        assert.deepEqual(noBreach, ["breach_not_cleared", ...open_]);
        assert.deepEqual(read.exit?.norms.map(({ now }) => now).sort(), [...reads].sort());
      }
      // Complied with now: to end as restored, what the breach did is asked for still.
      last = await judgedAnew(w, one, { publish: "compliant", vote: "compliant" }, "ann", last);
      const kept = await now();
      const unsettled = await w.ask("ann", endEscalation, ending(kept, "restored"));
      assert.ok(!unsettled.ok);
      assert.deepEqual([unsettled.code, unsettled.facts?.[0]?.code], ["consequences_not_addressed", "none_recorded"]);
      const shown = { shownBy: "determination", determination: last };
      assert.deepEqual(
        kept.exit?.norms.map(({ restoredBy }) => restoredBy),
        [shown, shown],
      );
      // The evidence shows no breach, so it ends as that, and nothing is asked of what one did.
      const over = await ended(w, kept, "no_breach");
      assert.equal(over.judgedAnew?.determination, last);
      // What takes its place then is a new breach, and changes nothing of the one that ended.
      const next = await judgedAnew(w, one, { publish: "noncompliant" }, "ann", last);
      const { items } = await w.done("ann", escalations, { ...all, determination: next });
      assert.deepEqual(
        items.map(({ determination, ended }) => [determination, ended]),
        [[last, "no_breach"]],
      );
      assert.equal((await open(w, next)).determination, next);
    },

  // canon:vs0tsj — Compliance is restored by a cure: a later act determined compliant and linked by a member as the cure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a cure from before the opening restores what it cures, to whoever may see it, and to nobody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const { determination } = one;
    const later = await laterAct(w, one, MINE);
    const { document, piece: undone } = await canceled(w, { on: "2026-08-04", by: one.office });
    await limit(w, document, [DUES]);
    const undoing = { breach: determination, norm: one.vote, portion: null, cure: { undone }, why: null };
    const cures = [await cured(w, determination, one.norm, later), (await w.done("ann", linkCure, undoing)).cure.cure];
    const facts = async (who: "ann" | "bo") => (await w.done(who, beforeEscalating, { determination })).facts;
    assert.deepEqual((await facts("ann"))?.cures.map(({ cure }) => cure).sort(), [...cures].sort());
    const outside = await facts("bo");
    assert.deepEqual([outside?.cures, outside?.withheld, outside?.norms.length], [[], false, 2]);
    await open(w, determination);
    await harmless(w, determination, one.norm);
    const { items } = await w.done("bo", escalations, all);
    const { escalation } = items[0] as (typeof items)[number];
    const theirs = (await w.done("bo", takeUpEscalation, { escalation })).escalation;
    assert.deepEqual([theirs.with, theirs.withheld], ["bo", false]);
    assert.deepEqual(
      theirs.exit?.norms.map(({ restoredBy }) => restoredBy),
      [null, null],
    );
    assert.equal(await w.refused("bo", endEscalation, ending(theirs, "restored")), "compliance_not_restored");
    assert.equal(await w.refused("ann", endEscalation, ending(theirs, "no_breach")), "breach_not_cleared");
    const over = await ended(w, theirs, "restored");
    assert.deepEqual(
      new Set(over.exit?.norms.map(({ restoredBy }) => restoredBy?.determination)),
      new Set([later, null]),
    );
    // Whoever may not see what cured it, the later act or the office's paper, is shown nothing as restoring it, and isn't told that anything is withheld.
    const read = (await w.done("bo", readEscalation, { escalation })).escalation;
    assert.deepEqual(
      [read.exit?.norms.map(({ restoredBy }) => restoredBy), read.withheld, read.ended],
      [[null, null], false, "restored"],
    );
    // What is undone later changes nothing of it, and a breach that ended isn't escalated again.
    await w.done("ann", endCure, { cure: cures[0] as string, why: WHY });
    assert.equal(await w.refused("ann", openEscalation, { determination, reason: WHY }), "breach_ended");
    assert.equal((await w.done("ann", escalations, all)).items[0]?.ended, "restored");
    assert.equal((await w.done("bo", whetherEscalated, { determination })).stands, "escalated");
  },

  // canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
  "a norm that can't be told any more is pursued before that is noted": async (state, env) => {
    const w = world(state, env);
    const one = await breach(w);
    const determination = await judgedAnew(w, one, { publish: "noncompliant", vote: "noncompliant" });
    const { escalation } = await open(w, determination);
    const { norms } = (await w.done("ann", readDetermination, { determination })).determination;
    const over = norms[0]?.answers.find(({ question }) => question === "over_limit");
    const contract = String(over?.laid[0]?.documents[0]?.document);
    // The contract counts here no more, and nothing noted it yet.
    await limit(w, contract, [DUES]);
    const now = (await w.done("ann", readEscalation, { escalation })).escalation;
    assert.deepEqual(
      now.exit?.norms.map((norm) => norm.now),
      ["unclear", "unclear"],
    );
    assert.equal(await w.refused("ann", endEscalation, ending(now, "no_breach")), "breach_not_cleared");
    assert.equal(await w.refused("ann", endEscalation, ending(now, "restored")), "compliance_not_restored");
  },
});
