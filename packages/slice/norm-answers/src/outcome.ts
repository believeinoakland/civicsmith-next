// What the evidence shows of a norm and an act: everything that counts, put into the form in which `found/rule-questions`
// works it out, with what a removal holds. It is worked out anew at each read, and nothing of it is answered from what was
// noted: that is compared with alone.
import type { Jurisdiction, OfficeLevel } from "@civicsmith/found-civil-time";
import {
  type AnswerGiven,
  type Asked,
  type ListPart,
  type OutcomeKind,
  type QuestionRead,
  type RuleQuestion,
  type RuleStands,
  type Worked,
  workOut,
} from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { seededOffice } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { type ActHeld, actHeld } from "./act.ts";
import { countsHere, isElsewhere } from "./counts.ts";
import { searchedIn } from "./found.ts";
import { handedHad, takesFromBody } from "./handed.ts";
import { isListUntold, lookLaid, passageLaid, pieceRead, shownIn } from "./laid.ts";
import { type ListHeld, listOf, ruleDocuments, standsThen } from "./list.ts";
import { notedOf } from "./noted-row.ts";
import { callOf } from "./once.ts";
import { type Hold, holdOf, type Lost, lostOf } from "./removed.ts";
import type { Pair } from "./spelling.ts";
import { documentsLaid, isTerm, type LaidRow, laidStill, type Rows, rowsOf } from "./standing.ts";
import { idOf, type State } from "./state.ts";
import { saidOf } from "./sums.ts";
import { type Tied, tiedTo, unreadFor } from "./unread.ts";

/** The keys under which a removal is noted beside the questions': of the act's days, and of how the rule stood. No
 *  question has one of them (`Needed` of `found/rule-questions`). */
export const ACT_DAYS = "";
export const RULE = "in_force";

/** One thing that an outcome turns on, a question or one of the two above: the documents that count for it, those of
 *  them that nobody read, how it reads as a digest, and whether a removal holds it. */
export type Part = {
  readonly key: string;
  readonly counted: readonly string[];
  readonly unread: readonly string[];
  /** Those of which it isn't known what they say: the unread, and while the thing isn't known each that gave no reading. */
  readonly untold: readonly string[];
  readonly digest: string;
  /** The documents by which it reads as it does now, that alone can end what a removal holds; `null` of the rule, of which
   *  that isn't told by document. */
  readonly tells: readonly string[] | null;
  /** Those of them that say it by a passage or as the keeper, and not as a paper of a look. */
  readonly says: readonly string[];
  readonly lost: readonly Lost[];
} & Hold;
export type WorkedOut = {
  readonly pair: Pair;
  readonly list: ListHeld;
  readonly rows: Rows;
  readonly act: ActHeld;
  readonly asked: Asked<Id<string>>;
  /** `null` where a law that the list doesn't name overrode the rule. */
  readonly worked: Worked | null;
  readonly parts: ReadonlyMap<string, Part>;
};
export type Unlisted = { readonly pair: Pair; readonly none: C.NotStated; readonly rows: Rows };
export type Working = WorkedOut | Unlisted;

export const outcomeOf = (working: Working): OutcomeKind | null =>
  "none" in working ? null : (working.worked?.states.is ?? null);
/** The part of the norm that the outcome speaks of; none where it speaks of all of it, or none is stated. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partOf = (working: Working): ListPart | null =>
  "none" in working || working.worked === null ? null : working.list.list.part;

/** The level of the office's body, by the profile's entry it was made from; its name alone tells nothing. */
function levelOf(state: State, office: Pair["office"], place: Jurisdiction): OfficeLevel | "unknown" {
  const { organisations, whole } = state.given;
  const entry = seededOffice(organisations, whole(), office)?.rule.entry;
  const offices = (place.view.counterparties ?? []) as unknown as readonly {
    readonly role: string;
    readonly body: string;
    readonly level?: OfficeLevel;
  }[];
  const [one, ...others] = offices.filter(({ role, body }) => entry === `counterparties/${role}/${body}`);
  return others.length === 0 ? (one?.level ?? "unknown") : "unknown";
}
/** How far from the act's days a limit may be counted, in years: over these a correction of the calendar is asked for. */
const YEARS = 10;
function readBy(state: State, { office }: Pair, { list, place }: ListHeld, { days }: ActHeld): Asked["by"] {
  const year = (day: string, more: number) => String(Number(day.slice(0, 4)) + more).padStart(4, "0");
  const corrected =
    days === null
      ? []
      : state.given.place.corrected(list.place, `${year(days.first, -YEARS)}-01-01`, `${year(days.last, YEARS)}-12-31`);
  return { place, corrected, level: levelOf(state, office, place), act: days };
}

