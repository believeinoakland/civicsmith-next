// What a withdrawal from an earlier copy does where it comes to light: which consents it puts in doubt, whichever way
// and in whatever order the parts say it, and which copies have held the record since.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  arrivalsGiven,
  askConsent,
  attributionsChanged,
  type ConsentEntry,
  consents,
  mayBeShown,
  recordAnswer,
  recordConsent,
  recordWithdrawal,
  withdrawnOf,
} from "../../contract.ts";
import { at, type CallerName, HOUR, id, MINUTE, moved, SECRET, value, WORDS, type World, world } from "./support.ts";

const agrees = (w: World, source: string, { entry }: { readonly entry: string }): Promise<ConsentEntry> =>
  w.done("ann", recordConsent, {
    source,
    to: { detail: { entry }, audience: "public" },
    given: at(w.clock.now()),
    evidence: WORDS,
  } as never);
const tookBack = (w: World, source: string, who: CallerName = "ann", given = at(w.clock.now())) =>
  w.done(who, recordWithdrawal, { source, of: "everything", given, evidence: WORDS });
const withdrawing = async (w: World) =>
  value(await w.atDoor("answer_as_source", { secret: SECRET, ask: null, answer: "withdraw" }));
const shown = async (w: World, source: string) =>
  (await w.done("ann", mayBeShown, { source, audience: "public" })).map((one) => one.value);
/** How many doubts there are of each consent of a source, the last recorded first. */
const doubts = async (w: World, source: string) =>
  (await w.done("ann", consents, { source, after: null, limit: 50 })).items
    .filter(({ gives }) => gives === "consent")
    .map((one) => one.doubts.length);
/** Every row of the table that says since when each Civicsmith held the record. */
const begun = (w: World): number => {
  const { sql } = w.state.storage;
  const [name] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%intake_sources%begun'").toArray();
  return sql.exec(`SELECT * FROM "${name?.name}"`).toArray().length;
};

