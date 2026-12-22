// The hour an unnamed source's material came in, which nothing in a case may tell: where a case could, and whether it
// does.

import type { Recipe, TableField } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type {
  CaseDay,
  CaseDocument,
  CaseMoment,
  CaseOutcome,
  CheckFault,
  Cite,
  HourToldBy,
  Material,
  Sentence,
  StatementKind,
} from "../contract.ts";
import { caseEvidence } from "./evidence.ts";
import { opaqueId } from "./shape.ts";
import { datesIn, ownWords, plain } from "./stated.ts";
import { onlySeen } from "./visible.ts";

export const dayOf = (at: Instant): CaseDay => at.slice(0, 10) as CaseDay;

/** Whether what is stated of when is the day alone. */
export const isDayAlone = (at: CaseMoment): at is CaseDay => at.length === 10;

const dayIn = (at: CaseMoment): CaseDay => at.slice(0, 10) as CaseDay;

/** A document or an account that came from somebody the case does not name. */
export type Unnamed = Extract<Material, { readonly earlierTimestamp: unknown }>;
export const isUnnamed = (material: Material): material is Unnamed =>
  material.source !== null && "withheld" in material.source;

/** The days on which material was first vouched for, or first judged to have no known author. */
const vouchedOn = ({ author, attestations }: Unnamed): readonly CaseDay[] => [
  ...attestations.flatMap((one) => (one.by === "member" ? [one.day] : [])),
  ...(author !== null && "day" in author ? [author.day] : []),
];
/** The days that say when the team had it: its receipts', the project's, and, of an account, its author's own. */
const hadOn = ({ is, source, attestations }: Unnamed): readonly CaseDay[] => [
  ...("receipts" in source ? source.receipts.map(({ day }) => day) : []),
  ...attestations.flatMap((one) => (one.by === "project" ? [one.day] : [])),
  // An account's author vouches for it as they write it.
  ...(is === "observation" ? [attestations[0].day] : []),
];

/** The days the case itself gives on which the material may have come in. */
const daysOf = (material: Unnamed): readonly CaseDay[] => [
  ...hadOn(material),
  ...material.custody.flatMap(({ day }) => (day === null ? [] : [day])),
  ...vouchedOn(material),
];

const DAY_MILLISECONDS = 86_400_000;
const dayAfter = (day: string, by: number): string =>
  new Date(Date.parse(day) + by * DAY_MILLISECONDS).toISOString().slice(0, 10);

/** Whether any of the material's timestamps may, by its day, be one asked as it came in. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
function hasOneOfReceipt(material: Unnamed): boolean {
  const { source, custody, attestations } = material;
  const had = new Set<string>(hadOn(material));
  // Where nothing says when the team had it, the later of what its custody and those who vouch for it give.
  const kept = custody.findLast(({ day }) => day !== null)?.day ?? null;
  const vouched = [...vouchedOn(material)].sort()[0] ?? null;
  const first =
    [...had].sort()[0] ??
    [kept, vouched]
      .filter((day) => day !== null)
      .sort()
      .at(-1);
  const receipts = new Set<string>("receipts" in source ? source.receipts.map(({ day }) => day) : []);
  return attestations.some(
    (one) =>
      one.by === "timestamp" &&
      (first === undefined ||
        one.day <= first ||
        // It came in again that day. The day after another it may be the one asked once that other had ended.
        (receipts.has(one.day) && !had.has(dayAfter(one.day, -1)))),
  );
}

// ---- every instant a case states ----

/** What a member or a machine wrote as data, whose dates are of what it tells and not of anything the team did. */
type OfOthers = Recipe | TableField | DateTime | Extent | LegTarget | Cite;

/** The paths, without their places, at which a type has a moment. */
type Moments<T, At extends string = ""> = [JsonValue] extends [T]
  ? never
  : T extends CaseMoment
    ? At
    : T extends OfOthers
      ? never
      : T extends readonly (infer E)[]
        ? Moments<E, `${At}[]`>
        : T extends object
          ? { [K in keyof T & string]: Moments<T[K], At extends "" ? K : `${At}.${K}`> }[keyof T & string]
          : never;

