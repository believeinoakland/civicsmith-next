// Reading a cell's numbers in a locale. A field that states a locale has its cells' numbers rewritten from that
// locale's group and decimal marks into the grammar's own convention before the figure is read; a field that states
// none reads the grammar's convention, and a number another locale would read as a different value is undetermined.

/** A locale's group mark (any space as one space, either apostrophe as `'`) and decimal mark. */
export interface Marks {
  readonly group: string;
  readonly decimal: string;
}

const GROUPS: readonly string[] = [",", ".", " ", "'"];
const DECIMALS: readonly string[] = [".", ","];
// Every space a number is grouped with, as one space; either apostrophe as one.
const foldMarks = (s: string) => s.replace(/[\u00a0\u2007\u202f ]/g, " ").replace(/\u2019/g, "'");

/** The marks of a BCP 47 tag, as the runtime's number formatting writes them in Latin digits; `null` for a tag that
 *  is not well formed, that the runtime does not support, or whose marks are none this reading knows. */
export function marksOf(tag: string): Marks | null {
  try {
    const canonical = Intl.getCanonicalLocales(tag);
    // A tag the runtime does not support would be formatted in its default locale: never read in that.
    if (canonical.length !== 1 || Intl.NumberFormat.supportedLocalesOf(canonical).length !== 1) return null;
    const parts = new Intl.NumberFormat(canonical, { numberingSystem: "latn" }).formatToParts(1234567.89);
    const group = foldMarks(parts.find((p) => p.type === "group")?.value ?? "");
    const decimal = parts.find((p) => p.type === "decimal")?.value ?? "";
    if (!GROUPS.includes(group) || !DECIMALS.includes(decimal) || group === decimal) return null;
    return { group, decimal };
  } catch {
    return null;
  }
}

// A run of digits and the marks that may group or divide them.
const TOKEN = /\d[\d.,'\u2019\u00a0\u2007\u202f ]*\d|\d/g;
// One mark between one to three digits and three: "1,234" or "1.234", which one convention reads as a thousand and
// more, the other as one and a fraction. A point after a lone zero is a decimal in every convention.
const AMBIGUOUS = /^(?:\d{1,3},\d{3}|[1-9]\d{0,2}\.\d{3})$/;

// Groups of a number's whole part: the first of one to three digits, the last of three, and those between all of
// three or (as Indian grouping writes them) all of two.
function grouped(groups: readonly string[]): boolean {
  if (groups.length < 2 || !groups.every((g) => /^\d+$/.test(g))) return false;
  const first = groups[0] as string;
  const middle = groups.slice(1, -1);
  return (
    first.length <= 3 &&
    (groups.at(-1) as string).length === 3 &&
    (middle.every((g) => g.length === 3) || middle.every((g) => g.length === 2))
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
    if (!grouped(groups)) return null;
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
