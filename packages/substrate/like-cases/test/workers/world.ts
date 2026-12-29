// The world of this package's tests: the packages it rests on, by the shared starters, itself over them, and what an
// office did, as a member enters it.

import { createCalculation, type InputRef } from "@civicsmith/substrate-analysis";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, linkUse } from "@civicsmith/substrate-obligations";
import { stateOfAct } from "@civicsmith/substrate-office-acts";
import { addParticipant, holdEvent } from "@civicsmith/substrate-time";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { contentsOf, paragraph } from "@civicsmith/world/slice-content";
import { analysisOf, datasetsOf, keptFromOf } from "@civicsmith/world/substrate-analysis";
import { entitiesOf } from "@civicsmith/world/substrate-entities";
import { timeOf } from "@civicsmith/world/substrate-time";
import { LIKE_CASES_PACKAGE, startLikeCases } from "../../contract.ts";

export const likeCasesOf = starter("substrate-like-cases", (w) =>
  value(
    startLikeCases({
      ops: w.holds(LIKE_CASES_PACKAGE).ops,
      datasets: datasetsOf(w),
      analysis: analysisOf(w),
      entities: entitiesOf(w),
      time: timeOf(w),
      dimensions: everyDimension(w),
      jurisdiction: w.jurisdiction,
    }),
  ),
);

export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  contentsOf(w);
  keptFromOf(w);
  likeCasesOf(w);
  return w;
}

const ZONE = "America/Los_Angeles";
const day = (value: string) => ({ value, precision: "day", zone: ZONE });
export const page = (document: string) => ({ document, extent: paragraph(0) });

const NOTHING = { commitsTo: null, enforcer: null, observers: [], matter: null, reported: [], delegation: null };

/** An obligation of an office under an ordinance in force on every day of these tests, each field overridable. */
export async function obligationOf(w: World, office: string, fields: Record<string, unknown>): Promise<string> {
  const { document } = await bring(w, `The clerk of ${office} may waive a fee and shall post each award.\n`);
  const stated = (on: string) => ({ stated: true, date: day(on), cites: page(document) });
  const law = await w.done("ann", declareNorm, {
    citation: `P.E.B.L. § ${office}`,
    kind: "ordinance",
    issuer: { name: "Port Ellery Selectboard" },
    held: { state: "text", text: [page(document)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: stated("2020-01-01"), end: stated("2099-12-31") },
    basis: null,
    supersedes: null,
    reason: "The selectboard governs the town under it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  });
  const made = await w.done("ann", declareObligation, {
    clause: "§ 4",
    fields: {
      ...{ obligor: office, obligee: null, actingFor: null, exceptions: [], reviews: null, focus: null, ...NOTHING },
      source: { kind: "norm", norm: law.id, path: null },
      ...fields,
    },
  });
  return made.obligation;
}
export const POWER = {
  modality: "power",
  performance: { act: "waive a fee", moneyFacts: [], reaches: [] },
  trigger: { kind: "date", date: day("2026-01-01") },
  due: { basis: "window", date: null },
};

/** An event an office took part in, as a member who was there says. */
export async function eventOn(w: World, kind: string, on: string, concerns: readonly string[]): Promise<string> {
  const held = await w.done("ann", holdEvent, {
    kind,
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date: day(on) } },
    where: null,
    concerns,
    within: null,
  });
  return held.id;
}

/** An act by which an office used a power, over those concerned, and what a document says that it decided and why. */
export async function useOf(
  w: World,
  { office, power }: { readonly office: string; readonly power: string },
  on: string,
  subjects: readonly string[],
  decided: string | null,
  reason: string | null = null,
): Promise<string> {
  const event = await w.done("ann", holdEvent, {
    kind: "waiver",
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date: day(on) } },
    where: null,
    concerns: [office],
    within: null,
  });
  const { id } = event;
  for (const entity of subjects)
    await w.done("ann", addParticipant, {
      ...{ event: id, entity, role: "subject", attestation: event.attestations[0]?.id, vote: null },
    } as never);
  await w.done("ann", linkUse, { obligation: power, event: id, linked: true, reason: "It cites the rule." });
  if (decided === null && reason === null) return id;
  const { document } = await bring(w, `${reason ?? "No more."} It is ${decided ?? "open"}: ${id}.\n`);
  const says = async (part: object, words: string) =>
    w.done("ann", stateOfAct, {
      act: { power, event: id },
      says: part,
      said: "by_office",
      words,
      cites: page(document),
    });
  if (decided !== null) await says({ part: "decision", decided }, `It is ${decided}`);
  if (reason !== null) await says({ part: "reason" }, reason);
  return id;
}

/** A calculation of a member's, over what is given. */
export async function calculated(
  w: World,
  give: {
    readonly kind: string;
    readonly recipe: unknown;
    readonly period: unknown;
    readonly inputs: readonly unknown[];
  },
) {
  return w.done("ann", createCalculation, {
    question: "How are like cases decided?",
    terms: { counts: "acts", population: "The acts of the table.", definition: "Their share.", measuresOn: null },
    ...give,
    threshold: null,
    methodNote: null,
    evidenceOf: [],
    focus: null,
  });
}
export const inputOf = (name: string, ref: InputRef) => ({ name, ref });