/** Whether the instant at each path is judged. A field added to the format does not compile until it is given an answer
 *  here. */
const JUDGED: Readonly<Record<Moments<CaseDocument>, boolean>> = {
  "acknowledgments.draft.at": true,
  "acknowledgments.read[].at": true,
  "bar.declaredAt": true,
  "calculations[].workbook.checks[].at": true,
  "calculations[].workbook.recompute.at": true,
  "chain[].falsifier.acceptedAt": true,
  "chain[].grounds[].at": true,
  "chain[].legs[].accepted.accepted.at": true,
  "comments[].at": true,
  "contradictions[].acknowledged.at": true,
  "determinations[].at": true,
  "determinations[].rests[].accepted.accepted.at": true,
  "materials[].attestations[].at": true,
  "materials[].author.asOf": true,
  "materials[].selfAttested.at": true,
  "materials[].custody[].at": true,
  "materials[].travels.rows[].file.origin.at": true,
  "materials[].travels.rows[].standing.since": true,
  "outcomes[].carriedAt": true,
  preparedAt: true,
  "searched.at": true,
  "searched.levels.content.lastLooked": true,
  "searched.levels.documents.lastLooked": true,
  "searched.levels.internet.lastLooked": true,
  "searched.levels.meaning.lastLooked": true,
  "searched.looks[].at": true,
  "stakes.matter.since": true,
  "stakes.team.since": true,
  "thinking[].at": true,
  "ties[].at": true,
  // Days, by their type.
  "determinations[].rests[].publishedOn": false,
  "materials[].attestations[].day": false,
  "materials[].author.day": false,
  "materials[].selfAttested.day": false,
  "materials[].custody[].day": false,
  "materials[].releases[].day": false,
  "materials[].source.receipts[].day": false,
  // Public already, as that edition stated it.
  "previous.preparedAt": false,
};

/** Texts that are quoted, or a table's, which only a reader can judge. */
const NOT_OURS: ReadonlySet<string> = new Set([
  "chain[].legs[].passages[].quoted",
  "materials[].travels.rows[].cells[].written",
  "calculations[].results.output.rows[][]",
  "calculations[].workbook.results[].value",
]);

type Text = {
  readonly path: readonly (string | number)[];
  readonly pattern: string;
  readonly text: string;
};

/** Whether a case states anywhere that something was some time on a day, and no more. */
export function statesDay(document: CaseDocument): boolean {
  for (const { pattern, text } of textsOf(document))
    if (Object.hasOwn(JUDGED, pattern) && isDayAlone(text as CaseMoment)) return true;
  return false;
}

/** Every text of the facts, with its path and that path without its places. */
function* textsOf(facts: unknown, path: readonly (string | number)[] = [], pattern = ""): Generator<Text> {
  if (typeof facts === "string") yield { path, pattern, text: facts };
  else if (Array.isArray(facts)) {
    for (const [i, one] of facts.entries()) yield* textsOf(one, [...path, i], `${pattern}[]`);
  } else if (typeof facts === "object" && facts !== null)
    for (const [name, one] of Object.entries(facts))
      yield* textsOf(one, [...path, name], pattern === "" ? name : `${pattern}.${name}`);
}

// ---- a time in words, in an address or in a file's name ----

const seenIn = (text: string): string => plain(onlySeen(text)).replace(/(\d)T(?=\d{2}:\d{2})/g, "$1 ");

