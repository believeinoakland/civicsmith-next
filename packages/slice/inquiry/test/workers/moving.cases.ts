// What becomes of a leg as the thing it names is held, taken back, removed, superseded or set aside; and the bounds of
// what one question holds.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { declareNorm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  asking,
  citing,
  DAY,
  inDocument,
  onQuestion,
  PARA,
  statute,
  text,
  type World,
  world,
  writing,
} from "./support.ts";
import { really } from "./time.ts";

const LEASE = "Was the harbor lease put to a vote?";
const reason = "It bears on the claim.";
/** Lets the object commit what it has written. Each request is its own in production; run on without a timer between them,
 *  a case is one storage operation, which the platform ends at 30 seconds on a slow machine. */
const turn = (): Promise<void> => really(0);
const conditions = async (w: World, question: string): Promise<readonly string[]> =>
  (await w.shown(question)).basis.legs.flatMap((leg) => leg.conditions.map((one) => one.what));
const letter = async (w: World, question: string) => {
  const { axes } = await w.done("bo", C.strengthOf, { question, version: null, asPublished: false });
  return axes.capture.letter ?? axes.capture.state;
};
export const Cases = casesObject({
  // canon:aef3q8 — What sets off a cascade
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a document held out of use, and one removed, are said at each leg on them, and the question is flagged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.attest(await w.read(text("The Board approved the lease.")));
    const other = await w.attest(await w.read(text("No vote was held.")));
    const { question } = await w.open(LEASE, { about: [{ document }, { document: other }] });
    await w.cite(question, inDocument(document));
    await w.cite(question, inDocument(other));
    await w.settle();
    assert.deepEqual([await conditions(w, question), await letter(w, question)], [[], "B"]);
    await w.hold(text("The Board approved the lease."));
    assert.deepEqual([await conditions(w, question), await letter(w, question)], [["out_of_use"], "B"]);
    const [leg] = (await w.shown(question)).basis.legs.filter((one) => one.conditions.length > 0);
    const since = leg?.conditions[0]?.since;
    assert.ok(leg !== undefined && since != null && since >= leg.at, String(since));
    const flag = C.flagOf(w.inquiries, await w.as("bo"), question);
    assert.ok(flag.ok && flag.value?.events.some((one) => one.source === document && one.through.length === 1));
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: other, ground, reason: "It may not be held." } as never);
    await w.settle();
    assert.deepEqual((await conditions(w, question)).toSorted(), ["gone", "out_of_use"]);
  },
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  "a member's own account counts as testimony, and for nothing once its author takes it back": async (state, env) => {
    const w = await world(state, env);
    const said = {
      words: "The gate was chained at noon.",
      observedAt: "2026-12-20",
      where: "the east gate",
      basis: "I stood there",
      relays: null,
      project: null,
      draft: null,
    };
    const { observation: document } = await w.done("ann", recordObservation, said as never);
    const { question } = await w.open("Was the gate chained?", { about: [{ document }] });
    const leg = await w.cite(question, inDocument(document), {
      stated: { capture: null, connection: "D" },
      note: "It is the gate asked about.",
    });
    assert.equal(leg.testimony, true);
    const strength = () => w.done("bo", C.strengthOf, { question, version: null, asPublished: true });
    assert.deepEqual(
      [(await strength()).axes.testimony.letter, (await strength()).axes.capture.state],
      ["D", "unrated"],
    );
    await w.done("ann", withdrawObservation, { observation: document, reason: "I had the wrong day." } as never);
    assert.deepEqual(await conditions(w, question), ["account_withdrawn"]);
    // canon:55n1ah — Grade D rests on a person's word alone
    // The letter stated was a word on what is taken back, and counts no more than it.
    assert.deepEqual(
      Object.values((await strength()).axes).map((one) => one.state),
      ["unrated", "unrated", "unrated"],
    );
    assert.equal(
      await w.refused("ann", C.citeLeg, citing((await w.open("Another?")).question, inDocument(document))),
      "observation_withdrawn",
    );
  },
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  "a question beneath says at the leg on it that it was concluded anew, reopened or set aside": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board approved the lease."));
    const beneath = await w.open(LEASE, { about: [{ document }] });
    await w.cite(beneath.question, inDocument(document));
    await w.conclude(beneath.question, "It was not");
    const { question } = await w.open("Is the lease void?");
    const late = await w.open("Who sat on the Board?");
    await w.done("ann", C.setQuestionAside, { question: late.question, seen: late.seen, to: "deferred", reason });
    w.clock.advance(DAY);
    const above = await w.open("Did the clerk sit?");
    // What it was already when the leg was written has not become of it since.
    assert.deepEqual((await w.cite(above.question, onQuestion(late.question))).conditions, []);
    const { cited } = await w.cite(question, onQuestion(beneath.question));
    assert.equal(cited?.version, "on It was not");
    assert.deepEqual(await conditions(w, question), []);
    w.clock.advance(DAY);
    const reopen = async () =>
      w.done("ann", C.reopenQuestion, {
        question: beneath.question,
        seen: await w.seen(beneath.question),
        reason,
        acknowledged: [],
      });
    await reopen();
    assert.deepEqual(await conditions(w, question), ["reopened"]);
    await w.conclude(beneath.question, "It was after all");
    assert.deepEqual(await conditions(w, question), ["concluded_anew"]);
    await reopen();
    // Somebody who cannot see what rests on it sets it aside, which it does not refuse for.
    const aside = {
      question: beneath.question,
      seen: await w.seen(beneath.question),
      to: "dismissed",
      reason,
    } as const;
    const answer = await w.ask("ann", C.setQuestionAside, aside);
    assert.equal(answer.ok ? null : answer.code, "rested_on");
  },
  // canon:3k3wbp — A requirement can become a question, one question per requirement
  "a requirement becomes one question, and a leg on a norm says when another superseded it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("Every lease of a pier is put to a vote."));
    const norm = await w.done("ann", declareNorm, statute(document) as never);
    const requirement = { norm: norm.id, portion: null };
    const { question } = await w.open("Was a vote needed?", { requirement });
    const again = await w.ask("bo", C.openQuestion, { ...asking("Must they vote?"), requirement });
    assert.deepEqual(again.ok ? null : [again.code, again.items], ["requirement_held", [question]]);
    assert.deepEqual((await w.shown(question)).requirement, requirement);
    await w.cite(question, { target: { kind: "standard", norm: norm.id, portion: null } });
    assert.deepEqual(await conditions(w, question), []);
    await w.done("ann", declareNorm, statute(document, { supersedes: norm.id }) as never);
    assert.deepEqual(await conditions(w, question), ["norm_superseded"]);
  },

  "one question holds so many legs, accounts and suggestions, and no document outgrows what the record holds": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board approved the lease.", "No vote was held."));
    const { question } = await w.open(LEASE, { about: [{ document }] });
    const ready = Array.from({ length: C.LEGS_MAX + 1 }, () => ({
      target: {},
      role: "supports",
      note: null,
      drafted: null,
      limited: false,
    }));
    const over = await C.readyLegs(w.opener, await w.as("ann"), null, ready as never);
    assert.equal(over.ok ? null : over.code, "legs_over");
    const suggest = (n: number) =>
      w.refused("run", C.suggestVersion, {
        request: null,
        proposal: {
          question,
          derivedFrom: null,
          name: `v${n}`,
          description: "x",
          claim: null,
          legs: [{ rests: inDocument(document), role: "supports", note: null, limited: false }],
        },
      });
    for (let n = 0; n < C.VERSIONS_MAX; n += 1) {
      await turn();
      assert.equal(await suggest(n), "accepted");
    }
    assert.equal(await suggest(C.VERSIONS_MAX), "versions_over");
    // Every account repeats its legs and their notes, so a question of many and long ones is full long before it has all.
    const long = await w.read(text(...Array.from({ length: 20 }, (_, n) => `Paragraph ${n}.`)));
    for (let n = 0; n < 20; n += 1) {
      await turn();
      await w.cite(question, inDocument(long, PARA(n)), { note: "漢".repeat(C.TEXT_MAX.note) });
    }
    const legs = (await w.shown(question)).basis.legs.map((one) => one.leg);
    let [written, code] = [0, "accepted"];
    for (; code === "accepted" && written < 60; written += 1) {
      await turn();
      code = await w.refused("ann", C.writeVersion, {
        ...writing(question, `account ${written}`, await w.seen(question)),
        claim: "漢".repeat(C.TEXT_MAX.claim),
        legs,
      });
    }
    await turn();
    assert.deepEqual([code, written > 10], ["versions_over", true]);
    assert.equal((await w.shown(question)).basis.legs.length, legs.length);
  },
  "only as many subjects as a question has are tied to it": async (state, env) => {
    const w = await world(state, env);
    const about: { entity: string }[] = [];
    for (let n = 0; n <= C.SUBJECTS_MAX; n += 1) about.push({ entity: await w.entity("office", `Office ${n}`) });
    assert.equal(await w.refused("ann", C.openQuestion, { ...asking(LEASE), about }), "subject_unknown");
    const { question } = await w.open(LEASE, { about: about.slice(1) });
    const tie = { question, tie: about.slice(0, 1), untie: [], reason: null, acknowledged: [] };
    assert.equal(await w.refused("ann", C.tieSubjects, tie), "subject_unknown");
    assert.equal(await w.refused("ann", C.tieSubjects, { ...tie, untie: about.slice(1, 2) }), "accepted");
  },
});
