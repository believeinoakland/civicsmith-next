// What a duty reads once an event that met it, that dated its payment, or that bounds its law or the one in that law's
// place, was withdrawn as recorded by mistake: nobody is called late for that, until a member puts right what it goes by.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { writeOverride } from "@civicsmith/substrate-norms";
import { attest, bringEventBack, holdEvent, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type Match, matchOccurrence, type Occurrence, occurrencesOf, transitionsFor } from "../../contract.ts";
import {
  act,
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  heldFact,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  page,
  payment,
  portion,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** Before the duty is due, and a month after. */
const [BEFORE, AFTER] = ["2026-02-17T12:00:00Z", "2026-03-20T12:00:00Z"];
/** The duties here are set off on 2 February 2026 and due on the 20th. */
const due = { basis: "window", date: day("2026-02-20") };
const reason = "I read the wrong line.";

async function occurrencesAt(w: World, obligation: string, asOf: string): Promise<readonly Occurrence[]> {
  return (await looked(w, occurrencesOf, { obligation, asOf, from: "2025-06-01", to: "2027-06-01" })).occurrences;
}
/** The state of the one occurrence of a duty, and why it is undetermined. */
async function told(w: World, obligation: string, asOf: string) {
  const [one = assert.fail("it has no occurrence")] = await occurrencesAt(w, obligation, asOf);
  return [one.state, one.reason];
}
async function matching(w: World, obligation: string) {
  const [one = assert.fail("it has no occurrence")] = await occurrencesAt(w, obligation, AFTER);
  const by = { obligation, occurrence: one.key, event: null, exception: null, payment: null, reason: "It was filed." };
  return (met: Partial<Pick<Match, "event" | "payment">>) => ({ ...by, ...met });
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "a duty met by an event that was withdrawn is undetermined once it is due, until the match is taken back": async (
    s,
  ) => {
    const w = await world(s);
    at(w, BEFORE);
    const clerk = await entity(w);
    const obligation = await declared(w, fields(clerk, await norm(w), { due }));
    const filing = (await event(w, "filing", "2026-02-16", [clerk])).id;
    const match = await matching(w, obligation);
    await wrote(w, matchOccurrence, match({ event: filing }));
    assert.deepEqual(await told(w, obligation, AFTER), ["met", null]);
    await wrote(w, withdrawEvent, { event: filing, reason });

    assert.deepEqual(await told(w, obligation, BEFORE), ["pending", null]);
    assert.deepEqual(await told(w, obligation, AFTER), ["undetermined", "event_withdrawn"]);
    assert.equal((await occurrencesAt(w, obligation, AFTER))[0]?.match?.event, filing);
    refusedWith(await act(w, matchOccurrence, match({ event: filing })), "event_unknown");

    // A calculation that meets it in time does so still; by one of a later day it isn't late, since the filing was before.
    const [{ key } = assert.fail("it has no occurrence")] = await occurrencesAt(w, obligation, AFTER);
    const measured = (on: string) => ({
      ...{ calculation: "CALC-2026-0001" as never, when: day(on) as never, current: true, meets: true },
      grade: { scale: "capture", letter: "B" } as never,
    });
    w.fakes.evidence = new Map([[key, [measured("2026-02-10")]]]);
    assert.deepEqual(await told(w, obligation, AFTER), ["met", null]);
    w.fakes.evidence = new Map([[key, [measured("2026-03-05")]]]);
    assert.deepEqual(await told(w, obligation, AFTER), ["undetermined", "event_withdrawn"]);
    w.fakes.evidence = new Map();

    await wrote(w, bringEventBack, { event: filing });
    assert.deepEqual(await told(w, obligation, AFTER), ["met", null]);
    await wrote(w, withdrawEvent, { event: filing, reason });
    await wrote(w, matchOccurrence, match({}));
    assert.deepEqual(await told(w, obligation, AFTER), ["overdue", null]);
  },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a payment whose day came from an event that was withdrawn isn't told as late by its accounting period": async (
    s,
  ) => {
    const w = await world(s);
    at(w, BEFORE);
    const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
    const paid = (await event(w, "communication", "2026-02-16", [clerk])).id;
    const fact = await payment(w, clerk, vendor, "$1,000.00", [paid]);
    const performance = { act: "pay the hauler", moneyFacts: [fact], reaches: [] };
    const obligation = await declared(w, fields(clerk, await norm(w), { performance, due }));
    await wrote(w, matchOccurrence, (await matching(w, obligation))({ payment: [fact] }));
    assert.deepEqual(await told(w, obligation, AFTER), ["met", null]);
    await wrote(w, withdrawEvent, { event: paid, reason });
    assert.deepEqual(await told(w, obligation, AFTER), ["undetermined", "event_withdrawn"]);
  },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a payment isn't late by a later event of its own since the first was withdrawn; but a duty whose next instalment is still to come is overdue":
    async (s) => {
      const w = await world(s);
      at(w, BEFORE);
      const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const sent = async (on: string) => (await event(w, "communication", on, [clerk])).id;
      const [paid, cleared, next] = [await sent("2026-02-16"), await sent("2026-03-10"), await sent("2026-04-10")];
      const first = await payment(w, clerk, vendor, "$1,000.00", [paid, cleared]);
      const second = await payment(w, clerk, vendor, "$1,000.00", [next]);
      const duty = async (payment: (typeof first)[]) => {
        const performance = { act: "pay the hauler", moneyFacts: [first, second], reaches: [] };
        const obligation = await declared(w, fields(clerk, await norm(w), { performance, due }));
        await wrote(w, matchOccurrence, (await matching(w, obligation))({ payment }));
        return obligation;
      };
      const [once, twice] = [await duty([first]), await duty([first, second])];
      assert.deepEqual(
        [await told(w, once, AFTER), await told(w, twice, AFTER)],
        [
          ["met", null],
          ["overdue", null],
        ],
      );
      await wrote(w, withdrawEvent, { event: paid, reason });
      assert.deepEqual(await told(w, once, AFTER), ["undetermined", "event_withdrawn"]);
      assert.deepEqual(await told(w, twice, AFTER), ["overdue", null]);
      await wrote(w, bringEventBack, { event: paid });
      await wrote(w, withdrawEvent, { event: cleared, reason });
      assert.deepEqual(await told(w, once, AFTER), ["met", null]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever never saw the event that dated a payment is told that it was met, and nothing of its being withdrawn":
    async (s) => {
      const w = await world(s);
      at(w, BEFORE);
      const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const attestation = { datedFact: await heldFact(w, "2026-02-16", PROJECT_A), passage: null };
      const held = { kind: "communication", status: "scheduled", where: null, concerns: [clerk], within: null };
      const { id } = await wrote(w, holdEvent, { ...held, attestation }, w.ctx.ada);
      const booked = { period: day("2026-02-10"), fiscal: null };
      const fact = await payment(w, clerk, vendor, "$1,000.00", [id], false, booked);
      const performance = { act: "pay the hauler", moneyFacts: [fact], reaches: [] };
      const obligation = await declared(w, fields(clerk, await norm(w), { performance, due }));
      await wrote(w, matchOccurrence, (await matching(w, obligation))({ payment: [fact] }));
      await wrote(w, withdrawEvent, { event: id, reason });
      for (const second of ["00", "02"]) {
        at(w, `2026-03-20T13:00:${second}Z`);
        await firePass(w);
      }
      const changes = async (ctx: CallContext) => {
        const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
        return value(await transitionsFor(w.obligations, ctx, asked)).items.map(({ state }) => state);
      };
      assert.deepEqual([await changes(w.ctx.ann), await changes(w.ctx.bo)], [["undetermined"], ["met"]]);
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty isn't overdue since the vote that ended its law, or by which another law took its place, was withdrawn":
    async (s) => {
      const w = await world(s);
      at(w, BEFORE);
      const clerk = await entity(w);
      const law = async (citation: string, bounds: object, more = {}) => {
        const cites = page(captured(w));
        const stated = (on: string) => ({ stated: true, date: day(on), cites });
        const period = { start: stated("2020-01-01"), end: stated("2030-12-31"), ...bounds };
        const held = await norm(w, { citation, held: { state: "text", text: [cites] }, period, ...more });
        await portion(w, held, "2");
        return { id: held.id, cites };
      };
      const vote = async (on: string) => (await event(w, "vote", on)).id;

      const repeal = await vote("2026-02-10");
      const ended = await law("P.E.B.L. § 14", { end: { stated: true, event: repeal } });
      const of = (source: string) => ({ source: { kind: "norm", norm: source, path: "2" }, due });
      const first = await norm(w, { citation: "P.E.B.L. § 15" });
      const until = await declared(w, fields(clerk, first, of(ended.id)));
      assert.deepEqual(await told(w, until, AFTER), ["discharged", null]);
      await wrote(w, withdrawEvent, { event: repeal, reason });
      assert.deepEqual(await told(w, until, AFTER), ["undetermined", "event_withdrawn"]);

      const adopted = await vote("2026-01-10");
      const stands = await law("P.E.B.L. § 16", {});
      const order = await law(
        "Clerk's order 4",
        { start: { stated: true, event: adopted } },
        { kind: "policy", issuer: { entity: clerk } },
      );
      const path = "2" as Parameters<typeof writeOverride>[2]["target"]["path"];
      value(
        await writeOverride(w.policies, w.ctx.ann, {
          ...{ by: { norm: order.id, path }, target: { norm: stands.id, path }, cites: order.cites },
          ...{ until: { event: await vote("2030-01-01") }, reason: "It displaces the notice for a while." },
        }),
      );
      const displaced = await declared(w, fields(clerk, first, of(stands.id)));
      assert.deepEqual(await occurrencesAt(w, displaced, AFTER), []);
      await wrote(w, withdrawEvent, { event: adopted, reason });
      assert.deepEqual(await told(w, displaced, AFTER), ["undetermined", "event_withdrawn"]);
      await wrote(w, bringEventBack, { event: adopted });
      assert.deepEqual(await occurrencesAt(w, displaced, AFTER), []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a change of state is told by what each saw of the event that was withdrawn, and to nobody who saw none of it":
    async (s) => {
      const w = await world(s);
      at(w, BEFORE);
      const eve = { ...w.ctx.bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
      const clerk = await entity(w);
      const obligation = await declared(w, fields(clerk, await norm(w), { due }));
      const by = async (project: typeof PROJECT_A) => ({
        datedFact: await heldFact(w, "2026-02-16", project),
        passage: null,
      });
      const held = { kind: "filing", status: "scheduled", where: null, concerns: [clerk], within: null };
      const { id } = await wrote(w, holdEvent, { ...held, attestation: await by(PROJECT_A) }, w.ctx.ada);
      await wrote(w, attest, { event: id, attestation: await by(PROJECT_B) }, w.ctx.ada);
      await wrote(w, matchOccurrence, (await matching(w, obligation))({ event: id }), w.ctx.ada);
      const changes = async (ctx: CallContext) => {
        const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
        const { items } = value(await transitionsFor(w.obligations, ctx, asked));
        return items.map(({ state, cause }) => `${state} ${cause}`);
      };
      // One state is recorded once in a second, so what a second paper tells is recorded in the next.
      const passes = async (minute: string) => {
        for (const second of ["00", "02"]) {
          at(w, `${minute}:${second}Z`);
          await firePass(w);
        }
      };
      await passes("2026-02-17T13:00");
      at(w, AFTER);
      await wrote(w, withdrawEvent, { event: id, reason });
      await passes("2026-03-20T13:00");
      assert.deepEqual(await changes(w.ctx.ann), ["met first_derived", "undetermined source_changed"]);
      assert.deepEqual(await changes(eve), ["met first_derived"]);
      assert.deepEqual(await changes(w.ctx.bo), ["pending first_derived", "overdue due_passed"]);
    },
});
