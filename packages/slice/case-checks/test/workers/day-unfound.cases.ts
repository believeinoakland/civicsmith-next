// What a case says of a duty counted from a day that the passage cited for it was found not to give, and of an event held
// on such a day: that the day isn't known.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { createEntity } from "@civicsmith/substrate-entities";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, SECOND, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { paragraph } from "@civicsmith/world/slice-content";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { composed, drafted, finding, normOf, wants } from "./support.ts";
import { world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });
const LAST = "2026-11-20";

/** A duty of an office under a norm, by what sets it off and when it is due, and the key of its one occurrence. */
async function dutyOf(w: World, port: string, norm: string, trigger: object, due: string | null) {
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "each year",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
      ...{ source: { kind: "norm", norm, path: null }, trigger },
      due: { basis: "window", date: due === null ? null : day(due) },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  return { obligation, occurrence: occurrences[0]?.key ?? assert.fail("the duty has no occurrence") };
}
/** The connection by which an event met a duty, as a leg names it. */
async function metBy(w: World, obligation: string): Promise<object> {
  await w.pass(SECOND);
  const relationship = obligationKinds(obligationsOf(w)).metBy;
  const ask = { node: obligation, kinds: [relationship], at: at(w.clock.now()), after: null, limit: 10 } as const;
  const { items } = value(neighbours(everyDimension(w), await w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never));
  const [one = assert.fail("nothing is derived of it")] = items;
  return { kind: "derived_connection", id: one.id, relationship, from: one.from, to: one.to, ...one.derivation };
}
type Leg = ChainFinding["legs"][number];
type OnDuty = Extract<Leg, { readonly occurrence: unknown }>;
type OnConnection = Extract<Leg, { readonly connection: unknown }>;

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  "a case gives no day by which something was due, or on which it happened, where its paper was found not to give it":
    async (state, env) => {
      const w = world(state, env);
      const label = "Port of Port Ellery";
      const { entity: port } = await w.done("ann", createEntity, { kind: "office", label, aliases: [] });
      const { document: code, norm } = await normOf(w, {});
      const told = async (gives: boolean | null, kind: "inspection" | "hearing") => {
        daysReadOf(w).gives = () => gives;
        const text = `The piers were looked at: ${kind}.`;
        const { document } = await capture(w, `https://port.example.gov/${kind}`, text);
        const passage = { document, extent: paragraph(0) };
        const { id: event } = await w.done("ann", holdEventFound, {
          ...{ kind, status: "scheduled", passage, directness: "direct", where: null, concerns: [port], within: null },
          date: { passage, kind: "meeting", value: day(LAST), method: "read" },
        } as never);
        const by = await dutyOf(w, port, norm, { kind: "event", eventKind: kind, entity: port }, null);
        const met = await dutyOf(w, port, norm, { kind: "date", date: day("2026-11-01") }, "2026-12-01");
        const match = { event, exception: null, payment: null, reason: "It is the one visit of the year." };
        await w.done("ann", matchOccurrence, { ...met, ...match });
        const targets = [{ kind: "occurrence", ...by }, await metBy(w, met.obligation)];
        const legs = targets.map((target) => ({ target }) as never);
        const question = await finding(w, legs, { about: [{ entity: port }] as never });
        const made = await composed(w, await drafted(w, [question], [code, document]));
        const [due, connection] = made.evidence.facts.chain?.[0]?.legs ?? assert.fail(wants(made).join(", "));
        return {
          due: (due as OnDuty).occurrence.due,
          to: (connection as OnConnection).connection.to,
          events: made.evidence.facts.timeline?.theyDid.length,
        };
      };
      assert.deepEqual(await told(null, "inspection"), {
        ...{ due: day(LAST), to: `an inspection of ${LAST}, concerning ${label}`, events: 1 },
      });
      // The first event is stated by no document of the second case, and the second's own gives no day.
      assert.deepEqual(await told(false, "hearing"), {
        ...{ due: null, to: `a hearing on a day not known, concerning ${label}`, events: 0 },
      });
    },
});
