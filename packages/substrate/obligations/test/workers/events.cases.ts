// Obligations set running by an event: the consumer reads the events concerning the trigger's entity through time's
// synchronous read, so their occurrences get recorded changes, reach "Noticed" and are live deadlines, each only for a
// call that may see the event and its naming the entity; the read is bounded, and its cut is stated.
import assert from "node:assert/strict";
import { attest, chooseGoverning, holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  everyDutyMet,
  liveDeadlines,
  matchOccurrence,
  type ObligationId,
  type Occurrence,
  type Occurrences,
  occurrencesOf,
  overdueNoticed,
  type Transition,
  transitionsOf,
  withdrawObligation,
} from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  fireOnce,
  firePass,
  hiddenFact,
  looked,
  norm,
  staleWhen,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** A duty of the clerk set running by each communication concerning the clerk, due by Port Ellery's reply rule,
 *  declared on 1 March. */
async function onRequests(w: World): Promise<{ readonly clerk: string; readonly id: ObligationId }> {
  at(w, "2026-03-01T16:00:00Z");
  const clerk = await entity(w);
  const n = await norm(w);
  const id = await declared(
    w,
    fields(clerk, n, { trigger: { kind: "event", eventKind: "communication", entity: clerk } }),
  );
  return { clerk, id };
}

const recorded = async (w: World, id: string, ctx = w.ctx.ann): Promise<readonly Transition[]> =>
  (await looked(w, transitionsOf, { obligation: id, occurrence: null, knownOn: null, after: null, limit: 500 }, ctx))
    .items;

const read = async (w: World, id: string, ctx = w.ctx.ann): Promise<Occurrences> =>
  looked(w, occurrencesOf, { obligation: id, asOf: "2026-03-04T16:00:00Z", from: null, to: null }, ctx);

const derived = async (w: World, id: string, ctx = w.ctx.ann): Promise<readonly Occurrence[]> =>
  (await read(w, id, ctx)).occurrences;

/** Lets the object commit what it has written. Each request and each wake is its own in production; run on without a
 *  timer between them, a case is one storage operation, which the platform ends at 30 seconds on a slow machine. */
const turn = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Does an act so many times over. Each is its own request in production; yielding to a timer lets the object commit what
 *  it has written, which would otherwise wait for the last and outlast the platform's bound on one storage operation. */
async function times(count: number, act: (n: number) => Promise<unknown>): Promise<void> {
  for (let n = 0; n < count; n++) {
    if (n % 20 === 0) await turn();
    await act(n);
  }
}

