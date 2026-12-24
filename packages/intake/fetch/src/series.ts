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

const YEAR = String.raw`(?:19|20)\d\d`;
const MONTH = "(?:0?[1-9]|1[0-2])";
const DAY = String.raw`(?:0?[1-9]|[12]\d|3[01])`;
const NAMED =
  "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const APART = "[-_./]";
/** Dates as addresses write them: a year alone, with a month or with a month and a day, in figures or by the month's
 *  English name, in any order; and two years as a budget's name has them. The longest form is tried first. */
const DATES = [
  `${YEAR}${APART}${MONTH}${APART}${DAY}`,
  `(?:${MONTH}${APART}${DAY}|${DAY}${APART}${MONTH})${APART}(?:${YEAR}|\\d\\d)`,
  `(?:${NAMED}${APART}?${DAY}|${DAY}${APART}?${NAMED})${APART}?${YEAR}`,
  `${YEAR}${APART}?${NAMED}(?:${APART}?${DAY})?`,
  String.raw`${YEAR}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])`,
  String.raw`(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])${YEAR}`,
  `${NAMED}${APART}?${YEAR}`,
  `${YEAR}${APART}${YEAR}`,
  String.raw`${YEAR}${APART}\d\d`,
  `${YEAR}(?:0[1-9]|1[0-2])`,
  `${MONTH}${APART}${YEAR}`,
  YEAR,
];
// A name is a month's only where it is no part of a longer word.
const DATE = new RegExp(String.raw`(?<!\d)(?<![a-z](?=[a-z]))(${DATES.join("|")})(?!\d)(?!(?<=[a-z])[a-z])`, "i");
/** Where a date that begins with its month or its day holds its year; any other holds it first. */
const YEAR_LAST = new RegExp(String.raw`^\d\d(?:\d\d|\D.*\D)(?:${YEAR}|\d\d)$`);
/** The last two figures of a date's year, which is all that some hold of it. */
const yearOf = (date: string): string | undefined =>
  YEAR_LAST.test(date) ? date.slice(-2) : new RegExp(YEAR).exec(date)?.[0].slice(2);

/** A date's marks with its figures and names left out: a date is changed for one written in the same way. */
const written = (date: string): string => date.replace(/\d+/g, "0").replace(/[a-z]+/gi, "a");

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

/** One date, in as many places and forms as it stands in, all of them of one year. */
function dateChanged(found: string, asked: string): Changed | null {
  const changed = changes(found.split(DATE), asked.split(DATE));
  if (changed === null || changed.length === 0) return null;
  const isOne = (dates: readonly string[]): boolean => new Set(dates.map(yearOf)).size === 1;
  return changed.every(({ was, now }) => written(was) === written(now)) &&
    isOne(changed.map(({ was }) => was)) &&
    isOne(changed.map(({ now }) => now))
    ? changed
    : null;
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
