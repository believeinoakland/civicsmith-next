// Reading a cell's numbers in a locale. A field that states a locale has its cells' numbers rewritten from that
// locale's group and decimal marks into the grammar's own convention before the figure is read; a field that states
// none reads the grammar's convention, and a number another locale would read as a different value is undetermined.

import { MARKS_TABLE } from "./marks-table.ts";

/** A locale's group mark (any space as one space, either apostrophe as `'`), its decimal mark, and whether it writes
 *  the groups between the first and the last in two digits (Indian grouping: "12,34,567"). */
export interface Marks {
  readonly group: string;
  readonly decimal: string;
  readonly twoDigitGroups: boolean;
}

// Every space a number is grouped with, as one space; either apostrophe as one.
const foldMarks = (s: string) => s.replace(/[\u00a0\u2007\u202f ]/g, " ").replace(/\u2019/g, "'");

// The pinned table by tag: never the runtime's own locale data, which differs across runtimes and versions.
const BY_TAG: ReadonlyMap<string, string> = new Map(
  Object.entries(MARKS_TABLE).flatMap(([marks, tags]) => tags.split(" ").map((t): [string, string] => [t, marks])),
);

/** The marks of a BCP 47 tag, from the table pinned in the package, found by its language, script and region; `null`
 *  for a tag that is not well formed, whose language the table does not hold, or whose marks are none this reading
 *  knows. */
// canon:2gfktb — The same recipe over the same inputs gives the same result
export function marksOf(tag: string): Marks | null {
  let canonical: string[];
  try {
    canonical = Intl.getCanonicalLocales(tag);
  } catch {
    return null;
  }
  if (canonical.length !== 1) return null;
  // Language, then an optional script of four letters and an optional region of two letters or three digits; the
  // variants and extensions after them do not change the marks a number is read with.
  const m = /^([a-z]{2,3})(?:-([A-Z][a-z]{3}))?(?:-([A-Z]{2}|\d{3}))?(?:-|$)/.exec(canonical[0] as string);
  if (!m) return null;
  const [, language, script, region] = m;
  const tries = [
    script && region && `${language}-${script}-${region}`,
    region && `${language}-${region}`,
    script && `${language}-${script}`,
    language,
  ];
  const key = tries.map((t) => t && BY_TAG.get(t)).find((k) => k !== undefined);
  if (!key) return null;
  return { group: key[0] as string, decimal: key[1] as string, twoDigitGroups: key[2] === "2" };
}

// A run of digits and the marks that may group or divide them.
const TOKEN = /\d[\d.,'\u2019\u00a0\u2007\u202f ]*\d|\d/g;
// One mark between one to three digits, the first not zero, and three: "1,234" or "1.234", which one convention reads
// as a thousand and more, the other as one and a fraction. A mark after a lone zero ("0,500", "0.500") is a decimal
// in every convention, never a group, so it reads one way only.
const AMBIGUOUS = /^[1-9]\d{0,2}[.,]\d{3}$/;

// Groups of a number's whole part: the first of one to three digits and not starting with zero (a mark after a lone
// zero is a decimal, never a group), the last of three, and those between all of three or, in a locale that writes
// Indian grouping, all of two.
function grouped(groups: readonly string[], m: Marks): boolean {
  if (groups.length < 2 || !groups.every((g) => /^\d+$/.test(g))) return false;
  const first = groups[0] as string;
  const middle = groups.slice(1, -1);
  return (
    /^[1-9]\d{0,2}$/.test(first) &&
    (groups.at(-1) as string).length === 3 &&
    (middle.every((g) => g.length === 3) || (m.twoDigitGroups && middle.every((g) => g.length === 2)))
  );
}

// One number in a locale's marks, in the grammar's convention (digits and at most one point), or `null`.
function inLocale(token: string, m: Marks): string | null {
  const t = foldMarks(token);
  const [whole = "", fraction, more] = t.split(m.decimal);
  if (more !== undefined || (fraction !== undefined && !/^\d+$/.test(fraction))) return null;
  let digits: string;
  if (/^\d+$/.test(whole)) digits = whole;
  else {
    const groups = whole.split(m.group);
    if (!grouped(groups, m)) return null;
    digits = groups.join("");
  }
  return fraction === undefined ? digits : `${digits}.${fraction}`;
}

/** A cell's text with its numbers in the grammar's convention: read in the locale's marks when one is stated, else
 *  as written. `null` when a number does not read in the stated locale; `locale_ambiguous` when none is stated and a
 *  number reads as two values. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export function numberText(text: string, marks: Marks | null): string | null | "locale_ambiguous" {
  const tokens = text.match(TOKEN) ?? [];
  if (marks === null) return tokens.some((t) => AMBIGUOUS.test(t.trim())) ? "locale_ambiguous" : text;
  let out = "";
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    const n = inLocale(m[0], marks);
    if (n === null) return null;
    out += text.slice(at, m.index) + n;
    at = m.index + m[0].length;
  }
  return out + text.slice(at);
}
