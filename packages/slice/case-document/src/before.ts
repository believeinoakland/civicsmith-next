// What the earlier editions of a case gave of a rule, held to what a later one says that they gave.

import { type ListPart, type OutcomeKind, samePart } from "@civicsmith/found-rule-questions";
import type { CaseDetermination, CaseDocument, CaseRule, JudgedRef } from "../contract.ts";

const readsOf = (rule: CaseRule): OutcomeKind | null => ("none" in rule ? null : rule.worked.states.is);
/** The part of a rule that its outcome speaks of, `null` for all of it. */
const partOf = (rule: CaseRule): ListPart | null => ("none" in rule ? null : rule.part);
/** A rule by the determination it stands in, its id and its portion, with the part of it that its outcome speaks of: an
 *  outcome on another part is no other outcome of this one. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
const keyOf = (determination: string, rule: CaseRule): string =>
  JSON.stringify([determination, rule.norm, rule.portion, partOf(rule)?.key ?? null]);
/** Whether an edition gives the same outcome of a rule under another determination of an act called the same: which act
 *  that is only the record tells, and the newest edition that stated the rule may be this one. */
const givesSame = (
  { determinations }: CaseDocument,
  { act }: Pick<CaseDetermination, "act">,
  rule: CaseRule,
  reads: OutcomeKind,
): boolean =>
  determinations.some(
    ({ act: { office, what }, rules = [] }) =>
      office === act.office &&
      what === act.what &&
      rules.some((one) => isSameRule(rule, one) && samePart(partOf(rule), partOf(one)) && readsOf(one) === reads),
  );
/** Whether two editions name one rule, as a reader of both can tell: one record may take another's place since, so an id
 *  that differs settles nothing where the citation or the words are the same. */
const isSameRule = (one: CaseRule, other: CaseRule): boolean =>
  one.portion === other.portion &&
  (one.norm === other.norm || one.citedAs === other.citedAs || (one.words !== null && one.words === other.words));

type Read = { readonly at: JudgedRef; readonly reads: OutcomeKind };
type Edition = { readonly document: CaseDocument; readonly stated: ReadonlyMap<string, Read> };
/** An edition with every outcome that it states, by its rule and its part. */
function editionOf(document: CaseDocument): Edition {
  const stated = new Map<string, Read>();
  for (const [determination, { determination: id, rules = [] }] of document.determinations.entries())
    for (const [norm, rule] of rules.entries()) {
      const reads = readsOf(rule);
      if (reads !== null) stated.set(keyOf(id, rule), { at: { determination, norm }, reads });
    }
  return { document, stated };
}

// canon:kjhgd2 — Every edition after the first states what changed in it, and why
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export function readBefore(
  document: CaseDocument,
  earlier: (edition: number) => CaseDocument | null,
): { readonly wrong: readonly JudgedRef[]; readonly untold: boolean } {
  const read = new Map<number, Edition | null>();
  const edition = (number: number): Edition | null => {
    const known = read.get(number);
    if (known !== undefined) return known;
    const given = earlier(number);
    const made = given === null ? null : editionOf(given);
    read.set(number, made);
    return made;
  };
  let untold = false;
  const isWrong = ({ determination: id, act }: CaseDetermination, rule: CaseRule): boolean => {
    const reads = readsOf(rule);
    if (reads === null) return false;
    const { before } = rule;
    // The newest edition that states an outcome of it under the same determination, no further back than `before` goes.
    for (let number = document.edition - 1; number >= (before?.edition ?? 1); number--) {
      const held = edition(number);
      if (held === null) {
        untold = true;
        break;
      }
      const own = held.stated.get(keyOf(id, rule));
      if (own === undefined) {
        if (before === undefined && givesSame(held.document, { act }, rule, reads)) return false;
        continue;
      }
      if (before === undefined) return own.reads !== reads;
      const { at } = before;
      if (number !== before.edition || own.at.determination !== at.determination || own.at.norm !== at.norm)
        return true;
      break;
    }
    if (before === undefined) return false;
    const named = edition(before.edition);
    if (named === null) {
      untold = true;
      return false;
    }
    const there = named.document.determinations[before.at.determination]?.rules?.[before.at.norm];
    if (there === undefined || !isSameRule(rule, there) || !samePart(partOf(rule), partOf(there))) return true;
    return readsOf(there) !== before.reads;
  };
  const wrong = document.determinations.flatMap((one, determination) =>
    (one.rules ?? []).flatMap((rule, norm) => (isWrong(one, rule) ? [{ determination, norm }] : [])),
  );
  return { wrong, untold };
}