/** What was laid before one question and counts, and what nobody laid. Of a look a document that counts no more is left
 *  out, and the look counts on with the rest. A passage whose words can't be read now is as good as unread, and so is a
 *  document of a look of which not every page was read. */
function answerOf(
  state: State,
  within: CallContext | null,
  pair: Pair,
  held: ListHeld,
  question: RuleQuestion,
  rows: Rows,
  tied: Tied,
  act: ActHeld,
): AnswerGiven<Id<string>> {
  const counts = (document: string) => countsHere(state, within, pair.project, document);
  const still = laidStill(rows, question.question);
  const passages = still.flatMap((row) => {
    const [slot] = row.slots;
    if (row.lays === "look" || slot === undefined || !counts(slot.document)) return [];
    return [{ row, slot, shows: shownIn(state, held, question.question, slot) }];
  });
  const read = passages.flatMap(({ row, slot, shows }) => {
    if (shows === null) return [];
    const { document } = slot;
    const laid = passages.flatMap((one) => (one.slot.document === document ? (one.shows ?? []) : []));
    const of = { laid, said: saidOf(state, rows, question.question, document) };
    const isKept = row.lays === "keeper" && takesFromBody(question);
    const handed = isKept ? handedHad(state, rows, held, document) : null;
    return [{ row, read: passageLaid(state, held, question, { laid: row.laid, slot, shows, of, handed }) }];
  });
  const of = (lays: LaidRow["lays"]) => read.flatMap((one) => (one.row.lays === lays ? [one.read] : []));
  // A look is of the documents that count: one that has none left is none, as nothing here tells that it was made.
  const looks = still
    .filter(({ lays }) => lays === "look")
    .map(({ laid, slots }) => ({ laid, slots: slots.filter(({ document }) => counts(document)) }))
    .filter(({ slots }) => !slots.every(isTerm));
  const inLooks = looks.flatMap(({ slots }) => slots.filter((slot) => !isTerm(slot)));
  const termsOf = looks.flatMap(({ slots }) => slots.filter(isTerm));
  const unread = [
    ...passages.flatMap(({ slot, shows }) => (shows === null ? [slot.document] : [])),
    // What the pages that nobody read list or name isn't known, though another document of the record covers its days.
    // Nor is it of a list in which no day can be read, as "every second Tuesday", or that no longer tells when it was made.
    ...inLooks
      .filter((slot) => searchedIn(state, slot.document).through === "part" || isListUntold(state, held, slot))
      .map(({ document }) => document),
    // A record searched without a term that can't be read now would be silent for want of it.
    ...termsOf.filter(({ pieces }) => pieceRead(state, pieces.get("term")) === null).map(({ document }) => document),
  ];
  return {
    question: question.question,
    laid: of("passage"),
    keeper: of("keeper"),
    looks: looks.map(({ laid, slots }) => lookLaid(state, held, question, laid, slots, termsOf)),
    unread: [...new Set([...unread, ...unreadFor(state, within, pair, held, question, rows, tied, act)])]
      .sort()
      .map(idOf),
    removed: false,
  };
}

