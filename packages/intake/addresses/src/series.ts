// Whether an address is another of the same series as one that was found: on the same host, and the same but for a date
// or a short number.
import type { AddressVaried } from "@civicsmith/kernel-provenance";
import type { PublicAddress } from "../contract.ts";

type Changed = AddressVaried["changed"];

/** The scheme, the host and the port. */
const ORIGIN = /^https?:\/\/[^/?#]+/;
/** An escape's digits are no number, so each escape stands as one character that no address may hold beside them. */
const ESCAPE = /%([0-9a-f]{2})/gi;
const STANDS_FOR_ESCAPE = /[\ue000-\ue0ff]/;
const escapesApart = (text: string): string =>
  text.replace(ESCAPE, (_whole, hex: string) => String.fromCharCode(0xe000 + Number.parseInt(hex, 16)));

/** As long as a year. A longer number is seldom one of a series, and may name a person or a file. */
const SHORT = /^\d{1,4}$/;

const NAMES = "january february march april may june july august september october november december".split(" ");
const APART = "[-_./]";
/** Two numbers side by side are a date only where they are no part of a longer row of figures or of a letter's number. */
const ALONE = { before: "(?<![a-z]|\\d[-_.])", after: "(?![-_.]\\d)" };
/** What a date is written of. `mm` and `dd` stand where nothing parts them from the rest, and so in two figures. */
const PIECES = {
  year: String.raw`(?:19|20)\d\d`,
  yy: String.raw`\d\d`,
  month: "(?:0?[1-9]|1[0-2])",
  mm: "(?:0[1-9]|1[0-2])",
  day: String.raw`(?:0?[1-9]|[12]\d|3[01])`,
  dd: String.raw`(?:0[1-9]|[12]\d|3[01])`,
  name: `(?:sept|${NAMES.map((name) => (name.length > 3 ? `${name.slice(0, 3)}(?:${name.slice(3)})?` : name)).join("|")})`,
  /** The later of two years that name one budget. */
  until: String.raw`(?:(?:19|20)\d\d|\d\d)`,
  apart: APART,
  joined: `${APART}?`,
  ...ALONE,
} as const;
type Piece = keyof typeof PIECES;
/** Dates as addresses write them: a year alone, with a month or with a month and a day, in figures or by the month's
 *  English name, in any order; and two years as a budget's name has them. The longest form is tried first. */
const FORMS: readonly (readonly Piece[])[] = [
  ["year", "apart", "month", "apart", "day"],
  ["month", "apart", "day", "apart", "year"],
  ["day", "apart", "month", "apart", "year"],
  ["before", "month", "apart", "day", "apart", "yy", "after"],
  ["before", "day", "apart", "month", "apart", "yy", "after"],
  ["name", "joined", "day", "joined", "year"],
  ["day", "joined", "name", "joined", "year"],
  ["year", "joined", "name", "joined", "day"],
  ["year", "joined", "name"],
  ["year", "mm", "dd"],
  ["mm", "dd", "year"],
  ["name", "joined", "year"],
  ["year", "apart", "until", "after"],
  ["year", "mm"],
  ["year", "apart", "month", "after"],
  ["before", "month", "apart", "year", "after"],
  ["year"],
];
const patternOf = (form: readonly Piece[]): string => form.map((piece) => PIECES[piece]).join("");
// A name is a month's only where it is no part of a longer word.
const DATE = new RegExp(
  String.raw`(?<!\d)(?<![a-z](?=[a-z]))(${FORMS.map(patternOf).join("|")})(?!\d)(?!(?<=[a-z])[a-z])`,
  "i",
);
const READERS = FORMS.map((form) => ({
  form,
  whole: new RegExp(`^${form.map((piece) => `(${PIECES[piece]})`).join("")}$`, "i"),
}));

/** The day a date names, as far as it says it; of its year the last two figures, which is all that some hold. */
type Named = { readonly [part in "year" | "month" | "day"]?: number };
type Written = {
  readonly named: Named;
  /** What a date written in the same way has the same: its marks, the case of its month's name, and how many years lie
   *  between its two. */
  readonly same: string;
  /** What tells how its months and days are written, where this date shows it: a 12 or a May shows nothing. */
  readonly shows: readonly ("padded" | "bare" | "whole" | "cut")[];
};

/** `lower`, `upper` or `capital`, or the name itself, which no other is written like. */
function caseOf(name: string): string {
  const lower = name.toLowerCase();
  if (name === lower) return "lower";
  if (name === name.toUpperCase()) return "upper";
  return name === name.charAt(0) + lower.slice(1) ? "capital" : name;
}

function readAs({ form, whole }: (typeof READERS)[number], date: string): Written | null {
  const pieces = whole.exec(date)?.slice(1);
  if (pieces === undefined) return null;
  const named: { -readonly [part in keyof Named]: number } = {};
  const same: string[] = [];
  const shows: Written["shows"][number][] = [];
  for (const [at, piece] of form.entries()) {
    const text = pieces[at] as string;
    if (piece === "year" || piece === "yy") named.year = Number(text) % 100;
    else if (piece === "until") {
      const years = (Number(text) - (named.year ?? 0) + 100) % 100;
      if (years !== 1 && years !== 2) return null;
      same.push(`${text.length} ${years}`);
    } else if (piece === "name") {
      const month = NAMES.findIndex((name) => name.startsWith(text.slice(0, 3).toLowerCase()));
      named.month = month + 1;
      same.push(caseOf(text));
      if (text.length > 3) shows.push(text.toLowerCase() === NAMES[month] ? "whole" : "cut");
      else if (NAMES[month] !== text.toLowerCase()) shows.push("cut");
    } else if (piece === "apart" || piece === "joined") same.push(text);
    else if (piece !== "before" && piece !== "after") {
      named[piece === "month" || piece === "mm" ? "month" : "day"] = Number(text);
      if (text.startsWith("0")) shows.push("padded");
      else if (text.length === 1) shows.push("bare");
    }
  }
  return { named, same: same.join(" "), shows };
}

function writtenAlike(was: Written, now: Written): boolean {
  const shown = new Set([...was.shows, ...now.shows]);
  return (
    was.same === now.same && !(shown.has("padded") && shown.has("bare")) && !(shown.has("whole") && shown.has("cut"))
  );
}

/** What two dates name together, or `null` where they are not one: each part that both say is the same. */
function together(one: Named, other: Named): Named | null {
  const differs = (["year", "month", "day"] as const).some(
    (part) => one[part] !== undefined && other[part] !== undefined && one[part] !== other[part],
  );
  return differs ? null : { ...one, ...other };
}

/** What differs between two texts cut into as many pieces, every second of which may change: each change once, or `null`
 *  where anything else differs. */
function changes(found: readonly string[], asked: readonly string[]): Changed | null {
  if (found.length !== asked.length) return null;
  const changed = new Map<string, Changed[number]>();
  for (const [at, was] of found.entries()) {
    const now = asked[at] as string;
    if (was === now) continue;
    if (at % 2 === 0) return null;
    changed.set(`${was} ${now}`, { was, now });
  }
  return [...changed.values()];
}

/** One short number, in as many places as it stands in. */
function numberChanged(found: string, asked: string): Changed | null {
  const changed = changes(found.split(/(\d+)/), asked.split(/(\d+)/));
  const isOne = changed?.length === 1 && changed.every(({ was, now }) => SHORT.test(was) && SHORT.test(now));
  return isOne ? changed : null;
}

/** One date, in as many places and forms as it stands in: some reading of every date changed names one day before, and
 *  one after, as far as each says it. The third of April and the fourth of March are written alike. */
function dateChanged(found: string, asked: string): Changed | null {
  const changed = changes(found.split(DATE), asked.split(DATE));
  if (changed === null || changed.length === 0) return null;
  let ways: readonly { readonly was: Named; readonly now: Named }[] = [{ was: {}, now: {} }];
  for (const { was, now } of changed) {
    const next = new Map<string, (typeof ways)[number]>();
    for (const reader of READERS) {
      const [before, after] = [readAs(reader, was), readAs(reader, now)];
      if (before === null || after === null || !writtenAlike(before, after)) continue;
      for (const way of ways) {
        const [one, other] = [together(way.was, before.named), together(way.now, after.named)];
        if (one === null || other === null) continue;
        next.set([one.year, one.month, one.day, other.year, other.month, other.day].join(), { was: one, now: other });
      }
    }
    ways = [...next.values()];
  }
  return ways.length === 0 ? null : changed;
}

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export function addressVaried(found: PublicAddress, asked: PublicAddress): AddressVaried | null {
  const origin = ORIGIN.exec(found)?.[0];
  if (origin === undefined || origin !== ORIGIN.exec(asked)?.[0]) return null;
  if (STANDS_FOR_ESCAPE.test(found + asked)) return null;
  const [was, now] = [found, asked].map((address) => escapesApart(address.slice(origin.length))) as [string, string];
  const changed = numberChanged(was, now) ?? dateChanged(was, now);
  return changed === null ? null : { from: found, changed };
}
