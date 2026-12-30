// An occurrence rests on whether its source was in force on the day that sets it off, and never on the day of the read.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { roleKinds, writeOverride, writeRelation } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, datedFactOf, type Event, eventOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  dutyEnded,
  everyDutyMet,
  liveDeadlines,
  matchOccurrence,
  normEnded,
  type ObligationId,
  type OccurrenceKey,
  type OverduePosition,
  obligationsChangedAfter,
  occurrenceAt,
  occurrencesFor,
  occurrencesOf,
  overdueNoticed,
  overdueNow,
  readObligation,
  standsOn,
  stateKnownOn,
  type Transition,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  day,
  declared,
  entity,
  event,
  expunged,
  fields,
  firePass,
  heldFact,
  hiddenFact,
  inForceNorm,
  looked,
  norm,
  PROJECT_B,
  page,
  portion,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** A period from one day through another, as the document's first page states it. */
const periodIn = (doc: string, from: string, to: string) => {
  const stated = (value: string) => ({ stated: true, date: day(value), cites: page(doc) });
  return { start: stated(from), end: stated(to) };
};

const NOW = "2026-06-01T12:00:00Z";
/** A due date that is the day of what sets it off. */
const OWN_DAY = { basis: "window", date: null };

const read = (w: World, obligation: string, ctx: CallContext = w.ctx.ann) =>
  looked(w, occurrencesOf, { obligation, asOf: NOW, from: "2025-06-01", to: "2027-06-01" }, ctx);

/** How many of these duties were declared, by which each norm has a citation of its own and is no version of another. */
let sections = 0;