/** The questions that a day of the list is counted from, or a judgment's span. */
export function countedFrom(value: unknown, found: Set<string> = new Set()): ReadonlySet<string> {
  if (typeof value !== "object" || value === null) return found;
  const { the, question, span } = value as { the?: unknown; question?: unknown; span?: Record<string, string> | null };
  if (the === "question" && typeof question === "string") found.add(question);
  for (const one of Object.values(span ?? {})) found.add(one);
  for (const one of Object.values(value)) countedFrom(one, found);
  return found;
}
/** Which way a question reads, with why where it isn't known, and the days that others are counted from: no amount and
 *  no word. */
const wayOf = ({ reads, shown, why }: QuestionRead, gives: boolean): JsonValue => ({
  reads,
  why: [...why].sort(),
  shown: [...new Set(shown.map((one) => canonicalJson([one.reads, gives ? one.day : null])))].sort(),
});
const standsAs = ({ inForce, binds, overriding, laws }: RuleStands): JsonValue => ({
  told: [inForce, binds] as unknown as JsonValue,
  overriding: overriding === null ? null : overriding.map(({ law, citation }) => [law, citation]),
  laws: Object.fromEntries(Object.entries(laws).map(([law, told]) => [law, told.reads])),
});
/** What is no evidence for anybody, or tells of another day, is known for what it is, though it gives no reading. */
const KNOWN: ReadonlySet<string> = new Set([
  ...["no_copy", "not_from_body", "handing_unsaid", "handing_unagreed"],
  ...["other_day", "only_by_then"],
]);
/** The documents laid that keep a question from being known by what can't be read of them. What such a one says isn't
 *  known, and that it reads alike without it tells nothing: another may give no reading for the same reason. */
function untoldOf({ reads, why, gave }: QuestionRead, rows: readonly LaidRow[]): readonly string[] {
  if (reads !== "not_known") return [];
  const by = new Set(gave.filter((one) => why.includes(one.why) && !KNOWN.has(one.why)).map((one) => one.by));
  return documentsLaid(rows.filter(({ laid }) => by.has(laid)));
}
/** The documents of what gives a question's readings, and of those the ones that do so by themselves. */
function tellingOf({ shown }: QuestionRead, rows: readonly LaidRow[]): Pick<Part, "tells" | "says"> {
  const by = new Set(
    shown.flatMap(({ by: one }) => ("laid" in one ? one.laid : ["looked" in one ? one.looked : one.keeper])),
  );
  const its = rows.filter(({ laid }) => by.has(laid));
  return { tells: documentsLaid(its), says: documentsLaid(its.filter(({ lays }) => lays !== "look")) };
}
const HELD = { reads: "not_known", why: "evidence_removed" } as const;
const standsHeld = ({ laws }: RuleStands): RuleStands => ({
  inForce: HELD,
  binds: HELD,
  overriding: null,
  laws: Object.fromEntries(Object.keys(laws).map((law) => [law, HELD])),
});
const working = (asked: Asked<Id<string>>): Worked | null => {
  const done = workOut(asked);
  if (done.ok) return done.worked;
  if (done.code === "rule_overridden") return null;
  throw new TypeError(`norm-answers: what was laid can't be worked out (${done.code})`);
};

