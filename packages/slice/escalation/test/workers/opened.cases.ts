// What a reader is shown whom a published case alone lets in, and what a member is shown of actions before they open one.
import assert from "node:assert/strict";
import { recordKnownThrough } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, project } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { aboveOf } from "@civicsmith/world-actions";
import {
  attachAction,
  beforeEscalating,
  ESCALATION_PACKAGE,
  escalationHistory,
  escalations,
  readEscalation,
  takeUpEscalation,
} from "../../contract.ts";
import { answered, attached, attaching, dated, recorded, started } from "./actions.ts";
import { breach, judgedAnew, open, WHY } from "./breaches.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "whom a published case lets in may look, is told that what tells of a source is withheld, and does nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w, MINE);
    const notice = await started(w, one, { project: MINE });
    const letter = await recorded(w, notice, "sent", "2026-12-01");
    const reply = await recorded(w, notice, "received", "2026-12-02");
    let at = await answered(w, await open(w, one.determination), "notification");
    at = await answered(w, await attached(w, at, notice), "clock");
    const { escalation } = at;
    const theirs = async () => (await w.done("dee", readEscalation, { escalation })).escalation;
    assert.equal(await w.refused("dee", readEscalation, { escalation }), "escalation_unknown");

    const { opened, tells } = aboveOf(w);
    opened.set(MINE, "team");
    const whole = await theirs();
    assert.deepEqual([whole.why.words, whole.unjudged, whole.withheld], [WHY.words, [reply], false]);
    assert.notEqual(await w.refused("dee", takeUpEscalation, { escalation }), "accepted");
    assert.notEqual(await w.refused("dee", attachAction, attaching(whole, notice)), "accepted");
    assert.deepEqual(await w.items("dee", ESCALATION_PACKAGE), []);
    assert.equal((await w.items("ann", ESCALATION_PACKAGE)).length, 1);

    tells.add(at.why.act);
    const words = (await theirs()).why;
    assert.deepEqual([words.words, words.gone], [null, "source"]);
    tells.add(reply);
    const less = await theirs();
    assert.deepEqual([less.unjudged, less.withheld, less.edges[0]?.met], [[], true, false]);
    tells.add(notice);
    assert.deepEqual([(await theirs()).attached, (await theirs()).withheld], [[], true]);
    for (const id of [notice, letter, reply]) assert.ok(!JSON.stringify(await theirs()).includes(id));
    assert.equal((await w.done("ann", readEscalation, { escalation })).escalation.withheld, false);

    // A date that met a stage is kept from them as well, in what was done too.
    const other = await breach(w, MINE);
    let next = await answered(w, await open(w, other.determination), "notification");
    const pressed = await started(w, other, { project: MINE });
    await recorded(w, pressed, "sent", "2026-12-01");
    const passed = await dated(w, pressed, "2026-12-10");
    next = await answered(w, await attached(w, next, pressed), "clock");
    await answered(w, next, "response_evaluation");
    tells.add(passed);
    const met = async (who: "ann" | "dee") => {
      const asked = { escalation: next.escalation, after: null, limit: 1 };
      return (await w.done(who, escalationHistory, asked)).items.map(({ metBy, withheld }) => [metBy, withheld]);
    };
    assert.deepEqual([await met("ann"), await met("dee")], [[[[{ clock: passed }], false]], [[[], true]]]);

    w.here.projects.set(MINE, project(["ann"], [], { hidden: true, counsel: true }));
    assert.equal(await w.refused("dee", readEscalation, { escalation }), "escalation_unknown");
    const all = { project: null, determination: null, stage: null, state: null, after: null, limit: 9 };
    assert.deepEqual((await w.done("dee", escalations, all)).items, []);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "whoever is shown a breach is told what went of what a norm of it rests on, though a later determination leaves that norm out":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const { document: letter } = await bring(w, "To the league: your circular says that the rule stands.");
      const one = await breach(w, MINE);
      const source = { document: letter, extent: paragraph(0) };
      const known = { norm: one.norm, through: "2024-12-31", source, reason: "It says so." };
      await w.done("ann", recordKnownThrough, known);
      const before = async (determination: string, who: "ann" | "dee" = "ann") =>
        (await w.done(who, beforeEscalating, { determination })).facts?.removed;
      const { escalation } = await open(w, one.determination);
      const page = async (who: "ann" | "dee" = "ann") =>
        (await w.done(who, readEscalation, { escalation })).escalation.removed;
      assert.deepEqual([await before(one.determination), await page()], [[], []]);

      const note = [await passageGone(w, letter)];
      assert.deepEqual([await before(one.determination), await page()], [note, note]);
      const { opened, tells } = aboveOf(w);
      opened.set(MINE, "team");
      assert.deepEqual([await before(one.determination, "dee"), await page("dee")], [note, note]);
      tells.add(letter);
      assert.deepEqual([await before(one.determination, "dee"), await page("dee")], [[], []]);

      // Nothing shows the norm that is left out kept, so it is pursued still; the new determination is of the other alone.
      const later = await judgedAnew(w, one, { vote: "noncompliant" });
      assert.deepEqual([await before(later), await page()], [[], note]);
    },

  // canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
  // canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
  "before opening one, a member is shown when each action on the breach was first sent and which of its dates passed, of those they may see":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const planned = await started(w, one);
      const notice = await started(w, one);
      await recorded(w, notice, "sent", "2026-12-05");
      const first = await recorded(w, notice, "sent", "2026-12-01");
      const passed = await dated(w, notice, "2026-12-10");
      await dated(w, notice, "2026-12-30");
      const hidden = await started(w, one, { project: MINE });
      await recorded(w, hidden, "sent", "2026-12-01");
      const facts = async (who: "ann" | "bo") => {
        const { facts } = await w.done(who, beforeEscalating, { determination: one.determination });
        assert.equal(facts?.withheld, false);
        return new Map(facts.actions.map(({ action, sent, passed }) => [String(action), [sent, passed]]));
      };
      const theirs = await facts("bo");
      assert.deepEqual(
        [theirs.get(planned), theirs.get(notice)],
        [
          [null, []],
          [first, [passed]],
        ],
      );
      assert.deepEqual([theirs.has(hidden), (await facts("ann")).has(hidden)], [false, true]);
    },
});
