// What a copy of a draft gives of the acts and the rules of its case, with something left out of the words read in a
// document that wasn't public and that lists private persons, or that no member looked through yet. It is a walk over the types: each thing is made anew, field by field, so
// that a place of words added to one of them doesn't compile until it is said here whether anything is cut there.

import type { DocumentLaid, Laid, RecordLooked, SumBeside, WordsRead, Worked } from "@civicsmith/found-rule-questions";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CaseDetermination,
  CaseOutcome,
  CaseRule,
  OpenWords,
  RuleRow,
  SaidAndShown,
  ShownBy,
} from "@civicsmith/slice-case-document";
import type { LeftOutTold, OutcomeTold, RuleAnswer, RuleNamed, RuleReadBy } from "@civicsmith/slice-case-facts";

/** What is cut, and where: whether a document is one that nobody looked through, by the fingerprint the case states it
 *  by; whether something of the case names one; whether what shows something is one, or rests on one; what leaves nothing
 *  of the words read in one; and what cuts the words of somebody who may repeat them. */
export type Cutting = {
  readonly isUnlooked: (document: string) => boolean;
  readonly names: (value: unknown) => boolean;
  readonly shows: (by: ShownBy) => boolean;
  readonly none: (text: string) => string;
  readonly cut: (text: string) => string;
};
type Read = WordsRead<Sha256Hex>;
type Said = CaseDetermination["effect"];

const readCut = ({ isUnlooked, none }: Cutting, { passage, words, text }: Read): Read => ({
  passage,
  words: isUnlooked(passage.document) ? none(words) : words,
  text,
});
const readOrNone = (cutting: Cutting, read: Read | null): Read | null =>
  read === null ? null : readCut(cutting, read);
const documentCut = (cutting: Cutting, one: DocumentLaid<Sha256Hex>): DocumentLaid<Sha256Hex> => {
  const { document, as, marks, copy, had, dated } = one;
  const laid = { document, as, marks: marks.map((read) => readCut(cutting, read)), copy, dated };
  if (typeof had === "string") return { ...laid, had };
  // By whom it was given is a member's word on it, and is left out as what they say of a sum is.
  const { from, on, agreed } = had.handed;
  return { ...laid, had: { handed: { from: cutting.isUnlooked(document) ? cutting.none(from) : from, on, agreed } } };
};
/** What a member says of a sum is left out as the document's own words are: they may have it from there. */
const sumCut = (cutting: Cutting, { read, said }: SumBeside<Sha256Hex>): SumBeside<Sha256Hex> => ({
  read: readCut(cutting, read),
  said: said !== null && cutting.isUnlooked(read.passage.document) ? cutting.none(said) : said,
});
const votesCut = (cutting: Cutting, { inFavor, against, present }: NonNullable<Laid<Sha256Hex>["votes"]>) => ({
  inFavor: readCut(cutting, inFavor),
  against: readCut(cutting, against),
  present: readOrNone(cutting, present),
});
function laidCut(cutting: Cutting, one: Laid<Sha256Hex>): Laid<Sha256Hex> {
  const { laid, of, shows, day, votes, elsewhere, through, sums } = one;
  return {
    laid,
    of: documentCut(cutting, of),
    shows: readCut(cutting, shows),
    day: readOrNone(cutting, day),
    votes: votes === null ? null : votesCut(cutting, votes),
    elsewhere: elsewhere.map((read) => readCut(cutting, read)),
    through,
    sums: sums === null ? null : { each: sums.each.map((sum) => sumCut(cutting, sum)), through: sums.through },
  };
}
function lookCut(cutting: Cutting, { looked, listed, held, terms }: RecordLooked<Sha256Hex>): RecordLooked<Sha256Hex> {
  return {
    looked,
    listed: listed.map(({ of, through, days, begins, reaches, year }) => ({
      of: documentCut(cutting, of),
      through,
      days: days.map(({ day, read }) => ({ day, read: readCut(cutting, read) })),
      begins,
      reaches,
      year: readOrNone(cutting, year),
    })),
    held: held.map(({ day, of, through, named }) => ({
      day,
      of: documentCut(cutting, of),
      through,
      named: named.map((read) => readCut(cutting, read)),
    })),
    // A term is a part of what was read.
    terms: terms.map(({ term, read }) => ({
      term: cutting.isUnlooked(read.passage.document) ? cutting.none(term) : term,
      read: readCut(cutting, read),
    })),
  };
}
const answerCut = (cutting: Cutting, { question, laid, looks, keeper }: RuleAnswer): RuleAnswer => ({
  question,
  laid: laid.map((one) => laidCut(cutting, one)),
  looks: looks.map((one) => lookCut(cutting, one)),
  keeper: keeper.map((one) => laidCut(cutting, one)),
});
const leftOutCut = ({ isUnlooked, none }: Cutting, { question, document, why, says }: LeftOutTold): LeftOutTold => ({
  question,
  document,
  why,
  says: isUnlooked(document) ? none(says) : says,
});
const byCut = (cutting: Cutting, { corrected, level, act, place, actShownBy, dated }: RuleReadBy): RuleReadBy => ({
  corrected,
  level,
  act,
  place,
  actShownBy: actShownBy.map((read) => readCut(cutting, read)),
  dated: dated.map(({ document, read }) => ({ document, read: readCut(cutting, read) })),
});
/** Which document each of these words was read in isn't told beside them, so they are cut as what the rule says is. */
function workedCut(none: Cutting["none"], { method, list, version, states, stood, reads }: Worked): Worked {
  return {
    ...{ method, list, version, states, stood },
    reads: reads.map(({ question, reads: its, shown, why, missing, gave, outranked, brought, handed }) => ({
      ...{ question, reads: its, why, missing, outranked, brought },
      handed: handed.map(({ calls, from, on }) => ({ calls, from: none(from), on })),
      shown: shown.map(({ value, ...one }) => ({
        ...one,
        value: value !== null && "words" in value ? { words: none(value.words) } : value,
      })),
      gave: gave.map(({ by, why: its, sentences }) => ({ by, why: its, sentences: sentences.map(none) })),
    })),
  };
}
/** The list's own words stand as they are. What Civicsmith says repeats what was read in any document of the rule. */
function toldCut(cutting: Cutting, told: OutcomeTold, isOfUnlooked: boolean, isActCut: boolean): OutcomeTold {
  const { list, part, questions, stands, answers, leftOut, by, worked, reaches, says } = told;
  return {
    ...{ list, part, questions, stands, reaches },
    answers: answers.map((one) => answerCut(cutting, one)),
    leftOut: leftOut.map((one) => leftOutCut(cutting, one)),
    by: byCut(cutting, by),
    worked: isOfUnlooked ? workedCut(cutting.none, worked) : worked,
    // It names the act too.
    says: isOfUnlooked || isActCut ? cutting.none(says) : says,
  };
}
const saidCut = <S extends Exclude<Said, null | undefined>>({ shows, cut }: Cutting, said: S): S => ({
  ...said,
  says: said.shownBy.some(shows) ? cut(said.says) : said.says,
});
/** `actCut` is what the act is called, where that is cut: a row beside a rule may say what was done in the same words. */
function ruleCut(cutting: Cutting, rule: CaseRule, actCut: string | null): CaseRule {
  const { norm, title, citedAs, portion, words, heldIn, inForce, binding, rows, before, open } = rule;
  const isHeldUnlooked = heldIn.some(({ document }) => cutting.isUnlooked(document));
  const ofRule = (text: string): string => (isHeldUnlooked ? cutting.none(text) : text);
  const named: RuleNamed = {
    ...{ norm, title, citedAs, portion, heldIn, inForce, binding },
    words: words === null ? null : ofRule(words),
  };
  const didCut = <S extends SaidAndShown>(did: S): S =>
    did.says === actCut ? { ...did, says: cutting.none(did.says) } : saidCut(cutting, did);
  /** The words that are open are the rule's, and what is said of them is cut as any row is, by what shows it. */
  const openCut = ({ words, says, unsettledOn }: OpenWords): OpenWords => ({
    words: words.map(ofRule),
    says: says.map((one) => didCut(one)),
    unsettledOn,
  });
  const beside = {
    rows: rows.map(
      ({ requires, did }): RuleRow => ({
        requires: ofRule(requires),
        did: did === null ? null : didCut(did),
      }),
    ),
    ...(before === undefined ? {} : { before }),
    ...(open === undefined ? {} : { open: openCut(open) }),
  };
  // What shows a statement on the open words says nothing of what the outcome was worked out from.
  const { open: _, ...outcome } = rule;
  if ("none" in rule)
    return rule.none === "overridden"
      ? { ...named, ...beside, none: rule.none, overriddenBy: rule.overriddenBy }
      : { ...named, ...beside, none: rule.none };
  return { ...named, ...beside, ...toldCut(cutting, rule, cutting.names(outcome), actCut !== null) };
}

