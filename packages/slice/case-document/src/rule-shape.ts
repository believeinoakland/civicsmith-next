// The form of what a case states of a rule, checked where it enters: every field of its type, and none beside. What is
// worked out from it is judged by whoever works it out again.

import type { Figure } from "@civicsmith/found-calc";
import { officeLevels } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type {
  AskedNothing,
  Day,
  DocumentLaid,
  Handed,
  Laid,
  ListPart,
  Missing,
  Needed,
  NotReadCode,
  OutcomeKind,
  OutcomeMethod,
  QuestionRead,
  ReadThrough,
  RecordLooked,
  RuleStands,
  Shown,
  Stated,
  Told,
  ValueRead,
  WordsRead,
  Worked,
} from "@civicsmith/found-rule-questions";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  isFigure,
  type LeftOutTold,
  type OutcomeTold,
  type QuestionAsked,
  type RuleAnswer,
  type RuleNamed,
  type RuleReadBy,
  type StandardBinding,
  type WhyNoneStated,
  type WhyUntold,
} from "@civicsmith/slice-case-facts";
import type {
  CaseRule,
  JudgedRef,
  OpenTells,
  OpenWords,
  ReadBefore,
  RuleRow,
  RulesLeftOut,
  SaidAndShown,
  ShownHere,
} from "../contract.ts";
import {
  chosen,
  count,
  day,
  digest,
  type Fields,
  flag,
  id,
  isRow,
  list,
  matching,
  none as nothingGiven,
  object,
  oneOf,
  ordinal,
  orNull,
  type Shape,
  tagged,
  text,
  word,
  yes,
} from "./shape.ts";

const has = (row: Readonly<Record<string, unknown>>, name: string): boolean => Object.hasOwn(row, name);
const yesOrNo = oneOf<"yes" | "no">({ yes: true, no: true });
const known = oneOf<"yes" | "no" | "not_known">({ yes: true, no: true, not_known: true });
const figure: Shape<Figure> = (value, at) => (isFigure(value) ? null : at);
const days: Shape<readonly Day[]> = list(day);

const why = oneOf<NotReadCode>({
  nothing_laid: true,
  no_copy: true,
  text_unchecked: true,
  read_in_part: true,
  not_that_document: true,
  kind_not_shown: true,
  not_from_body: true,
  handing_unsaid: true,
  handing_unagreed: true,
  says_nothing: true,
  says_several: true,
  says_both: true,
  unit_differs: true,
  figure_unsettled: true,
  held_unread: true,
  evidence_removed: true,
  day_missing: true,
  day_unsettled: true,
  other_day: true,
  only_by_then: true,
  same_day: true,
  against_unknown: true,
  act_undated: true,
  calendar_unsettled: true,
  better_wanted: true,
  last_untold: true,
  record_incomplete: true,
  term_missing: true,
  named_unread: true,
  shown_both_ways: true,
  law_untold: true,
  judgment: true,
  left_open: true,
  words_unknown: true,
  rule_untold: true,
  sum_unanswered: true,
});

// ---- what was laid ----

const through = oneOf<ReadThrough>({ whole: true, unchecked: true, part: true });

/** The shape of words read in a document, by the shape of an extent. */
export const wordsIn = (extent: Shape<Extent>): Shape<WordsRead<Sha256Hex>> =>
  object<WordsRead<Sha256Hex>>({
    passage: object({ document: digest, extent }),
    words: text,
    text: oneOf<WordsRead["text"]>({ own: true, checked: true, machine: true }),
  });

