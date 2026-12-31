// What a case's rules name: each with its place, the documents it rests on, and the words read there.

import type { DocumentLaid, Laid, WordsRead } from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDetermination, CaseDocument, CaseRule } from "@civicsmith/slice-case-document";
import type { OutcomeTold, RuleAnswer } from "@civicsmith/slice-case-facts";
import type { StatedCheck, StatedFault } from "../contract.ts";

export type Read = WordsRead<Sha256Hex>;
export type RuleWithOutcome = CaseRule & OutcomeTold;
export type RuleAt = { readonly determination: number; readonly rule: number };

export const hasOutcome = (rule: CaseRule): rule is RuleWithOutcome => !("none" in rule);

/** Every rule that the case sets beside an act, with its place. */
export const rulesOf = ({ determinations }: CaseDocument): readonly (RuleAt & { readonly of: CaseRule })[] =>
  determinations.flatMap(({ rules = [] }, determination) => rules.map((of, rule) => ({ determination, rule, of })));

/** Those of which an outcome is stated. */
export const outcomesOf = (document: CaseDocument): readonly RuleWithOutcome[] =>
  rulesOf(document)
    .map(({ of }) => of)
    .filter(hasOutcome);

/** Each document that something laid before a question is of. */
export const documentsLaid = ({ laid, looks, keeper }: RuleAnswer): readonly DocumentLaid<Sha256Hex>[] => [
  ...[...laid, ...keeper].map(({ of }) => of),
  ...looks.flatMap(({ listed, held }) => [...listed, ...held].map(({ of }) => of)),
];

/** The words of a passage laid that answer its question. */
export const wordsLaid = ({ shows, day, votes, elsewhere }: Laid<Sha256Hex>): readonly Read[] => [
  shows,
  ...(day === null ? [] : [day]),
  ...(votes === null ? [] : [votes.inFavor, votes.against, ...(votes.present === null ? [] : [votes.present])]),
  ...elsewhere,
];

/** All words read in documents for one question. */
export const wordsOf = (answer: RuleAnswer): readonly Read[] => [
  ...[...answer.laid, ...answer.keeper].flatMap(wordsLaid),
  // A sum stands here by itself and gives no place at which a question's words stand.
  ...[...answer.laid, ...answer.keeper].flatMap(({ sums }) => (sums?.each ?? []).map(({ read }) => read)),
  ...answer.looks.flatMap(({ listed, held, terms }) => [
    ...listed.flatMap(({ days, year }) => [...days.map(({ read }) => read), ...(year === null ? [] : [year])]),
    ...held.flatMap(({ named }) => named),
    ...terms.map(({ read }) => read),
  ]),
  ...documentsLaid(answer).flatMap(({ marks }) => marks),
];

/** Words read before a question that aren't of the document they are laid as: each document's own words speak for it
 *  alone. The words looked for in a record are another document's. */
export const ofAnother = ({ laid, looks, keeper }: RuleAnswer): readonly DocumentLaid<Sha256Hex>[] =>
  [
    ...[...laid, ...keeper].map((one) => ({
      of: one.of,
      words: [...wordsLaid(one), ...one.of.marks, ...(one.sums?.each ?? []).map(({ read }) => read)],
    })),
    ...looks.flatMap(({ listed, held }) => [
      ...listed.map(({ of, days, year }) => ({
        of,
        words: [...days.map(({ read }) => read), ...(year === null ? [] : [year]), ...of.marks],
      })),
      ...held.map(({ of, named }) => ({ of, words: [...named, ...of.marks] })),
    ]),
  ].flatMap(({ of, words }) => (words.some(({ passage }) => passage.document !== of.document) ? [of] : []));

/** Every document an outcome rests on: laid before a question, or giving the day of the act or its own. */
export const restedOn = ({ answers, by }: RuleWithOutcome): ReadonlySet<Sha256Hex> =>
  new Set([
    ...answers.flatMap(documentsLaid).map(({ document }) => document),
    ...answers.flatMap(wordsOf).map(({ passage }) => passage.document),
    ...[...by.actShownBy, ...by.dated.map(({ read }) => read)].map(({ passage }) => passage.document),
  ]);

/** Every document a rule names: those, the ones left out, and those that hold its words. */
export const namedBy = (rule: CaseRule): ReadonlySet<Sha256Hex> =>
  new Set([
    ...rule.heldIn.map(({ document }) => document),
    ...(hasOutcome(rule) ? [...restedOn(rule), ...rule.leftOut.map(({ document }) => document)] : []),
  ]);

/** The findings of this case that a determination rests on, by their keys: those it names; and each that answers the
 *  question of one that it rests on as an earlier edition of this case had it, whose words may have changed since. */
export const ownFindings = (
  { case: own, chain }: Pick<CaseDocument, "case" | "chain">,
  { rests }: CaseDetermination,
): readonly string[] =>
  rests.flatMap((on) => {
    if (on.from === "this_case") return [on.finding];
    if (on.from !== "published" || on.case !== own) return [];
    return chain.flatMap(({ inquiry, key }) => (inquiry === on.finding ? [key] : []));
  });

/** An act that the office undid, as the case states it. */
export type Undone = Extract<CaseDocument["outcomes"][number], { readonly is: "undone" }>;
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const undoneIn = ({ outcomes }: CaseDocument): readonly Undone[] =>
  outcomes.flatMap((one) => (one.is === "undone" ? [one] : []));
/** The words by which a case shows an act undone: those that say so, and those that give their document's day. */
export const wordsUndoing = ({ shows, dated }: Undone): readonly Read[] => [shows, dated];
/** The rule with an outcome that a place names, `null` for none. */
export function ruleAt(
  { determinations }: CaseDocument,
  { determination, norm }: Undone["breach"],
): RuleWithOutcome | null {
  const rule = determinations[determination]?.rules?.[norm];
  return rule !== undefined && hasOutcome(rule) ? rule : null;
}

/** A fault, whatever it doesn't name being `null`. */
export const statedFault = (check: StatedCheck, of: Partial<Omit<StatedFault, "check">>): StatedFault => ({
  check,
  determination: null,
  rule: null,
  question: null,
  material: null,
  at: null,
  words: null,
  ...of,
});
