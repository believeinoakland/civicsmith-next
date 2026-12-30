// What met a duty counts once it has happened: until then the duty stands as without it, and once it is due and that
// can't be told, it isn't known whether it was met.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type MoneyFactId, withdrawFact } from "@civicsmith/substrate-money";
import { attest, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type MeasuredEvidence,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  type ObligationId,
  type Occurrence,
  obligationKinds,
  occurrencesOf,
  overdueNoticed,
  overdueNow,
  standsOn,
  transitionsFor,
} from "../../contract.ts";
import {
  at,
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
  PROJECTS_BETWEEN,
  payment,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const [TENTH, SIXTEENTH, TWENTIETH] = ["2026-02-10T16:00:00Z", "2026-02-16T16:00:00Z", "2026-02-20T16:00:00Z"];
const MARCH = "2026-03-01T16:00:00Z";
const band = (of: string) => ({ value: of, precision: "edtf", zone: ZONE }) as const;
const FEBRUARY = band("2026-02");

/** Duties of one office, each due by the day given, and what each comes to. */
async function duties<Name extends string>(w: World, due: Readonly<Record<Name, string>>, more: object = {}) {
  const [office, n] = [await entity(w), await norm(w)];
  const ids = new Map<string, ObligationId>();
  for (const [name, date] of Object.entries<string>(due))
    ids.set(name, await declared(w, fields(office, n, { due: { basis: "window", date: day(date) }, ...more })));
  const of = (name: Name) => ids.get(name) ?? assert.fail(name);
  const read = async (name: Name, asOf: string, ctx = w.ctx.ann): Promise<Occurrence> => {
    const asked = { obligation: of(name), asOf, from: "2026-01-01", to: "2026-12-31" };
    const [one] = (await looked(w, occurrencesOf, asked, ctx)).occurrences;
    return one ?? assert.fail(`${name} has an occurrence`);
  };
  return {
    of,
    read,
    /** The state of each, and why it isn't known. */
    states: async (asOf: string) => {
      const out: Partial<Record<Name, string>> = {};
      for (const name of Object.keys(due) as Name[]) {
        const { state, reason } = await read(name, asOf);
        out[name] = reason === null ? state : `${state}: ${reason}`;
      }
      return out;
    },
    matched: async (
      name: Name,
      by: { readonly event?: string; readonly payment?: readonly MoneyFactId[] },
      ctx = w.ctx.ann,
    ) => {
      const { key } = await read(name, new Date(w.clock.now()).toISOString().replace(".000Z", "Z"), ctx);
      const match = { event: null, exception: null, payment: null, ...by, reason: "The minutes say so." };
      await wrote(w, matchOccurrence, { obligation: of(name), occurrence: key, ...match }, ctx);
    },
    /** What was recorded of it, with why. */
    recorded: async (name: Name, ctx = w.ctx.ann) => {
      const asked = { obligation: of(name), occurrence: null, knownOn: null, after: null, limit: 20 };
      return value(await transitionsFor(w.obligations, ctx, asked)).items.map(
        ({ state, cause }) => `${state} ${cause}`,
      );
    },
    noticed: (name: Name, ctx = w.ctx.ann) =>
      value(overdueNoticed(w.obligations, ctx, null, 50)).items.filter(({ obligation }) => obligation === of(name))
        .length,
  };
}
const pass = async (w: World, instant: string) => {
  at(w, instant);
  await firePass(w);
};

export const Cases = casesObject({
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  // canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "what a duty is matched to meets it from the day that it happens, and until then the duty stands as without it":
    async (s) => {
      const w = await world(s);
      at(w, TENTH);
      const d = await duties(w, {
        ahead: "2026-03-31",
        late: "2026-02-15",
        today: "2026-03-31",
        evening: "2026-03-31",
        running: "2026-03-31",
        wasDue: "2026-01-31",
        fallsDue: "2026-02-15",
      });
      const visit = await event(w, "meeting", "2026-02-20");
      await d.matched("ahead", { event: visit.id });
      await d.matched("late", { event: visit.id });
      await d.matched("today", { event: (await event(w, "meeting", "2026-02-10")).id });
      const evening = { value: "2026-02-10T15:00", precision: "minute", zone: ZONE };
      await d.matched("evening", { event: (await event(w, "meeting", evening)).id });
      const month = await event(w, "meeting", FEBRUARY);
      for (const name of ["running", "wasDue", "fallsDue"] as const) await d.matched(name, { event: month.id });
      await pass(w, TENTH);
      const unsure = "undetermined: match_unsure";
      const before = { ahead: "pending", late: "pending", today: "met", running: "pending", wasDue: unsure };
      assert.deepEqual(await d.states(TENTH), { ...before, evening: "pending", fallsDue: "pending" });
      const { match, met } = await d.read("ahead", TENTH);
      assert.deepEqual([match?.event, met], [visit.id, null], "what was matched is told beside it");

      await pass(w, SIXTEENTH);
      assert.deepEqual(await d.states(SIXTEENTH), { ...before, late: "overdue", evening: "met", fallsDue: unsure });
      const { items } = value(await overdueNow(w.obligations, w.ctx.ann, { obligation: null, after: null, limit: 10 }));
      assert.deepEqual(
        items.map(({ obligation }) => obligation),
        [d.of("late")],
      );
      await pass(w, TWENTIETH);
      const { state, met: on } = await d.read("late", TWENTIETH);
      assert.deepEqual([state, on, (await d.read("ahead", TWENTIETH)).state], ["met_late", day("2026-02-20"), "met"]);
      await pass(w, MARCH);
      assert.deepEqual(await d.states(MARCH), {
        ...{ ahead: "met", late: "met_late", today: "met", evening: "met", running: "met", wasDue: "met_late" },
        fallsDue: "undetermined: order_unsettled",
      });
      const [first, matched] = ["first_derived", "matched"];
      const recorded = {
        ahead: [`pending ${first}`, `met ${matched}`],
        late: [`pending ${first}`, "overdue due_passed", `met_late ${matched}`],
        today: [`met ${first}`],
        evening: [`pending ${first}`, `met ${matched}`],
        running: [`pending ${first}`, `met ${matched}`],
        wasDue: [`undetermined ${first}`, `met_late ${matched}`],
        fallsDue: [`pending ${first}`, "undetermined due_passed"],
      } as const;
      for (const [name, changes] of Object.entries(recorded))
        assert.deepEqual(await d.recorded(name as keyof typeof recorded), changes, name);
      assert.equal(d.noticed("late"), 1);
      // Asked as of a day before, it stands as it did.
      assert.equal((await d.read("ahead", SIXTEENTH)).state, "pending");

      // Nor is it told among what the duty is joined with until then.
      const joined = (moment: string) => {
        const { metBy } = obligationKinds(w.obligations);
        const ask = { node: d.of("ahead"), kinds: [metBy], at: moment, after: null, limit: 10 };
        const { items } = value(neighbours(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, ask as never));
        return items.map(({ to }) => to);
      };
      assert.deepEqual([joined(SIXTEENTH), joined(TWENTIETH)], [[], [visit.id]]);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a calculation counts by the same, and one that meets the duty counts while what it was matched to is still to come":
    async (s) => {
      const w = await world(s);
      at(w, TENTH);
      const d = await duties(w, {
        besideMatch: "2026-02-08",
        besideUnjudged: "2026-02-08",
        ahead: "2026-02-08",
        quarter: "2026-02-15",
        quarterAndPast: "2026-02-15",
      });
      type When = NonNullable<MeasuredEvidence["when"]>;
      const on = (date: string): When => ({ value: date, precision: "day", zone: ZONE });
      const calculation = (id: string, when: When, meets: boolean | null = true): MeasuredEvidence => ({
        calculation: id as Id<string>,
        when,
        grade: { scale: "capture", letter: "B" },
        current: true,
        meets,
      });
      const [past, ahead] = [calculation("CALC-past", on("2026-02-05")), calculation("CALC-ahead", on("2026-02-20"))];
      const quarter = calculation("CALC-quarter", band("2026-01/2026-03"));
      const keyOf = async (name: Parameters<typeof d.of>[0]) => (await d.read(name, TENTH)).key;
      w.fakes.evidence = new Map([
        [await keyOf("besideMatch"), [past]],
        [await keyOf("besideUnjudged"), [ahead, calculation("CALC-unjudged", on("2026-02-05"), null)]],
        [await keyOf("ahead"), [ahead]],
        [await keyOf("quarter"), [quarter]],
        [await keyOf("quarterAndPast"), [quarter, past]],
      ]);
      const visit = await event(w, "meeting", "2026-02-20");
      await d.matched("besideMatch", { event: visit.id });
      const unjudged = "undetermined: measure_not_judged";
      assert.deepEqual(await d.states(TENTH), {
        ...{ besideMatch: "met", besideUnjudged: unjudged, ahead: "overdue" },
        ...{ quarter: "pending", quarterAndPast: "met" },
      });
      const met = await d.read("besideMatch", TENTH);
      assert.deepEqual([met.met, met.match?.event], [day("2026-02-05"), visit.id]);
      const days = { earliest: "2026-02-02", latest: "2026-02-02" };
      const { on: named } = standsOn(w.obligations, w.ctx.ann, {
        ...{ obligation: d.of("besideMatch"), days, occurrence: met },
      });
      for (const one of [visit.id, "CALC-past"])
        assert.ok(
          named.some((id) => id === one),
          one,
        );
      // Undetermined by the figure that isn't judged, it rests on that one too, and not on the one still to come alone.
      const beside = await d.read("besideUnjudged", TENTH);
      const { on: unsure } = standsOn(w.obligations, w.ctx.ann, {
        ...{ obligation: d.of("besideUnjudged"), days, occurrence: beside },
      });
      assert.ok(unsure.some((id) => id === "CALC-unjudged"));
      assert.equal((await d.states(SIXTEENTH)).quarter, unjudged);
      // Once it has happened the match governs, as any does.
      const later = await d.states(TWENTIETH);
      assert.deepEqual([later.besideMatch, later.besideUnjudged, later.ahead], ["met_late", "met_late", "met_late"]);
    },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "a payment met a duty only where each of its figures stands and says that the money went; else it isn't known, once it was due":
    async (s) => {
      const w = await world(s);
      at(w, TENTH);
      const [payer, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const term = await payment(w, payer, vendor);
      const due = "2026-02-28";
      const d = await duties(
        w,
        { proposed: due, encumbered: due, withdrawn: due, inPart: due, paid: due, byYear: "2027-01-15" },
        { performance: { act: "pay the hauler", moneyFacts: [term], reaches: [] } },
      );
      const days = { period: day("2026-02-09"), fiscal: null };
      const figure = (over: Parameters<typeof payment>[8] = {}, period: unknown = days) =>
        payment(w, payer, vendor, "$1,000.00", [], false, period, undefined, over);
      const [paid, taken, encumbered] = [await figure(), await figure(), await figure({ stage: "encumbered" })];
      await d.matched("proposed", { payment: [await figure({ phase: "proposed", stage: null })] });
      await d.matched("encumbered", { payment: [encumbered] });
      await d.matched("withdrawn", { payment: [taken] });
      await d.matched("inPart", { payment: [paid, encumbered] });
      await d.matched("paid", { payment: [paid] });
      await d.matched("byYear", { payment: [await figure({}, { period: band("2026"), fiscal: null })] });
      assert.equal((await d.read("withdrawn", TENTH)).state, "met");
      await wrote(w, withdrawFact, { fact: taken, reason: "It was typed twice." });
      const [pending, unsure] = ["pending", "undetermined: match_unsure"];
      assert.deepEqual(await d.states(TENTH), {
        ...{ proposed: pending, encumbered: pending, withdrawn: pending, inPart: pending },
        ...{ paid: "met", byYear: "met" },
      });
      assert.deepEqual(await d.states(MARCH), {
        ...{ proposed: unsure, encumbered: unsure, withdrawn: unsure, inPart: unsure },
        ...{ paid: "met", byYear: "met" },
      });

      // One recorded as met, whose figure is withdrawn once it was due: nobody matched anything since.
      await pass(w, MARCH);
      await wrote(w, withdrawFact, { fact: paid, reason: "It was typed twice." });
      await pass(w, "2026-03-01T17:00:00Z");
      assert.deepEqual(await d.recorded("paid"), ["met first_derived", "undetermined source_changed"]);
    },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "one still to come that corrects an earlier match governs all the same, so the earlier doesn't come back": async (
    s,
  ) => {
    const w = await world(s);
    at(w, TENTH);
    const d = await duties(w, { corrected: "2026-02-08" });
    await d.matched("corrected", { event: (await event(w, "meeting", "2026-02-05")).id });
    await pass(w, TENTH);
    at(w, "2026-02-10T17:00:00Z");
    await d.matched("corrected", { event: (await event(w, "meeting", "2026-02-20")).id });
    await pass(w, "2026-02-10T18:00:00Z");
    await pass(w, TWENTIETH);
    const expected = ["met first_derived", "overdue source_changed", "met_late matched"];
    assert.deepEqual(await d.recorded("corrected"), expected);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "that something still to come was matched is told to nobody by a change, and what was told of the days before stays told":
    async (s) => {
      const w = await world(s);
      at(w, TENTH);
      const d = await duties(w, { inOne: "2026-02-15", inFive: "2026-02-15" });
      /** An event of the 20th that a document of each of these projects attests. */
      const seenIn = async (first: Id<string>, ...others: readonly Id<string>[]) => {
        const by = async (project: Id<string>) => ({
          datedFact: await heldFact(w, "2026-02-20", project),
          passage: null,
        });
        const held = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
        const { id } = await wrote(w, holdEvent, { ...held, attestation: await by(first) }, w.ctx.ada);
        for (const one of others) await wrote(w, attest, { event: id, attestation: await by(one) }, w.ctx.ada);
        return id;
      };
      await firePass(w);
      await d.matched("inOne", { event: await seenIn(PROJECT_A) });
      await d.matched("inFive", { event: await seenIn(PROJECT_A, ...PROJECTS_BETWEEN, PROJECT_B) }, w.ctx.ada);
      const inTwo: CallContext = {
        ...w.ctx.bo,
        sight: { projects: [PROJECT_A, PROJECT_B], skeleton: [], administers: false },
      };
      const told = async (name: "inOne" | "inFive", ...readers: CallContext[]) => {
        const out: unknown[] = [];
        for (const ctx of readers) out.push([(await d.recorded(name, ctx)).join(", "), d.noticed(name, ctx)]);
        return out;
      };
      const overdue = "pending first_derived, overdue due_passed";
      await pass(w, SIXTEENTH);
      assert.deepEqual(await told("inOne", w.ctx.ann, w.ctx.bo), Array(2).fill([overdue, 1]));
      assert.deepEqual(await told("inFive", w.ctx.ada, w.ctx.ann, inTwo, w.ctx.bo), Array(4).fill([overdue, 1]));
      // Of rows of one state, for readings that have it by one document or another, each waits a second for the next.
      for (let second = 0; second < 5; second += 1) await pass(w, TWENTIETH.replace("00Z", `0${second}Z`));
      const late = [`${overdue}, met_late matched`, 1];
      assert.deepEqual(await told("inOne", w.ctx.ann, w.ctx.bo), [late, [overdue, 1]]);
      // Whoever is in the first and the fifth of these goes by the first, and was told that it was overdue.
      assert.deepEqual(await told("inFive", w.ctx.ada, w.ctx.ann, inTwo, w.ctx.bo), [late, late, late, [overdue, 1]]);
    },
});
