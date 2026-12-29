// What is said of an act: how each part of it reads by that, which act it is said of, and what is refused.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrencesOf } from "@civicsmith/substrate-obligations";
import { mergeEvents, splitEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActRead,
  readOfficeActs,
  saidOfActs,
  stateNoneOfAct,
  stateOfAct,
  withdrawStatement,
} from "../../contract.ts";
import {
  act,
  attested,
  captured,
  entity,
  link,
  looked,
  obligationOf,
  page,
  refusedWith,
  used,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = (over: object, document: string) => ({
  says: { part: "reason" },
  said: "by_office",
  words: "The hall is closed for repairs.",
  cites: page(document),
  ...over,
});

async function read(w: World, of: object, ctx?: CallContext): Promise<ActRead> {
  const { acts } = await looked(w, readOfficeActs, { acts: [of] }, ctx);
  const [one] = acts;
  assert.ok(one && !("unread" in one), "the act is there");
  return one;
}

const wordsOf = ({ reason: of }: ActRead) => (of.is === "stated" ? of.statements.map(({ words }) => words) : of.is);

export const Cases = casesObject({
  // canon:0qkhff — That an office stated no reason is a member's word on a document they read
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a part reads stated, none stated or not looked for, and none stated gives way to any statement": async (s) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    assert.equal(wordsOf(await read(w, of)), "not_looked_for");
    const none = await wrote(w, stateNoneOfAct, { act: of, part: "reason", document });
    const silent = await read(w, of);
    assert.deepEqual(silent.reason, { is: "none_stated", read: [none] });
    assert.equal(silent.decision?.is, "not_looked_for");
    // Another's document that tells the office's reason is told as reported.
    const letter = captured(w);
    const told = await wrote(w, stateOfAct, { act: of, ...reason({ said: "reported" }, letter) });
    assert.equal(told.said, "reported");
    assert.deepEqual((await read(w, of)).reason, { is: "stated", statements: [told] });
    await wrote(w, withdrawStatement, { statement: told.id, reason: "It is of another act." });
    const back = await read(w, of);
    assert.equal(back.reason.is, "none_stated");
    assert.deepEqual(
      back.withdrawn.map(({ statement }) => statement.id),
      [told.id],
    );
  },

  "none stated is taken of a use only by a document that attests its event, and not beside what it states": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    const none = (over: object) => act(w, stateNoneOfAct, { act: of, part: "reason", document, ...over });
    refusedWith(await none({ document: captured(w) }), "not_of_the_act");
    const { id } = await wrote(w, stateOfAct, { act: of, ...reason({}, document) });
    const there = await none({});
    refusedWith(there, "stated_there");
    assert.deepEqual("items" in there && there.items, [id]);
    refusedWith(await none({ part: "scope" }), "not_a_waiver");
    // One that attests the event no more, once it was split, says nothing of the act that is left.
    const minutes = captured(w);
    const other = await attested(w, minutes);
    const [by] = other.attestations;
    await wrote(w, mergeEvents, { keep: of.event, absorb: other.id, reason: "One act." });
    await wrote(w, stateNoneOfAct, { act: of, part: "decision", document: minutes });
    assert.equal((await read(w, of)).decision?.is, "none_stated");
    await wrote(w, splitEvent, { event: of.event, attestations: [by?.id], reason: "They are two acts." });
    assert.equal((await read(w, of)).decision?.is, "not_looked_for");
  },

  // canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
  // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
  "an occurrence takes the office's reason and no decision, and keeps it once its event is merged into another": async (
    s,
  ) => {
    const w = await world(s);
    const clerk = await entity(w);
    const document = captured(w);
    const [first, kept] = [
      await attested(w, document, "meeting", [clerk]),
      await attested(w, captured(w), "meeting", [clerk]),
    ];
    const duty = await obligationOf(w, clerk, {
      modality: "duty",
      trigger: { kind: "event", eventKind: "meeting", entity: clerk },
    });
    const occurrences = async () =>
      (await looked(w, occurrencesOf, { obligation: duty, asOf: "2026-03-09T16:00:00Z", from: null, to: null }))
        .occurrences;
    const keyOf = async (event: string) =>
      (await occurrences()).find(({ trigger }) => trigger.ref === event)?.key ?? assert.fail("it sets one running");
    const of = { obligation: duty, occurrence: await keyOf(first.id) };
    const decision = { says: { part: "decision", decided: "denied" } };
    refusedWith(await act(w, stateOfAct, { act: of, ...reason(decision, document) }), "part_not_of_occurrence");
    const { id } = await wrote(w, stateOfAct, { act: of, ...reason({}, document) });
    w.clock.set(w.clock.now() + 60_000);
    await wrote(w, mergeEvents, { keep: kept.id, absorb: first.id, reason: "One meeting." });
    const after = { obligation: duty, occurrence: await keyOf(kept.id) };
    const now = await read(w, after);
    assert.equal(now.decision, null);
    assert.deepEqual(wordsOf(now), ["The hall is closed for repairs."]);
    // Whoever still names the event by the id that was absorbed is answered alike.
    const held = { ...after, startedBy: first.id };
    assert.deepEqual(wordsOf(saidOfActs(w.acts, w.ctx.ann, [held as never])[0] as ActRead), [
      "The hall is closed for repairs.",
    ]);
    await wrote(w, withdrawStatement, { statement: id, reason: "It is of another act." });
  },

  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  "an act that uses two powers of one office has one reason, and none of what it said is another office's": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, event, office, document } = await used(w);
    const [second, others] = [
      await obligationOf(w, office),
      await obligationOf(w, await entity(w, "office", "Assessor")),
    ];
    for (const power of [second, others]) await link(w, power, event);
    await wrote(w, stateOfAct, { act: of, ...reason({}, document) });
    assert.deepEqual(wordsOf(await read(w, { power: second, event })), ["The hall is closed for repairs."]);
    assert.equal(wordsOf(await read(w, { power: others, event })), "not_looked_for");
    // Taken back as a use it is nobody's to read, and it is there again once it is linked again.
    await link(w, of.power, event, false);
    assert.deepEqual((await looked(w, readOfficeActs, { acts: [of] })).acts, [null]);
    await link(w, of.power, event);
    assert.deepEqual(wordsOf(await read(w, of)), ["The hall is closed for repairs."]);
  },

  "two decisions that differ are undetermined, and the same said twice at once is held once": async (s) => {
    const w = await world(s);
    const { act: of, document } = await used(w, "waiver");
    const decided = (decision: string, ctx: CallContext) =>
      act(w, stateOfAct, { act: of, ...reason({ says: { part: "decision", decided: decision } }, document) }, ctx);
    const both = await Promise.all([decided("granted", w.ctx.ann), decided("granted", w.ctx.bo)]);
    assert.deepEqual(both.map((one) => (one.ok ? "held" : one.code)).sort(), ["already_said", "held"]);
    assert.equal((await read(w, of)).decision?.decided, "granted");
    await decided("denied", w.ctx.bo);
    assert.equal((await read(w, of)).decision?.decided, "differ");
    const until = { value: "2026-12-31", precision: "day", zone: "America/Halifax" };
    const ends = await wrote(w, stateOfAct, { act: of, ...reason({ says: { part: "expiry", on: until } }, document) });
    assert.deepEqual((await read(w, of)).terms, {
      scope: { is: "not_looked_for" },
      conditions: { is: "not_looked_for" },
      expiry: { is: "stated", statements: [ends] },
    });
  },
});
