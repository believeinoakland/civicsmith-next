// A source's end that documents of two projects tell of, one after the other: who sees one of the two goes by what it says.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { parseStoreName, purge } from "@civicsmith/kernel-store";
import { attest, chooseGoverning, datedFactOf, eventOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeLimits,
  liveDeadlines,
  matchOccurrence,
  type ObligationId,
  type OccurrenceKey,
  occurrencesOf,
  overdueNoticed,
  reviseObligation,
  transitionsFor,
  transitionsOf,
} from "../../contract.ts";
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
  staleWhen,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";

const [p, o, d] = ["pending", "overdue", "discharged"];

/** A duty due on 10 June 2026 by a law whose end an event tells; `governs` has a document of its own tell the day of that,
 *  and answers the document; `tellings` answers what each of four readers was told, in turn, how many deadlines they
 *  have, and of how many they were noticed; and `after` answers that once the consumers ran. */
async function readBy(w: World) {
  const repeal = await event(w, "vote", "2030-12-31", []);
  const period = {
    start: { stated: true, date: day("2020-01-01"), cites: page(captured(w)) },
    end: { stated: true, event: repeal.id },
  };
  const clerk = await entity(w);
  const more = {
    trigger: { kind: "event", eventKind: "meeting", entity: clerk },
    due: { basis: "window", date: day("2026-06-10") },
  };
  const id = await declared(w, fields(clerk, await norm(w, { period }), more));
  await event(w, "meeting", "2026-02-05", [clerk]);
  const governs = async (date: string, restricted: boolean | Id<string>) => {
    const datedFact = await heldFact(w, date, restricted);
    await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } }, w.ctx.ada);
    const all = value(eventOf(w.time, w.ctx.ada, repeal.id)).attestations;
    const made = all.find(({ by }) => "datedFact" in by && by.datedFact === datedFact) ?? assert.fail("attested");
    const given = { event: repeal.id, attestation: made.id, reason: "It tells the day." };
    await wrote(w, chooseGoverning, given, w.ctx.ada);
    return datedFactOf(w.time, w.ctx.ada, datedFact)?.passage?.document ?? assert.fail("a document");
  };
  const inProjects = (...projects: Id<string>[]) =>
    ({ ...w.ctx.bo, sight: { projects, skeleton: [], administers: false } }) as CallContext;
  const readers = {
    inA: w.ctx.ann,
    inB: inProjects(PROJECT_B),
    inNeither: w.ctx.bo,
    inBoth: inProjects(PROJECT_A, PROJECT_B),
  };
  const told = async (ctx: CallContext) =>
    value(
      await transitionsFor(w.obligations, ctx, {
        obligation: id as ObligationId,
        occurrence: null,
        knownOn: null,
        after: null,
        limit: 50,
      }),
    ).items;
  const after = async (now: string) => {
    at(w, now);
    await firePass(w);
    return tellings();
  };
  const tellings = async () => {
    const out: Record<string, unknown> = {};
    for (const [name, ctx] of Object.entries(readers)) {
      const states = (await told(ctx)).map(({ state }) => state).join(" ");
      const live = value(liveDeadlines(w.obligations)(ctx)).length;
      out[name] = [states, live, value(overdueNoticed(w.obligations, ctx, null, 20)).items.length];
    }
    return out;
  };
  return { id, clerk, repeal, governs, after, tellings, told, readers };
}

