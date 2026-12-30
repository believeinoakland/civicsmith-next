// Every text of a case, with where it stands: what a check that reads the case's words goes through.
import type { CaseFault } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { isObject } from "./values.ts";

type Place = Extract<CaseFault, { readonly check: "not_publishable" }>;
/** Where something stands in a case, as a fault says it. */
export type Where = Omit<Place, "check" | "told" | "unmade" | "about" | "why" | "by" | "name" | "hour">;
export const NOWHERE: Where = Object.freeze({
  finding: null,
  leg: null,
  material: null,
  calculation: null,
  determination: null,
  outcome: null,
  axis: null,
  part: null,
  sentence: null,
  exclusion: null,
  contradiction: null,
});
export type TextAt = {
  readonly text: string;
  readonly at: Partial<Where>;
  /** By which fields it is reached, from the document down. */
  readonly path: readonly string[];
};

/** Every text a case states, in its order. */
export function textsOf(document: CaseDocument): readonly TextAt[] {
  const texts: TextAt[] = [];
  const gather = (value: unknown, at: Partial<Where>, path: readonly string[]): void => {
    if (typeof value === "string") texts.push({ text: value, at, path });
    else if (Array.isArray(value)) for (const one of value) gather(one, at, path);
    else if (isObject(value)) for (const [field, one] of Object.entries(value)) gather(one, at, [...path, field]);
  };
  const { statements, account, chain, materials, calculations, determinations, outcomes, ...rest } = document;
  for (const [field, value] of Object.entries(rest)) gather(value, {}, [field]);
  for (const [part, sentences] of Object.entries({ ...statements, account }))
    sentences.forEach((one, sentence) => {
      gather(one, { part: part as keyof typeof statements | "account", sentence }, ["statements"]);
    });
  for (const { legs, ...finding } of chain) {
    gather(finding, { finding: finding.key }, ["chain"]);
    legs.forEach((one, leg) => {
      gather(one, { finding: finding.key, leg }, ["chain", "legs"]);
    });
  }
  for (const one of materials) gather(one, { material: one.sha256 }, ["materials"]);
  for (const one of calculations) gather(one, { calculation: one.calculation }, ["calculations"]);
  determinations.forEach((one, determination) => {
    gather(one, { determination }, ["determinations"]);
  });
  outcomes.forEach((one, outcome) => {
    gather(one, { outcome }, ["outcomes"]);
  });
  return texts;
}
