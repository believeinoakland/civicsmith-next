// A figure tied to an event that was recorded after it: which event dates it then, what whoever can't see that event
// reads, and what it is when the tie is taken back or the event withdrawn.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EventId, holdEvent, mergeEvents, recordDatedFacts, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  factsChangedAfter,
  factsConcerning,
  factsResting,
  moneyLane,
  moneyMoved,
  readFact,
  standingFactsOn,
  tieToEvent,
  withdrawFact,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  event,
  fact,
  inquiry,
  looked,
  onPage,
  PROJECT_A,
  PROJECT_B,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const tie = (w: World, of: string, to: string, ctx: CallContext = w.ctx.ann) =>
  wrote(w, tieToEvent, { fact: of, event: to, tied: true }, ctx);
const part = (w: World, of: string, from: string) => wrote(w, tieToEvent, { fact: of, event: from, tied: false });

/** What is read of a figure that concerns the contract: what it concerns, what was said of each event and by whom, whether
 *  its day was withdrawn, and the day that the money lane gives it. */
async function read(w: World, of: string, contract: string, ctx: CallContext = w.ctx.ann) {
  const { fact: held, ties } = await looked(w, readFact, { fact: of }, ctx);
  const lane = value(moneyLane(w.money)(ctx, { over: [contract as Id<string>], from: null, to: null }));
  return {
    concerns: held.concerns,
    ties: ties.map((one) => [one.event, one.tied, one.by]),
    dayWithdrawn: held.dayWithdrawn ?? false,
    days: lane.map((one) => one.when?.value ?? null),
  };
}

/** A payment held from a day that a document states, so that it is seen with that document. */
async function paidBy(w: World, doc: string, day: string): Promise<EventId> {
  const [dated] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: inquiry(w, true, [doc]),
    facts: [{ passage: onPage(doc), kind: "meeting", value: day, method: "a member's reading", grade: "B" }],
  });
  const attestation = { datedFact: dated?.id, passage: null };
  const held = { kind: "payment", status: "scheduled", where: null, concerns: [], within: null };
  return (await wrote(w, holdEvent, { ...held, attestation })).id;
}