// A day in digits, as files, addresses and forms give one: the year first, its parts with or without a mark between;
// or the year last, where which of the other two is the month is not told, so either reading may be meant. Each is
// looked for by itself, so that neither hides the other.
const YEAR = "(?:19|20|21)\\d{2}";
const YEAR_FIRST = new RegExp(
  `(?<!\\d)(${YEAR})(?:[-_./ ]?(0[1-9]|1[0-2])[-_./ ]?(0[1-9]|[12]\\d|3[01])|([-_./])(\\d{1,2})\\4(\\d{1,2})(?!\\d))`,
  "gu",
);
const YEAR_LAST = new RegExp(
  `(?<!\\d)(?:(\\d{1,2})([-_./])(\\d{1,2})\\2(${YEAR}|\\d{2}(?!\\d))|(\\d{2})(\\d{2})(${YEAR}))`,
  "gu",
);
/** An instant counted from 1970, as a phone or a site names a file by it: in seconds, or with more digits, in less. */
const COUNTED = /(?<!\d)[12]\d{9}(?:\d{3}){0,3}(?!\d)/g;

const HOUR = "(?:[01]\\d|2[0-3])";
const CLOCK_AFTER = new RegExp(
  `^[^\\d\\p{Sc}]{0,6}(?!${YEAR}[-_./]\\d)(?:(${HOUR})([0-5]\\d)(?:[0-5]\\d(?:\\d{3})?)?|(${HOUR}|\\d(?=[:.h]))[-:._h ]([0-5]\\d)(?:[-:._ ][0-5]\\d)?)(?!\\d)`,
  "iu",
);
const YEAR_AFTER = new RegExp(`^\\D{0,6}${YEAR}(?!\\d)`, "u");
// Four digits in front may number anything, so they are a time only where they open the text or a word says so.
const CLOCK_BEFORE = new RegExp(
  `(?:(?<![\\d\\p{Sc}])(${HOUR})([0-5]\\d)[0-5]\\d[_-]|(?:^|[(,;:.] ?|\\b(?:at|around|about|by|from|since|until) )(${HOUR})([0-5]\\d),? on (?:the )?)$`,
  "iu",
);
const IN_WORDS =
  /(?<!\p{L})(?:(noon|midday|midnight)|(?:half|quarter) (?:past|to)|\p{L}+ o'clock|\d{1,2} o'clock)(?!\p{L})/giu;
const IN_HOURS = new RegExp(`(?<!\\d)(${HOUR})([0-5]\\d) ?(?:hours|hrs?|h)(?!\\p{L})`, "giu");

/** A time of day as it may be told again, the half of the day left out. */
const onClock = (hour: string, minute: string): string => `${Number(hour) % 12}:${minute}`;

/** The times of day a text gives. */
function timesIn(seen: string): readonly string[] {
  const read = datesIn(seen).flatMap(({ days }) => days.flatMap((day) => /^T(\d{2}):(\d{2})/i.exec(day) ?? []));
  const said: string[] = [];
  for (let i = 0; i < read.length; i += 3) said.push(onClock(read[i + 1] as string, read[i + 2] as string));
  for (const { 0: words, 1: named } of seen.matchAll(IN_WORDS))
    said.push(named === undefined ? words.toLowerCase() : onClock("0", "00"));
  for (const [, hour = "", minute = ""] of seen.matchAll(IN_HOURS)) said.push(onClock(hour, minute));
  return said;
}
const hasTime = (text: string): boolean => timesIn(seenIn(text)).length > 0;

/** Where a text gives a day, and whether with its year. */
type Span = { readonly from: number; readonly to: number; readonly year: boolean };
const two = (digits: string | undefined): string => (digits ?? "").padStart(2, "0");

/** Where a text gives one of the days in digits. */
function daysInDigits(seen: string, days: ReadonlySet<string>): readonly Span[] {
  const spans: Span[] = [];
  const add = (match: RegExpExecArray, ...read: readonly string[]): void => {
    if (read.some((day) => days.has(day)))
      spans.push({ from: match.index, to: match.index + match[0].length, year: true });
  };
  for (const match of seen.matchAll(YEAR_FIRST))
    add(match, `${match[1]}-${two(match[2] ?? match[5])}-${two(match[3] ?? match[6])}`);
  for (const match of seen.matchAll(YEAR_LAST)) {
    const [one, other] = [two(match[1] ?? match[5]), two(match[3] ?? match[6])];
    const written = match[4] ?? match[7] ?? "";
    const year = written.length === 2 ? `20${written}` : written;
    add(match, `${year}-${one}-${other}`, `${year}-${other}-${one}`);
  }
  return spans;
}

