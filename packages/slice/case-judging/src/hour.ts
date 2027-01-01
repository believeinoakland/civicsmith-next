// The hour an unnamed source's material came in, which nothing in a case may tell: where a case could, and whether it
// does.

import type { DateTime } from "@civicsmith/found-civil-time";
import {
  type CaseDocument,
  caseEvidence,
  type MomentPath,
  type Sentence,
  type StatementKind,
} from "@civicsmith/slice-case-document";
import type { AcceptedWork, CaseDay, CaseMoment, Material } from "@civicsmith/slice-case-facts";
import type { CheckFault, HourToldBy } from "../contract.ts";
import { opaqueId } from "./shape.ts";
import { datesIn, ownWords, plain } from "./stated.ts";
import { onlySeen } from "./visible.ts";

/** Whether what is stated of when is the day alone. */
const isDayAlone = (at: CaseMoment): at is CaseDay => at.length === 10;

const dayIn = (at: CaseMoment): CaseDay => at.slice(0, 10) as CaseDay;

/** A document or an account that came from somebody the case does not name. */
type Unnamed = Extract<Material, { readonly earlierTimestamp: unknown }>;
const isUnnamed = (material: Material): material is Unnamed =>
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

/** Whether the instant at each path is judged. A field added to the format does not compile until it is given an answer
 *  here. */
const JUDGED: Readonly<Record<MomentPath, boolean>> = {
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
  "calculations[].figures[].listed[].period.written",
  "calculations[].figures[].leftOut.listed[].period.written",
  "calculations[].workbook.results[].value",
]);
/** The same of the words that a rule is worked out from. */
const READ_THERE = /^determinations\[\]\.rules\[\]\..*\.words$/;

export type Text = {
  readonly path: readonly (string | number)[];
  readonly pattern: string;
  readonly text: string;
};

