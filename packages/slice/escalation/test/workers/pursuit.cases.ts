import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { endCure } from "@civicsmith/slice-breach-effects";
import { readDetermination } from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, MINE, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import {
  answerStage,
  beforeEscalating,
  changePursuit,
  declineToEscalate,
  ESCALATION_PACKAGE,
  type EscalationShown,
  type EscalationState,
  endEscalation,
  escalationHistory,
  escalations,
  escalationTimeline,
  openEscalation,
  type PursuitChange,
  readEscalation,
  takeUpEscalation,
  whetherEscalated,
} from "../../contract.ts";
import { answering } from "./actions.ts";
import {
  breach,
  change,
  changed,
  cured,
  did,
  ended,
  ending,
  type Finds,
  harmless,
  judgedAnew,
  laterAct,
  open,
  undone,
  WHY,
} from "./breaches.ts";
import { escalationsOf, world } from "./world.ts";

const UNTOLD = ["undetermined", "undetermined"];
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
  // canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
  "an escalation stands as its table says, and ends for good with what showed that there was no breach, and since when":
    async (state, env) => {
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
      await w.pass(1000);
      const cleared = w.clock.now();
      const anew = await judgedAnew(w, one, { publish: "compliant", vote: "compliant" }, "bo");
      await w.pass(DAY);
      const over = await ended(w, await changed(w, again, "suspend"), "no_breach");
      await onlyLegal(w, over, "ended");
      assert.equal(await w.refused("ann", endEscalation, ending(over, "restored")), "escalation_over");
      assert.deepEqual([over.ended, over.determination, over.exit.consequences], ["no_breach", anew, null]);
      assert.deepEqual([over.endedBy?.by, over.endedBy?.why.words, over.exit.mayEnd], ["ann", "It is over.", null]);
      for (const { now, settled } of over.exit.norms) {
        assert.ok(settled !== null && "noBreach" in settled);
        const { reads, since, changes } = settled.noBreach;
        assert.deepEqual([now, reads, changes.at(-1)?.outcome], ["followed", "followed", "not_followed"]);
        assert.equal(since, changes[0]?.until);
        assert.ok(Date.parse(since) >= cleared && Date.parse(since) < w.clock.now() - DAY + 1000);
        assert.ok(
          changes.every(({ moved, by }) => moved === "answer" && by.some(({ documents }) => documents.length > 0)),
        );
      }
      assert.deepEqual(new Set(over.pursues.map(({ norm }) => norm)), new Set([one.norm, one.vote]));
    },

  // canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  "an escalation goes on with each determination that takes the last one's place, and ends only as the evidence allows of every norm it pursues":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      let last = one.determination;
      const { escalation } = await open(w, last);
      const now = async () => (await w.done("ann", readEscalation, { escalation })).escalation;
      const refusals = async (only: "restored" | null = null) => {
        const read = await now();
        const asked = async (as: "restored" | "no_breach") => {
          const answer = await w.ask("ann", endEscalation, ending(read, as));
          assert.ok(!answer.ok);
          const at = [...(answer.items ?? [])].map((norm) => (String(norm) === one.norm ? "publish" : "vote"));
          return [answer.code, ...at.sort(), ...(answer.facts ?? []).map(({ code }) => code)];
        };
        return { read, restored: await asked("restored"), noBreach: only === null ? await asked("no_breach") : null };
      };
      const lines: readonly (readonly [Finds, readonly string[], readonly string[]])[] = [
        [{ publish: "noncompliant", vote: "noncompliant" }, ["publish", "vote"], ["not_followed", "not_followed"]],
        [{ publish: "noncompliant", vote: "compliant" }, ["publish"], ["not_followed", "followed"]],
        // One that the last determination leaves out is pursued still, and reads as the evidence has it.
        [{ vote: "compliant" }, ["publish"], ["not_followed", "followed"]],
        [{ publish: "unclear" }, ["publish"], ["undetermined", "followed"]],
      ];
      for (const [finds, open_, reads] of lines) {
        last = await judgedAnew(w, one, finds, "ann", last);
        const { read, restored, noBreach } = await refusals();
        assert.deepEqual([read.determination, read.state], [last, "open"]);
        assert.deepEqual(restored, ["compliance_not_restored", ...open_]);
        assert.deepEqual(noBreach, ["breach_not_cleared", ...open_]);
        assert.deepEqual([read.exit.norms.map(({ now }) => now).sort(), read.exit.mayEnd], [[...reads].sort(), null]);
        assert.equal(read.pursues.length, 2);
        // Nothing is left to press while no rule reads as not followed.
        const pressed = reads.includes("not_followed");
        assert.deepEqual([read.edges[0]?.met, read.breach], [pressed, pressed ? "live" : "none_shown"]);
      }
      // The evidence shows no breach, so it ends as that and in no other way, and nothing is asked of what one did.
      last = await judgedAnew(w, one, { publish: "compliant", vote: "compliant" }, "ann", last);
      const { read, restored } = await refusals("restored");
      assert.deepEqual([restored, read.exit.mayEnd], [["compliance_not_restored", "no_breach"], "no_breach"]);
      // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
      for (const { part, settled } of read.exit.norms) {
        assert.ok(part !== null && settled !== null && "noBreach" in settled);
        const { part: on, changes } = settled.noBreach;
        assert.deepEqual([on, ...new Set(changes.map((one) => one.part?.key))], [part, part.key]);
      }
      // As where a corrected list asks about another part: that a rule was followed there shows no "no breach" on the one
      // that was broken, whether or not its history has that yet.
      const other = JSON.stringify({ key: "another", speaksOf: "another part", notLookedAt: ["the rest"] });
      for (const [kept, outcome] of [
        ["answers_outcome_had", "not_followed"],
        ["answers_noted", "followed"],
      ] as const) {
        const [at] = state.storage.sql.exec<{ name: string }>(
          `SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%${kept}'`,
        );
        const rows = [
          ...state.storage.sql.exec(`SELECT rowid AS n, part FROM "${at?.name}" WHERE outcome = '${outcome}'`),
        ];
        assert.ok(rows.length > 0);
        state.storage.sql.exec(`UPDATE "${at?.name}" SET part = ? WHERE outcome = '${outcome}'`, other);
        const { read: elsewhere, noBreach } = await refusals();
        assert.deepEqual(
          elsewhere.exit.norms.map((one) => [one.now, one.settled]),
          read.exit.norms.map(() => ["followed", null]),
          kept,
        );
        assert.deepEqual(
          [elsewhere.exit.mayEnd, elsewhere.breach, noBreach?.[0]],
          [null, "none_shown", "breach_not_cleared"],
        );
        for (const { n, part } of rows)
          state.storage.sql.exec(`UPDATE "${at?.name}" SET part = ? WHERE rowid = ?`, part as string, n as number);
      }
      assert.deepEqual((await now()).exit, read.exit);
      await ended(w, read, "no_breach");
      // What takes its place then is a new breach, and changes nothing of the one that ended.
      const next = await judgedAnew(w, one, { publish: "noncompliant" }, "ann", last);
      const { items } = await w.done("ann", escalations, { ...all, determination: next });
      assert.deepEqual(
        items.map(({ determination, ended }) => [determination, ended]),
        [[last, "no_breach"]],
      );
      assert.equal((await open(w, next)).determination, next);
    },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a cure of either kind, one from before the opening too, settles what it cures and is told by its kind, to whoever may see it and to nobody else":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const { determination } = one;
      const later = await laterAct(w, one, MINE);
      const { document, piece, cure } = await undone(w, one, one.vote);
      await limit(w, document, [DUES]);
      const cures = [await cured(w, determination, one.norm, later), cure];
      const facts = async (who: "ann" | "bo") => (await w.done(who, beforeEscalating, { determination })).facts;
      assert.deepEqual((await facts("ann"))?.cures.map((each) => each.cure).sort(), [...cures].sort());
      const outside = await facts("bo");
      assert.deepEqual([outside?.cures, outside?.withheld, outside?.norms.length], [[], false, 2]);
      const mine = await open(w, determination);
      assert.equal(mine.exit.mayEnd, null);
      // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
      const parts = (
        norms: readonly { readonly norm: string; readonly part: { readonly key: string } | null }[] = [],
      ) => norms.map(({ norm, part }) => `${norm} ${part?.key}`).sort();
      assert.deepEqual(parts(outside?.norms), parts(mine.exit.norms));
      const early = await w.ask("ann", endEscalation, ending(mine, "restored"));
      assert.ok(!early.ok);
      assert.deepEqual([early.code, early.facts?.[0]?.code], ["consequences_not_addressed", "none_recorded"]);
      await harmless(w, determination, one.norm);
      const { items } = await w.done("bo", escalations, all);
      const { escalation } = items[0] as (typeof items)[number];
      const theirs = (await w.done("bo", takeUpEscalation, { escalation })).escalation;
      assert.deepEqual([theirs.with, theirs.withheld, theirs.exit.mayEnd], ["bo", false, null]);
      const settled = ({ exit }: EscalationShown) =>
        new Map(exit.norms.map((each) => [String(each.norm), each.settled]));
      assert.deepEqual([...settled(theirs).values()], [null, null]);
      assert.equal(await w.refused("bo", endEscalation, ending(theirs, "restored")), "compliance_not_restored");
      assert.equal(await w.refused("ann", endEscalation, ending(theirs, "no_breach")), "breach_not_cleared");
      const over = await ended(w, theirs, "restored");
      const on = over.exit.norms[0]?.part;
      assert.equal(on?.key, "approval");
      assert.deepEqual(
        [settled(over).get(one.norm), settled(over).get(one.vote)],
        [
          { cured: { cure: cures[0], part: on, by: { followed: later } } },
          { cured: { cure, part: on, by: { undone: piece, on: "2026-08-04" } } },
        ],
      );
      assert.deepEqual([over.exit.consequences, over.breach], ["addressed", "live"]);
      // Whoever may not see what cured it, the later act or the office's paper, is shown nothing as settling it, and isn't
      // told that anything is withheld.
      const read = (await w.done("bo", readEscalation, { escalation })).escalation;
      assert.deepEqual([[...settled(read).values()], read.withheld, read.ended], [[null, null], false, "restored"]);
      // What is undone later changes nothing of it, and a breach that ended isn't escalated again.
      await w.done("ann", endCure, { cure: cures[0] as string, why: WHY });
      assert.equal(await w.refused("ann", openEscalation, { determination, reason: WHY }), "breach_ended");
      const { ended: how } = (await w.done("ann", escalations, all)).items[0] ?? assert.fail();
      assert.equal(how, "restored");
      assert.equal((await w.done("bo", whetherEscalated, { determination })).stands, "escalated");
    },

  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  // canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed, or when there was no breach after all
  "where one rule was never broken and another put right it ends as restored, once what was recorded for the first is settled":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const harm = await did(w, one.determination, one.vote);
      const { escalation } = await open(w, one.determination);
      const { cure } = await undone(w, one, one.vote);
      const { cure: other } = await undone(w, one, one.norm);
      await harmless(w, one.determination, one.norm);
      const last = await judgedAnew(w, one, { publish: "noncompliant", vote: "compliant" });
      const now = async () => (await w.done("ann", readEscalation, { escalation })).escalation;
      const read = await now();
      const by = new Map(read.exit.norms.map((each) => [String(each.norm), each.settled]));
      const [first, second] = [by.get(one.norm), by.get(one.vote)];
      // The cure of what the evidence cleared settles nothing by itself: there was no breach to put right.
      assert.ok(first && "cured" in first && first.cured.cure === other && second && "noBreach" in second);
      assert.ok(!JSON.stringify(read.exit).includes(cure));
      assert.deepEqual([read.exit.consequences, read.exit.mayEnd], ["not_addressed", null]);
      assert.equal(await w.refused("ann", endEscalation, ending(read, "restored")), "consequences_not_addressed");
      await harmless(w, last, one.vote, "ann", harm);
      assert.equal((await now()).exit.mayEnd, "restored");
      assert.equal((await ended(w, await now(), "restored")).ended, "restored");
    },

  // canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
  "a rule that had read as not followed only before the opening is not pursued, and holds up no ending": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    await did(w, one.determination, one.vote);
    const last = await judgedAnew(w, one, { publish: "noncompliant", vote: "unclear" });
    await w.pass(1000);
    const at = await open(w, last);
    assert.deepEqual(
      at.pursues.map(({ norm }) => norm),
      [one.norm],
    );
    await undone(w, one, one.norm, last);
    await harmless(w, last, one.norm);
    const read = (await w.done("ann", readEscalation, { escalation: at.escalation })).escalation;
    assert.deepEqual([read.exit.norms.length, read.exit.consequences, read.exit.mayEnd], [1, "addressed", "restored"]);
    // Nothing ends one that is stopped, so no ending is shown for it.
    const stopped = await changed(w, read, "stop");
    assert.equal(stopped.exit.mayEnd, null);
    await ended(w, await changed(w, stopped, "reopen"), "restored");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
  // canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
  "whoever isn't told how a rule reads is told and refused the same, whether it is pursued, cleared or neither": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    /** An escalation of which a rule was cleared, before the opening or after it, one paper of whose history is then
     *  kept from bo. */
    const cleared = async (when: "before" | "after") => {
      const one = await breach(w);
      let last = one.determination;
      // For a while other minutes had shown that it was voted on.
      const anew = async () => {
        for (const vote of ["compliant", "noncompliant", "compliant"] as const)
          last = await judgedAnew(w, one, { publish: "noncompliant", vote }, "ann", last);
      };
      if (when === "before") await anew();
      await w.pass(1000);
      const { escalation } = await open(w, last);
      if (when === "after") await anew();
      const { norms } = (await w.done("ann", readDetermination, { determination: last })).determination;
      const vote = norms.find(({ norm }) => norm === one.vote);
      const left = vote?.answers.flatMap((each) => each.leftOut) ?? [];
      const papers = left.flatMap(({ what }) => ("laid" in what ? what.laid.documents : []));
      const paper = papers.find((each) => each.as === "confirmed_minutes")?.document;
      const theirs = (await w.done("bo", takeUpEscalation, { escalation })).escalation;
      assert.equal(theirs.withheld, false);
      const items = async () =>
        (await w.items("ann", ESCALATION_PACKAGE)).find(({ subject }) => subject.id === escalation)?.addressed;
      assert.deepEqual(await items(), [{ to: "member", member: "bo" }]);
      await limit(w, paper ?? "", [DUES]);
      // It asks whoever may see what it rests on, and bo of nothing.
      assert.deepEqual(await items(), [{ to: "member", member: "ann" }]);
      assert.ok((await w.items("bo", ESCALATION_PACKAGE)).every(({ subject }) => subject.id !== escalation));
      const read = (await w.done("bo", readEscalation, { escalation })).escalation;
      const refused = [
        await w.refused("bo", endEscalation, ending(read, "restored")),
        await w.refused("bo", endEscalation, ending(read, "no_breach")),
        await w.refused("bo", answerStage, answering(read, "notification")),
        await w.refused("bo", openEscalation, { determination: last, reason: WHY }),
        await w.refused("bo", declineToEscalate, { determination: last, reason: WHY }),
      ];
      const before = await w.done("bo", beforeEscalating, { determination: last });
      const whole = (await w.done("ann", readEscalation, { escalation })).escalation;
      assert.deepEqual([whole.pursues.length, whole.withheld], [when === "after" ? 2 : 1, false]);
      const { breach: how, pursues, exit, edges, withheld } = read;
      const told = { how, pursues, exit, edges, withheld, refused, before };
      return { one, escalation, last, read, told: JSON.stringify(told).replaceAll(last, "it") };
    };
    const [first, second] = [await cleared("before"), await cleared("after")];
    assert.equal(first.told, second.told.replaceAll(second.one.norm, first.one.norm));
    const { how, refused, before, withheld, pursues, edges } = JSON.parse(first.told);
    assert.deepEqual(
      [how, withheld, pursues.length, edges[0].met, before],
      [null, true, 1, false, { refusedFor: ["breach_withheld", "already_escalated"], facts: null }],
    );
    const same = "breach_withheld";
    assert.deepEqual(refused, [same, same, "stage_not_proposed", same, same]);

    // Whoever sees all of it goes on; and of which ending it was bo is told nothing, on the page, the lists or the lane.
    const { escalation, one, last } = second;
    await undone(w, one, one.norm, last);
    await harmless(w, last, one.norm);
    await ended(w, (await w.done("ann", readEscalation, { escalation })).escalation, "restored");
    const page = (await w.done("bo", readEscalation, { escalation })).escalation;
    assert.deepEqual(
      [page.state, page.ended, page.exit.consequences, page.withheld],
      ["ended", null, "undetermined", true],
    );
    const [last_] = (await w.done("bo", escalationHistory, { escalation, after: null, limit: 1 })).items;
    assert.deepEqual([last_?.did, last_?.ending, last_?.withheld], ["ended", null, true]);
    const lane = escalationTimeline(escalationsOf(w))(await w.as("bo"), {
      over: [one.event as never],
      from: null,
      to: null,
    });
    assert.ok(lane.ok);
    assert.ok(lane.value.some(({ kind }) => kind === "ended") && lane.value.every(({ kind }) => kind !== "restored"));
    // One stopped is reopened by nobody who isn't told.
    const stopped = await changed(w, first.read, "stop", "bo");
    assert.equal(await w.refused("bo", changePursuit, change(stopped, "reopen")), "breach_withheld");
  },

  // canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  "a norm that can't be told any more is pursued before that is noted": async (state, env) => {
    const w = world(state, env);
    const one = await breach(w);
    const { escalation } = await open(w, one.determination);
    const { norms } = (await w.done("ann", readDetermination, { determination: one.determination })).determination;
    const over = norms[0]?.answers.find(({ question }) => question === "over_limit");
    // The contract counts here no more, and nothing noted it yet.
    await limit(w, String(over?.laid[0]?.documents[0]?.document), [DUES]);
    const now = (await w.done("ann", readEscalation, { escalation })).escalation;
    assert.deepEqual([now.pursues.length, now.exit.norms.map((norm) => norm.now)], [2, UNTOLD]);
    assert.equal(await w.refused("ann", endEscalation, ending(now, "no_breach")), "breach_not_cleared");
    assert.equal(await w.refused("ann", endEscalation, ending(now, "restored")), "compliance_not_restored");
  },

  // canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  "a rule broken, undetermined and broken again as one is opened is pursued still, whatever it reads before that is noted":
    async (state, env) => {
      const w = world(state, env);
      const one = await breach(w);
      const { determination } = one;
      const { norms } = (await w.done("ann", readDetermination, { determination })).determination;
      const over = norms[0]?.answers.find(({ question }) => question === "over_limit");
      // Both rules turn on the contract, which for a while counted here no more; nothing noted that it does again.
      const document = String(over?.laid[0]?.documents[0]?.document);
      await limit(w, document, [DUES]);
      await w.pass(DAY);
      await w.done("ann", openToTeam, { documents: [document], reason: "It is no secret." });
      const { escalation, pursues } = await open(w, determination);
      assert.equal(pursues.length, 2);
      await limit(w, document, [DUES]);
      const read = async () => (await w.done("ann", readEscalation, { escalation })).escalation;
      const now = await read();
      assert.deepEqual([now.pursues, now.exit.norms.map((norm) => norm.now)], [pursues, UNTOLD]);
      await w.pass(DAY);
      assert.deepEqual((await read()).pursues, pursues);
    },
});
