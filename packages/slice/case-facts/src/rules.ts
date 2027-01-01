// From what the record gives of a rule to what a case states of it, and back to what its outcome is worked out from.

import {
  type AnswerGiven,
  type Asked,
  type DocumentLaid,
  type Handed,
  type Laid,
  type NotReadCode,
  type ReadBy,
  type RecordLooked,
  type RuleList,
  type RuleQuestion,
  type RuleStands,
  type Settling,
  type Told,
  type WordsRead,
  workOut,
} from "@civicsmith/found-rule-questions";
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  ActSaid,
  LeftOutTold,
  OutcomeTold,
  QuestionAsked,
  RuleAnswer,
  RuleGiven,
  RuleNamed,
  RuleReadBy,
} from "../contract.ts";
import { civicsmithSays } from "./says.ts";

/** That something can't be stated in the case: what, whoever called knows by the record. */
class NotStated extends Error {}

/** Entries in an order that tells nothing of the record's, each once. */
function inOrder<T>(all: readonly T[]): readonly T[] {
  const by = new Map(all.map((one) => [canonicalJson(one as unknown as JsonValue), one]));
  return [...by].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, one]) => one);
}

type Fingerprint = (document: string) => Sha256Hex;
type ReadThere = WordsRead<Sha256Hex>;
type UntoldCode = Extract<NotReadCode, "rule_untold" | "law_untold">;

// Each field is named and none copied whole, so nothing of the record's crosses that the case has no field for.
const words =
  (at: Fingerprint) =>
  ({ passage, words, text }: WordsRead): ReadThere => ({
    passage: { document: at(passage.document), extent: passage.extent },
    words,
    text,
  });
const orNull = <T, U>(one: T | null, make: (one: T) => U): U | null => (one === null ? null : make(one));

const handedTold = ({ from, on, agreed }: Handed): Handed => ({ from, on, agreed });
const laidDocument = (at: Fingerprint, { document, as, marks, copy, had, dated }: DocumentLaid) => ({
  document: at(document),
  as,
  marks: inOrder(marks.map(words(at))),
  copy,
  // A word that no second member agreed to is none that a case may tell.
  had: typeof had === "string" ? had : had.handed.agreed ? { handed: handedTold(had.handed) } : ("otherwise" as const),
  dated,
});

function passageLaid(
  at: Fingerprint,
  { of, shows, day, votes, elsewhere, through, sums }: Laid,
): Omit<Laid<Sha256Hex>, "laid"> {
  const read = words(at);
  return {
    of: laidDocument(at, of),
    shows: read(shows),
    day: orNull(day, read),
    votes: orNull(votes, ({ inFavor, against, present }) => ({
      inFavor: read(inFavor),
      against: read(against),
      present: orNull(present, read),
    })),
    elsewhere: inOrder(elsewhere.map(read)),
    through,
    sums: orNull(sums, ({ each, through }) => ({
      each: inOrder(each.map((one) => ({ read: read(one.read), said: one.said }))),
      through,
    })),
  };
}

function recordLooked(at: Fingerprint, { listed, held, terms }: RecordLooked): Omit<RecordLooked<Sha256Hex>, "looked"> {
  const read = words(at);
  return {
    listed: inOrder(
      listed.map(({ of, through, days, year, begins, reaches }) => ({
        of: laidDocument(at, of),
        through,
        days: inOrder(days.map((one) => ({ day: one.day, read: read(one.read) }))),
        year: orNull(year, read),
        begins,
        reaches,
      })),
    ),
    held: inOrder(
      held.map(({ day, of, through, named }) => ({
        day,
        of: laidDocument(at, of),
        through,
        named: inOrder(named.map(read)),
      })),
    ),
    terms: inOrder(terms.map((one) => ({ term: one.term, read: read(one.read) }))),
  };
}

/** What was laid before each question, in the list's order, each thing by its place in the canonical order. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function answersTold(list: RuleList, given: readonly AnswerGiven[], at: Fingerprint): readonly RuleAnswer[] {
  const known = new Set(list.questions.map((one) => one.question));
  const asked = new Map(given.map((one) => [one.question, one]));
  if (
    asked.size !== given.length ||
    given.some((one) => !known.has(one.question) || one.unread.length > 0 || one.removed)
  )
    throw new NotStated();
  const places = { laid: 0, looked: 0 };
  const laid = (all: readonly Laid[]) =>
    inOrder(all.map((one) => passageLaid(at, one))).map((one) => ({ laid: `laid-${++places.laid}`, ...one }));
  return list.questions.flatMap(({ question }) => {
    const one = asked.get(question);
    if (one === undefined || one.laid.length + one.looks.length + one.keeper.length === 0) return [];
    return {
      question,
      laid: laid(one.laid),
      looks: inOrder(one.looks.map((look) => recordLooked(at, look))).map((look) => ({
        looked: `looked-${++places.looked}`,
        ...look,
      })),
      keeper: laid(one.keeper),
    };
  });
}

/** What is told of each document left out: one that only a member says is so must stand in the case, and one that the copy
 *  checked needs no telling where it doesn't. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function leftOutTold(
  given: RuleGiven["leftOut"],
  listedAs: (document: string) => Sha256Hex | null,
): readonly LeftOutTold[] {
  return inOrder(
    given.flatMap(({ question, document, why, says, checked }) => {
      const sha256 = listedAs(document);
      if (sha256 !== null) return { question, document: sha256, why, says };
      if (why === "another_act" || !checked) throw new NotStated();
      return [];
    }),
  );
}

/** Each kind of document that can answer a question, once, the one that counts most first. */
function kindsOf({ settledBy, takes }: RuleQuestion): readonly Settling[] {
  const absence = "absence" in takes ? takes.absence : null;
  const all = [...settledBy, ...(absence === null ? [] : [absence.each, absence.listed, absence.keeper?.by ?? null])];
  const by = new Map<string, Settling>();
  for (const one of all) if (one !== null && !by.has(one.document)) by.set(one.document, one);
  return [...by.values()];
}

// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
const questionAsked = (one: RuleQuestion): QuestionAsked => ({
  question: one.question,
  asks: one.asks,
  quotes: one.quotes.map((quote) => quote.words),
  kinds: kindsOf(one).map(({ document, calls }) => ({ document, calls })),
  record: "absence" in one.takes ? (one.takes.absence?.calls ?? null) : null,
  ways: one.takes.kind === "open" ? one.takes.ways : [],
});

/** The last day that the lists of each record reach. Two questions may look through one record. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function reachesOf(list: RuleList, answers: readonly RuleAnswer[]): OutcomeTold["reaches"] {
  const last = new Map<string, { readonly record: string; readonly to: string }>();
  for (const { question, takes } of list.questions) {
    const absence = "absence" in takes ? takes.absence : null;
    if (absence === null) continue;
    const looks = answers.find((one) => one.question === question)?.looks ?? [];
    for (const { reaches } of looks.flatMap((look) => look.listed)) {
      const had = last.get(absence.record);
      if (had === undefined || had.to < reaches)
        last.set(absence.record, { record: had?.record ?? absence.calls, to: reaches });
    }
  }
  return [...last.values()];
}

/** How the rule stood, each thing by its answer alone: the record's own reason why one isn't known could tell of a paper
 *  that is held back. */
const standsTold = (list: RuleList, { inForce, binds, overriding, laws }: RuleStands): RuleStands => {
  const told = (one: Told | undefined, untold: UntoldCode): Told =>
    one === undefined || one.reads === "not_known" ? { reads: "not_known", why: untold } : { reads: one.reads };
  const of = (law: string) => (Object.hasOwn(laws, law) ? laws[law] : undefined);
  return {
    inForce: told(inForce, "rule_untold"),
    binds: told(binds, "rule_untold"),
    overriding: overriding === null ? null : inOrder(overriding.map(({ law, citation }) => ({ law, citation }))),
    laws: Object.fromEntries(list.laws.map(({ law }) => [law, told(of(law), "law_untold")])),
  };
};

type Again = Pick<OutcomeTold, "stands" | "answers" | "by">;
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const askedAgain = (
  { stands, answers, by: { corrected, level, act } }: Again,
  list: RuleList,
  place: ReadBy["place"],
): Asked<Sha256Hex> => ({
  list,
  stands,
  answers: answers.map((one) => ({ ...one, unread: [], removed: false })),
  by: { place, corrected, level, act },
});

function outcomeTold(
  { asked, comes, list: sha256, place, actShownBy, dated, leftOut }: RuleGiven,
  act: Pick<ActSaid, "what" | "office">,
  listedAs: (document: string) => Sha256Hex | null,
): OutcomeTold {
  const at: Fingerprint = (document) => {
    const listed = listedAs(document);
    if (listed === null) throw new NotStated();
    return listed;
  };
  const { list } = asked;
  const answers = answersTold(list, asked.answers, at);
  const laid = new Set(
    answers.flatMap(({ laid, looks, keeper }) =>
      [...laid, ...keeper, ...looks.flatMap(({ listed, held }) => [...listed, ...held])].map(({ of }) => of.document),
    ),
  );
  const by: RuleReadBy = {
    corrected: inOrder(asked.by.corrected),
    level: asked.by.level,
    act: orNull(asked.by.act, ({ first, last }) => ({ first, last })),
    place: { profile: place.profile, sha256: place.sha256 },
    actShownBy: inOrder(actShownBy.map(words(at))),
    // A day of a document that no question has says nothing here, and that there is one isn't told.
    dated: inOrder(
      dated.flatMap(({ document, read }) => {
        const listed = listedAs(document);
        return listed === null || !laid.has(listed) ? [] : { document: listed, read: words(at)(read) };
      }),
    ),
  };
  const told = { stands: standsTold(list, asked.stands), answers, by };
  const out = workOut(askedAgain(told, list, asked.by.place));
  if (!out.ok || out.worked.states.is !== comes) throw new NotStated();
  const left = leftOutTold(leftOut, listedAs);
  const reaches = reachesOf(list, answers);
  const others = new Set(left.filter((one) => one.why === "another_act").map((one) => one.document));
  return {
    list: { list: list.list, version: list.version, sha256 },
    part: list.part,
    questions: list.questions.map(questionAsked),
    ...told,
    leftOut: left,
    worked: out.worked,
    reaches,
    says: civicsmithSays(list, out.worked, { ...act, reaches, leftOut: others.size }),
  };
}

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:2gfktb — The same recipe over the same inputs gives the same result
export function stateRule(
  { norm, title, citedAs, portion, words, heldIn, inForce, binding }: RuleNamed,
  given: RuleGiven,
  act: Pick<ActSaid, "what" | "office">,
  listedAs: (document: string) => Sha256Hex | null,
): (RuleNamed & OutcomeTold) | null {
  const rule: RuleNamed = { norm, title, citedAs, portion, words, heldIn, inForce, binding };
  if (words === null) return null;
  try {
    return { ...rule, ...outcomeTold(given, act, listedAs) };
  } catch (error) {
    if (error instanceof NotStated) return null;
    throw error;
  }
}