/** The times written against a day, before it or after, with no more than a mark or a word between. */
const timesAgainst = (seen: string, spans: readonly Span[]): readonly string[] =>
  spans.flatMap(({ from, to, year }) => {
    const after = seen.slice(to, to + 24);
    // After a day with no year, four digits may be its year.
    const isYear = !year && YEAR_AFTER.test(after);
    const [, hour, minute, marked, part] = (isYear ? null : CLOCK_AFTER.exec(after)) ?? [];
    const [, early, past, said, rest] = CLOCK_BEFORE.exec(seen.slice(Math.max(0, from - 24), from)) ?? [];
    return [
      [hour ?? marked, minute ?? part],
      [early ?? said, past ?? rest],
    ].flatMap(([at, and]) => (at === undefined || and === undefined ? [] : [onClock(at, and)]));
  });

/** The instants a text counts from 1970 that fall on one of the days. None can be told again in words. */
const countedOn = (seen: string, days: ReadonlySet<string>): readonly string[] =>
  [...seen.matchAll(COUNTED)]
    .map(([digits]) => digits)
    .filter((digits) => days.has(new Date(Number(digits.slice(0, 13).padEnd(13, "0"))).toISOString().slice(0, 10)));

/** Some days and those beside each, since a time in words is by its writer's own clock, whose day may be the one before
 *  or after; each also as it is written with no year, `--03-09`. */
const around = (days: Iterable<string>): ReadonlySet<string> =>
  new Set(
    [...days].flatMap((day) => [-1, 0, 1].map((by) => dayAfter(day, by))).flatMap((day) => [day, `-${day.slice(4)}`]),
  );

/** The times of day a text gives beside one of the days, in any way they are written. */
function timesBeside(text: string, days: ReadonlySet<string>): readonly string[] {
  const seen = seenIn(text);
  const digits = daysInDigits(seen, days);
  const inWords = datesIn(seen).flatMap(({ from, to, days: said }) =>
    said.some((day) => days.has(day)) ? [{ from, to, year: !said.every((day) => day.startsWith("--")) }] : [],
  );
  const spans = [...digits, ...inWords];
  return [...countedOn(seen, days), ...(spans.length === 0 ? [] : [...timesIn(seen), ...timesAgainst(seen, spans)])];
}

/** Whether a text names one of the days and a time against it in digits alone, as a device names a file. */
function namesTime(text: string, days: ReadonlySet<string>): boolean {
  const seen = seenIn(text);
  return countedOn(seen, days).length > 0 || timesAgainst(seen, daysInDigits(seen, days)).length > 0;
}

// The day and the time to the second in an archive's address, as `/web/20240309140503/` or `/2024.03.09-140503/`.
const ARCHIVED = new RegExp(
  `(?<!\\d)(${YEAR})[-.]?(0[1-9]|1[0-2])[-.]?(0[1-9]|[12]\\d|3[01])[-_T]?${HOUR}[-:.]?[0-5]\\d[-:.]?[0-5]\\d(?!\\d)`,
  "gu",
);
/** Whether an address in a text is one an archive gave on one of the days. */
const isArchivedOn = (text: string, days: ReadonlySet<string>): boolean =>
  /https?:/i.test(text) &&
  [...text.matchAll(ARCHIVED)].some(([, year, month, day]) => days.has(`${year}-${month}-${day}`));

