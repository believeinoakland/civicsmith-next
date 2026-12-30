// What a case says of words that a rule leaves open, taken from the draft: each statement with its cites at their places
// in the case, and the rules of which nothing of that is in it.

import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument, Cite, OpenWords, ShownHere } from "@civicsmith/slice-case-document";
import type { DraftOpen, DraftRule } from "@civicsmith/slice-case-drafts";
import type { Making } from "./making.ts";

const HERE: Readonly<Record<ShownHere["to"], true>> = {
  finding: true,
  leg: true,
  material: true,
  calculation: true,
  timeline: true,
};
const isHere = (cite: Cite): cite is ShownHere => Object.hasOwn(HERE, cite.to);
/** A cite that resolves to nothing is left out: the checks then judge the statement by what is left. */
const openOf = (making: Making, { words, says, unsettledOn }: DraftOpen): OpenWords => ({
  words,
  says: says.map((one) => ({
    is: one.is,
    says: one.says,
    shownBy: one.cites.flatMap((cite) => ("to" in cite ? (making.cite(cite) ?? []) : [])).filter(isHere),
  })),
  unsettledOn,
});
const keyOf = ({ determination, norm, portion }: RuleOf): string => JSON.stringify([determination, norm, portion]);

type Determinations = CaseDocument["determinations"];
export type OpenMade = { readonly determinations: Determinations; readonly out: readonly RuleOf[] };
/** The determinations with what the draft says of the open words of each rule they state; and each rule of which the draft
 *  says something that the case doesn't, since it states no such rule or doesn't give its words. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export function openStated(making: Making, stated: Determinations): OpenMade {
  const said = new Map<string, { readonly rule: RuleOf; readonly open: DraftOpen }>(
    (making.asked.draft.parts.rules.words ?? []).flatMap(({ rule, open }: DraftRule) =>
      open === undefined || "unseen" in rule ? [] : [[keyOf(rule), { rule, open }] as const],
    ),
  );
  if (said.size === 0) return { determinations: stated, out: [] };
  const determinations = stated.map((one) =>
    one.rules === undefined
      ? one
      : {
          ...one,
          rules: one.rules.map((rule) => {
            const key = keyOf({ determination: one.determination, norm: rule.norm, portion: rule.portion });
            const its = rule.words === null ? undefined : said.get(key);
            if (its === undefined) return rule;
            said.delete(key);
            return { ...rule, open: openOf(making, its.open) };
          }),
        },
  );
  return { determinations, out: [...said.values()].map(({ rule }) => rule) };
}

/** The determinations as the record gives them, without what the case's own words say beside: those stand as they were
 *  prepared, like its sentences. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const withoutOpen = (determinations: Determinations): unknown =>
  determinations.map(({ rules, ...one }) => ({
    ...one,
    ...(rules === undefined ? {} : { rules: rules.map(({ open: _, ...rule }) => rule) }),
  }));