/** Has all read an end, one project's document give the duty back, and the other's end it again. */
async function givenBackByOne(w: World) {
  const duty = await readBy(w);
  await duty.after(NOW);
  await duty.governs("2026-01-15", false);
  await duty.after("2026-06-01T14:00:00Z");
  const document = await duty.governs("2030-06-01", true);
  await duty.after("2026-06-01T16:00:00Z");
  await duty.governs("2026-01-16", PROJECT_B);
  await duty.after("2026-06-01T18:00:00Z");
  return { ...duty, document };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "who sees one of two projects' documents on a source's end keeps the deadline that it gives while the other's ends it, and is told nothing twice":
    async (s) => {
      const w = await world(s);
      const repeal = await event(w, "vote", "2026-01-10", []);
      const period = {
        start: { stated: true, date: day("2020-01-01"), cites: page(captured(w)) },
        end: { stated: true, event: repeal.id },
      };
      const clerk = await entity(w);
      const more = {
        trigger: { kind: "event", eventKind: "meeting", entity: clerk },
        due: { basis: "window", date: day("2026-06-10") },
      };
      const id = await declared(w, fields(clerk, await norm(w, { period }), more));
      await event(w, "meeting", "2026-02-05", [clerk]);
      /** Attests the day of the repeal by a document of its own, and has that govern. */
      const governs = async (date: string, restricted: boolean | Id<string>) => {
        const datedFact = await heldFact(w, date, restricted);
        await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } }, w.ctx.ada);
        const all = value(eventOf(w.time, w.ctx.ada, repeal.id)).attestations;
        const made = all.find(({ by }) => "datedFact" in by && by.datedFact === datedFact) ?? assert.fail("attested");
        const given = { event: repeal.id, attestation: made.id, reason: "It tells the day." };
        await wrote(w, chooseGoverning, given, w.ctx.ada);
      };
      /** What each was told, in turn, how many deadlines they have, and of how many they were noticed. */
      const after = async (now: string) => {
        at(w, now);
        await firePass(w);
        return Promise.all(
          [w.ctx.ann, w.ctx.bo].map(async (ctx) => {
            const asked = { obligation: id, occurrence: null, knownOn: null, after: null, limit: 50 };
            const told = (await looked(w, transitionsOf, asked, ctx)).items.map(({ state }) => state);
            const live = value(liveDeadlines(w.obligations)(ctx)).length;
            return [told.join(" "), live, value(overdueNoticed(w.obligations, ctx, null, 20)).items.length];
          }),
        );
      };
      await governs("2030-01-01", false);
      assert.deepEqual(await after(NOW), Array(2).fill([p, 1, 0]), "it stands for all");
      await governs("2026-01-15", false);
      assert.deepEqual(await after("2026-06-01T14:00:00Z"), Array(2).fill([`${p} ${d}`, 0, 0]), "it ended for all");
      await governs("2030-06-01", true);
      const ended = [`${p} ${d}`, 0, 0];
      assert.deepEqual(await after("2026-06-01T16:00:00Z"), [[`${p} ${d} ${p}`, 1, 0], ended], "one gives it back");
      await governs("2026-01-16", PROJECT_B);
      const kept = await after("2026-06-01T18:00:00Z");
      assert.deepEqual(kept, [[`${p} ${d} ${p}`, 1, 0], ended], "the other ends it again");
      await governs("2030-06-02", false);
      const back = [`${p} ${d} ${p}`, 1, 0];
      assert.deepEqual(await after("2026-06-01T20:00:00Z"), [back, back], "it stands for all again");
      const passed = [`${p} ${d} ${p} ${o}`, 1, 1];
      assert.deepEqual(await after("2026-06-20T12:00:00Z"), [passed, passed], "its day passes");
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a deadline that somebody kept by what they read is told to them no second time where a later document gives it to all who see that, or to everybody":
    async (s) => {
      const w = await world(s);
      const repeal = await event(w, "vote", "2026-01-10", []);
      const period = {
        start: { stated: true, date: day("2020-01-01"), cites: page(captured(w)) },
        end: { stated: true, event: repeal.id },
      };
      const clerk = await entity(w);
      const more = {
        trigger: { kind: "event", eventKind: "meeting", entity: clerk },
        due: { basis: "window", date: day("2026-06-10") },
      };
      const id = await declared(w, fields(clerk, await norm(w, { period }), more));
      await event(w, "meeting", "2026-02-05", [clerk]);
      const told: unknown[] = [];
      let hour = 10;
      for (const [date, restricted] of [
        ["2030-01-01", true],
        ["2026-01-15", PROJECT_B],
        ["2030-01-02", PROJECT_B],
        ["2026-01-16", PROJECT_B],
        ["2030-01-03", true],
        ["2026-01-17", PROJECT_B],
        ["2030-01-04", PROJECT_B],
        ["2030-01-05", false],
      ] as const) {
        const datedFact = await heldFact(w, date, restricted);
        await wrote(w, attest, { event: repeal.id, attestation: { datedFact, passage: null } }, w.ctx.ada);
        const all = value(eventOf(w.time, w.ctx.ada, repeal.id)).attestations;
        const made = all.find(({ by }) => "datedFact" in by && by.datedFact === datedFact) ?? assert.fail("attested");
        const given = { event: repeal.id, attestation: made.id, reason: "It tells the day." };
        await wrote(w, chooseGoverning, given, w.ctx.ada);
        hour += 1;
        at(w, `2026-06-20T${hour}:00:00Z`);
        await firePass(w);
        const live = value(liveDeadlines(w.obligations)(w.ctx.ann)).length;
        told.push([live, value(overdueNoticed(w.obligations, w.ctx.ann, null, 20)).items.length]);
      }
      assert.deepEqual(told, Array(8).fill([1, 1]));
    },

  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:tkkqcg — An occurrence is pending, met, met late, overdue, discharged or undetermined
  "an occurrence that an exception discharged before its source ended says that it ended too, and nothing more is recorded of it":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const cites = page(captured(w));
      const period = {
        start: { stated: true, date: day("2020-01-01"), cites },
        end: { stated: true, date: day("2026-05-20"), cites },
      };
      const id = await declared(
        w,
        fields(clerk, await norm(w, { period }), {
          trigger: { kind: "event", eventKind: "meeting", entity: clerk },
          due: { basis: "window", date: day("2026-06-10") },
          exceptions: [{ words: "An emergency.", cites }],
        }),
      );
      await event(w, "meeting", "2026-02-05", [clerk]);
      const read = async (asOf: string) => {
        const asked = { obligation: id, asOf, from: "2025-06-01", to: "2027-06-01" };
        const [one] = (await looked(w, occurrencesOf, asked)).occurrences;
        return one ?? assert.fail("an occurrence");
      };
      at(w, "2026-05-01T12:00:00Z");
      const { key } = await read("2026-05-01T12:00:00Z");
      await act(w, matchOccurrence, {
        ...{ obligation: id, occurrence: key as OccurrenceKey, event: null, exception: 0, payment: null },
        reason: "It was an emergency.",
      });
      await firePass(w);
      assert.equal((await read("2026-05-01T12:00:00Z")).derivation.sourceEnded, undefined);
      at(w, NOW);
      await firePass(w);
      const { state, derivation, transitions } = await read(NOW);
      assert.deepEqual([state, derivation.sourceEnded?.lastDay, transitions.length], ["discharged", "2026-05-20", 1]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "each is told the changes that the documents they see give, though neither the whole record nor what all see gives them, and whom one may go to is told no wider":
    async (s) => {
      const w = await world(s);
      const { governs, after, told, readers } = await givenBackByOne(w);
      const others = {
        inB: [`${p} ${d}`, 0, 0],
        inNeither: [`${p} ${d}`, 0, 0],
        inBoth: [`${p} ${d} ${p} ${d}`, 0, 0],
      };
      const passed = await after("2026-06-20T12:00:00Z");
      assert.deepEqual(passed, { inA: [`${p} ${d} ${p} ${o}`, 1, 1], ...others }, "its day passes");
      const limited = async (ctx: CallContext) =>
        (await told(ctx)).map((change) => changeLimits(w.obligations, w.ctx.ada, change).limitedTo);
      const inA = await limited(readers.inA);
      assert.deepEqual(inA.slice(2), [[[PROJECT_A]], [[]]], "one that who sees more isn't told goes to nobody");
      // The document that ended it counts beside, since what is owed no more goes with it.
      assert.deepEqual((await limited(readers.inBoth)).at(-1), [[PROJECT_A], [PROJECT_B], [PROJECT_B]]);
      const { next } = value(overdueNoticed(w.obligations, readers.inA, null, 20));
      await governs("2026-01-17", false);
      const ended = await after("2026-06-20T14:00:00Z");
      assert.deepEqual(ended, { inA: [`${p} ${d} ${p} ${o} ${d}`, 0, 1], ...others }, "it ends for all");
      assert.deepEqual(value(overdueNoticed(w.obligations, readers.inA, next, 20)).items, []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "who alone sees what ended a source is told of no deadline that passes, and everybody else of it once": async (s) => {
    const w = await world(s);
    const { governs, after } = await readBy(w);
    await after(NOW);
    await governs("2026-01-15", true);
    await after("2026-06-01T14:00:00Z");
    await governs("2030-06-01", PROJECT_B);
    await after("2026-06-01T16:00:00Z");
    assert.deepEqual(await after("2026-06-20T12:00:00Z"), {
      inA: [`${p} ${d}`, 0, 0],
      inB: [`${p} ${o}`, 1, 1],
      inNeither: [`${p} ${o}`, 1, 1],
      inBoth: [`${p} ${d} ${p} ${o}`, 1, 1],
    });
  },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "changes recorded before each named its readings are told as they were, and what they left out is recorded once":
    async (s) => {
      const w = await world(s);
      const { after } = await givenBackByOne(w);
      const db = s.storage.sql;
      const [table = assert.fail("no table of changes is held")] = db
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%obligations__transition'")
        .toArray();
      // Nothing in the product rewrites a row, so what forbids it is lifted here.
      const forbids =
        "SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = ? AND name LIKE '%append_only%'";
      for (const { name } of db.exec(forbids, table.name).toArray()) db.exec(`DROP TRIGGER "${name}"`);
      let parted: unknown = null;
      for (const { write_order, rests } of db.exec(`SELECT * FROM "${table.name}" ORDER BY write_order`).toArray()) {
        const { force: kept, told, ...others } = JSON.parse(String(rests));
        const old = told === undefined ? (parted === null ? {} : { parted: [parted] }) : { to: "seers" };
        parted = { by: kept.by, events: kept.events };
        const as = JSON.stringify({ ...others, force: { ...kept, ...old } });
        db.exec(`UPDATE "${table.name}" SET rests = ? WHERE write_order = ?`, as, write_order);
      }
      const given = { inNeither: [`${p} ${d}`, 0, 0], inBoth: [`${p} ${d} ${p} ${d}`, 0, 0] };
      for (const now of ["2026-06-20T12:00:00Z", "2026-06-20T14:00:00Z"]) {
        const { inB: _, ...told } = await after(now);
        assert.deepEqual(told, { inA: [`${p} ${d} ${p} ${o}`, 1, 1], ...given });
      }
    },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "what one project alone was told of a source goes from them too once the document that said it is purged": async (
    s,
  ) => {
    const w = await world(s);
    const { after, tellings, document } = await givenBackByOne(w);
    await after("2026-06-20T12:00:00Z");
    const store = value(parseStoreName("ellery-team"));
    value(await purge(w.store, store, { form: "bundle", bundle: document as Id<string> }));
    assert.deepEqual(await tellings(), {
      inA: [`${p} ${d}`, 0, 0],
      inB: [`${p} ${d}`, 0, 0],
      inNeither: [`${p} ${d}`, 0, 0],
      inBoth: [`${p} ${d}`, 0, 0],
    });
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of one change told to two projects by a document of each, a purge of one takes it from that project alone": async (
    s,
  ) => {
    const w = await world(s);
    const { governs, after, tellings } = await readBy(w);
    await after(NOW);
    await governs("2026-01-15", false);
    await after("2026-06-01T14:00:00Z");
    const document = await governs("2030-06-01", true);
    await governs("2030-07-01", PROJECT_B);
    await after("2026-06-01T16:00:00Z");
    await after("2026-06-20T12:00:00Z");
    value(await purge(w.store, value(parseStoreName("ellery-team")), { form: "bundle", bundle: document }));
    assert.deepEqual(await tellings(), {
      inA: [`${p} ${d}`, 0, 0],
      inB: [`${p} ${d} ${p} ${o}`, 1, 1],
      inNeither: [`${p} ${d}`, 0, 0],
      inBoth: [`${p} ${d} ${p} ${o}`, 1, 1],
    });
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8ghvb1 — Undetermined is a first-class answer
  "while the days of the event that ended a law are worked out again nothing is recorded, and it is afterwards": async (
    s,
  ) => {
    const w = await world(s);
    const { id, clerk, repeal, governs, after } = await readBy(w);
    await after(NOW);
    await governs("2026-01-15", false);
    const document = await governs("2026-01-16", true);
    const all = (told: string) => ({
      inA: [told, 0, 0],
      inB: [told, 0, 0],
      inNeither: [told, 0, 0],
      inBoth: [told, 0, 0],
    });
    // Project A reads the end by its own document, so it is told in a row of its own, a second after the others'.
    await after("2026-06-20T12:00:00Z");
    assert.deepEqual(await after("2026-06-20T12:00:01Z"), all(`${p} ${d}`));
    await event(w, "meeting", "2026-01-10", [clerk]);
    const unread = async () =>
      (await looked(w, occurrencesOf, { obligation: id, asOf: "2026-06-20T14:00:00Z", from: null, to: null })).unread;
    // As between a purge and the rebuild, for a firing that comes to this consumer first.
    const putBack = staleWhen(s, repeal.id);
    assert.deepEqual(await after("2026-06-20T14:00:00Z"), all(`${p} ${d}`));
    assert.deepEqual(await unread(), [{ source: "transitions", why: "refused", code: null }]);
    putBack();
    await after("2026-06-20T16:00:00Z");
    assert.deepEqual(await after("2026-06-20T16:00:01Z"), all(`${p} ${d} ${d}`));
    assert.deepEqual(await unread(), []);
    value(await purge(w.store, value(parseStoreName("ellery-team")), { form: "bundle", bundle: document }));
    assert.deepEqual(await after("2026-06-20T18:00:00Z"), all(`${p} ${d} ${d}`), "a purge at the hour of the pass");
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a duty that a revision bases on no law comes back for whoever alone was told that the law had ended": async (s) => {
    const w = await world(s);
    const { id, governs, after } = await readBy(w);
    await after(NOW);
    await governs("2026-01-15", false);
    await after("2026-06-01T14:00:00Z");
    await governs("2030-06-01", true);
    await after("2026-06-01T16:00:00Z");
    const source = { kind: "practice", statement: "it reports each June", cites: [page(captured(w))] };
    await wrote(w, reviseObligation, { obligation: id, changes: { source }, reason: "It rests on practice." });
    const { inB, inNeither } = await after("2026-06-01T18:00:00Z");
    assert.deepEqual([inB, inNeither], Array(2).fill([`${p} ${d} ${p}`, 1, 0]));
  },
});
