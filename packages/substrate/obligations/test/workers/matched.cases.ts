// To whom each change of an occurrence is told where what met it doesn't tell whom it is limited to, or by more projects
// than are told apart; and why it changed, where its event's status did too.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, chooseGoverning, holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changeLimits, matchOccurrence, type ObligationId, overdueNoticed, transitionsFor } from "../../contract.ts";
import {
  at,
  captured,
  declared,
  entity,
  event,
  fields,
  firePass,
  heldFact,
  norm,
  PROJECT_A,
  PROJECT_B,
  PROJECTS_BETWEEN,
  page,
  payment,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "each is told once what a duty comes to by what they see met it: in a fifth project, and where a table doesn't tell whom its payment is limited to":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const n = await norm(w);
      const eve = { ...w.ctx.bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
      const report = await declared(w, fields(clerk, n));
      const term = await payment(w, clerk, vendor);
      const paying = fields(clerk, n, { performance: { act: "pay", moneyFacts: [term], reaches: [] } });
      const [pay, paid, dated] = [await declared(w, paying), await declared(w, paying), await declared(w, paying)];
      // Late by what all see, and in time by a document of project A alone.
      const day_ = (await event(w, "communication", "2026-03-03")).id;
      const attestation = { datedFact: await heldFact(w, "2026-02-25", true), passage: null };
      const { attestations } = await wrote(w, attest, { event: day_, attestation });
      const governing = attestations.find(({ by }) => "datedFact" in by)?.id;
      await wrote(w, chooseGoverning, { event: day_, attestation: governing, reason: "It tells the day." });
      const told = async (obligation: ObligationId, ...readers: CallContext[]) => {
        const out: unknown[] = [];
        for (const ctx of readers) {
          const { items } = value(overdueNoticed(w.obligations, ctx, null, 500));
          const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
          const changes = value(await transitionsFor(w.obligations, ctx, asked)).items;
          const states = changes.map((one) => one.state).join(" ");
          out.push([states, items.filter((one) => one.obligation === obligation).length]);
        }
        return out;
      };
      await firePass(w);
      const by = async (project: Id<string>) => ({
        datedFact: await heldFact(w, "2026-02-25", project),
        passage: null,
      });
      const seenIn = async (first: Id<string>, ...others: readonly Id<string>[]) => {
        const { id } = await wrote(
          w,
          holdEvent,
          {
            ...{ kind: "communication", status: "scheduled", attestation: await by(first) },
            ...{ where: null, concerns: [], within: null },
          },
          w.ctx.ada,
        );
        for (const one of others) await wrote(w, attest, { event: id, attestation: await by(one) }, w.ctx.ada);
        return id;
      };
      const matching = async (obligation: ObligationId, met: { event?: string; payment?: readonly string[] }) => {
        const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
        const occurrence = value(await transitionsFor(w.obligations, w.ctx.ada, asked)).items[0]?.occurrence;
        const call = { obligation, occurrence, event: null, exception: null, payment: null, ...met };
        await wrote(w, matchOccurrence, { ...call, reason: "It did." }, w.ctx.ada);
      };
      await matching(report, { event: await seenIn(PROJECT_B) });
      await matching(report, { event: await seenIn(PROJECT_A, ...PROJECTS_BETWEEN) });
      const table = "c".repeat(64);
      const source = { tableRow: { table, row: "1", binding: "b".repeat(64) } };
      const ledger = await payment(w, clerk, vendor, "$1,000.00", [], false, undefined, source);
      const onDay = await payment(w, clerk, vendor, "$1,000.00", [day_], false, undefined, source);
      const another = await payment(w, clerk, vendor);
      await matching(pay, { payment: [await payment(w, clerk, vendor, "$1,000.00", [], true)] });
      await matching(pay, { payment: [ledger] });
      await matching(paid, { payment: [term] });
      w.fakes.boundIn.set(table, PROJECT_B);
      for (const now of ["2026-03-01T17:00:00Z", "2026-03-04T16:00:00Z", "2026-03-04T17:00:00Z"]) {
        at(w, now);
        await firePass(w);
      }
      assert.deepEqual(await told(report, w.ctx.ann, eve, w.ctx.bo), [
        ["pending met", 0],
        ["pending", 0],
        ["pending overdue", 1],
      ]);
      assert.deepEqual(await told(pay, w.ctx.ada, eve, w.ctx.bo), [
        ["pending met", 0],
        ["pending met", 0],
        ["pending overdue", 1],
      ]);

      // It is taken back, matched and taken back again. Another duty it meets over a payment that all see, and it is taken
      // back; then it is met by one more that all see, and that is taken back.
      const [met, none] = [{ payment: [ledger] }, {}];
      const acts = [
        [none, met],
        [met, none],
        [none, { payment: [another] }],
        [null, none],
      ] as const;
      await matching(dated, { payment: [onDay] });
      const comesTo: unknown[] = [];
      for (const [at_, [ofPay, ofPaid]] of acts.entries()) {
        at(w, `2026-03-04T18:0${at_}:00Z`);
        if (ofPay !== null) await matching(pay, ofPay);
        await matching(paid, ofPaid);
        await firePass(w);
        comesTo.push(await told(paid, w.ctx.ada, eve, w.ctx.bo));
      }
      const twice = ["pending met overdue met overdue", 2];
      assert.deepEqual(await told(pay, w.ctx.ada, eve, w.ctx.bo), [twice, twice, ["pending overdue", 1]]);
      const [asBefore, late, again] = [
        ["pending met", 0],
        ["pending met overdue", 1],
        ["pending met overdue met", 1],
      ];
      assert.deepEqual(comesTo, [
        [asBefore, asBefore, asBefore],
        [late, late, asBefore],
        [again, again, asBefore],
        [twice, twice, late],
      ]);
      // Its day is each one's own, too.
      assert.deepEqual(await told(dated, w.ctx.ada, eve, w.ctx.bo), [
        ["pending overdue met", 1],
        ["pending overdue met_late", 1],
        ["pending overdue", 1],
      ]);
      const asked = { obligation: pay, occurrence: null, knownOn: null, after: null, limit: 50 };
      const change = value(await transitionsFor(w.obligations, w.ctx.ada, asked)).items.at(-1);
      assert.ok(change);
      assert.deepEqual(changeLimits(w.obligations, w.ctx.ada, change).limitedTo, [[]], "no limit says who sees it");
    },

  // canon:35b01g — Transition, of an occurrence
  "a match after an exception is told as matched, though the status of the event that set the duty off changed too":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const council = await entity(w, "body", "Selectboard");
      const vote = await event(w, "vote", "2026-03-22", [council]);
      const obligation = await declared(
        w,
        fields(council, await norm(w), {
          source: { kind: "dependency", why: "the notice must precede the vote" },
          trigger: { kind: "event", eventKind: "vote", entity: council },
          due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
          exceptions: [{ words: "An emergency.", cites: page(captured(w)) }],
        }),
      );
      const changes = async () => {
        const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
        return value(await transitionsFor(w.obligations, w.ctx.ann, asked)).items;
      };
      await firePass(w);
      const occurrence = (await changes())[0]?.occurrence;
      const call = { obligation, occurrence, event: null, exception: null, payment: null, reason: "As I read it." };
      await wrote(w, matchOccurrence, { ...call, exception: 0 });
      at(w, "2026-03-01T17:00:00Z");
      await firePass(w);
      const said = { testimony: { basis: "I was there.", date: "2026-03-22" } };
      await wrote(w, setStatus, { event: vote.id, status: "moved_online", attestation: said });
      await wrote(w, matchOccurrence, { ...call, event: (await event(w, "communication", "2026-02-26")).id });
      at(w, "2026-03-01T18:00:00Z");
      await firePass(w);
      assert.deepEqual(
        (await changes()).map((one) => [one.state, one.cause]),
        [
          ["pending", "first_derived"],
          ["discharged", "source_changed"],
          ["met", "matched"],
        ],
      );
    },
});