export const Cases = casesObject({
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "an obligation set running by an event gets recorded changes, reaches Noticed and is a live deadline": async (s) => {
    const w = await world(s);
    const { clerk, id } = await onRequests(w);
    const early = await event(w, "communication", "2026-02-02", [clerk]);
    const late = await event(w, "communication", "2026-02-20", [clerk]);
    await fireOnce(w);
    const first = await recorded(w, id);
    assert.equal(first.length, 2, "one change per event, as the members' read derives them");
    assert.ok(first.every((t) => t.state === "pending" && t.cause === "first_derived" && t.by === "scheduler"));
    const keys = new Map((await derived(w, id)).map((o) => [o.trigger.ref, o.key]));
    assert.deepEqual(first.map((t) => t.occurrence).sort(), [keys.get(early.id), keys.get(late.id)].sort());
    const live = value(liveDeadlines(w.obligations)(w.ctx.ann));
    assert.deepEqual(live.map((one) => one.deadline).sort(), [...keys.values()].sort());
    for (const one of live) assert.ok("anchor" in one.ask && "event" in one.ask.anchor);
    at(w, "2026-03-04T16:00:00Z");
    await fireOnce(w);
    const noticed = value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items;
    assert.deepEqual(
      noticed.map((t) => [t.occurrence, t.state, t.cause]),
      [[keys.get(early.id), "overdue", "due_passed"]],
    );
    assert.deepEqual(noticed[0]?.derivation.triggerDate, early.when);
    assert.deepEqual((await read(w, id)).unread, [], "a read whole states no cut");
  },

  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a change whose trigger date comes from an attestation the call may not see is told it by the day that it sees":
    async (s) => {
      const w = await world(s);
      const { clerk, id } = await onRequests(w);
      // Bo sees the event and its naming the clerk through a public testimony with no date; only Ann's document dates it.
      const undated = await event(w, "communication", null, [clerk]);
      await wrote(w, attest, {
        event: undated.id,
        attestation: { datedFact: await hiddenFact(w, "2026-02-09"), passage: null },
      });
      await fireOnce(w);
      at(w, "2026-03-20T16:00:00Z");
      await fireOnce(w);
      const ann = await recorded(w, id);
      assert.deepEqual(
        ann.map((t) => [t.state, t.derivation.triggerDate?.value]),
        [
          ["pending", "2026-02-09"],
          ["overdue", "2026-02-09"],
        ],
      );
      const [asBo, ...more] = await recorded(w, id, w.ctx.bo);
      assert.deepEqual(
        [asBo?.state, asBo?.derivation.triggerDate, asBo?.derivation.dueDate],
        ["undetermined", null, null],
      );
      assert.deepEqual(more, [], "the date and the due date counted from it are Ann's alone");
      assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.bo, null, 10)).items, []);
      assert.deepEqual(
        value(liveDeadlines(w.obligations)(w.ctx.bo)).map((one) => one.deadline),
        [asBo?.occurrence],
        "it is live to him by what he sees, which gives no day",
      );
      assert.equal(value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items.length, 1);
      assert.equal(value(liveDeadlines(w.obligations)(w.ctx.ann)).length, 1);
      // Bo's own read, through time's windowed read, derives no occurrence from an event it cannot place in time.
      const bo = await read(w, id, w.ctx.bo);
      assert.deepEqual(bo.occurrences, []);
      assert.deepEqual(
        bo.undated.map((o) => [o.trigger.ref, o.trigger.when, o.transitions]),
        [[undated.id, null, [asBo]]],
        "it is said apart that he sees one with no date",
      );
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:vehp3e — Each participant cites the attestation that states it
  "a change resting on an event is answered only to a call that may see the event and that it concerns the entity":
    async (s) => {
      const w = await world(s);
      const { clerk, id } = await onRequests(w);
      const open = await event(w, "communication", "2026-02-02", [clerk]);
      // An event only Ann may see.
      const hidden = await wrote(w, holdEvent, {
        kind: "communication",
        status: "scheduled",
        attestation: { datedFact: await hiddenFact(w, "2026-02-09"), passage: null },
        where: null,
        concerns: [clerk],
        within: null,
      });
      // An event Bo sees through a public testimony, whose concerning the clerk only Ann's document states.
      const linked = await wrote(w, holdEvent, {
        kind: "communication",
        status: "scheduled",
        attestation: { datedFact: await hiddenFact(w, "2026-02-16"), passage: null },
        where: null,
        concerns: [clerk],
        within: null,
      });
      await wrote(w, attest, {
        event: linked.id,
        attestation: { testimony: { basis: "I saw the letter.", date: "2026-02-16" } },
      });
      await fireOnce(w);
      at(w, "2026-03-20T16:00:00Z");
      await fireOnce(w);
      const ann = await recorded(w, id);
      assert.equal(new Set(ann.map((t) => t.occurrence)).size, 3, "the consumer read all three events");
      const keys = new Map((await derived(w, id)).map((o) => [o.trigger.ref, o.key]));
      const bo = await recorded(w, id, w.ctx.bo);
      assert.deepEqual([...new Set(bo.map((t) => t.occurrence))], [keys.get(open.id)]);
      // Bo's own read derives only the occurrence of the event he sees concerning the clerk.
      assert.deepEqual(
        (await derived(w, id, w.ctx.bo)).map((o) => o.trigger.ref),
        [open.id],
      );
      assert.deepEqual(
        value(overdueNoticed(w.obligations, w.ctx.bo, null, 10)).items.map((t) => t.occurrence),
        [keys.get(open.id)],
      );
      assert.equal(value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items.length, 3);
      assert.deepEqual(
        value(liveDeadlines(w.obligations)(w.ctx.bo)).map((one) => one.deadline),
        [keys.get(open.id)],
      );
      assert.ok(keys.has(hidden.id) && keys.has(linked.id));
    },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the consumer goes through any number of events a part at a firing, and says so until it has read them all": async (
    s,
  ) => {
    const w = await world(s);
    const spread = await onRequests(w);
    const full = await onRequests(w);
    for (const day of ["2026-01-10", "2026-01-11"])
      await times(260, () => event(w, "communication", day, [spread.clerk]));
    await times(502, () => event(w, "communication", "2026-01-10", [full.clerk]));
    await event(w, "communication", "2026-02-20", [full.clerk]);
    await turn();
    const first = [spread.id, full.id].sort()[0] === spread.id ? spread : full;
    const total = first === spread ? 520 : 503;
    await fireOnce(w);
    /** What a member's read derives: its cut, and the events whose occurrence has no recorded change. */
    const answered = async (id: string) => {
      await turn();
      const { occurrences, unread } = await read(w, id);
      const without = occurrences.filter((o) => o.transitions.length === 0).map((o) => o.trigger.ref);
      return { derived: occurrences.length, unread, without };
    };
    const cut = await answered(first.id);
    assert.deepEqual([cut.derived, cut.without.length], [total, total - 200]);
    assert.deepEqual(cut.unread, [{ source: "transitions", why: "truncated", code: null }]);
    await turn();
    assert.equal(await firePass(w), 5, "1,023 events, 200 a firing, less the one before");
    assert.deepEqual(await answered(spread.id), { derived: 520, unread: [], without: [] });
    assert.deepEqual(await answered(full.id), { derived: 503, unread: [], without: [] }, "all on one day");
    assert.equal(await firePass(w), 1, "nothing is left of the pass");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "an event the consumer can't read is said to be so through every part of its pass and after it, until one reads all":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const clerk = await entity(w);
      const law = await norm(w);
      const trigger = { kind: "event", eventKind: "communication", entity: clerk };
      const ids: string[] = [];
      await times(205, async () => ids.push((await event(w, "communication", "2026-01-10", [clerk])).id));
      ids.sort();
      await turn();
      const refused = [{ source: "transitions", why: "refused", code: "when_stale" }];
      // One in the first part of the pass, whose later part is still to come; and one in its last part alone.
      for (const [stale, first] of [
        [ids[0], refused],
        [ids.at(-1), [{ source: "transitions", why: "truncated", code: null }]],
      ] as const) {
        const putBack = staleWhen(s, stale ?? "");
        const id = await declared(w, fields(clerk, law, { trigger }));
        const unread = async () => (await read(w, id)).unread.filter(({ source }) => source === "transitions");
        await fireOnce(w);
        assert.deepEqual(await unread(), first);
        await firePass(w);
        assert.deepEqual(await unread(), refused, "past the pass's end");
        putBack();
        w.clock.set(w.clock.now() + 3_600_000);
        await firePass(w);
        assert.deepEqual(await unread(), []);
        assert.ok((await derived(w, id)).every((one) => one.transitions.length === 1));
        await wrote(w, withdrawObligation, { obligation: id, reason: "Read through." });
      }
    },

  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an event whose start is open gets its recorded change however many events come after it": async (s) => {
    const w = await world(s);
    const { clerk, id } = await onRequests(w);
    const until = { value: "../2026-01-05", precision: "edtf", zone: "America/Halifax" };
    const open = await event(w, "communication", until as never, [clerk]);
    await times(501, (n) => event(w, "communication", n < 250 ? "2026-01-10" : "2026-01-11", [clerk]));
    await turn();
    await firePass(w);
    await turn();
    const { occurrences, unread } = await read(w, id);
    assert.deepEqual([occurrences.length, unread], [502, []]);
    assert.equal(occurrences.find((o) => o.trigger.ref === open.id)?.transitions.length, 1);
    assert.ok(occurrences.every((o) => o.transitions.length === 1));
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "nothing is owed for an event canceled, one put off is undetermined, and neither is noticed as overdue": async (
    s,
  ) => {
    const w = await world(s);
    const { clerk, id } = await onRequests(w);
    const n = await norm(w);
    const trigger = { kind: "event", eventKind: "communication", entity: clerk };
    // The team's own dates: one counted from the event itself, one stated whatever day the event holds.
    const own = await declared(w, fields(clerk, n, { trigger, due: { basis: "window", date: null } }));
    const stated = await declared(w, fields(clerk, n, { trigger, due: { basis: "window", date: day("2026-02-20") } }));
    const canceled = await event(w, "communication", "2026-02-01", [clerk]);
    const postponed = await event(w, "communication", "2026-02-02", [clerk]);
    const secret = await event(w, "communication", "2026-02-03", [clerk]);
    const said = { testimony: { basis: "The notice says so.", date: null } };
    const hidden = { datedFact: await hiddenFact(w, "2026-02-03"), passage: null };
    await wrote(w, setStatus, { event: canceled.id, status: "canceled", attestation: said });
    await wrote(w, setStatus, { event: postponed.id, status: "postponed", attestation: said });
    await wrote(w, setStatus, { event: secret.id, status: "canceled", attestation: hidden });
    at(w, "2026-03-04T16:00:00Z");
    await fireOnce(w);
    // What sets each occurrence running is placed nowhere, as the event did not happen on the day it holds.
    const all = async (of: string, ctx = w.ctx.ann) => {
      const { occurrences, undated } = await read(w, of, ctx);
      const found = new Map([...occurrences, ...undated].map((one) => [one.trigger.ref, one]));
      return [canceled, postponed, secret].map((one) => found.get(one.id) ?? assert.fail(one.id));
    };
    const states = async (of: string, ctx = w.ctx.ann) =>
      (await all(of, ctx)).map((o) => [o.state, o.reason, o.transitions.map((t) => t.state)]);
    const off = ["discharged", null, ["discharged"]];
    const open = ["undetermined", "trigger_postponed", ["undetermined"]];
    assert.deepEqual(await states(id), [off, open, off]);
    assert.deepEqual(await states(own), [off, open, off]);
    assert.deepEqual(await states(stated), [off, ["overdue", null, ["overdue"]], off]);
    const triggers = async (ctx = w.ctx.ann) => (await all(id, ctx)).map((one) => one.trigger.when?.value ?? null);
    assert.deepEqual([await triggers(), await triggers(w.ctx.bo)], [Array(3).fill(null), [null, null, "2026-02-03"]]);
    assert.deepEqual((await all(id))[0]?.due, {
      nothingOwed: "event_canceled",
      basisKind: "rule",
      lawSet: true,
    });
    assert.deepEqual(
      value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items.map((t) => t.obligation),
      [stated],
    );
    // Bo may not see that the third was canceled: he derives it by its date, and no recorded change tells him.
    assert.deepEqual(await states(id, w.ctx.bo), [off, open, ["overdue", null, []]]);
    // Rescheduled, it still holds the day it was put off from, and is timed from its new day once that governs.
    const moved = { testimony: { basis: "The new notice says so.", date: "2026-02-03" } };
    const told = await wrote(w, setStatus, { event: postponed.id, status: "rescheduled", attestation: moved });
    const ofMoved = async (one: string) => {
      const found = (await all(one))[1];
      return [found?.state, found?.reason];
    };
    for (const one of [id, own]) assert.deepEqual(await ofMoved(one), ["undetermined", "trigger_postponed"]);
    const governs = told.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: postponed.id, attestation: governs, reason: "The later notice." });
    for (const one of [id, own]) assert.deepEqual(await ofMoved(one), ["overdue", null]);
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an event put off or canceled is passed over in no window, and the day it holds never lets every duty be said to be met":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const clerk = await entity(w);
      const report = captured(w);
      const trigger = { kind: "event", eventKind: "communication", entity: clerk };
      const id = await declared(w, fields(clerk, await norm(w), { matter: { document: report }, trigger }));
      const asOf = "2026-03-09T16:00:00Z";
      const asked = { matters: [{ document: report as never }], asOf: asOf as never };
      const all = async () => value(await everyDutyMet(w.obligations, w.ctx.scheduler, asked)).allMet;
      const said = { testimony: { basis: "The notice says so.", date: null } };
      const met = await event(w, "communication", "2026-02-20", [clerk]);
      const [one] = (await read(w, id)).occurrences;
      const reason = "They answered.";
      const match = { obligation: id, occurrence: one?.key, event: met.id, exception: null, payment: null, reason };
      await wrote(w, matchOccurrence, match);
      const early = await event(w, "communication", "2020-02-03", [clerk]);
      const ahead = await event(w, "communication", "2026-05-03", [clerk]);
      const undated = async (from: string | null, to: string | null) =>
        (await looked(w, occurrencesOf, { obligation: id, asOf, from, to })).undated
          .map((found) => found.trigger.ref)
          .sort();
      assert.deepEqual([await all(), await undated(null, null)], [true, []], "none of another day is the window's");
      await wrote(w, setStatus, { event: early.id, status: "canceled", attestation: said });
      assert.equal(await all(), true, "nothing is owed for it");
      await wrote(w, setStatus, { event: ahead.id, status: "postponed", attestation: said });
      assert.equal(await all(), false, "it may have been held since");
      const both = [early.id, ahead.id].sort();
      for (const [from, to] of [
        [null, null],
        ["2026-02-01", "2026-02-28"],
        ["2026-05-01", "2026-05-31"],
      ] as const)
        assert.deepEqual(await undated(from, to), both);
      await wrote(w, setStatus, { event: ahead.id, status: "canceled", attestation: said });
      assert.equal(await all(), true);
      await wrote(w, setStatus, { event: met.id, status: "canceled", attestation: said });
      assert.equal(await all(), false, "no duty is left to be met");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  "an event with no date starts an occurrence answered apart as undetermined, recorded, and matched once its date is known":
    async (s) => {
      const w = await world(s);
      const { clerk, id } = await onRequests(w);
      const dated = await event(w, "communication", "2026-02-20", [clerk]);
      const undated = await event(w, "communication", null, [clerk]);
      await fireOnce(w);
      const first = await read(w, id);
      assert.deepEqual(
        first.occurrences.map((o) => o.trigger.ref),
        [dated.id],
      );
      assert.deepEqual(
        first.undated.map((o) => [o.trigger.ref, o.state, o.reason, o.transitions.map((t) => t.state)]),
        [[undated.id, "undetermined", "trigger_undated", ["undetermined"]]],
      );
      await wrote(w, attest, {
        event: undated.id,
        attestation: { testimony: { basis: "I found the envelope.", date: "2026-02-21" } },
      });
      await fireOnce(w);
      const second = await read(w, id);
      assert.deepEqual(second.undated, []);
      assert.deepEqual(
        second.occurrences.map((o) => [o.trigger.ref, o.key === first.undated[0]?.key]),
        [
          [dated.id, false],
          [undated.id, true],
        ],
      );
    },
});