/** A receipt's id, by which its fingerprint is tried with every instant of the day until one gives it, however its parts
 *  are joined. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
const RECEIPT = /INBX[^\p{L}\p{N}]{0,5}\d{4}/iu;

/** Whether a date-time gives a time of day, in its own zone, on one of the days. */
const timeOn = (when: DateTime | null, days: ReadonlySet<string>): boolean =>
  [...(when?.value ?? "").matchAll(/(\d{4}-\d{2}-\d{2})T/g)].some(([, day]) => days.has(day as string));
/** Whether what gives when something was names one of the days. */
const isOn = (when: string | null, days: ReadonlySet<string>): boolean =>
  [...(when ?? "").matchAll(/\d{4}-\d{2}-\d{2}/g)].some(([day]) => days.has(day));

// ---- the check ----

type Place = Partial<Omit<CheckFault, "check">>;

/** The thing of the case something at a path is said of. */
function placeOf(document: CaseDocument, [list, at, field, leg]: readonly (string | number)[]): Place {
  switch (list) {
    case "materials":
      return { material: document.materials[at as number]?.sha256 ?? null };
    case "calculations":
      return { calculation: document.calculations[at as number]?.calculation ?? null };
    case "chain": {
      const finding = document.chain[at as number]?.key ?? null;
      return field === "legs" ? { finding, leg: leg as number } : { finding };
    }
    case "determinations":
      return { determination: at as number };
    case "outcomes":
      return { outcome: at as number };
    default:
      return {};
  }
}

/** Words of the team's own of what it did and chose, and when the thing told of was, where the case says. */
type Own = {
  readonly text: string | null;
  readonly on?: string | null;
  readonly at?: Place;
  /** Whose they are to change: this case's draft's, or the record's where it is not said. */
  readonly hour?: "draft_words";
};

/** The words an outcome is told in. Those of what others did stand in the determination it names. */
const wordsOfOutcome = (one: CaseOutcome): readonly (string | null)[] => {
  const { says } = one;
  if (one.is === "success") return [says, one.about, one.sequence, one.cause?.says ?? null];
  if (one.is === "cure") return [says];
  const { reached, amount } = one.harm;
  return [
    says,
    reached,
    amount.state === "assessed" ? amount.how : amount.state === "undetermined" ? amount.why : null,
  ];
};

function* ownOf(document: CaseDocument): Generator<Own> {
  const { comments, searched, timeline, actions, exclusions, stakes, bar, thinking, contradictions, ties } = document;
  for (const { text, at: on } of comments) yield { text, on };
  for (const { outcome, at: on } of searched.looks) yield { text: outcome, on };
  for (const { what, when } of timeline.weDid) yield { text: what, on: when?.value ?? null };
  for (const act of actions)
    for (const text of [act.what, "reason" in act ? act.reason : null]) yield { text, on: act.when?.value ?? null };
  for (const { what, why } of exclusions) for (const text of [what, why]) yield { text, hour: "draft_words" };
  for (const stake of [stakes.team, stakes.matter]) yield { text: stake?.says ?? null, on: stake?.since ?? null };
  yield { text: bar?.reason ?? null, on: bar?.declaredAt ?? null };
  for (const [determination, { cause, at: on, rests }] of document.determinations.entries()) {
    if (cause !== "not_established") yield { text: cause.says, on, at: { determination } };
    for (const one of rests)
      if (one.from === "accepted")
        for (const text of [one.accepted.accepted.reason, ...one.accepted.unconfirmed])
          yield { text, on: one.accepted.accepted.at, at: { determination } };
  }
  for (const [outcome, one] of document.outcomes.entries())
    for (const text of wordsOfOutcome(one)) {
      // What it tells of has a day of its own, beside the day it was carried here.
      yield { text, on: one.on, at: { outcome } };
      yield { text, on: one.carriedAt, at: { outcome } };
    }
  for (const one of thinking)
    if (one.is === "question") yield { text: one.text };
    else if (one.is !== "withheld") for (const text of [one.text, one.why]) yield { text, on: one.at };
  for (const { publisherSays: text, acknowledged } of contradictions)
    yield { text, on: acknowledged.at, hour: "draft_words" };
  for (const { ties: said, at: on } of ties) for (const text of said) yield { text, on };
  for (const { calculation, disclosed: text } of document.calculations)
    yield { text, at: { calculation }, hour: "draft_words" };
  for (const { key: finding, grounds, legs } of document.chain) {
    for (const { statement: text, at: on } of grounds) yield { text, on, at: { finding } };
    for (const [leg, one] of legs.entries())
      if ("accepted" in one)
        for (const text of [one.accepted.accepted.reason, ...one.accepted.unconfirmed])
          yield { text, on: one.accepted.accepted.at, at: { finding, leg } };
  }
  for (const material of document.materials) {
    if (isUnnamed(material)) continue;
    const at = { material: material.sha256 };
    for (const { did: text, at: on } of material.custody) yield { text, on, at };
    if (material.is === "observation") continue;
    const { selfAttested, releases } = material;
    if (selfAttested !== null) yield { text: selfAttested.reason, on: selfAttested.at, at, hour: "draft_words" };
    for (const one of releases)
      if (one.how === "members") for (const text of one.reasons) yield { text, on: one.day, at };
  }
}