export const Cases = casesObject({
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a withdrawal sent again before it is recorded puts in doubt what was consented to by whoever was stated here":
    async (state, env) => {
      const w = await world(state, env);
      const there = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
      const letter = await w.bring("ann", "a letter");
      await w.given("ann", letter, { source: there });
      await withdrawing(w);
      const part = await w.part("ann");
      const back = await moved(w);
      const here = (await back.given("ann", letter, "someone_new")) ?? "";
      await agrees(back, here, await back.disclosed("ann", here));
      back.clock.advance(MINUTE);
      assert.equal(back.opens(part), 0);
      back.clock.advance(MINUTE);
      await withdrawing(back);
      const [item] = await back.items("ann", { kind: "answer" });
      await back.done("ann", recordAnswer, { item: item?.item ?? "", reason: "their secret" });
      assert.deepEqual([await doubts(back, here), await shown(back, here)], [[1], []]);
      assert.equal((await back.attribution(letter)).rests, "withheld");
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "where an answer shows that two of different keys are one, what the one took back puts in doubt what the other agreed to, and the documents of both are told of":
    async (state, env) => {
      const w = await world(state, env);
      const there = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
      const letter = await w.bring("ann", "a letter");
      await w.given("ann", letter, { source: there });
      await tookBack(w, there);
      const part = await w.part("ann");
      const back = await moved(w, w.copy(), { secretKey: "the key of another installation, long enough" });
      const here = await back.sourceBy((await back.knocked("a list", { secret: { own: SECRET } })).receipt);
      await agrees(back, here, await back.disclosed("ann", here));
      const to = { detail: "pseudonym", audience: "public" } as const;
      const { ask } = await back.done("ann", askConsent, { source: here, to });
      back.clock.advance(MINUTE);
      assert.equal(back.opens(part), 0);
      await back.settle();
      assert.deepEqual([await doubts(back, here), await shown(back, here)], [[0], ["Rosa Diaz"]]);
      const { next } = attributionsChanged(back.sources, null, 99);
      value(await back.atDoor("answer_as_source", { secret: SECRET, ask, answer: "consent" }));
      await back.settle();
      assert.deepEqual([await doubts(back, here), await shown(back, here)], [[1], []]);
      const told = attributionsChanged(back.sources, next, 99).changed.map(({ document }) => String(document));
      assert.equal(told.includes(letter), true);
    },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:d5fzkw — Source and disclosure
  "one whom the part itself says not to have given it in the end puts nothing in doubt": async (state, env) => {
    const w = await world(state, env);
    const letter = await w.bring("ann", "a letter");
    const first = (await w.given("ann", letter, "someone_new")) ?? "";
    w.clock.advance(MINUTE);
    await w.given("ann", letter, "someone_new");
    await tookBack(w, first);
    const part = await w.part("ann");
    const back = await moved(w);
    const here = (await back.given("ann", letter, "someone_new")) ?? "";
    await agrees(back, here, await back.disclosed("ann", here));
    back.clock.advance(MINUTE);
    assert.equal(back.opens(part), 0);
    assert.deepEqual([await doubts(back, here), await shown(back, here)], [[0], ["Rosa Diaz"]]);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "a consent from the copy between is in doubt too, unless a part says that the withdrawal was known there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const name = await w.disclosed("ann", one, { readers: ["ann", "bo"] });
    const without = await w.part("ann");
    w.clock.advance(MINUTE);
    await tookBack(w, one, "bo");
    const early = await w.part("ann");
    const copy = w.copy();

    const unknowing = await moved(w, copy);
    assert.equal(unknowing.opens(without), 0);
    await agrees(unknowing, one, name);
    unknowing.clock.advance(MINUTE);
    const late = await unknowing.part("ann");
    const next = unknowing.copy();
    for (const order of [
      [late, early],
      [early, late],
    ]) {
      const back = await moved(unknowing, next);
      for (const part of order) assert.equal(back.opens(part), 0);
      assert.deepEqual([await doubts(back, one), await shown(back, one)], [[1], []]);
      assert.equal((await back.notices("ann")).length, 1);
    }

    const knowing = await moved(w, copy);
    assert.equal(knowing.opens(early), 0);
    knowing.clock.advance(MINUTE);
    await agrees(knowing, one, name);
    const last = await knowing.part("ann");
    const after = knowing.copy();
    // Of the last one's rows the withdrawal is left out at first, as in the part of a member who doesn't see it.
    const only = (isWithdrawal: boolean) => ({
      ...last,
      sources: last.sources.filter(({ row }) => (row.gives === "withdrawal") === isWithdrawal),
    });
    const back = await moved(knowing, after);
    assert.equal(back.opens(only(false)) + back.opens(early), 0);
    assert.deepEqual(await doubts(back, one), [1]);
    assert.equal(back.opens(only(true)), 0);
    assert.deepEqual([await doubts(back, one), await shown(back, one)], [[0], ["Rosa Diaz"]]);
  },

  // canon:f5684r — A consent covers one entry for one audience
  "a consent that a withdrawal recorded here has ended is asked about no more": async (state, env) => {
    const w = await world(state, env);
    const one = await w.sourceBy((await w.knocked("a memo", { secret: { own: SECRET } })).receipt);
    const name = await w.disclosed("ann", one, { readers: ["ann", "bo"] });
    const without = await w.part("ann");
    await tookBack(w, one, "bo");
    w.clock.advance(MINUTE);
    const part = await w.part("ann");
    const back = await moved(w);
    assert.equal(back.opens(without), 0);
    await agrees(back, one, name);
    back.clock.advance(MINUTE);
    await tookBack(back, one);
    back.clock.advance(MINUTE);
    assert.equal(back.opens(part), 0);
    assert.deepEqual([await doubts(back, one), await back.notices("ann")], [[0], []]);
  },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "that a document's giver withdrew is told as before once it is expunged, though its item is in a closed part": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo");
    const came = w.clock.now();
    w.clock.advance(2 * HOUR);
    const memo = await w.pulled("ann", receipt);
    const back = await moved(w);
    const one = (await back.given("ann", memo, "someone_new")) ?? "";
    await tookBack(back, one, "ann", at(came + HOUR));
    const [arrival] = value(arrivalsGiven(back.sources, await back.as("ann"), id(memo))).arrivals;
    const of = { document: id(memo), arrival: id(arrival?.arrival ?? ""), given: null };
    const asked = async () => value(withdrawnOf(back.sources, await back.as("scheduler"), of, "public"));
    const before = await asked();
    assert.equal(before.withdrawn, "stands");
    await back.done("ann", expungeDocument, {
      document: memo,
      ground: { ground: "unlawful_to_hold" },
      reason: "found out",
    });
    await back.settle();
    assert.deepEqual(await asked(), before);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "a copy between is known though nothing was done in it, and what was refused leaves a new one as it was": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    value(await w.atDoor("knock", w.knocking("a memo", { secret: { own: SECRET } })));
    const refused = await w.atDoor("answer_as_source", { secret: "nobody's", ask: null, answer: "withdraw" });
    assert.deepEqual([refused.ok, begun(w)], [false, 0]);
    const [memo] = await w.items("ann");
    const one = await w.sourceBy(memo?.item ?? "");
    await agrees(w, one, await w.disclosed("ann", one));
    const part = await w.part("ann");
    const between = await moved(w);
    await between.fire();
    const back = await moved(between);
    assert.equal(back.opens(part), 0);
    assert.deepEqual(await shown(back, one), []);
  },
});
