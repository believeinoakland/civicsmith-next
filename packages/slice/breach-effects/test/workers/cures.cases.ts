// What a later act cured: what may be linked as a cure, whether it stands, to whom it shows, and what it restores.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { newDraftId } from "@civicsmith/kernel-work";
import { DETERMINATIONS_PACKAGE, determinationsChangedAfter } from "@civicsmith/slice-determinations";
import {
  askForDate,
  attest,
  chooseGoverning,
  correctParticipant,
  mergeEvents,
  readEvent,
  relateEvents,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { adopts, canceled, judged, officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import {
  BREACH_EFFECTS_PACKAGE,
  breachEnded,
  consequencesOf,
  endCure,
  linkCure,
  outcomeStands,
  recordConsequence,
  reviseConsequence,
  stateAddressed,
} from "../../contract.ts";
import { curesPart, isCleared } from "../../src/line.ts";
import { begun, day, entity, event, partOf, placed, recorded, says, seenBy } from "./support.ts";
import { breachEffectsOf, determinationsOf, world } from "./world.ts";

/** A breach, and what a later act of the same office is determined by. */
async function broken(w: World) {
  const all = await begun(w);
  const id = await judged(w, all.of, "noncompliant");
  const later = await event(w, day("2026-09-10"));
  const complies = { ...all.of, event: later };
  return { ...all, id, later, complies };
}
const linking = (its: { readonly norm: string }, breach: string, by: string) =>
  ({ breach, norm: its.norm, portion: null, cure: { by }, why: says("The vote was held.") }) as const;
const undoing = (its: { readonly norm: string }, breach: string, undone: { document: string; address: string }) =>
  ({ breach, norm: its.norm, portion: null, cure: { undone }, why: null }) as const;
/** Has a paper that is limited to a project of ann's attest an event on another day. */
async function attested(w: World, its: string, on: string): Promise<string> {
  const { document } = await bring(w, `It was signed on ${on}.`);
  await limit(w, document, [DUES]);
  const passage = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", askForDate, { passage, kind: "meeting", value: day(on), method: "read" } as never);
  const attestation = { datedFact: id, passage };
  const { attestations } = await w.done("ann", attest, { event: its, attestation } as never);
  return attestations.find(({ by }) => "datedFact" in by && by.datedFact === id)?.id ?? "";
}
/** What settles each norm of a determination. */
const restoredBy = async (w: World, id: string, who: Who = "ann") => {
  const { norms } = await seenBy(w, id);
  return breachEnded(breachEffectsOf(w), await w.as(who), id as never, norms)?.restored.map(({ by }) => by);
};
const cures = async (w: World, id: string, who: Who = "ann") =>
  (await seenBy(w, id, who)).curedBy.map(({ cure, stands }) => [cure, stands]);

export const Cases = casesObject({
  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a cure is a later act of the same office that complied with the norm, and no other": async (state, env) => {
    const w = world(state, env);
    const { id, its, of, office, complies, act } = await broken(w);
    const why = async (by: string, breach = id, norm: { readonly norm: string } = its) => {
      const answer = await w.ask("ann", linkCure, linking(norm, breach, by));
      return answer.ok ? "linked" : [answer.code, answer.facts?.map((one) => ("code" in one ? one.code : null))];
    };
    // The later act complied with one rule, which cures no breach of another.
    const other = await ruleOf(w, "replies", office);
    const brokeOther = await judged(w, { ...of, rule: other }, "noncompliant");
    const elsewhere = await judged(w, complies, "compliant");
    const board = await officeOf(w);
    await adopts(w, its, board);
    const theirs = await event(w, day("2026-09-11"));
    const another = await judged(w, { ...complies, event: theirs, office: board }, "compliant");
    const early = await judged(w, { ...complies, event: await event(w, day("2026-05-01")) }, "compliant");
    const vague = await event(w, { value: "2026", precision: "edtf", zone: "America/Halifax" });
    const untold = await judged(w, { ...complies, event: vague }, "compliant");
    assert.deepEqual(
      [await why(elsewhere, brokeOther, other), await why(another), await why(early), await why(untold)],
      ["not_compliant", "another_office", "not_after", "order_untold"].map((one) => ["not_a_cure", [one]]),
    );
    // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
    // One that followed another part of the rule cures nothing, nor one on a part where the breach was of the whole.
    const [vote, copy] = ["vote", "copy"].map((key) => ({ key, speaksOf: `the ${key}`, notLookedAt: ["the rest"] }));
    const isCure = (later: typeof vote | null, ...broken: (typeof vote | null)[]) =>
      curesPart({ reads: "followed", part: later ?? null }, { broken: broken.map((one) => one ?? null) });
    assert.deepEqual(
      [isCure(vote, vote), isCure(null, vote, copy), isCure(copy, vote), isCure(vote, null), isCure(vote, copy, vote)],
      [true, true, false, false, false],
    );
    // Nor is there no breach where it reads as followed on another part than one it read as broken on.
    const clears = (reads: "followed" | "asked_nothing", part: typeof vote | null, ...broken: (typeof vote | null)[]) =>
      isCleared({ reads, part: part ?? null, broken: broken.map((one) => one ?? null) });
    assert.deepEqual(
      [clears("followed", vote, vote), clears("asked_nothing", null, vote, copy), clears("followed", copy, vote)],
      [true, true, false],
    );
    assert.equal(clears("followed", vote, null), false);
    assert.deepEqual(await why("DETR-nothing"), ["determination_unknown", undefined]);
    assert.deepEqual(await why(elsewhere, early), ["not_a_breach", undefined]);
    // A member who knows the order states it, where the dates leave it open.
    const attestation = { testimony: { basis: "I was at both.", date: null } };
    await w.done("ann", relateEvents, { from: act, to: vague, kind: "precedes", attestation });
    assert.deepEqual(await restoredBy(w, id), [null]);
    assert.equal(await why(untold), "linked");
    assert.deepEqual(await restoredBy(w, id), ["cure"]);
    assert.deepEqual(await why(untold), ["cure_stands", undefined]);
    const { cures: by } = await seenBy(w, untold);
    assert.deepEqual(
      by.map((one) => [one.breach, one.norm, one.part?.key, one.by, one.why?.words, one.linkedBy, one.withheld]),
      [[id, its.norm, "approval", { followed: untold }, "The vote was held.", "ann", false]],
    );
    assert.equal((await seenBy(w, id)).act.office, office);
    assert.equal(of.office, office);
  },

  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  "a cure goes on with its breach, stands only while its act is found compliant, and ends for good": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { id, its, of, office, complies, later, withdraw } = await broken(w);
    const first = await judged(w, complies, "compliant");
    const { cure } = await w.done("ann", linkCure, linking(its, id, first));
    assert.deepEqual([cure.breach, cure.by, cure.stands], [id, { followed: first }, true]);
    const moved = () => w.keeps(DETERMINATIONS_PACKAGE, "cure_moved").length > 0;

    // Another determination of the later act, which finds no compliance, takes the cure down.
    assert.equal(moved(), false);
    const second = await judged(w, { ...complies, inPlaceOf: first }, "noncompliant");
    assert.equal(moved(), true);
    assert.deepEqual([await cures(w, id), await restoredBy(w, id)], [[[cure.cure, false]], [null]]);
    const third = await judged(w, { ...complies, inPlaceOf: second }, "compliant");
    assert.deepEqual([await cures(w, id), await restoredBy(w, id)], [[[cure.cure, true]], ["cure"]]);
    assert.deepEqual(
      (await seenBy(w, third)).cures.map((one) => one.cure),
      [cure.cure],
    );

    // The breach goes on to the last determination that names the rule, and its cure with it. While the evidence shows no
    // breach nothing cured one, and the cure says so.
    const kept = await judged(w, { ...of, inPlaceOf: id }, "compliant");
    assert.deepEqual([await cures(w, id), await cures(w, kept)], [[], [[cure.cure, false]]]);
    assert.equal((await seenBy(w, kept)).curedBy[0]?.because, "breach_reads_otherwise");
    assert.deepEqual(
      [await restoredBy(w, id), outcomeStands(breachEffectsOf(w), cure.cure)?.stands],
      [["determination"], false],
    );
    assert.equal(await w.refused("ann", linkCure, linking(its, kept, third)), "not_a_breach");
    const again = await judged(w, { ...of, inPlaceOf: kept }, "noncompliant");
    assert.deepEqual([await cures(w, id), await cures(w, again)], [[], [[cure.cure, true]]]);

    // Once the dates say that it came first, it stands no more.
    await placed(w, later, day("2026-05-01"));
    assert.deepEqual(await cures(w, again), [[cure.cure, false]]);
    await placed(w, later, day("2026-09-10"));
    assert.deepEqual(await cures(w, again), [[cure.cure, true]]);
    assert.equal(await w.refused("dee", endCure, { cure: cure.cure, why: says("No.") }), "cure_unknown");
    const ending = { cure: cure.cure, why: says("It was another lease.") };
    const { cure: over } = await w.done("bo", endCure, ending);
    assert.deepEqual([over.ended?.by, over.ended?.why.words, over.stands], ["bo", "It was another lease.", false]);
    assert.equal(await w.refused("ann", endCure, ending), "cure_unknown");

    // Nothing is said of a breach while it isn't known whether the rule bound the office.
    await withdraw();
    const states = partOf(its);
    const recording = { determination: again, states };
    assert.equal(await w.refused("ann", recordConsequence, recording), "not_a_breach");
    await adopts(w, its, office);
    assert.equal(await w.refused("ann", recordConsequence, recording), "accepted");
  },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:c3fsvd — Cure
  // canon:tnxf4b — The removal of cited material is never silent
  "an act undone is shown by the office's own document of a later day, is told as undone, and falls with that document":
    async (state, env) => {
      const w = world(state, env);
      const { id, its, of, office, act } = await broken(w);
      const why = async (undone: { document: string; address: string }) => {
        const answer = await w.ask("ann", linkCure, undoing(its, id, undone));
        return answer.ok ? "linked" : (answer.facts?.map((one) => ("code" in one ? one.code : null)) ?? answer.code);
      };
      const from = async (given: Parameters<typeof canceled>[1]) => why((await canceled(w, given)).piece);
      const other = await entity(w, "institution", "The Ellery Gazette");
      assert.deepEqual(
        [
          await why({ document: "DOC-nothing", address: "nothing" }),
          await from({ on: "2026-08-04", by: null }),
          await from({ on: "2026-08-04", by: other }),
          await from({ on: "2026-08-04", by: office, role: "recipient" }),
          await from({ on: "2026-08-04", by: office, directness: "reported" }),
          await from({ on: "2026-05-04", by: office }),
          await from({ on: "2026-06-03", by: office }),
        ],
        [
          "content_unknown",
          ["not_the_office"],
          ["not_the_office"],
          ["not_the_office"],
          ["not_the_office"],
          ["not_after"],
          ["order_untold"],
        ],
      );
      assert.deepEqual(await restoredBy(w, id), [null]);
      const { document, piece, writer } = await canceled(w, { on: "2026-08-04", by: office });
      const { cure } = await w.done("ann", linkCure, undoing(its, id, piece));
      assert.deepEqual(
        [cure.by, cure.stands, cure.because, cure.norm, cure.withheld],
        [{ undone: piece, on: "2026-08-04" }, true, null, its.norm, false],
      );
      // Never as an act that followed the rule: no determination is named, and the breach is stated still.
      const page = await seenBy(w, id);
      assert.deepEqual([page.curedBy, page.norms[0]?.reads], [[cure], "not_followed"]);
      assert.deepEqual([await restoredBy(w, id), await why(piece)], [["cure"], "cure_stands"]);
      const { mark, ...stands } = outcomeStands(breachEffectsOf(w), cure.cure) ?? assert.fail("there is such a cure");
      assert.deepEqual([stands, mark === null], [{ of: [id], statement: null, stands: true }, false]);

      // It stands by what the record tells still, and while the breach does.
      const now = async (on = id) => (await seenBy(w, on)).curedBy.map((one) => [one.stands, one.because]);
      const reads = async (participant: string | null, as: string) => {
        const correcting = { participant: participant ?? "", entity: as, reason: "It was read wrong." };
        return (await w.done("ann", correctParticipant, correcting)).participant.id;
      };
      const wrong = await reads(writer, other);
      assert.deepEqual(await now(), [[false, "not_the_office"]]);
      await reads(wrong, office);
      assert.deepEqual(await now(), [[true, null]]);
      // By a paper kept from bo the act was later. He is told that something is withheld, since the days he sees say no such
      // thing.
      const [own] = (await w.done("ann", readEvent, { event: act })).attestations;
      const governs = (attestation: string) =>
        w.done("ann", chooseGoverning, { event: act, attestation, reason: "It was there." });
      const told = async (who: Who) => (await seenBy(w, id, who)).curedBy.map((one) => [one.because, one.withheld]);
      await governs(await attested(w, act, "2026-09-01"));
      assert.deepEqual([await told("ann"), await told("bo")], [[["order_untold", false]], [["order_untold", true]]]);
      await governs(own?.id ?? "");
      assert.deepEqual([await told("ann"), await told("bo")], [[[null, false]], [[null, false]]]);
      // And of one that stands by a day kept from him, though the one he sees is later.
      const said = { testimony: { basis: "I was there.", date: day("2026-09-02") } };
      const { attestations } = await w.done("ann", attest, { event: act, attestation: said } as never);
      await governs(attestations.at(-1)?.id ?? "");
      assert.deepEqual([await told("ann"), await told("bo")], [[["order_untold", false]], [["order_untold", false]]]);
      await governs(await attested(w, act, "2026-06-03"));
      assert.deepEqual([await told("ann"), await told("bo")], [[[null, false]], [[null, true]]]);
      await governs(own?.id ?? "");
      const kept = await judged(w, { ...of, inPlaceOf: id }, "compliant");
      assert.deepEqual(
        [await now(kept), await restoredBy(w, kept)],
        [[[false, "breach_reads_otherwise"]], ["determination"]],
      );
      const again = await judged(w, { ...of, inPlaceOf: kept }, "noncompliant");
      assert.deepEqual(await now(again), [[true, null]]);

      // Who may not see the document is told of no cure.
      await limit(w, document, [DUES]);
      assert.deepEqual([await now(again), (await seenBy(w, again, "bo")).curedBy], [[[true, null]], []]);
      assert.deepEqual([await restoredBy(w, again), await restoredBy(w, again, "bo")], [["cure"], [null]]);

      const moved = () =>
        determinationsChangedAfter(determinationsOf(w), null, 500).changes.filter(({ did }) => did === "cure_moved")
          .length;
      await w.settle();
      const before = moved();
      const { address } = piece;
      assert.equal(w.keeps(BREACH_EFFECTS_PACKAGE, address).length, 1);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      assert.deepEqual([await now(again), await restoredBy(w, again)], [[[false, "document_gone"]], [null]]);
      await w.pass(24 * 60 * 60 * 1000);
      const [gone] = (await seenBy(w, again)).curedBy;
      assert.deepEqual([gone?.by, gone?.stands], [{ undone: { document, address: "" }, on: null }, false]);
      assert.deepEqual([w.keeps(BREACH_EFFECTS_PACKAGE, address), moved() > before], [[], true]);
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  "whoever isn't told that the rule wasn't followed is told of no harm and no cure, and never that there is none":
    async (state, env) => {
      const w = world(state, env);
      const { id, its, of, office } = await broken(w);
      const part = await recorded(w, id, partOf(its));
      const { cure } = await w.done(
        "ann",
        linkCure,
        undoing(its, id, (await canceled(w, { on: "2026-08-04", by: office })).piece),
      );
      const harm = async (who: Who) => {
        const { parts, totals, addressed, unproven } = await w.done(who, consequencesOf, { determination: id });
        return [parts.map(({ consequence }) => consequence), totals.length, unproven, addressed];
      };
      const all = [[part.consequence], 1, 1, "not_addressed"];
      // For a while minutes showed that it was voted on, which are kept from bo since. What shows the breach he may see.
      await judged(w, of, "compliant");
      const { answers } = (await seenBy(w, id)).norms[0] ?? assert.fail("no norm");
      const laid = answers.find(({ question }) => question === "approved_first")?.laid ?? [];
      const minutes = laid.find(({ is }) => is === "stands")?.documents[0]?.document;
      await judged(w, of, "noncompliant");
      await limit(w, minutes ?? "", [DUES]);
      const read = async () => {
        const { withheld, curedBy, norms } = await seenBy(w, id, "bo");
        return [withheld, curedBy.length, norms[0]?.reads];
      };
      // That something is withheld from him keeps nothing from him that he is told of the rule itself.
      assert.deepEqual([await read(), await harm("bo")], [[true, 1, "not_followed"], all]);
      await judged(w, of, "unclear");
      assert.deepEqual(await read(), [true, 0, "undetermined"]);
      assert.deepEqual(
        [await harm("ann"), await harm("bo")],
        [
          [[part.consequence], 0, 0, "not_addressed"],
          [[], 0, 0, "undetermined"],
        ],
      );
      // So it is of what an ending asks: to him it is never none, nor that all was put right.
      const { norms } = await seenBy(w, id);
      const asked = async (who: Who) =>
        breachEnded(breachEffectsOf(w), await w.as(who), id as never, norms)?.addressedSeen;
      assert.deepEqual([await asked("ann"), await asked("bo")], ["not_addressed", "undetermined"]);
      assert.deepEqual(await cures(w, id), [[cure.cure, false]]);
      assert.equal(await w.refused("bo", endCure, { cure: cure.cure, why: says("No.") }), "cure_unknown");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a cure by a determination the caller can't see is as none to them": async (state, env) => {
    const w = world(state, env);
    const { id, its, complies } = await broken(w);
    const hidden = await judged(w, { ...complies, project: MINE }, "compliant");
    const own = await judged(w, complies, "compliant");
    assert.equal(await w.refused("bo", linkCure, linking(its, id, hidden)), "determination_unknown");
    const { cure } = await w.done("ann", linkCure, linking(its, id, hidden));
    assert.deepEqual([await cures(w, id), await cures(w, id, "bo")], [[[cure.cure, true]], []]);
    assert.deepEqual([(await seenBy(w, id, "bo")).withheld, await restoredBy(w, id, "bo")], [false, [null]]);
    assert.equal(await w.refused("bo", endCure, { cure: cure.cure, why: says("No.") }), "cure_unknown");
    // To bo the breach has none yet, so his own is taken.
    assert.equal(await w.refused("ann", linkCure, linking(its, id, own)), "cure_stands");
    await w.done("bo", linkCure, linking(its, id, own));
    assert.deepEqual([(await cures(w, id)).length, (await cures(w, id, "bo")).length], [2, 1]);
    assert.ok(TIPS !== MINE);
  },

  // canon:c3fsvd — Cure
  "an act that another project finds to have followed the rule cures no breach once it proves to be the very act":
    async (state, env) => {
      const w = world(state, env);
      const { id, its, act, of } = await broken(w);
      // Two events of one day, of which a member says which came first.
      const later = await event(w, day("2026-06-03"));
      const attestation = { testimony: { basis: "I was at both.", date: null } };
      await w.done("ann", relateEvents, { from: act, to: later, kind: "precedes", attestation });
      const by = await judged(w, { ...of, event: later, project: MINE }, "compliant");
      const { cure } = await w.done("ann", linkCure, linking(its, id, by));
      assert.equal(cure.stands, true);
      // Each project has a paper of the act that is kept to it, so neither counts in the other.
      for (const [one, project] of [
        [id, TIPS],
        [by, MINE],
      ] as const) {
        const { answers } = (await seenBy(w, one)).norms[0] ?? assert.fail("no norm");
        const signed = answers.find(({ question }) => question === "over_limit")?.laid[0]?.documents[0]?.document;
        await limit(w, signed ?? "", [project]);
      }
      await w.done("ann", mergeEvents, { keep: act, absorb: later, reason: "They are one award." });
      const [breach, other] = [await seenBy(w, id), await seenBy(w, by)];
      assert.deepEqual([breach.norms[0]?.reads, other.norms[0]?.reads], ["not_followed", "followed"]);
      assert.deepEqual([await cures(w, id), breach.curedBy[0]?.because], [[[cure.cure, false]], "order_untold"]);
    },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "why a part is revised, said to be put right or cured takes no mark of a machine's draft": async (state, env) => {
    const w = world(state, env);
    const why = { words: "The vote was held.", drafted: { draft: newDraftId(w.randomness), edited: true } } as never;
    const cure = { breach: "none", norm: "none", portion: null, cure: { by: "none" } } as const;
    const said = { consequence: "none", addressed: true, how: null, shownBy: [] } as const;
    assert.deepEqual(
      [
        await w.refused("ann", reviseConsequence, {
          consequence: "none",
          states: partOf({ norm: "none" }),
          reason: why,
        }),
        await w.refused("ann", stateAddressed, { ...said, why }),
        await w.refused("ann", linkCure, { ...cure, why }),
        await w.refused("ann", endCure, { cure: "none", why }),
      ],
      Array(4).fill("arguments_malformed"),
    );
  },
});