const DAY_NAMED = /^(?:\d{4}|-)-\d{2}-\d{2}$/;
/** The times of day a text gives that may be of one of the days: all of them where it names one of those or no day, and
 *  none where it names other days alone. */
function timesFor(text: string, days: ReadonlySet<string>): readonly string[] {
  const seen = seenIn(text);
  const times = timesIn(seen);
  if (times.length === 0) return times;
  const named = datesIn(seen).flatMap((one) => one.days.filter((day) => DAY_NAMED.test(day)));
  const isOther = named.length > 0 && !named.some((day) => days.has(day)) && daysInDigits(seen, days).length === 0;
  return isOther ? [] : times;
}

/** The sentences that give one of the days with a time of day that nothing they cite gives for it. */
function sentencesTelling(document: CaseDocument, days: ReadonlySet<string>): readonly Place[] {
  const evidence = caseEvidence(document);
  // Many sentences may cite one long text, which is read once.
  const read = new Map<string, readonly string[]>();
  const timesOf = (text: string): readonly string[] => {
    const known = read.get(text) ?? timesFor(text, days);
    read.set(text, known);
    return known;
  };
  const isTold = ({ text, cites }: Sentence): boolean => {
    const times = timesBeside(ownWords(text), days);
    if (times.length === 0) return false;
    const held = new Set(cites.flatMap((cite) => (evidence.of(cite)?.texts ?? []).flatMap(timesOf)));
    return times.some((one) => !held.has(one));
  };
  const parts = [["account", document.account], ...Object.entries(document.statements)] as readonly [
    "account" | StatementKind,
    readonly Sentence[],
  ][];
  return parts.flatMap(([part, all]) =>
    all.flatMap((one, sentence): readonly Place[] => (isTold(one) ? [{ part, sentence, hour: "draft_words" }] : [])),
  );
}

/** Whether an id says nothing but which record it names. */
// canon:a7ncz0 — The id grammar
const isOpaque = (id: string): boolean => opaqueId(id.split("-")[0] ?? "")(id, "") === null;