/** A duty of the clerk set off by each meeting of theirs, under a norm with the period given. */
async function onMeetings(w: World, period: unknown, due: unknown = OWN_DAY, more = {}) {
  const clerk = await entity(w);
  const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
  const id = await declared(
    w,
    fields(clerk, await norm(w, { period, citation: `P.E.B.L. § ${++sections}` }), { trigger, due, ...more }),
  );
  return { clerk, id };
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "that an event sets nothing running stands by what its source answers of the day it would have been due": async (
    s,
  ) => {
    const w = await world(s);
    const law = await inForceNorm(w, { citation: "Harbour notice 11" });
    // The board's own order, which binds it.
    const board = await entity(w, "body", "Selectboard");
    const order = await inForceNorm(w, { kind: "policy", citation: "HSO 4/21", issuer: { entity: board } });
    await portion(w, law, "2");
    await portion(w, order, "1");
    const [cites] = order.held.state === "text" ? order.held.text : [];
    if (cites === undefined) assert.fail("the order holds text");
    const ends = await event(w, "vote", "2026-03-10");
    value(
      await writeOverride(w.policies, w.ctx.ann, {
        ...{ by: { norm: order.id, path: "1" as never }, target: { norm: law.id, path: "2" as never } },
        ...{ until: { event: ends.id }, cites: cites as never, reason: "It displaces the notice till the vote." },
      }),
    );
    const trigger = { kind: "event", eventKind: "hearing", entity: board };
    const due = { basis: "dependency", lead: 3, why: "posted three days before" };
    const source = { kind: "norm", norm: law.id, path: "2" };
    const id = await declared(w, fields(board, law, { trigger, due, source }));
    const hearing = await event(w, "hearing", "2026-03-12", [board]);
    const days = { earliest: "2026-03-12", latest: "2026-03-12" };
    const on = (of: Event["id"] | null) =>
      standsOn(w.obligations, w.ctx.ann, { obligation: id, days, occurrence: null, event: of });
    assert.equal((await read(w, id)).occurrences.length, 0, "it was displaced on the ninth");
    const told = on(hearing.id);
    const { sourceInForce: then } = told;
    assert.equal(then !== null && "answer" in then && then.answer.answer, "in_force", "on the day it was held");
    assert.deepEqual(
      [on(null), told].map((one) => one.on.includes(cites.document)),
      [false, true],
    );
    // Whoever can't see what ended the order reads the notice as displaced still.
    assert.ok(on(null).on.some((id) => id === ends.id));
  },

  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  "an act sets off a duty only where its source was in force that day, though it ended since; by an imprecise date only where it was on each":
    async (s) => {
      const w = await world(s);
      const { clerk, id } = await onMeetings(w, periodIn(captured(w), "2020-01-01", "2026-03-31"));
      const month = { value: "2026-03", precision: "edtf", zone: "America/Halifax" };
      const across = { value: "2026-03/2026-04", precision: "edtf", zone: "America/Halifax" };
      const after = { value: "2026-04", precision: "edtf", zone: "America/Halifax" };
      const held: Event[] = [];
      for (const date of ["2026-03-31", "2026-04-01", month, across, after])
        held.push(await event(w, "meeting", date, [clerk]));
      at(w, NOW);
      const { occurrences, notOwed } = await read(w, id);
      const told = held.map(({ id }) => {
        const one = occurrences.find(({ trigger }) => trigger.ref === id);
        return one === undefined ? null : [one.state, one.reason];
      });
      assert.deepEqual(told.slice(0, 2), [["overdue", null], null]);
      assert.deepEqual(
        told.slice(2).map((one) => one !== null),
        [true, true, false],
        "the one that may have come before the end stands",
      );
      assert.deepEqual(notOwed, [], "nothing was recorded of what set off nothing");
      const { items } = value(await overdueNow(w.obligations, w.ctx.ann, { obligation: id, after: null, limit: 10 }));
      assert.ok(items.every(({ occurrence }) => ![held[1]?.id, held[4]?.id].includes(occurrence.trigger.ref as never)));
      const { occurrence } =
        items.find(({ occurrence }) => occurrence.trigger.ref === held[0]?.id) ?? assert.fail("one is overdue");
      const { sourceInForce } = occurrence.derivation;
      assert.equal("answer" in sourceInForce && sourceInForce.answer.answer, "in_force", "as of that day");
    },

  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "what is due after its source ended is owed no more, and says the last day it was in force; what was due by that day, and what was met, stays":
    async (s) => {
      const w = await world(s);
      const [doc, matter] = [captured(w), { document: captured(w) }];
      const until = periodIn(doc, "2020-01-01", "2026-03-31");
      const due = (date: string) => ({ basis: "window", date: day(date) });
      const onLast = await onMeetings(w, until, due("2026-03-31"));
      const after = await onMeetings(w, until, due("2026-04-01"));
      const met = await onMeetings(w, until, due("2026-04-01"), { matter });
      const begun = await onMeetings(w, periodIn(doc, "2026-04-25", "2030-12-31"), due("2026-04-20"));
      for (const { clerk } of [onLast, after, met]) await event(w, "meeting", "2026-03-05", [clerk]);
      await event(w, "meeting", "2026-03-06", [met.clerk]);
      await event(w, "meeting", "2026-05-01", [begun.clerk]);
      const ended = { lastDay: "2026-03-31", exact: true };
      const told = async (id: string, asOf = NOW) => {
        const { occurrences } = value(
          await occurrencesFor(w.obligations, w.ctx.ann, { obligation: id, asOf, from: "2025-06-01", to: null }),
        );
        return occurrences.map(({ state, derivation: { sourceEnded } }) => [state, sourceEnded]);
      };
      at(w, NOW);
      const [one] = (await read(w, met.id)).occurrences;
      const match = { obligation: met.id, occurrence: one?.key, exception: null, payment: null, reason: "Read out." };
      const meets = async (date: string) =>
        wrote(w, matchOccurrence, { ...match, event: (await event(w, "communication", date, [met.clerk])).id });
      await meets("2026-04-15");
      assert.deepEqual(
        await told(met.id),
        [
          ["discharged", ended],
          ["discharged", ended],
        ],
        "nothing is late that was not owed",
      );
      await meets("2026-03-20");
      assert.deepEqual(await told(met.id), [
        ["met", undefined],
        ["discharged", ended],
      ]);
      assert.deepEqual(await told(onLast.id), [["overdue", undefined]], "due on its last day");
      assert.deepEqual(await told(after.id), [["discharged", ended]]);
      assert.deepEqual(await told(after.id, "2026-03-31T12:00:00Z"), [["pending", undefined]], "it hasn't ended yet");
      assert.deepEqual(await told(begun.id), [], "one that began after a due date that comes first sets off nothing");
      const ask = { matters: [matter as never], asOf: NOW as never };
      const { allMet } = value(await everyDutyMet(w.obligations, w.ctx.scheduler, ask));
      assert.equal(allMet, true, "what is owed no more doesn't stand in the way");
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a source amended, renewed or superseded has not ended; one repealed has; and where its last day isn't sure, the latest that may be is told as such":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const due = { basis: "window", date: day("2026-04-20") };
      const until = periodIn(doc, "2020-01-01", "2026-03-31");
      const month = { stated: true, date: { value: "2026-03", precision: "edtf", zone: "America/Halifax" } };
      const duties = {
        unsure: await onMeetings(w, { ...until, end: { ...month, cites: page(doc) } }, due),
        renewed: await onMeetings(w, until, due),
        ended: await onMeetings(w, until, due),
        amended: await onMeetings(w, periodIn(doc, "2020-01-01", "2030-12-31"), due),
        repealed: await onMeetings(w, periodIn(doc, "2020-01-01", "2030-12-31"), due),
      };
      const sourceOf = async (id: string) => {
        const { source } = (await looked(w, readObligation, { obligation: id, at: "2026-06-01" })).fields;
        return "norm" in source ? source.norm : assert.fail("a norm");
      };
      for (const [name, from] of [
        ["renewed", "2026-04-01"],
        ["ended", "2025-01-01"],
      ] as const) {
        const period = periodIn(doc, from, name === "ended" ? "2026-04-10" : "2030-12-31");
        const over = { citation: `By-law ${name}`, supersedes: await sourceOf(duties[name].id) };
        await norm(w, { ...over, period });
      }
      const text = captured(w);
      const by = await norm(w, { citation: "By-law 9", held: { state: "text", text: [page(text)] } });
      for (const [name, role] of [
        ["amended", "amends"],
        ["repealed", "repeals"],
      ] as const)
        value(
          await writeRelation(w.laws, w.ctx.ann, {
            ...{ kind: roleKinds(w.norms)[role] as never, from: { norm: by.id, path: null } },
            ...{ to: { norm: await sourceOf(duties[name].id), path: null }, cites: page(text) as never },
            ...{ effective: { date: "2026-04-01" }, detail: null, reason: "As the by-law says.", proposal: null },
          }),
        );
      for (const { clerk } of Object.values(duties)) await event(w, "meeting", "2026-02-05", [clerk]);
      const sources: Record<string, string> = {};
      for (const [name, { id }] of Object.entries(duties)) sources[name] = await sourceOf(id);
      at(w, NOW);
      const told: Record<string, unknown> = {};
      for (const [name, { id }] of Object.entries(duties)) {
        const [one] = (await read(w, id)).occurrences;
        told[name] = one?.derivation.sourceEnded ?? one?.state;
        // Of the norm alone the same is told, for a day that no duty names.
        const alone = (due: string) => normEnded(w.obligations, w.ctx.ann, sources[name] as never, due, "2026-06-01");
        assert.deepEqual(alone("2026-04-20"), one?.derivation.sourceEnded ?? null, name);
        assert.equal(alone("2026-03-31"), null, "due while it was in force");
        assert.deepEqual(dutyEnded(w.obligations, w.ctx.ann, id, "2026-06-01"), alone("2026-06-01"), "by its duty");
      }
      // Of a duty that rests on a portion, the portion's end is told, though the rest of the norm goes on.
      const part = await inForceNorm(w, { citation: "By-law 10" });
      await portion(w, part, "3");
      value(
        await writeRelation(w.laws, w.ctx.ann, {
          ...{ kind: roleKinds(w.norms).repeals as never, from: { norm: by.id, path: null } },
          ...{ to: { norm: part.id, path: "3" as never }, cites: page(text) as never },
          ...{ effective: { date: "2026-04-01" }, detail: null, reason: "As the by-law says.", proposal: null },
        }),
      );
      const source = { kind: "norm", norm: part.id, path: "3" };
      const onPart = await declared(w, fields(await entity(w), part, { source }));
      const partEnded = dutyEnded(w.obligations, w.ctx.ann, onPart, "2026-06-01");
      assert.deepEqual(partEnded, { lastDay: "2026-03-31", exact: true });
      assert.equal(normEnded(w.obligations, w.ctx.ann, part.id, "2026-06-01", "2026-06-01"), null);
      assert.deepEqual(told, {
        unsure: { lastDay: "2026-03-31", exact: false },
        renewed: "overdue",
        ended: { lastDay: "2026-04-10", exact: true },
        amended: "overdue",
        repealed: { lastDay: "2026-03-31", exact: true },
      });
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a source found to have ended before the due date ends the deadline once, for who may see that alone; its end corrected, the deadline comes back":
    async (s) => {
      const w = await world(s);
      const repeal = await event(w, "vote", "2030-12-31", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(captured(w)) };
      const due = { basis: "window", date: day("2026-06-10") };
      const { clerk, id } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } }, due);
      await event(w, "meeting", "2026-02-05", [clerk]);
      const [first] = value(eventOf(w.time, w.ctx.ann, repeal.id)).attestations;
      const attestation = { datedFact: await hiddenFact(w, "2026-03-15"), passage: null };
      await wrote(w, attest, { event: repeal.id, attestation });
      const all = value(eventOf(w.time, w.ctx.ann, repeal.id)).attestations;
      const second = all.find((one) => one.id !== first?.id);
      const after = async (now: string, governing: string | undefined) => {
        await wrote(w, chooseGoverning, { event: repeal.id, attestation: governing, reason: "It tells the day." });
        at(w, now);
        await firePass(w);
        await firePass(w);
        const readers = [w.ctx.ann, w.ctx.bo].map(async (ctx) => {
          const [one] = (await read(w, id, ctx)).occurrences;
          const recorded = one?.transitions.map(({ state, derivation }) => derivation.sourceEnded?.lastDay ?? state);
          const noticed = value(overdueNoticed(w.obligations, ctx, null, 10)).items.length;
          return [recorded?.join(" "), value(liveDeadlines(w.obligations)(ctx)).length, noticed];
        });
        return Promise.all(readers);
      };
      assert.deepEqual(await after("2026-06-01T12:00:00Z", first?.id), [
        ["pending", 1, 0],
        ["pending", 1, 0],
      ]);
      assert.deepEqual(await after("2026-06-01T14:00:00Z", second?.id), [
        ["pending 2026-03-15", 0, 0],
        ["pending", 1, 0],
      ]);
      assert.deepEqual(await after("2026-06-20T12:00:00Z", second?.id), [
        ["pending 2026-03-15", 0, 0],
        ["pending overdue", 1, 1],
      ]);
      assert.deepEqual(await after("2026-06-20T14:00:00Z", first?.id), [
        ["pending 2026-03-15 overdue", 1, 1],
        ["pending overdue", 1, 1],
      ]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the day a source ended, as one project's document alone says, is told in a recorded change to nobody who doesn't see that document":
    async (s) => {
      const w = await world(s);
      const ben = { ...w.ctx.bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
      const repeal = await event(w, "vote", "2030-12-31", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(captured(w)) };
      const due = { basis: "window", date: day("2026-06-10") };
      const { clerk, id } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } }, due);
      await event(w, "meeting", "2026-02-05", [clerk]);
      let passes = 0;
      for (const [date, restricted] of [
        ["2026-03-20", false],
        ["2030-06-01", true],
        ["2026-03-15", PROJECT_B],
      ] as const) {
        const datedFact = await heldFact(w, date, restricted);
        await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } }, w.ctx.ada);
        const all = value(eventOf(w.time, w.ctx.ada, repeal.id)).attestations;
        const attestation = all.find(({ by }) => "datedFact" in by && by.datedFact === datedFact)?.id;
        await wrote(w, chooseGoverning, { event: repeal.id, attestation, reason: "It tells the day." }, w.ctx.ada);
        passes += 1;
        at(w, `2026-06-01T1${passes}:00:00Z`);
        await firePass(w);
      }
      const key = (await read(w, id)).occurrences[0]?.key ?? assert.fail("an occurrence");
      const told = [w.ctx.ada, ben, w.ctx.ann].map((ctx) => {
        const known = value(stateKnownOn(w.obligations, ctx, id as ObligationId, key, "2026-12-31"));
        return [known?.state, known?.derivation.sourceEnded?.lastDay];
      });
      assert.deepEqual(told, [
        ["discharged", "2026-03-15"],
        ["discharged", "2026-03-20"],
        ["pending", undefined],
      ]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "where the record can't tell whether its source was in force that day, an occurrence comes to be overdue all the same, with that and why beside it":
    async (s) => {
      const w = await world(s);
      const open = { start: periodIn(captured(w), "2020-01-01", "2030-12-31").start, end: { stated: false } };
      const { clerk, id } = await onMeetings(w, open);
      await event(w, "meeting", "2026-02-05", [clerk]);
      await event(w, "meeting", "2027-02-05", [clerk]);
      at(w, NOW);
      await firePass(w);
      const { occurrences } = await read(w, id);
      const beside = { answer: "undetermined", reason: { boundNotStated: "end" }, version: null };
      const told = (one: Pick<Transition, "state" | "derivation">) => {
        const { sourceInForce } = one.derivation;
        return [one.state, "answer" in sourceInForce && { ...sourceInForce.answer }];
      };
      assert.deepEqual(occurrences.map(told), [
        ["overdue", beside],
        ["pending", beside],
      ]);
      assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items.map(told), [
        ["overdue", beside],
      ]);
      assert.equal(value(liveDeadlines(w.obligations)(w.ctx.ann)).length, 1);
    },

  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  "an event with no day known sets off what is due though its source ended since, and is owed no more only where it was due later":
    async (s) => {
      const w = await world(s);
      const states: unknown[] = [];
      for (const last of ["2026-02-20", "2026-02-10"]) {
        const stated = { basis: "window", date: day("2026-02-20") };
        const { clerk, id } = await onMeetings(w, periodIn(captured(w), "2020-01-01", last), stated);
        await event(w, "meeting", null, [clerk]);
        at(w, NOW);
        await firePass(w);
        await firePass(w);
        states.push(
          ...(await read(w, id)).undated.map((one) => [one.state, one.transitions.map(({ state }) => state)]),
        );
      }
      assert.deepEqual(states, [
        ["overdue", ["overdue"]],
        ["discharged", ["discharged"]],
      ]);
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a change whose state doesn't turn on the source reaches whoever may not see what tells of it, with what they read of it themselves":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const repeal = await event(w, "vote", null, []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(doc) };
      const { clerk } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } });
      // Only project A knows the day of the vote, by which it was in force still.
      const attestation = { datedFact: await hiddenFact(w, "2026-04-15"), passage: null };
      await wrote(w, attest, { event: repeal.id, attestation });
      await event(w, "meeting", "2026-02-05", [clerk]);
      at(w, NOW);
      await firePass(w);
      const noticed = (ctx: CallContext) =>
        value(overdueNoticed(w.obligations, ctx, null, 10)).items.map(({ derivation: { sourceInForce } }) =>
          "answer" in sourceInForce ? sourceInForce.answer.answer : null,
        );
      assert.deepEqual([noticed(w.ctx.ann), noticed(w.ctx.bo)], [["in_force"], ["undetermined"]]);
      assert.equal(value(liveDeadlines(w.obligations)(w.ctx.bo)).length, 1);
    },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a source found later to have ended before takes its occurrence with it, and what was recorded of it is kept and told; who may not see what ended it is told of nothing":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const repeal = await event(w, "vote", "2030-12-31", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(doc) };
      const { clerk, id } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } });
      await event(w, "meeting", "2026-02-05", [clerk]);
      const answer = await event(w, "communication", "2026-03-01", [clerk]);
      at(w, NOW);
      await firePass(w);
      const key = (await read(w, id)).occurrences[0]?.key ?? assert.fail("an occurrence");
      const match = { obligation: id, occurrence: key, exception: null, payment: null, reason: "Read out late." };
      const states = async (ctx: CallContext) => {
        const { occurrences, notOwed } = await read(w, id, ctx);
        const of = (all: readonly { readonly transitions: readonly { readonly state: string }[] }[]) =>
          all.map(({ transitions }) => transitions.map(({ state }) => state));
        return { occurrences: of(occurrences), notOwed: of(notOwed) };
      };
      assert.deepEqual(await states(w.ctx.ann), { occurrences: [["overdue"]], notOwed: [] });

      // It ended in January, as only a document of project A says.
      const given = { event: repeal.id, attestation: { datedFact: await hiddenFact(w, "2026-01-15"), passage: null } };
      await wrote(w, attest, given);
      const all = value(eventOf(w.time, w.ctx.ann, repeal.id)).attestations;
      const [stated, hidden] = [false, true].map((is) => all.find(({ by }) => "datedFact" in by === is)?.id);
      const govern = (attestation: string | undefined) =>
        wrote(w, chooseGoverning, { event: repeal.id, attestation, reason: "It tells the day." });
      await wrote(w, matchOccurrence, { ...match, event: answer.id });
      await govern(hidden);
      const { next } = obligationsChangedAfter(w.obligations, null, 500);
      w.clock.set(w.clock.now() + 3_600_000);
      await firePass(w);
      const { occurrences, notOwed } = await read(w, id);
      assert.deepEqual(occurrences, []);
      assert.deepEqual(
        notOwed.map((one) => [one.key, one.match?.reason, one.transitions.map(({ state }) => state)]),
        [[key, "Read out late.", ["overdue", "discharged"]]],
      );
      assert.equal(notOwed[0]?.transitions[1]?.cause, "source_changed");
      const { changes } = obligationsChangedAfter(w.obligations, next, 500);
      assert.deepEqual(
        changes.map((one) => one.occurrence),
        [key],
        "told onward once",
      );
      const one = { obligation: id as ObligationId, occurrence: key, asOf: NOW };
      const alone = await occurrenceAt(w.obligations, w.ctx.ann, one);
      refusedWith(alone, "occurrence_unknown");
      assert.equal(!alone.ok && alone.notOwed?.key, key);
      refusedWith(await act(w, matchOccurrence, { ...match, event: answer.id }), "occurrence_unknown");
      const live = (ctx: CallContext) => value(liveDeadlines(w.obligations)(ctx)).map((one) => one.deadline);
      assert.deepEqual([live(w.ctx.ann), live(w.ctx.bo)], [[], []]);
      // Bo reads the source as in force still, and is told of what met it as before.
      assert.deepEqual(await states(w.ctx.bo), { occurrences: [["overdue", "met_late"]], notOwed: [] });
      assert.equal(value(await occurrenceAt(w.obligations, w.ctx.bo, one)).occurrence.state, "met_late");

      await govern(stated);
      w.clock.set(w.clock.now() + 3_600_000);
      await firePass(w);
      assert.deepEqual(await states(w.ctx.ann), { occurrences: [["overdue", "discharged", "met_late"]], notOwed: [] });
      assert.deepEqual(await states(w.ctx.bo), { occurrences: [["overdue", "met_late"]], notOwed: [] });
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what is taken back and comes back in the same state is recorded again, and told a second time only to who saw it go":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const repeal = await event(w, "vote", "2030-12-31", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(doc) };
      const { clerk } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } });
      await event(w, "meeting", "2026-02-05", [clerk]);
      at(w, NOW);
      await firePass(w);
      const attestation = { datedFact: await hiddenFact(w, "2026-01-15"), passage: null };
      await wrote(w, attest, { event: repeal.id, attestation });
      const all = value(eventOf(w.time, w.ctx.ann, repeal.id)).attestations;
      for (const is of [true, false]) {
        const attestation = all.find(({ by }) => "datedFact" in by === is)?.id;
        await wrote(w, chooseGoverning, { event: repeal.id, attestation, reason: "It tells the day." });
        w.clock.set(w.clock.now() + 3_600_000);
        await firePass(w);
      }
      const count = (ctx: CallContext) => [
        value(overdueNoticed(w.obligations, ctx, null, 10)).items.length,
        value(liveDeadlines(w.obligations)(ctx)).length,
      ];
      assert.deepEqual(
        [count(w.ctx.ann), count(w.ctx.bo)],
        [
          [2, 1],
          [1, 1],
        ],
      );
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who may not see that the source had ended keeps the deadline and is told once when it passes; who sees it is told of neither":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const repeal = await event(w, "vote", "2030-12-31", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(doc) };
      const due = { basis: "window", date: day("2026-06-10") };
      const { clerk, id } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } }, due);
      const attestation = { datedFact: await hiddenFact(w, "2026-01-15"), passage: null };
      await wrote(w, attest, { event: repeal.id, attestation });
      const all = value(eventOf(w.time, w.ctx.ann, repeal.id)).attestations;
      const govern = (isHidden: boolean) => {
        const attestation = all.find(({ by }) => "datedFact" in by === isHidden)?.id;
        return wrote(w, chooseGoverning, { event: repeal.id, attestation, reason: "It tells the day." });
      };
      await govern(true);
      await event(w, "meeting", "2026-02-05", [clerk]);
      const count = (ctx: CallContext) => [
        value(overdueNoticed(w.obligations, ctx, null, 10)).items.length,
        value(liveDeadlines(w.obligations)(ctx)).length,
      ];
      const counts = async (now: string) => {
        at(w, now);
        await firePass(w);
        return [count(w.ctx.ann), count(w.ctx.bo)];
      };
      assert.deepEqual(await counts(NOW), [
        [0, 0],
        [0, 1],
      ]);
      assert.deepEqual(await counts("2026-06-20T12:00:00Z"), [
        [0, 0],
        [1, 1],
      ]);
      assert.deepEqual((await read(w, id)).notOwed, [], "nothing hints to who sees it at what others are told");
      await govern(false);
      assert.deepEqual(await counts("2026-06-20T14:00:00Z"), [
        [1, 1],
        [1, 1],
      ]);
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a source's end told, and taken back, by what all see and by what one alone sees: each is told every change on what they see, once, and no other":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const repeal = await event(w, "vote", "2030-12-31", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(doc) };
      const due = { basis: "window", date: day("2026-06-10") };
      const { clerk, id } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } }, due);
      await event(w, "meeting", "2026-02-05", [clerk]);
      const attestations = () => value(eventOf(w.time, w.ctx.ann, repeal.id)).attestations;
      const by = new Map([["stands", attestations()[0]?.id]]);
      const facts = {
        ended: await heldFact(w, "2026-01-10"),
        "ended, hidden": await hiddenFact(w, "2026-01-15"),
        "stands, hidden": await hiddenFact(w, "2030-06-01"),
      };
      for (const [name, datedFact] of Object.entries(facts)) {
        await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } });
        by.set(name, attestations().find((one) => ![...by.values()].includes(one.id))?.id);
      }
      let passes = 0;
      /** What each of the two was told, has as a deadline and was noticed of, once these governed in turn. */
      const after = async (...names: string[]) => {
        for (const name of names) {
          w.clock.set(w.clock.now() + 1000);
          const attestation = by.get(name) ?? assert.fail(name);
          await wrote(w, chooseGoverning, { event: repeal.id, attestation, reason: "It tells the day." });
        }
        // The day it is due passes before the third.
        passes += 1;
        w.clock.set(Date.parse(passes < 3 ? NOW : "2026-06-20T12:00:00Z") + passes * 3_600_000);
        await firePass(w);
        return Promise.all(
          [w.ctx.ann, w.ctx.bo].map(async (ctx) => {
            const { occurrences, notOwed } = await read(w, id, ctx);
            const told = [...occurrences, ...notOwed].flatMap(({ transitions }) => transitions.map((one) => one.state));
            const noticed = value(overdueNoticed(w.obligations, ctx, null, 20)).items.length;
            return [told.join(" "), value(liveDeadlines(w.obligations)(ctx)).length, noticed];
          }),
        );
      };
      const walk: Record<string, unknown> = {
        "it stands": await after("stands"),
        "it ended, as one alone sees": await after("ended, hidden"),
        "the due day passes": await after(),
        "it ended, as all see": await after("ended"),
        "what one alone sees gives it back": await after("stands, hidden"),
        "it stands for all again": await after("stands"),
        "it ended for all at once": await after("ended"),
        "it ended by what one alone sees too": await after("ended, hidden"),
        "it is given back to all at once": await after("stands"),
        "it ended for all but the one": await after("ended", "stands, hidden"),
        "it ended for the one too": await after("ended"),
      };
      const [p, o, d] = ["pending", "overdue", "discharged"];
      assert.deepEqual(walk, {
        "it stands": [
          [p, 1, 0],
          [p, 1, 0],
        ],
        "it ended, as one alone sees": [
          [`${p} ${d}`, 0, 0],
          [p, 1, 0],
        ],
        "the due day passes": [
          [`${p} ${d}`, 0, 0],
          [`${p} ${o}`, 1, 1],
        ],
        "it ended, as all see": [
          [`${p} ${d}`, 0, 0],
          [`${p} ${o} ${d}`, 0, 1],
        ],
        "what one alone sees gives it back": [
          [`${p} ${d} ${o}`, 1, 1],
          [`${p} ${o} ${d}`, 0, 1],
        ],
        "it stands for all again": [
          [`${p} ${d} ${o}`, 1, 1],
          [`${p} ${o} ${d} ${o}`, 1, 2],
        ],
        "it ended for all at once": [
          [`${p} ${d} ${o} ${d}`, 0, 1],
          [`${p} ${o} ${d} ${o} ${d}`, 0, 2],
        ],
        "it ended by what one alone sees too": [
          [`${p} ${d} ${o} ${d}`, 0, 1],
          [`${p} ${o} ${d} ${o} ${d}`, 0, 2],
        ],
        "it is given back to all at once": [
          [`${p} ${d} ${o} ${d} ${o}`, 1, 2],
          [`${p} ${o} ${d} ${o} ${d} ${o}`, 1, 3],
        ],
        "it ended for all but the one": [
          [`${p} ${d} ${o} ${d} ${o}`, 1, 2],
          [`${p} ${o} ${d} ${o} ${d} ${o} ${d}`, 0, 3],
        ],
        "it ended for the one too": [
          [`${p} ${d} ${o} ${d} ${o} ${d}`, 0, 2],
          [`${p} ${o} ${d} ${o} ${d} ${o} ${d}`, 0, 3],
        ],
      });
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "documents of two projects tell of a source's end, each deleted later: whoever saw one is then told what they weren't for it, a passed deadline too, and nobody else hears of it":
    async (s) => {
      const w = await world(s);
      const ben = { ...w.ctx.bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
      const repeal = await event(w, "vote", "2026-01-10", []);
      const start = { stated: true, date: day("2020-01-01"), cites: page(captured(w)) };
      const due = (date: string) => ({ basis: "window", date: day(date) });
      const { clerk, id } = await onMeetings(w, { start, end: { stated: true, event: repeal.id } }, due("2026-06-10"));
      await onMeetings(w, periodIn(captured(w), "2020-01-01", "2030-12-31"), due("2026-06-22"), {
        trigger: { kind: "event", eventKind: "meeting", entity: clerk },
      });
      await event(w, "meeting", "2026-02-05", [clerk]);
      /** Attests the day of the repeal by a document of its own, and has that govern; answers the document. */
      const governs = async (date: string, restricted: boolean | Id<string>) => {
        const datedFact = await heldFact(w, date, restricted);
        await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } }, w.ctx.ada);
        const all = value(eventOf(w.time, w.ctx.ada, repeal.id)).attestations;
        const made = all.find(({ by }) => "datedFact" in by && by.datedFact === datedFact) ?? assert.fail("attested");
        const given = { event: repeal.id, attestation: made.id, reason: "It tells the day." };
        await wrote(w, chooseGoverning, given, w.ctx.ada);
        return datedFactOf(w.time, w.ctx.ada, datedFact)?.passage?.document ?? assert.fail("a document");
      };
      const readers = [w.ctx.ann, ben, w.ctx.bo].map((ctx) => ({ ctx, position: null as OverduePosition | null }));
      let key: OccurrenceKey | null = null;
      /** What each was told last, whether it is a deadline of theirs, and of how many they are noticed since. */
      const after = async (now: string) => {
        at(w, now);
        await firePass(w);
        // Where one is told of it for the first time and another anew, the second of the two is recorded a second later.
        w.clock.set(w.clock.now() + 1000);
        await firePass(w);
        key ??= (await read(w, id)).occurrences[0]?.key ?? assert.fail("an occurrence");
        return readers.map((reader) => {
          const known = value(stateKnownOn(w.obligations, reader.ctx, id as ObligationId, key as never, "2026-12-31"));
          const { items, next } = value(overdueNoticed(w.obligations, reader.ctx, reader.position, 10));
          reader.position = next;
          const live = value(liveDeadlines(w.obligations)(reader.ctx)).some(({ deadline }) => deadline === key);
          return [known?.state ?? null, live, items.length];
        });
      };
      const [none, pending, taken] = [
        [null, false, 0],
        ["pending", true, 0],
        ["discharged", false, 0],
      ];
      const first = await governs("2030-06-01", true);
      assert.deepEqual(await after(NOW), [pending, none, none], "only one project's document keeps it in force");
      await expunged(w, first, { ground: "confidential" });
      assert.deepEqual(await after("2026-06-01T14:00:00Z"), [taken, none, none], "that one is deleted");
      await governs("2030-12-31", false);
      assert.deepEqual(await after("2026-06-01T16:00:00Z"), [pending, pending, pending], "it stands for all");
      const second = await governs("2026-01-15", PROJECT_B);
      assert.deepEqual(await after("2026-06-01T18:00:00Z"), [pending, taken, pending], "the other project's ends it");
      const passed = ["overdue", true, 1];
      assert.deepEqual(await after("2026-06-20T12:00:00Z"), [passed, taken, passed], "its day passes");
      const [still, unmoved] = [
        ["overdue", true, 1],
        ["discharged", false, 1],
      ];
      assert.deepEqual(await after("2026-06-25T12:00:00Z"), [still, unmoved, still], "all are noticed of another");
      await expunged(w, second, { ground: "confidential" });
      const same = ["overdue", true, 0];
      assert.deepEqual(await after("2026-06-25T14:00:00Z"), [same, passed, same], "that one is deleted too");
      await governs("2026-01-12", true);
      const ended = ["discharged", false, 0];
      assert.deepEqual(await after("2026-06-25T16:00:00Z"), [ended, same, same], "the first project's ends it");
      await governs("2030-06-01", PROJECT_B);
      const back = await after("2026-06-25T18:00:00Z");
      assert.deepEqual(
        back,
        [ended, same, same],
        "the other's gives it back: who sees the first alone still reads its end",
      );
    },
});
