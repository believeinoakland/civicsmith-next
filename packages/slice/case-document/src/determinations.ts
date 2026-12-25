// What a determination and a cure come to: whether an act fell short, and which of two acts came first.

import { compare } from "@civicsmith/found-civil-time";
import type { CaseDocument, CaseOutcome, NormJudged } from "../contract.ts";

// canon:nh6ewp — The published form of an obligation-against-act finding
export const fellShort = (norms: readonly NormJudged[]): boolean =>
  norms.some(({ outcome }) => outcome === "noncompliant");

// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function cureStands(
  { determinations }: CaseDocument,
  { breach, curedBy }: Extract<CaseOutcome, { is: "cure" }>,
): "before" | "after" | "undetermined" {
  const [broke, cured] = [breach, curedBy].map(({ determination }) => determinations[determination]?.act.when ?? null);
  if (!broke || !cured) return "undetermined";
  const stands = compare(cured, broke);
  return stands === "before" || stands === "after" ? stands : "undetermined";
}