/** An act of which its office alone is given, and no number of that, which was read somewhere too. */
const untold = (office: string): Omit<CaseDetermination["act"], "what"> => ({
  ...{ office, when: null, actedBy: [] },
  named: {
    ...{ kind: null, days: null, office: { name: office, numbers: [] }, concerned: [], parties: [] },
    ...{ within: null, rows: [], settles: false },
  },
});
/** What a case states of an act, cut so. `isActCut`: what tells of the act itself, its day, whom and what it concerned
 *  and who acted, was read in such a document, or it can't be told where; then its office alone is given. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export function determinationCut(cutting: Cutting, one: CaseDetermination, isActCut: boolean): CaseDetermination {
  const { determination, act, rests, norms, rules, cause, effect, by, at } = one;
  return {
    ...{ determination, rests, by, at },
    act: isActCut ? { ...untold(act.office), what: cutting.none(act.what) } : act,
    norms: norms.map((norm) => ({
      ...norm,
      asked: saidCut(cutting, norm.asked),
      done: norm.done === null ? null : saidCut(cutting, norm.done),
    })),
    cause: cause === "not_established" ? cause : saidCut(cutting, cause),
    ...(rules === undefined ? {} : { rules: rules.map((rule) => ruleCut(cutting, rule, isActCut ? act.what : null)) }),
    ...(effect === undefined ? {} : { effect: effect === null ? null : saidCut(cutting, effect) }),
  };
}
/** The words in which a member carried an outcome, cut as a cause is, and those of the document that shows an act undone. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export function outcomeCut(cutting: Cutting, one: CaseOutcome): CaseOutcome {
  const its = saidCut(cutting, one);
  return its.is === "undone" ? { ...its, shows: readCut(cutting, its.shows), dated: readCut(cutting, its.dated) } : its;
}
