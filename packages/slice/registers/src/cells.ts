// What a cell reads as: names, numbers, amounts, days and places, as the filter, the search and the index all read them.
// Nothing is guessed: what can be read two ways is not read. Pure.
import type { DayOrder } from "../contract.ts";

const MARKS = /\p{M}+/gu;
/** Words without case or accents, for comparing. */
export const folded = (text: string): string => text.normalize("NFKD").replace(MARKS, "").toLowerCase();
const APART = /[^\p{L}\p{N}]+/u;
/** The words of a name, whatever their case, accents and marks: "O'Brien" is one word. */
export const wordsOf = (name: string): readonly string[] =>
  folded(name).replace(/['’`]/g, "").split(APART).filter(Boolean);
/** A place or a kind of entry as it is compared: folded, its spaces one. */
export const placeKey = (text: string): string => folded(text).replace(/\s+/g, " ").trim();

// ---- amounts ----

/** An amount as decimal text, or `null` where it reads as none. A comma parts thousands and nothing else, so an amount
 *  written with one for the decimals is not read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function amountIn(written: string): string | null {
  let text = written.trim();
  let isNegative = false;
  if (/^\(.*\)$/.test(text)) {
    isNegative = true;
    text = text.slice(1, -1).trim();
  }
  if (/^[-−]/.test(text)) {
    if (isNegative) return null;
    isNegative = true;
    text = text.slice(1).trim();
  }
  text = text.replace(/^\p{Sc}\s*/u, "");
  if (/^-/.test(text) && !isNegative) {
    isNegative = true;
    text = text.slice(1);
  }
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d*)?$/.test(text) || !/\d/.test(text)) return null;
  const [whole = "", part = ""] = text.replaceAll(",", "").split(".");
  const digits = whole.replace(/^0+(?=\d)/, "") || "0";
  const plain = part === "" ? digits : `${digits}.${part}`;
  return isNegative && /[1-9]/.test(plain) ? `-${plain}` : plain;
}

/** Sets two amounts of decimal text against each other, however many places either has. */
export function compareAmounts(one: string, other: string): number {
  const places = Math.max(...[one, other].map((text) => text.split(".")[1]?.length ?? 0));
  const scaled = (text: string): bigint => {
    const [whole = "0", part = ""] = text.replace("-", "").split(".");
    const value = BigInt(whole + part.padEnd(places, "0"));
    return text.startsWith("-") ? -value : value;
  };
  const [a, b] = [scaled(one), scaled(other)];
  return a < b ? -1 : a > b ? 1 : 0;
}

// ---- days ----

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const TIME = String.raw`(?:[T\s]+\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?\s*(?:[AP]M)?\s*(?:Z|[+-]\d{2}:?\d{2})?)?`;
const MARKED = new RegExp(String.raw`^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})${TIME}$`, "i");
const NAMED_FIRST = new RegExp(String.raw`^([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})${TIME}$`, "i");
const DAY_FIRST = new RegExp(String.raw`^(\d{1,2})(?:st|nd|rd|th)?[\s-]+([a-z]{3,9})\.?,?[\s-]+(\d{4})${TIME}$`, "i");

function dayOf(year: number, month: number, day: number): string | null {
  if (year < 1000 || month < 1 || month > 12 || day < 1) return null;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > last) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const inOrder = (order: DayOrder, [a, b, c]: readonly [string, string, string]): string | null => {
  const [year, month, day] =
    order === "year_month_day" ? [a, b, c] : order === "month_day_year" ? [c, a, b] : [c, b, a];
  return year.length === 4 ? dayOf(Number(year), Number(month), Number(day)) : null;
};
const ORDERS: readonly DayOrder[] = ["year_month_day", "month_day_year", "day_month_year"];

/** A day as `YYYY-MM-DD`, read in the order given; with none, only where every order that fits gives one day. A year of
 *  two digits is not read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function dayIn(written: string, order: DayOrder | null): string | null {
  const text = written.trim();
  const named = NAMED_FIRST.exec(text) ?? null;
  const [month, day, year] =
    named !== null
      ? [named[1], named[2], named[3]]
      : ((found) => [found?.[2], found?.[1], found?.[3]])(DAY_FIRST.exec(text));
  if (month !== undefined && day !== undefined && year !== undefined) {
    const at = MONTHS.indexOf(month.slice(0, 3).toLowerCase());
    return at === -1 ? null : dayOf(Number(year), at + 1, Number(day));
  }
  const marked = MARKED.exec(text);
  const partsIn = (of: DayOrder): readonly [string, string, string] | null => {
    if (marked !== null) return [marked[1] ?? "", marked[2] ?? "", marked[3] ?? ""];
    if (!/^\d{8}$/.test(text)) return null;
    return of === "year_month_day"
      ? [text.slice(0, 4), text.slice(4, 6), text.slice(6)]
      : [text.slice(0, 2), text.slice(2, 4), text.slice(4)];
  };
  const read = (of: DayOrder): string | null => {
    const parts = partsIn(of);
    return parts === null ? null : inOrder(of, parts);
  };
  if (order !== null) return read(order);
  const days = new Set(ORDERS.map(read).filter((one) => one !== null));
  const [only = null] = days;
  return days.size === 1 ? only : null;
}

/** A day as a number that orders it. */
export const dayNumber = (day: string): number => Number(day.replaceAll("-", ""));

// ---- headings ----

const headingWords = (heading: string): readonly string[] =>
  folded(heading.replace(/([a-z])([A-Z])/g, "$1 $2"))
    .split(APART)
    .filter(Boolean);
const PHONE = /^(?:tele)?(?:phones?|phon|fax(?:es)?|facsimile|mobile|cellphone|telephones?|tel)\d*$/;
const ADDRESS = /^(?:addr(?:ess(?:es)?)?|adr|street|strt|domicile)\d*$/;
const NOT_STREET = /^(?:e|email|mail|web|url|ip|internet|http|website)$/;

/** What a heading says its cells are, where that is a contact: a telephone number or a street address. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
export function headingReads(heading: string): "address" | "phone" | null {
  const words = headingWords(heading);
  if (words.some((word) => PHONE.test(word))) return "phone";
  if (words.some((word) => ADDRESS.test(word)) && !words.some((word) => NOT_STREET.test(word))) return "address";
  return null;
}