/** What a thing proposed would add, for a trial that writes nothing. */
export type Trial = (rows: Rows) => Rows;
/** What the evidence shows now, by what counts in the project. It turns on nobody's sight, so it is found again whoever
 *  asks (`Found`); by what may go, or with what is only tried, it is another. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export function workingOf(state: State, within: CallContext | null, pair: Pair, trial?: Trial): Working {
  const call = callOf(state, within);
  const alone = state.apart();
  const own = call === null || call === state.given.whole() ? alone : state;
  if (trial !== undefined || state.mayGo !== null) return workedNow(own, within, pair, trial ?? ((rows) => rows));
  // It holds more than plain data, so `onceIn` can't take it.
  const key = `held working ${canonicalJson(pair as unknown as JsonValue)}`;
  const held = (alone.found?.get(key) as Working | undefined) ?? workedNow(own, within, pair, (rows) => rows);
  alone.found?.set(key, held);
  return held;
}
function workedNow(state: State, within: CallContext | null, pair: Pair, trial: Trial): Working {
  const rows = trial(rowsOf(state, pair));
  const list = listOf(state, within, pair);
  if ("none" in list) return { pair, none: list.none, rows };
  const dated = actHeld(state, within, pair, list.zone);
  const act: ActHeld = state.isUndated ? { ...dated, days: null, shownBy: [] } : dated;
  const tied = tiedTo(state, pair, list, act);
  const { questions } = list.list;
  // What is left is worked out first as though nothing held it, since that is what is compared with what was noted.
  const left: Asked<Id<string>> = {
    list: list.list,
    stands: standsThen(state, within, pair, list, act.days),
    answers: questions.map((question) => answerOf(state, within, pair, list, question, rows, tied, act)),
    by: readBy(state, pair, list, act),
  };
  // Where a law that the list doesn't name overrides the rule nothing is worked out, but how each question reads is.
  const reads = working(left) ?? working({ ...left, stands: { ...left.stands, overriding: [] } });
  const gives = countedFrom(questions.map(({ takes }) => takes));
  const noted = notedOf(state, pair);
  const counts = (document: string) => countsHere(state, within, pair.project, document);
  const part = (
    key: string,
    all: readonly string[],
    [unread, untold]: readonly [readonly string[], readonly string[]],
    way: JsonValue,
    asks: JsonValue,
    { tells, says }: Pick<Part, "tells" | "says">,
  ): Part => {
    const digest = state.sealed(key, canonicalJson(asks), canonicalJson(way));
    const counted = all.filter(counts).sort();
    const elsewhere = (document: string) => isElsewhere(state, pair.project, document);
    const given = { key, digest, all, tells, says, noted, rows, counts, isElsewhere: elsewhere, list };
    // What a removal holds is judged by all that counts, and never of what may merely not leave the team.
    const lost = state.mayGo === null ? lostOf(given) : [];
    return {
      key,
      counted,
      unread,
      untold: [...new Set([...unread, ...untold])].filter(counts).sort(),
      digest,
      tells,
      says,
      lost,
      ...holdOf(state, given, lost),
    };
  };
  const dating = { tells: act.shownBy.map(({ passage }) => passage.document), says: [] };
  const parts = [
    part(ACT_DAYS, act.documents, [[], act.days === null ? act.documents : []], act.days as JsonValue, null, dating),
    part(RULE, ruleDocuments(state, within, pair, list, act.days), [[], []], standsAs(left.stands), null, {
      tells: null,
      says: [],
    }),
    ...questions.map((question, n) => {
      const { question: key } = question;
      const still = laidStill(rows, key);
      const laid = still.flatMap(({ slots }) => slots.map(({ document }) => document));
      const read = reads?.reads.find((one) => one.question === key);
      const way = read === undefined ? null : wayOf(read, gives.has(key));
      const unread = left.answers[n]?.unread ?? [];
      const asks = { takes: question.takes, settledBy: question.settledBy, several: question.several };
      const untold = read === undefined ? [] : untoldOf(read, still);
      const telling = read === undefined ? { tells: [], says: [] } : tellingOf(read, still);
      return part(
        key,
        [...new Set([...laid, ...unread])],
        [unread, untold],
        way,
        asks as unknown as JsonValue,
        telling,
      );
    }),
  ];
  const byKey = new Map(parts.map((one) => [one.key, one]));
  const isHeld = (key: string) => byKey.get(key)?.held === true;
  const asked: Asked<Id<string>> = {
    ...left,
    stands: isHeld(RULE) || isHeld(ACT_DAYS) ? standsHeld(left.stands) : left.stands,
    answers: left.answers.map((one) => (isHeld(one.question) ? { ...one, removed: true } : one)),
    by: isHeld(ACT_DAYS) ? { ...left.by, act: null } : left.by,
  };
  return { pair, list, rows, act, asked, worked: working(asked), parts: byKey };
}