const had = oneOf<Extract<DocumentLaid["had"], string>>({ from_body: true, otherwise: true });
/** The same of what the keeper wrote, which alone counts as handed to the team too: as two members said, and never as one
 *  did to whom nobody agreed. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
const keptHad: Shape<DocumentLaid["had"]> = chosenText<Extract<DocumentLaid["had"], string>, { handed: Handed }>(
  had,
  object({ handed: object<Handed>({ from: text, on: day, agreed: yes }) }),
);

function answerIn(read: Shape<WordsRead<Sha256Hex>>): Shape<RuleAnswer> {
  const ofHad = (had: Shape<DocumentLaid["had"]>): Shape<DocumentLaid<Sha256Hex>> =>
    object<DocumentLaid<Sha256Hex>>({
      document: digest,
      as: text,
      marks: list(read),
      copy: orNull(oneOf<"A" | "B" | "C">({ A: true, B: true, C: true })),
      had,
      dated: orNull(day),
    });
  const laidAs = (of: Shape<DocumentLaid<Sha256Hex>>): Shape<Laid<Sha256Hex>> =>
    object<Laid<Sha256Hex>>({
      laid: text,
      of,
      shows: read,
      day: orNull(read),
      votes: orNull(object({ inFavor: read, against: read, present: orNull(read) })),
      elsewhere: list(read),
      through: orNull(through),
      sums: orNull(object({ each: list(object({ read, said: orNull(text) })), through })),
    });
  const of = ofHad(had);
  const looked: Shape<RecordLooked<Sha256Hex>> = object<RecordLooked<Sha256Hex>>({
    looked: text,
    listed: list(
      object({ of, through, days: list(object({ day, read })), year: orNull(read), begins: day, reaches: day }),
    ),
    held: list(object({ day, of, through, named: list(read) })),
    terms: list(object({ term: text, read })),
  });
  return object<RuleAnswer>({
    question: text,
    laid: list(laidAs(of)),
    looks: list(looked),
    keeper: list(laidAs(ofHad(keptHad))),
  });
}

// ---- how the rule stood, and what was worked out ----

/** Whether something is so; and where that isn't known no more than that, by one word: the record's own reason could tell
 *  of what is held back. */
const told = (untold: "rule_untold" | "law_untold"): Shape<Told> =>
  tagged<Told, "reads">("reads", {
    yes: object({ reads: word("yes") }),
    no: object({ reads: word("no") }),
    not_known: object({ reads: word("not_known"), why: word<string>(untold) }),
  });
const lawTold = told("law_untold");
const laws: Shape<RuleStands["laws"]> = (value, at) => {
  if (!isRow(value)) return at;
  for (const [law, one] of Object.entries(value)) {
    const bad = lawTold(one, `${at}.${law}`);
    if (bad !== null) return bad;
  }
  return null;
};
const stands: Shape<RuleStands> = object<RuleStands>({
  inForce: told("rule_untold"),
  binds: told("rule_untold"),
  overriding: orNull(list(object({ law: orNull(text), citation: text }))),
  laws,
});

const RULES_OWN = { in_force: true, binds: true, overridden: true } as const;
const aboutTheRule = chosenText<Extract<Needed, string>, Extract<Needed, { law: string }>>(
  oneOf(RULES_OWN),
  object({ law: text }),
);
const needs: Shape<Needed> = chosenText(
  oneOf<Extract<Needed, string>>(RULES_OWN),
  chosen<Exclude<Needed, string>>((row) => (has(row, "law") ? object({ law: text }) : object({ question: text }))),
);
/** A word of a closed list, or facts. */
function chosenText<W extends string, F>(words: Shape<W>, facts: Shape<F>): Shape<W | F> {
  return (value, at) => (typeof value === "string" ? words(value, at) : facts(value, at));
}

