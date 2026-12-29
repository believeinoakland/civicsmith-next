// A source's end that documents of two projects tell of, one after the other: who sees one of the two goes by what it says.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { attest, chooseGoverning, eventOf } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  liveDeadlines,
  matchOccurrence,
  type OccurrenceKey,
  occurrencesOf,
  overdueNoticed,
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
  PROJECT_B,
  page,
  value,
  world,
  wrote,
} from "./support.ts";

const NOW = "2026-06-01T12:00:00Z";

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
      const [p, o, d] = ["pending", "overdue", "discharged"];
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
});
