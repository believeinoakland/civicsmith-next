// A finding that rests on an event having met a duty, as the record connects the two, for the cases of what becomes of the
// event.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { askForDate, attest, holdEvent } from "@civicsmith/substrate-time";
import { at, value } from "./callers.ts";
import { asked, concluded, rest } from "./support.ts";
import { DUES, type World } from "./world.ts";

export const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });

/** A finding that rests on an event having met a duty, as the record connects the two; and the event. */
export async function begin(w: World) {
  const port = await w.entity("office", "the harbor office");
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "by the first of February",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
      source: { kind: "dependency", why: "The audit needs it." },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2027-02-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const occurrence = occurrences[0]?.key ?? assert.fail("the duty has no occurrence");
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-20") } },
  } as never);
  const met = { obligation, occurrence, event, exception: null, payment: null };
  await w.done("ann", matchOccurrence, { ...met, reason: "It is that posting." });
  await w.pass(1000);
  const { metBy } = obligationKinds(w.more.obligations);
  const ask = { node: obligation, kinds: [metBy], at: at(w.clock.now()), after: null, limit: 10 } as const;
  const { items } = value(neighbours(w.dimensions, await w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never));
  const [{ from, to, id, derivation } = assert.fail("nothing is derived of it")] = items;
  const question = await asked(w, "Was the lease posted?");
  const target = { kind: "derived_connection", id, relationship: metBy, from, to, ...derivation };
  await rest(w, question, { target } as never);
  await concluded(w, question, "The lease was posted");
  await w.settle();
  return { question, event };
}
/** Has a paper of that day, limited where asked, give the event a day; answers the attestation. */
export async function saysOn(w: World, event: string, on: string, isHidden: boolean): Promise<string> {
  const paper = await w.read(`It was on ${on}, as of ${w.today()}.\n`);
  if (isHidden) await w.limit(paper, [DUES]);
  const passage = await w.passage(paper);
  const read = { passage, kind: "meeting", value: day(on), method: "typed" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
  return String(attestations.at(-1)?.id);
}
