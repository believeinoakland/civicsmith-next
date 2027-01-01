// What a determination and a cure come to: whether an act fell short, what is stated against an office by it, and which
// of two acts came first.

import { compare } from "@civicsmith/found-civil-time";
import { thingCalled } from "@civicsmith/slice-case-facts";
import type {
  AgainstOfficePlace,
  AgainstOfficeStated,
  CaseAct,
  CaseDocument,
  CaseOutcome,
  CaseRule,
  NormJudged,
} from "../contract.ts";

// canon:nh6ewp — The published form of an obligation-against-act finding
export const fellShort = (norms: readonly NormJudged[]): boolean =>
  norms.some(({ outcome }) => outcome === "noncompliant");

const notFollowed = (rule: CaseRule): boolean => !("none" in rule) && rule.worked.states.is === "not_followed";
// canon:nh6ewp — The published form of an obligation-against-act finding
export const statesNotFollowed = (rules: readonly CaseRule[]): boolean => rules.some(notFollowed);

// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
export const againstOfficeStated = (
  { determinations }: Pick<CaseDocument, "determinations">,
  finding: string,
): readonly AgainstOfficeStated[] =>
  determinations.flatMap(({ act, rests, rules = [], cause, effect = null }, determination) => {
    if (!rests.some((on) => on.from === "this_case" && on.finding === finding)) return [];
    return rules.flatMap((rule, norm): readonly AgainstOfficeStated[] => {
      // canon:wbsmnh — A finding against an office names what the office is measured against
      // A benchmark gives none: no case can show yet who has taken it on.
      if ("none" in rule || !notFollowed(rule)) return [];
      const { citedAs, portion, words, says } = rule;
      const criteria = { citedAs, portion, words, as: "had_to_follow" } as const;
      const office = officeCalled(act);
      return [{ at: { determination, norm }, office, criteria, condition: act.what, says, cause, effect }];
    });
  });

/** The office of an act by the name it is told by and its published numbers, by which it is no other of that name. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const officeCalled = ({ office, named }: Pick<CaseAct, "office" | "named">): string =>
  thingCalled({ name: office, numbers: named.office.numbers });

// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export const againstOfficePlaces = (
  document: Pick<CaseDocument, "chain" | "determinations">,
): readonly AgainstOfficePlace[] =>
  document.chain.flatMap(({ key: finding }) =>
    againstOfficeStated(document, finding).map(({ at, criteria: { as } }) => ({ finding, at, as })),
  );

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