/** The words the case has of its own on how an unnamed source's material came and was kept, by their paths. Of these a
 *  time of day is of a day it may have come in, unless the words name other days alone. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
const OF_ITS_COMING: ReadonlySet<string> = new Set([
  "source.knows.words",
  "source.reason",
  "author.reason",
  "author.basis",
  "custody[].who.reason",
  "selfAttested.reason",
  "releases[].reasons[]",
]);

/** What of an unnamed source's own material tells the hour, or leaves nobody able to judge. */
function* toldOfItself(material: Unnamed): Generator<HourToldBy> {
  const days = daysOf(material);
  const near = around(days);
  if (days.length === 0) yield "no_day";
  if (!isOpaque(material.document)) yield "older_id";
  if (hasOneOfReceipt(material)) yield "timestamp";
  if (material.custody.some(({ did }) => hasTime(did))) yield "record_words";
  for (const { pattern, text } of textsOf(material)) {
    // A digest and a signature are no words, and one may hold any run of digits.
    if (pattern === "attestations[].signed.signature" || /^[0-9a-f]{64}$/.test(text)) continue;
    if (timesBeside(text, near).length > 0 || (OF_ITS_COMING.has(pattern) && timesFor(text, near).length > 0))
      yield pattern === "attestations[].signed.statement"
        ? "signed_account"
        : pattern === "source.knows.words" || pattern === "selfAttested.reason"
          ? "draft_words"
          : "record_words";
  }
}

/** What of a material from somebody named gives a time of one of the days: a timestamp, an archive's address, both by
 *  UTC, or the file's name. */
function* toldOfAnother(
  material: Material,
  days: ReadonlySet<string>,
  near: ReadonlySet<string>,
): Generator<HourToldBy> {
  if (isUnnamed(material)) return;
  const addresses = material.attestations.flatMap((one) => (one.by === "archive" ? [one.locator] : []));
  if (material.attestations.some((one) => one.by === "timestamp" && days.has(dayIn(one.at)))) yield "timestamp";
  if ([material.archivedCopy ?? "", ...addresses].some((one) => timesBeside(one, days).length > 0))
    yield "archived_copy";
  if (namesTime(material.title ?? "", near)) yield "record_words";
}

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function hourTold(document: CaseDocument): readonly Place[] {
  const { materials, timeline, actions } = document;
  const places: Place[] = [];
  const unnamed = materials.filter(isUnnamed);
  const days: ReadonlySet<string> = new Set(unnamed.flatMap(daysOf));
  for (const { path, pattern, text } of textsOf(document)) {
    // What an earlier edition stated is public already, and a later one must state it exactly so.
    if (path[0] === "previous") continue;
    const at = placeOf(document, path);
    if (RECEIPT.test(plain(onlySeen(text)))) places.push({ ...at, hour: "receipt_id" });
    const isInstant =
      Object.hasOwn(JUDGED, pattern) && JUDGED[pattern as keyof typeof JUDGED] && !isDayAlone(text as CaseMoment);
    if (isInstant && days.has(dayIn(text as CaseMoment)))
      places.push({ ...at, hour: attestedBy(document, path) ?? "instant" });
    if (!NOT_OURS.has(pattern) && isArchivedOn(text, days)) places.push({ ...at, hour: "archived_copy" });
  }

  if (unnamed.length > 0) {
    const near = around(days);
    for (const { when } of [...timeline.weDid, ...actions])
      if (timeOn(when, near)) places.push({ hour: "record_words" });
    for (const { text, on = null, at = {}, hour = "record_words" } of ownOf(document)) {
      const said = ownWords(text ?? "");
      if (timesBeside(said, near).length > 0 || (isOn(on, near) && hasTime(said))) places.push({ ...at, hour });
    }
    places.push(...sentencesTelling(document, near));
    if (materials.some(({ sha256 }, i) => i > 0 && sha256 < (materials[i - 1] as Material).sha256))
      places.push({ hour: "order" });
    for (const material of materials)
      for (const hour of isUnnamed(material) ? toldOfItself(material) : toldOfAnother(material, days, near))
        places.push({ material: material.sha256, hour });
  }
  return [...new Map(places.map((one) => [JSON.stringify(one), one])).values()];
}

/** What the attestation at a path tells the hour by, where it is one that is left out as a whole. */
function attestedBy(document: CaseDocument, [list, at, field, place]: Text["path"]): HourToldBy | null {
  if (list !== "materials" || field !== "attestations") return null;
  const by = document.materials[at as number]?.attestations[place as number]?.by;
  return by === "timestamp" ? "timestamp" : by === "archive" ? "archived_copy" : null;
}