const value = chosen<ValueRead>((row) => {
  if (has(row, "figure")) return object({ figure });
  if (has(row, "day")) return object({ day });
  if (has(row, "words")) return object({ words: text });
  return object({ votes: object({ inFavor: count, against: count, outOf: count }) });
});
const shown: Shape<Shown> = object<Shown>({
  reads: oneOf<Shown["reads"]>({ yes: true, no: true, day_only: true }),
  value: orNull(value),
  day: orNull(day),
  against: orNull(
    chosen<NonNullable<Shown["against"]>>((row) => (has(row, "limit") ? object({ limit: figure }) : object({ day }))),
  ),
  by: chosen<Shown["by"]>((row) => {
    if (has(row, "laid")) return object({ laid: list(text) });
    if (has(row, "looked")) return object({ looked: text, from: day, to: day, held: count });
    return object({ keeper: text });
  }),
});
const questionRead: Shape<QuestionRead> = object<QuestionRead>({
  question: text,
  reads: oneOf<QuestionRead["reads"]>({ yes: true, no: true, not_known: true, day_only: true }),
  shown: list(shown),
  why: list(why),
  missing: days,
  gave: list(
    chosen<QuestionRead["gave"][number]>((row) => {
      const one = { by: text, why, sentences: list(text) };
      return has(row, "lacks") ? object({ ...one, lacks: object({ from: day, to: day, last: flag }) }) : object(one);
    }),
  ),
  outranked: list(text),
  brought: list(text),
  handed: list(object({ calls: text, from: text, on: day })),
});
const missing: Shape<Missing> = object<Missing>({ needs, why: list(why), days, calls: list(text) });
const because: Shape<AskedNothing> = chosenText(
  oneOf<Extract<AskedNothing, string>>({ not_in_force: true, not_bound: true, not_covered: true }),
  object({ excepted: text }),
);
/** A number of days between two, which may be before one another. */
const between: Shape<number> = (value, at) => (Number.isSafeInteger(value) ? null : at);
const statedFields = {
  restsOn: list(needs),
  bothWays: list(text),
  compares: orNull(oneOf<NonNullable<Stated["compares"]>>({ as_it_asks: true, not_as_it_asks: true })),
};
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
const states: Shape<Stated> = tagged<Stated, "is">("is", {
  followed: object({ ...statedFields, is: word("followed") }),
  not_followed: object({ ...statedFields, is: word("not_followed") }),
  asked_nothing: object({ ...statedFields, is: word("asked_nothing"), because: list(because) }),
  undetermined: object({ ...statedFields, is: word("undetermined"), missing: list(missing) }),
  no_measure: object({
    ...statedFields,
    is: word("no_measure"),
    judgments: list(object({ question: text, days: orNull(between) })),
  }),
});
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
const notLookedAt: Shape<readonly string[]> = (value, at) =>
  Array.isArray(value) && value.length === 0 ? at : list(text)(value, at);
const outcomeKind = oneOf<OutcomeKind>({
  followed: true,
  not_followed: true,
  asked_nothing: true,
  undetermined: true,
  no_measure: true,
});
const worked: Shape<Worked> = object<Worked>({
  method: oneOf<OutcomeMethod>({ "civicsmith-outcome/1": true }),
  list: text,
  version: ordinal,
  states,
  stood: list(object({ needs: aboutTheRule, reads: known })),
  reads: list(questionRead),
});

// ---- a rule ----

const questionAsked: Shape<QuestionAsked> = object<QuestionAsked>({
  question: text,
  asks: text,
  quotes: list(text),
  kinds: list(object({ document: text, calls: text })),
  record: orNull(text),
  ways: list(text),
});
const leftOut: Shape<LeftOutTold> = object<LeftOutTold>({
  question: text,
  document: digest,
  why: oneOf<LeftOutTold["why"]>({ another_act: true, other_kind: true, says_nothing: true }),
  says: text,
});

const nothing: Shape<readonly RuleRow[]> = (value, at) =>
  !Array.isArray(value) ? at : value.length === 0 ? null : `${at}[0]`;

const part: Shape<ListPart | null> = orNull(object<ListPart>({ key: text, speaksOf: text, notLookedAt }));
/** One piece of the rule at least, since of no words nothing can be said. */
const pieces: Shape<readonly string[]> = (value, at) =>
  Array.isArray(value) && value.length === 0 ? at : list(text)(value, at);
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
const openShape = (shownHere: Shape<ShownHere>): Shape<OpenWords> =>
  object<OpenWords>({
    words: pieces,
    says: list(
      object({
        is: oneOf<OpenTells>({
          can_be_read: true,
          did: true,
          office_reads: true,
          written_by: true,
          gained: true,
          bore: true,
        }),
        says: text,
        shownBy: list(shownHere),
      }),
    ),
    unsettledOn: orNull(day),
  });