export const Cases = casesObject({
  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  // canon:j63jg6 — Who does what in money: the member, the system and the assistant
  "a figure is dated by the event that a member ties it to, told as that member's word, and not once the tie is taken back":
    async (s) => {
      const w = await world(s);
      const contract = await entity(w, "contract", "Paving contract");
      const paid = await fact(w, document(w), { concerns: [contract] });
      const payment = (await event(w, "payment", "2026-09-04")).id;
      const before = { concerns: [contract], ties: [], dayWithdrawn: false, days: [null] };
      assert.deepEqual(await read(w, paid, contract), before);
      assert.deepEqual(await tie(w, paid, payment), { fact: paid });
      const tied = { concerns: [payment, contract], ties: [[payment, true, "ann"]], days: ["2026-09-04"] };
      assert.deepEqual(await read(w, paid, contract), { ...before, ...tied });
      const [said] = (await looked(w, readFact, { fact: paid })).ties;
      assert.equal(Date.parse(said?.at ?? ""), w.clock.now());
      await part(w, paid, payment);
      assert.deepEqual(await read(w, paid, contract), { ...before, ties: [[payment, false, "ann"]] });
      refusedWith(await act(w, tieToEvent, { fact: paid, event: payment, tied: false }), "act_standing");
    },

  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "the event tied last dates a figure, one that it was recorded with too once it is tied again": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const [first, wrong, later] = [
      (await event(w, "payment", "2026-01-01")).id,
      (await event(w, "payment", "2026-02-01")).id,
      (await event(w, "payment", "2026-03-01")).id,
    ];
    const paid = await fact(w, document(w), { concerns: [contract, first] });
    await tie(w, paid, wrong);
    await tie(w, paid, later);
    const { concerns, days } = await read(w, paid, contract);
    assert.deepEqual([concerns, days], [[later, wrong, contract, first], ["2026-03-01"]]);
    await tie(w, paid, first);
    const again = await read(w, paid, contract);
    assert.deepEqual([again.concerns, again.days], [[first, later, wrong, contract], ["2026-01-01"]]);
    refusedWith(await act(w, tieToEvent, { fact: paid, event: first, tied: true }), "act_standing");
  },

  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "a figure parted from an event that it was recorded with names it no more, and isn't found by it": async (s) => {
    const w = await world(s);
    const payment = (await event(w, "payment", "2026-03-01")).id;
    const paid = await fact(w, document(w), { concerns: [payment] });
    const found = () => {
      const on = { concerning: [payment], phase: null, stage: null };
      return [factsConcerning(w.money, [payment]), standingFactsOn(w.money, w.ctx.ann, on).facts.map((one) => one.id)];
    };
    assert.deepEqual(found(), [[paid], [paid]]);
    await part(w, paid, payment);
    assert.deepEqual(found(), [[], []]);
    assert.deepEqual((await looked(w, readFact, { fact: paid })).fact.concerns, []);
    await tie(w, paid, payment);
    assert.deepEqual(found(), [[paid], [paid]]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "where the event tied last was withdrawn the day isn't known, though an older event has one, until an event is tied anew":
    async (s) => {
      const w = await world(s);
      const contract = await entity(w, "contract", "Paving contract");
      const [older, mistaken] = [
        (await event(w, "payment", "2026-01-01")).id,
        (await event(w, "payment", "2026-02-01")).id,
      ];
      const paid = await fact(w, document(w), { concerns: [contract, older] });
      await tie(w, paid, mistaken);
      await wrote(w, withdrawEvent, { event: mistaken, reason: "I read the wrong line." });
      const unknown = { concerns: [contract, older], ties: [], dayWithdrawn: true, days: [null] };
      assert.deepEqual(await read(w, paid, contract), unknown);
      refusedWith(await act(w, tieToEvent, { fact: paid, event: mistaken, tied: false }), "event_unknown");
      await tie(w, paid, older);
      assert.deepEqual(await read(w, paid, contract), {
        ...{ concerns: [older, contract], ties: [[older, true, "ann"]], dayWithdrawn: false, days: ["2026-01-01"] },
      });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever can't see the event reads the figure as if nothing were tied, and is refused as if nothing were": async (
    s,
  ) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const open = (await event(w, "payment", "2026-01-01")).id;
    const hidden = await paidBy(w, document(w, true), "2026-03-01");
    const paid = await fact(w, document(w), { concerns: [contract, open] });
    const before = await read(w, paid, contract, w.ctx.bo);
    assert.deepEqual(before, { concerns: [contract, open], ties: [], dayWithdrawn: false, days: ["2026-01-01"] });
    await tie(w, paid, hidden);
    const { concerns, days } = await read(w, paid, contract);
    assert.deepEqual([concerns, days], [[hidden, contract, open], ["2026-03-01"]]);
    assert.deepEqual(await read(w, paid, contract, w.ctx.bo), before);
    const asBo = (to: string, tied: boolean) => act(w, tieToEvent, { fact: paid, event: to, tied }, w.ctx.bo);
    refusedWith(await asBo(open, true), "act_standing");
    refusedWith(await asBo(hidden, true), "event_unknown");
    refusedWith(await asBo(hidden, false), "event_unknown");
  },

  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "an event joined into another is that one: tied already by either id, and parted from the figure by either": async (
    s,
  ) => {
    const w = await world(s);
    const [twin, kept] = [(await event(w, "payment", "2026-03-01")).id, (await event(w, "payment", "2026-03-01")).id];
    const paid = await fact(w, document(w), { concerns: [twin] });
    await wrote(w, mergeEvents, { keep: kept, absorb: twin, reason: "They are one payment." });
    for (const id of [kept, twin])
      refusedWith(await act(w, tieToEvent, { fact: paid, event: id, tied: true }), "act_standing");
    await part(w, paid, kept);
    assert.deepEqual((await looked(w, readFact, { fact: paid })).fact.concerns, []);
    await tie(w, paid, twin);
    const { fact: held, ties } = await looked(w, readFact, { fact: paid });
    assert.deepEqual([held.concerns, ties.map((one) => [one.event, one.tied])], [[kept], [[kept, true]]]);
  },

  // canon:j63jg6 — Who does what in money: the member, the system and the assistant
  "a tie is a member's act alone, of a standing figure to an event": async (s) => {
    const w = await world(s);
    const contract = await entity(w, "contract", "Paving contract");
    const payment = (await event(w, "payment", "2026-03-01")).id;
    const [paid, gone] = [await fact(w, document(w)), await fact(w, document(w))];
    await wrote(w, withdrawFact, { fact: gone, reason: "a duplicate" });
    const asked = (more: object, ctx = w.ctx.ann) =>
      act(w, tieToEvent, { fact: paid, event: payment, tied: true, ...more }, ctx);
    refusedWith(await asked({}, w.ctx.assistant), "assistant_fenced");
    refusedWith(await asked({}, w.ctx.sessionless), "not_a_member");
    refusedWith(await asked({ tied: "yes" }), "arguments_malformed");
    refusedWith(await asked({ fact: "MNY-2026-9999" }), "fact_unknown");
    refusedWith(await asked({ fact: gone }), "fact_withdrawn");
    refusedWith(await asked({ event: contract }), "event_unknown");
    refusedWith(await asked({ tied: false }), "act_standing");
  },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a tie and its taking back are told in the feed, each after what was done before, and each moves money": async (
    s,
  ) => {
    const w = await world(s);
    const payment = (await event(w, "payment", "2026-03-01")).id;
    const paid = await fact(w, document(w));
    const moved = () => moneyMoved(w.money, () => w.ctx.scheduler);
    const texts = [moved()];
    await tie(w, paid, payment);
    texts.push(moved());
    await part(w, paid, payment);
    texts.push(moved());
    assert.equal(new Set(texts).size, 3);
    const { changes } = factsChangedAfter(w.money, null, 500);
    assert.deepEqual(
      changes.map((one) => [one.fact, one.did]),
      [
        [paid, "recorded"],
        [paid, "tied"],
        [paid, "tied"],
      ],
    );
    const [recorded, ...ties] = changes;
    assert.deepEqual(factsChangedAfter(w.money, recorded?.position ?? null, 500).changes, ties);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a figure tied to an event is left behind where the event's paper is limited, and no more once they are parted":
    async (s) => {
      const w = await world(s);
      const notice = document(w);
      const payment = await paidBy(w, notice, "2026-03-01");
      const paid = await fact(w, document(w));
      const resting = () =>
        factsResting(w.money, () => w.ctx.scheduler)([notice as Id<string>], [PROJECT_A], [PROJECT_A, PROJECT_B]);
      assert.deepEqual(resting(), []);
      await tie(w, paid, payment);
      assert.deepEqual(resting(), [paid]);
      await part(w, paid, payment);
      assert.deepEqual(resting(), []);
    },
});
