// Whether a number before a month's name is the number of a thing and no day: "Resolution 14 of December 2026" gives a
// resolution's number and a month. The words are the language's (`numbered_words`, `paged_words`, `day_lead_words`).
import type { LanguageWordKind, LanguageWords } from "@civicsmith/found-jurisdictions";
import type { numberNamer as NumberNamer } from "../../contract.ts";

const W = "A-Za-z0-9\\u00c0-\\u024f";
const DASHES = "\\-\\u2010-\\u2014";
const HYPHEN = "[\\-\\u2010\\u2011]";
/** How much of what stands before a number is looked at. */
const BEFORE = 80;

// canon:8ghvb1 — Undetermined is a first-class answer
export const numberNamer: typeof NumberNamer = ({ words }: LanguageWords) => {
  const any = (...kinds: readonly LanguageWordKind[]): string => {
    const all = kinds.flatMap((kind) => words[kind]).map(({ pattern }) => `(?:${pattern.re})`);
    return all.length === 0 ? "(?!)" : `(?:${all.join("|")})`;
  };
  const number = "[A-Za-z]{0,4}\\d{1,7}[A-Za-z]?";
  // What joins the numbers of several things, or the parts of one's number. In the second nothing stands that may part a
  // thing's number from a date after it: "Resolution 22-004, 23 February 2022".
  const beside = `\\s{0,2},?\\s{1,2}${any("conjunctions", "range_words")}\\s{1,2}`;
  const joined = `(?:${beside}|\\s{0,2}[,;&${DASHES}]\\s{0,2}|[/.])`;
  const close = `(?:${beside}| ?& ?|[/.${DASHES}])`;
  const named = `(?:(?<![${W}])${any("numbered_words", "paged_words")}(?![A-Za-z\\u00c0-\\u024f])|[#\\u00a7\\u00b6])`;
  const counted = `(?<![${W}])${any("paged_words")}\\s{1,3}${number}\\s{1,2}${any("date_joiners")}\\s{1,2}`;
  const mark = `(?:[A-Za-z]{1,4}[.${DASHES}])?`;
  const ofThing = new RegExp(`(?:${named}\\s{0,3}${mark}(?:${number}${joined}){0,16}|${counted})$`, "i");
  // After a name of several things a comma leaves it open whether another number of theirs follows or a day: "Items 2, 3 May 2026".
  const several = `${named}(?<=(?:s|pp|\u00a7\u00a7)\\.?)[^\\S\\n\\r]{1,3}(?:${number},[^\\S\\n\\r]{1,2}){1,16}`;
  // A letter or two, or a year, and a hyphen make one code with the number after it, "R-14" or "2026-14", and so do letters
  // and a year, "PLN-2026-14" or "PLN22-14"; but not where a month stands by the year, which then ends the day from which
  // a stretch runs: "1 April 2026-14 May 2026".
  const month = any("months", "month_abbreviations");
  const begun = `${month}\\.?(?:\\s{1,2}\\d{1,2}${any("ordinal_suffixes")}?)?,?\\s{1,2}`;
  const year = `(?!${month}(?![A-Za-z]))[A-Za-z]{1,6}${HYPHEN}?\\d{2}(?:\\d{2})?`;
  const code = `(?<![${W}.,/${DASHES}])(?:[A-Za-z]{1,2}|(?<!${begun})\\d{4}|${year})${HYPHEN}`;
  // A name that ends its own line heads a page, and the date stands in the next.
  const inLine = new RegExp(
    `(?:${named}[^\\S\\n\\r]{0,3}${mark}(?:(?:${number}${joined}){0,16}${number}${close})?|${several}|${code}|${counted})$`,
    "i",
  );
  const lead = any("day_lead_words", "articles", "weekdays", "conjunctions", "range_words");
  const led = new RegExp(
    `(?:(?:^|[\\n\\r\\t:;,|(["'\\u201c\\u2018\\u00ab]|(?:^|\\s)[*\\u2022${DASHES}])\\s{0,3}|(?<![${W}])${lead}\\s{1,3})(?:${number}${joined}){0,16}$`,
    "i",
  );
  return (before, isOf) => {
    // What is cut out of a text begins with no whole word, and begins no line.
    const near = before.length <= BEFORE ? before : `. ${before.slice(-BEFORE).replace(new RegExp(`^[${W}]+`), "")}`;
    return isOf ? ofThing.test(near) || !led.test(near) : inLine.test(near);
  };
};