/** The shape of a rule, by those of the parts it shares with the rest of the document. */
export function ruleShape(
  extent: Shape<Extent>,
  binding: Shape<StandardBinding>,
  saidAndShown: Shape<SaidAndShown>,
  at: Shape<JudgedRef>,
  shownHere: Shape<ShownHere>,
): Shape<CaseRule> {
  const open = openShape(shownHere);
  const read = wordsIn(extent);
  const by: Shape<RuleReadBy> = object<RuleReadBy>({
    corrected: days,
    level: matching((one) => one === "unknown" || officeLevels.some((held) => held === one)),
    act: orNull(object({ first: day, last: day })),
    place: object({ profile: text, sha256: digest }),
    actShownBy: list(read),
    dated: list(object({ document: digest, read })),
  });
  const named: Fields<RuleNamed> = {
    norm: id<string>() as Shape<Id<string>>,
    title: text,
    citedAs: text,
    portion: orNull(text),
    words: orNull(text),
    heldIn: list(object({ document: digest, extent })),
    inForce: object({
      answer: oneOf<RuleNamed["inForce"]["answer"]>({ in_force: true, not_in_force: true, undetermined: true }),
      because: text,
    }),
    binding,
  };
  const outcome: Fields<OutcomeTold> = {
    list: object({ list: text, version: ordinal, sha256: digest }),
    part,
    questions: list(questionAsked),
    stands,
    answers: list(answerIn(read)),
    leftOut: list(leftOut),
    by,
    worked,
    reaches: list(object({ record: text, to: day })),
    says: text,
  };
  const rows: Shape<readonly RuleRow[]> = list(object({ requires: text, did: orNull(saidAndShown) }));
  // canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  const untold = (why: WhyUntold, more: Fields<object> = {}): Shape<unknown> =>
    object({ ...named, none: word(why), rows: nothing, ...more });
  const none: Readonly<Record<WhyNoneStated, Shape<unknown>>> = {
    no_list: object({ ...named, none: word("no_list"), rows }),
    other_wording: object({ ...named, none: word("other_wording"), rows }),
    other_body: object({ ...named, none: word("other_body"), rows }),
    other_citation: object({ ...named, none: word("other_citation"), rows }),
    overridden: object({ ...named, none: word("overridden"), overriddenBy: list(text), rows }),
    words_unread: untold("words_unread", { words: nothingGiven, heldIn: nothing }),
    unread: untold("unread"),
    removed: untold("removed"),
    held_back: untold("held_back"),
  };
  const stated: Shape<unknown> = object({ ...named, ...outcome, rows: nothing });
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  const before: Shape<ReadBefore> = object<ReadBefore>({ edition: ordinal, at, reads: outcomeKind });
  const statedOtherwise: Shape<unknown> = object({ ...named, ...outcome, rows: nothing, before });
  /** The same, of a rule for which an earlier edition is said to have stated something: another outcome, or nothing is. */
  const otherwise: Shape<unknown> = (value, at) => {
    const bad = statedOtherwise(value, at);
    if (bad !== null) return bad;
    const { before, worked } = value as CaseRule & OutcomeTold;
    return before?.reads === worked.states.is ? `${at}.before.reads` : null;
  };
  /** What the team says of a rule's open words stands beside any of these forms, where the rule's words are given. */
  const beside = (whole: Shape<unknown>): Shape<CaseRule> => {
    return (value, at) => {
      if (!isRow(value) || !has(value, "open")) return whole(value, at);
      const { open: said, ...rule } = value;
      return whole(rule, at) ?? open(said, `${at}.open`) ?? (value["words"] === null ? `${at}.open` : null);
    };
  };
  return beside((value, at) => {
    if (!isRow(value)) return at;
    if (!has(value, "none")) return (has(value, "before") ? otherwise : stated)(value, at);
    const code = value["none"];
    if (typeof code !== "string" || !Object.hasOwn(none, code)) return `${at}.none`;
    // A row gives words of the rule, and so none stands where they aren't given.
    return (
      none[code as WhyNoneStated](value, at) ?? (value["words"] === null ? nothing(value["rows"], `${at}.rows`) : null)
    );
  });
}

/** The rules left out though they point the other way. */
export const rulesNamed: Shape<RulesLeftOut["named"]> = list(
  object({ at: count, norm: id<string>(), title: text, citedAs: text, portion: orNull(text), part }),
);