/** Every text of the facts, with its path and that path without its places. */
export function* textsOf(facts: unknown, path: readonly (string | number)[] = [], pattern = ""): Generator<Text> {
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
/** A time of day in four digits that is no year from 1900 to 2199. */
const NO_YEAR_BUT_TIME = new RegExp(`^(?!${YEAR}$)${HOUR}[0-5]\\d$`, "u");
const YEAR_AFTER = new RegExp(`^\\D{0,6}${YEAR}(?!\\d)`, "u");
// Four digits in front may number anything, so they are a time only where they open the text or a word says so.
const CLOCK_BEFORE = new RegExp(
  `(?:(?<![\\d\\p{Sc}])(${HOUR})([0-5]\\d)[0-5]\\d[_-]|(?:^|[(,;:.] ?|\\b(?:at|around|about|by|from|since|until) )(${HOUR})([0-5]\\d),? on (?:the )?)$`,
  "iu",
);
const IN_HOURS = new RegExp(`(?<!\\d)(${HOUR})([0-5]\\d) ?(?:hours|hrs?|h)(?!\\p{L})`, "giu");

const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const MINUTES = new Map([
  ["five", 5],
  ["ten", 10],
  ["quarter", 15],
  ["fifteen", 15],
  ["twenty", 20],
  ["twenty-five", 25],
  ["half", 30],
  ["thirty", 30],
  ["forty-five", 45],
]);
/** An hour of a clock's face, in digits or in a word. */
const FACE = `(?:1[0-2]|0?[1-9]|${NUMBERS.join("|")})(?![\\p{L}\\p{Nd}])`;
const AND_MINUTES = "(?:[ -](?<and>fifteen|thirty|forty-five)(?!\\p{L}))?";
/** The hours of the day that each word for a part of it may speak of. */
const PARTS: readonly { readonly part: string; readonly words: string; readonly hours: readonly number[] }[] = [
  { part: "dawn", words: "dawn|daybreak|sunrise", hours: [4, 5, 6, 7] },
  { part: "morning", words: "mid-?morning|morning", hours: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { part: "lunchtime", words: "lunchtime|noontime", hours: [11, 12, 13, 14] },
  { part: "afternoon", words: "mid-?afternoon|afternoon", hours: [12, 13, 14, 15, 16, 17] },
  { part: "dusk", words: "dusk|sunset|nightfall", hours: [16, 17, 18, 19, 20, 21] },
  { part: "evening", words: "evening", hours: [16, 17, 18, 19, 20, 21, 22, 23] },
  { part: "night", words: "night|tonight|overnight", hours: [18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5] },
];
/** `Early on March 9` and `late on March 9` speak of a part of that day too, but only right before it. */
const ENDS = [
  { part: "early", hours: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { part: "late", hours: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23] },
] as const;
// `The evening edition` names a paper and no time.
const PART = `(?<part>${PARTS.map(({ words }) => words).join("|")})(?!\\p{L})(?! (?:edition|papers?|news|post)(?!\\p{L}))`;
const partNamed = (word: string): string =>
  PARTS.find(({ words }) => new RegExp(`^(?:${words})$`, "iu").test(word))?.part ?? word.toLowerCase();

/** Each way a time of day is put in words wherever it stands: `noon`, `half past two`, `two o'clock`, `two thirty p.m.`,
 *  `2 in the afternoon`, `at two` with nothing after it that is counted, and `that evening`. */
const IN_WORDS: readonly RegExp[] = [
  "(?<noon>noon|midday|midnight)(?!\\p{L})",
  `(?<past>half|quarter|(?:twenty-five|twenty|five|ten)(?: minutes)?) (?<side>past|after) (?<hour>${FACE})`,
  `(?<past>quarter|(?:twenty-five|twenty|five|ten) minutes) (?<side>to|before) (?<hour>${FACE})`,
  "(?<hour>\\p{L}+|\\d{1,2}) o'clock(?!\\p{L})",
  `(?<hour>${FACE})${AND_MINUTES} ?[ap]\\.?m(?!\\p{L})`,
  `(?<![\\d:.,\\p{Sc}])(?<hour>${FACE})${AND_MINUTES} (?:in the (?:early |late )?(?:morning|afternoon|evening)|at night)(?!\\p{L})`,
  `(?<!look(?:s|ed|ing)? )at (?:about |around |almost |nearly |exactly |just (?:before|after) )?(?<hour>${FACE})${AND_MINUTES}(?= ?$| ?[.,;:!?)](?!\\d)| (?:on|that|this|sharp)(?!\\p{L}))`,
  `(?:that|this|the same|the next|in the|during the|by the|at|by|before|after|around|until|since|early|late|(?:mon|tues|wednes|thurs|fri|satur|sun)day)(?: early| late)? ${PART}`,
  `${PART}(?= of(?!\\p{L}))`,
  "(?<part>tonight|overnight)(?!\\p{L})",
].map((form) => new RegExp(`(?<![\\p{L}\\d:]|\\d\\.)${form}`, "giu"));

type Named = Readonly<Record<string, string | undefined>>;
/** The hour a word or its digits give on a clock's face, or `null` for one that gives none. */
function faceOf(hour: string): number | null {
  const at = /^\d+$/.test(hour) ? Number(hour) : NUMBERS.indexOf(hour.toLowerCase()) + 1;
  return at === 0 ? null : at;
}

/** A time of day as it may be told again, the half of the day left out. */
const onClock = (hour: string | number, minute: string | number): string =>
  `${Number(hour) % 12}:${String(minute).padStart(2, "0")}`;

/** A time of day a text gives, as it may be told again, and the hours of the day it may be. */
type Time = { readonly told: string; readonly hours: readonly number[] };
const eitherHalf = (hour: number): readonly number[] => [hour % 12, (hour % 12) + 12];

/** The time that one way of putting it in words gives. */
function timeInWords(words: string, { noon, hour, past, side, and, part }: Named): Time {
  if (noon !== undefined) return { told: onClock(0, 0), hours: [noon.toLowerCase() === "midnight" ? 0 : 12] };
  if (part !== undefined) return { told: partNamed(part), hours: [] };
  const face = faceOf(hour ?? "");
  if (face === null) return { told: words.toLowerCase(), hours: [] };
  const by = MINUTES.get((past ?? and ?? "").toLowerCase().replace(/ minutes$/, "")) ?? 0;
  const isTo = /^(?:to|before)$/i.test(side ?? "");
  const at = isTo ? face + 11 : face;
  return { told: onClock(at, isTo ? 60 - by : by), hours: eitherHalf(at) };
}

/** The times of day a text gives, by a clock, by an hour or by a part of the day. */
function clockTimesIn(seen: string): readonly Time[] {
  const times = datesIn(seen).flatMap(({ days }) =>
    days.flatMap((day): readonly Time[] => {
      const [, hour, minute] = /^T(\d{2}):(\d{2})/i.exec(day) ?? [];
      return hour === undefined || minute === undefined
        ? []
        : [{ told: onClock(hour, minute), hours: day.startsWith("t") ? eitherHalf(Number(hour)) : [Number(hour)] }];
    }),
  );
  for (const form of IN_WORDS)
    for (const match of seen.matchAll(form)) times.push(timeInWords(match[0], match.groups as Named));
  for (const [, hour = "", minute = ""] of seen.matchAll(IN_HOURS))
    times.push({ told: onClock(hour, minute), hours: [Number(hour)] });
  return times;
}
const timesIn = (seen: string): readonly string[] => clockTimesIn(seen).map(({ told }) => told);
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

/** The days a text names in words or in digits, and where. Four digits after a day may be a time and no year: they are
 *  read so where they are a time and no year of these three centuries. */
function daysNamed(seen: string): readonly (Omit<Span, "year"> & { readonly days: readonly string[] })[] {
  return datesIn(seen, true).map(({ said, from, to, days }) => {
    const [, year = "", day = ""] = /^(\d{4})-(\d{2}-\d{2})$/.exec(days[0] ?? "") ?? [];
    const isTime = NO_YEAR_BUT_TIME.test(year) && new RegExp(`[ ,]${year}$`, "u").test(said);
    return isTime ? { from, to: to - year.length, days: [`--${day}`] } : { from, to, days };
  });
}

// An hour or a part of the day right beside a day, where a mark or a word too few to be told by elsewhere is enough.
const NEAR = "(?:around|about|by|before|after|until|since|at)";
const HOUR_AFTER_DAY = new RegExp(
  `^,? ?${NEAR} (?:about |around )?(?<hour>${FACE})${AND_MINUTES}(?= ?$| ?[.,;:!?)](?!\\d)| (?:and|or|when|while|to|we|it|they|he|she|by|from|with|in)(?!\\p{L}))`,
  "iu",
);
const HOUR_BEFORE_DAY = new RegExp(`(?<!\\p{L})${NEAR} (?<hour>${FACE})${AND_MINUTES},?(?: on)?(?: the)? $`, "iu");
const PART_AFTER_DAY = new RegExp(`^[,;:]? ?\\(?(?:early |late )?${PART}`, "iu");
const PART_BEFORE_DAY = new RegExp(`(?<!\\p{L})${PART},?(?: (?:of|on))?(?: the)? $`, "iu");
const END_BEFORE_DAY =
  /(?<!(?:is|was|are|were|be|been|too|so|as|how) )(?<!\p{L})(?<part>early|late) (?:on )?(?:the )?$/iu;
const wordsAgainst = (after: string, before: string): readonly string[] =>
  [
    HOUR_AFTER_DAY.exec(after),
    PART_AFTER_DAY.exec(after),
    HOUR_BEFORE_DAY.exec(before),
    PART_BEFORE_DAY.exec(before),
    END_BEFORE_DAY.exec(before),
  ].flatMap((match) => (match === null ? [] : [timeInWords(match[0], match.groups as Named).told]));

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
  const inWords = daysNamed(seen).flatMap(({ from, to, days: said }) =>
    said.some((day) => days.has(day)) ? [{ from, to, year: !said.every((day) => day.startsWith("--")) }] : [],
  );
  const spans = [...digits, ...inWords];
  if (spans.length === 0) return countedOn(seen, days);
  const beside = spans.flatMap(({ from, to }) =>
    wordsAgainst(seen.slice(to, to + 32), seen.slice(Math.max(0, from - 32), from)),
  );
  return [...countedOn(seen, days), ...timesIn(seen), ...timesAgainst(seen, spans), ...beside];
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

/** What the team says of another team's finding that it accepted. */
const saidOfAccepted = ({ accepted, missing, unconfirmed, openIssues }: AcceptedWork): readonly string[] => [
  accepted.reason,
  ...missing,
  ...unconfirmed,
  ...openIssues,
];

function* ownOf(document: CaseDocument): Generator<Own> {
  const {
    comments,
    searched,
    timeline,
    actions,
    exclusions,
    stakes,
    bar,
    thinking,
    contradictions,
    ties,
    lens,
    leftOut,
  } = document;
  for (const { text, at: on } of comments) yield { text, on };
  for (const { outcome, at: on } of searched.looks) yield { text: outcome, on };
  for (const { what, when } of timeline.weDid) yield { text: what, on: when?.value ?? null };
  for (const act of actions)
    for (const text of [act.what, "reason" in act ? act.reason : null]) yield { text, on: act.when?.value ?? null };
  for (const { what, why } of exclusions) for (const text of [what, why]) yield { text, hour: "draft_words" };
  for (const { claim, things, reason } of leftOut?.suggestions ?? [])
    for (const text of [claim, reason, ...things.map(({ says }) => says)]) yield { text };
  for (const stake of [stakes.team, stakes.matter]) yield { text: stake?.says ?? null, on: stake?.since ?? null };
  yield { text: bar?.reason ?? null, on: bar?.declaredAt ?? null };
  for (const { text: says, justification } of lens.statements) for (const text of [says, justification]) yield { text };
  for (const [
    determination,
    { cause, effect = null, at: on, rests, norms, rules = [] },
  ] of document.determinations.entries()) {
    if (cause !== "not_established") yield { text: cause.says, on, at: { determination } };
    if (effect !== null) yield { text: effect.says, on, at: { determination } };
    for (const { says } of rules.flatMap(({ open }) => open?.says ?? []))
      yield { text: says, at: { determination }, hour: "draft_words" };
    for (const rule of rules)
      if ("leftOut" in rule) {
        for (const { says: text } of rule.leftOut) yield { text, on, at: { determination } };
        for (const { of } of rule.answers.flatMap(({ keeper }) => keeper))
          if (typeof of.had !== "string")
            yield { text: of.had.handed.from, on: of.had.handed.on, at: { determination } };
        for (const { laid, keeper } of rule.answers)
          for (const { said } of [...laid, ...keeper].flatMap(({ sums }) => sums?.each ?? []))
            if (said !== null) yield { text: said, on, at: { determination } };
      }
    for (const one of rests)
      if (one.from === "accepted")
        for (const text of saidOfAccepted(one.accepted))
          yield { text, on: one.accepted.accepted.at, at: { determination } };
    for (const { inForce, binding } of [...norms, ...rules])
      for (const { because: text } of [inForce, binding]) yield { text, on, at: { determination } };
  }
  // What it tells of has a day of its own, beside the day it was carried here.
  for (const [outcome, one] of document.outcomes.entries())
    for (const on of [one.on, one.carriedAt]) yield { text: one.says, on, at: { outcome } };
  for (const one of thinking)
    if (one.is === "question") yield { text: one.text };
    else if (one.is !== "withheld")
      for (const text of [one.text, typeof one.why === "string" ? one.why : null]) yield { text, on: one.at };
  for (const { publisherSays: text, acknowledged } of contradictions)
    yield { text, on: acknowledged.at, hour: "draft_words" };
  for (const { ties: said, at: on } of ties) for (const text of said) yield { text, on };
  for (const { calculation, disclosed, terms, methodNote } of document.calculations) {
    const at = { calculation };
    yield { text: disclosed, at, hour: "draft_words" };
    for (const text of [terms.counts, terms.population, terms.definition]) yield { text, at };
    const notes = typeof methodNote === "object" ? Object.values(methodNote ?? {}) : [methodNote];
    for (const text of notes) yield { text, at };
  }
  for (const { key: finding, falsifier, grounds, legs } of document.chain) {
    if ("stated" in falsifier) yield { text: falsifier.stated, at: { finding } };
    for (const { statement: text, at: on } of grounds) yield { text, on, at: { finding } };
    for (const [leg, one] of legs.entries())
      if ("accepted" in one)
        for (const text of saidOfAccepted(one.accepted))
          yield { text, on: one.accepted.accepted.at, at: { finding, leg } };
      else if ("standard" in one) yield { text: one.standard.binding.because, at: { finding, leg } };
  }
  for (const material of document.materials) {
    if (isUnnamed(material)) continue;
    const at = { material: material.sha256 };
    for (const { did: text, at: on } of material.custody) yield { text, on, at };
    if (material.is === "observation") continue;
    const { author, selfAttested, releases } = material;
    if ("undetermined" in author) yield { text: author.basis, on: author.asOf, at };
    if (selfAttested !== null) yield { text: selfAttested.reason, on: selfAttested.at, at, hour: "draft_words" };
    for (const one of releases)
      if (one.how === "members") for (const text of one.reasons) yield { text, on: one.day, at };
  }
}

const DAY_NAMED = /^(?:\d{4}|-)-\d{2}-\d{2}$/;
/** The times of day a text gives that may be of one of the days, with the parts of the day they fall in: all of them
 *  where it names one of those or no day, and none where it names other days alone. */
function timesFor(text: string, days: ReadonlySet<string>): readonly string[] {
  const seen = seenIn(text);
  const times = clockTimesIn(seen);
  if (times.length === 0) return [];
  const named = daysNamed(seen).flatMap((one) => one.days.filter((day) => DAY_NAMED.test(day)));
  const isOther = named.length > 0 && !named.some((day) => days.has(day)) && daysInDigits(seen, days).length === 0;
  if (isOther) return [];
  // `2:00 pm` gives the afternoon too.
  const parts = [...PARTS, ...ENDS].filter(({ hours }) =>
    times.some((one) => one.hours.some((hour) => (hours as readonly number[]).includes(hour))),
  );
  return [...times.map(({ told }) => told), ...parts.map(({ part }) => part)];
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
    const held = new Set(
      cites.flatMap((cite) => {
        const { texts = [], membersWords = [] } = evidence.of(cite) ?? {};
        return [...texts, ...membersWords].flatMap(timesOf);
      }),
    );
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
    if (!NOT_OURS.has(pattern) && !READ_THERE.test(pattern) && isArchivedOn(text, days))
      places.push({ ...at, hour: "archived_copy" });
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
