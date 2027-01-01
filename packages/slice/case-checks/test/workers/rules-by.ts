// What the cases do that ask what a case says of a rule by papers that some projects alone may see: such papers, events and
// norms, what one of these does to a rule, and what the case then states.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { createEntity } from "@civicsmith/substrate-entities";
import { roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { askForDate, attest, chooseGoverning, holdEventFound } from "@civicsmith/substrate-time";
import { DUES, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import type * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { normIn } from "./support.ts";

export const reason = "It says so.";
export const first = (document: string) => ({ document, extent: paragraph(0) });
export const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
export const bound = (on: string, document: string) => ({ stated: true, date: day(on), cites: first(document) });
export const LAST = "2090-12-31";
export const office = async (w: World) =>
  (await w.done("ann", createEntity, { kind: "office", label: "Port Board", aliases: [] })).entity;

/** An event that the first paragraph of a paper states, on the day it gives. */
export async function eventOn(w: World, document: string, on: string): Promise<string> {
  const passage = first(document);
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "vote", status: "scheduled", passage, directness: "direct", where: null, concerns: [] },
    ...{ within: null, date: { passage, kind: "meeting", value: day(on), method: "read" } },
  } as never);
  return String(id);
}
/** Has the first paragraph of a paper give an event a day too, which governs nothing by that. */
export async function attested(w: World, event: string, on: string, document: string): Promise<string> {
  const passage = first(document);
  const read = { passage, kind: "meeting", value: day(on), method: "typed" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
  return String(attestations.at(-1)?.id);
}
/** A paper, of one project alone, gives an event another day, and governs. */
export async function saysIt(w: World, event: string, on: string, only: Id<string>) {
  const { document } = await bring(w, `It was on ${on}, as I was told.`, { limitedTo: [only] });
  const attestation = await attested(w, event, on, document);
  await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
  await w.settle();
  return document;
}
/** A policy that only one project may see, the other one unless given, in force from a day on. */
export async function theirs(w: World, citation: string, from: string, project: Id<string> = DUES) {
  const { document } = await bring(w, `${citation}: it goes before what was the rule.`, { limitedTo: [project] });
  const period = { start: bound(from, document), end: bound(LAST, document) };
  const norm = await normIn(w, document, { kind: "policy", citation, period, restrictedTo: [project] }, 1);
  return { document, norm };
}
export type By = { readonly norm: string; readonly document: string };
/** Has one norm repeal another, or a portion of it, from a day or an event on, by its own first paragraph. */
export async function repeals(w: World, by: By, norm: string, on: string, path: string | null = null) {
  const effective = on.startsWith("EVT") ? { event: on } : { date: on };
  const relation = {
    ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by.norm, path: null }, to: { norm, path } },
    ...{ effective, cites: first(by.document), detail: null, reason, proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
}
type Conflict = Extract<C.CaseComposed["wants"][number], { readonly want: "conflict_acknowledged" }>;
export const conflicts = ({ wants: all }: C.CaseComposed): readonly Conflict[] =>
  all.flatMap((one) => (one.want === "conflict_acknowledged" ? [one] : []));
/** What a case states of a rule at one of its places, once `acknowledged` is left out. */
export const stated = (question: string, at: object, says: string) => ({
  ...{ findings: [findingKey(question)], publisherSays: null, standing: "not_shown" },
  sides: [{ at, says }],
});
export const disclosed = ({ evidence }: C.CaseComposed): readonly object[] =>
  (evidence.facts.contradictions ?? assert.fail("they can't be read")).map(({ acknowledged: _, ...one }) => one);

/** What the case says at each of its legs on a rule of whether that binds the office. */
export const answersOf = (made: C.CaseComposed) =>
  (made.evidence.facts.chain ?? assert.fail("the chain can't be read")).flatMap((one) =>
    one.legs.flatMap((leg) => ("standard" in leg ? [leg.standard.binding.answer] : [])),
  );
