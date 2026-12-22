// The line-level reading the roster and chart readers share: what a name looks like, which contact points a line
// carries (so that they are left unread), which of the jurisdiction's staff titles it prints, and its stated dates.
//
// What stays in code: the shape of a personal name in Latin script, of an e-mail address and a phone number, and, in
// English, a street address, the words that name a kind of unit, and the function words a sentence opens with. Every local word comes from the jurisdiction. A span here is only name-shaped: a name in a
// script without case, a one-word name and a name in capitals are not seen, and a two-to-four-word capitalized phrase
// that is not a person's name is; so nothing built on a span asserts that it is a person.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { compile, hits, IN_PROSE, patterns, vocabulary } from "../shared.ts";

// A word that, opening or ending a span, makes it a phrase rather than a name: function words, kinds of unit, the
// words of a schedule and of a blank form, and what a chart prints in an empty box.
const NOT_NAME_WORDS = new Set(
  `a an and are as at be by but for from has have he her his i if in is it its
  of on or our she that the their these they this those to was we were will with your you all any each
  every no not yes please dear total page pages date name names updated update regular meeting meetings
  agenda minutes notes note item items vacant reserved pending tbd tba none open position positions
  office offices division divisions section sections unit units bureau bureaus department departments
  dept agency agencies program programs programme services service center centre centers team teams
  branch board boards committee committees commission commissions council councils organization
  organisation organizations administration management operations group groups area areas district
  districts foundation inc llc company co corporation association union local hospital school schools
  college university library police fire works public city county state staff members member roster
  chart directory contacts contact phone email fax address street avenue suite floor plaza level
  january february march april may june july august september october november december monday tuesday
  wednesday thursday friday saturday sunday chair chairs`
    .split(/\s+/)
    .filter(Boolean),
);

// The words that make a short line name a unit, as its last word or its first before "of".
export const UNIT_WORDS = new Set(
  `office division section unit bureau department dept agency program programme
  services center centre team branch board committee commission council councils administration
  operations group area district task force`
    .split(/\s+/)
    .filter(Boolean),
);

const L = "\\p{Lu}";
const l = "\\p{Ll}";
// One word of a name: a capitalized word (hyphens and apostrophes inside it, internal capitals as in "McDonald"), or
// an initial; a particle may sit between words.
const WORD = `(?:${L}${l}+(?:${L}${l}+)*(?:[-'’]${L}?${l}+)*|${L}\\.)`;
const PARTICLE = "(?:de|del|della|di|da|dos|du|la|le|van|von|der|den|ter|bin|ibn|al)";
const NICK = `(?:["“][\\p{L}]+["”])`;
const SUFFIX = "(?:,?\\s+(?:Jr\\.?|Sr\\.?|II|III|IV))";
// Two to four name words, optionally one quoted nickname and one generational suffix.
const NAME_SRC = `${WORD}(?:\\s+(?:${PARTICLE}\\s+)?(?:${NICK}\\s+)?${WORD}){1,3}${SUFFIX}?`;
const NAME_AT = new RegExp(`^(?:${NAME_SRC})`, "u");
const NAME_WHOLE = new RegExp(`^(?:${NAME_SRC})$`, "u");
// Global, so its `lastIndex` is set to 0 before each use and left at 0 after: it carries nothing from one call to the next.
const NAME_ALL = new RegExp(`(?<![\\p{L}\\p{N}])${NAME_SRC}(?![\\p{L}\\p{N}])`, "gu");

// Is this UTF-16 code unit white space as `\s` reads it?
const isSpaceCode = (c: number): boolean =>
  c === 32 ||
  (c >= 9 && c <= 13) ||
  c === 160 ||
  c === 5760 ||
  (c >= 8192 && c <= 8202) ||
  c === 8232 ||
  c === 8233 ||
  c === 8239 ||
  c === 8287 ||
  c === 12288 ||
  c === 65279;

// How many words a string holds, counted in place; it stops past `cap`.
function countWords(s: string, cap = Number.POSITIVE_INFINITY): number {
  let n = 0;
  let inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 34 || c === 8220 || c === 8221) continue;
    if (isSpaceCode(c)) inWord = false;
    else if (!inWord) {
      inWord = true;
      if (++n > cap) return n;
    }
  }
  return n;
}

const phraseWord = (w: string): boolean => NOT_NAME_WORDS.has(w.replace(/["“”.,]+/g, "").toLowerCase());

// A name ends where a phrase word begins: a run is cut at its first phrase word, and what is left is a name only while
// it keeps two name words. A span is never shortened from its front, which would choose a name inside a phrase.
function cut(run: string): string | null {
  let end = 0;
  let n = 0;
  let pos = 0;
  while (pos < run.length) {
    let to = pos;
    while (to < run.length && !isSpaceCode(run.charCodeAt(to))) to++;
    const w = run.slice(pos, to);
    if (phraseWord(w)) break;
    end = to;
    if (!/^["“]/.test(w) && !/^(?:Jr\.?|Sr\.?|II|III|IV),?$/.test(w) && !/^\p{Ll}/u.test(w)) n++;
    pos = to;
    while (pos < run.length && isSpaceCode(run.charCodeAt(pos))) pos++;
  }
  const out = run.slice(0, end).replace(/,\s*$/, "").trim();
  return n >= 2 && !/^\p{Ll}/u.test(out) && !/\s\p{Ll}+$/u.test(out) ? out : null;
}

function firstWord(s: string): string {
  let to = 0;
  while (to < s.length && !isSpaceCode(s.charCodeAt(to))) to++;
  return s.slice(0, to);
}

export interface Span {
  readonly text: string;
  readonly index: number;
}

/** The name-shaped spans of a string, in order. */
export function nameSpans(s: string): Span[] {
  const out: Span[] = [];
  const re = NAME_ALL;
  re.lastIndex = 0;
  for (let m = re.exec(s); m !== null; m = re.exec(s)) {
    if (phraseWord(firstWord(m[0]))) continue;
    const t = cut(m[0]);
    if (t) out.push({ text: t, index: m.index });
  }
  re.lastIndex = 0;
  return out;
}

/** Whether the string holds a name-shaped span. */
export function hasNameSpan(s: string): boolean {
  const re = NAME_ALL;
  re.lastIndex = 0;
  let found = false;
  for (let m = re.exec(s); !found && m !== null; m = re.exec(s))
    found = !phraseWord(firstWord(m[0])) && cut(m[0]) !== null;
  re.lastIndex = 0;
  return found;
}

/** Whether the whole string, trimmed and a trailing comma or semicolon aside, is one name-shaped span. */
export function isName(s: string): boolean {
  const t = String(s)
    .trim()
    .replace(/[,;]+$/, "")
    .trim();
  return !!t && NAME_WHOLE.test(t) && cut(t) === t;
}

/** The leading name-shaped span of a string, or null. */
export function leadingName(s: string): string | null {
  const m = NAME_AT.exec(String(s).trim());
  return m && !phraseWord(firstWord(m[0])) ? cut(m[0]) : null;
}

// ---- contact points: found so that they are left unread, never kept ----

export const EMAIL_SRC = "\\b[A-Za-z0-9][A-Za-z0-9._%+-]*@(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}\\b";
// A phone number in any numbering plan: one written with its country code (`+` and groups of digits), or a local
// number of three digits and four, by a separator or a space, with its area code before it in parentheses or as
// three digits.
const PHONE_SRC =
  "(?:\\+\\d{1,3}(?:[\\s.-]?\\(?\\d{1,5}\\)?){1,6}(?!\\d)|(?:\\(\\d{3}\\)\\s?|\\b\\d{3}[-.\\s])?\\b\\d{3}[-.\\s]\\d{4}\\b)(?:\\s*(?:x|ext\\.?)\\s*\\d{1,6})?";
const EXTENSION_SRC = "\\b(?:x|ext\\.?)\\s*\\d{3,6}\\b";
const STREET_SRC =
  "\\b\\d{1,6}\\s+(?:[NSEW]\\.?\\s+)?(?:[A-Z0-9][\\w'.-]*\\s+){0,4}(?:Street|St|Avenue|Ave|Boulevard|Blvd|Road|Rd|Way|Drive|Dr|Lane|Ln|Court|Ct|Place|Pl|Plaza|Parkway|Pkwy|Square|Sq|Terrace|Highway|Hwy)\\b\\.?(?:,?\\s*(?:Suite|Ste\\.?|Floor|Fl\\.?|Room|Rm\\.?|Unit|#)\\s*[\\w-]+)?";
const EMAIL = new RegExp(EMAIL_SRC, "g");
const PHONE = new RegExp(PHONE_SRC, "gi");
const EXTENSION = new RegExp(EXTENSION_SRC, "gi");
const STREET = new RegExp(STREET_SRC, "g");
// A character any contact point needs: an "@", a digit, or the mark of a cut.
const CONTACT_POSSIBLE = /[@\d\u0000]/;
const MARK = "\u0000";
const TIDY_NEEDED = /[^\S ]| {2}| [,;:]|^[\s,;:|-]|[\s,;|-]$/;
const tidy = (s: string): string =>
  TIDY_NEEDED.test(s)
    ? s
        .replace(/\s+/g, " ")
        .replace(/\s+([,;:])/g, "$1")
        .replace(/^[\s,;:|-]+|[\s,;|-]+$/g, "")
        .trim()
    : s;

export interface Bare {
  readonly text: string;
  readonly parts: readonly string[];
  readonly removed: number;
}

/** A line with every contact point removed: its words closed up, the runs between removed points (a boundary no name
 *  runs across), and how many were removed. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and they are never published
export function withoutContacts(line: string): Bare {
  const raw = String(line);
  if (!CONTACT_POSSIBLE.test(raw)) {
    const text = tidy(raw);
    return { text, parts: text ? [text] : [], removed: 0 };
  }
  let cuts = 0;
  // Each recognizer is tested before it replaces, so a line it does not match is not copied; `lastIndex` is left at 0.
  const cutAll = (re: RegExp, s: string): string => {
    re.lastIndex = 0;
    if (!re.test(s)) {
      re.lastIndex = 0;
      return s;
    }
    re.lastIndex = 0;
    return s.replace(re, () => {
      cuts++;
      return MARK;
    });
  };
  let marked = raw;
  if (raw.includes("@")) marked = cutAll(EMAIL, marked);
  marked = cutAll(STREET, marked);
  marked = cutAll(PHONE, marked);
  marked = cutAll(EXTENSION, marked);
  if (!cuts && !raw.includes(MARK)) {
    const text = tidy(raw);
    return { text, parts: text ? [text] : [], removed: 0 };
  }
  return {
    text: tidy(marked.split(MARK).join(" ")),
    parts: marked.split(MARK).map(tidy).filter(Boolean),
    removed: cuts,
  };
}

/** Every distinct e-mail address of a text, lower-cased. */
export function emailsIn(text: string): string[] {
  return [...new Set((text.match(new RegExp(EMAIL_SRC, "g")) ?? []).map((s) => s.toLowerCase()))];
}

// ---- the jurisdiction's staff titles and roster words ----

/** The jurisdiction's staff-title patterns, each bounded inside prose and global. */
export function titlePatterns(jurisdiction: Jurisdiction): RegExp[] {
  return patterns(jurisdiction, "staff_titles", IN_PROSE, "g");
}

/** Every staff-title span of a string, in reading order, overlaps dropped (the earlier, then the longer, kept). */
export function titleSpans(titles: readonly RegExp[], s: string): Span[] {
  const found: Span[] = [];
  for (const re of titles) {
    re.lastIndex = 0;
    for (let m = re.exec(s); m !== null; m = re.exec(s)) {
      if (m[0].trim()) found.push({ text: m[0], index: m.index });
      if (m[0] === "") re.lastIndex += 1;
    }
    re.lastIndex = 0;
  }
  if (found.length < 2) return found;
  found.sort((a, b) => a.index - b.index || b.text.length - a.text.length);
  const out: Span[] = [];
  let end = -1;
  for (const h of found) {
    if (h.index < end) continue;
    out.push(h);
    end = h.index + h.text.length;
  }
  return out;
}

/** A string with the given spans removed, closed up. */
export function removeSpans(s: string, spans: readonly Span[]): string {
  let out = "";
  let pos = 0;
  for (const h of spans) {
    out += `${s.slice(pos, h.index)} `;
    pos = h.index + h.text.length;
  }
  return (out + s.slice(pos)).replace(/\s+/g, " ").trim();
}

export type DocKind = "roster" | "chart";
export interface SelfPattern {
  readonly re: RegExp;
  readonly kinds: readonly DocKind[];
}

/** The jurisdiction's self-naming patterns, each with the kind of document it names (both when it names none). */
export function rosterWordPatterns(jurisdiction: Jurisdiction): SelfPattern[] {
  const out: SelfPattern[] = [];
  for (const e of vocabulary(jurisdiction, "roster_words")) {
    const re = compile(e.pattern, IN_PROSE);
    if (!re) continue;
    out.push({ re, kinds: e.kind === "roster" || e.kind === "chart" ? [e.kind] : ["roster", "chart"] });
  }
  return out;
}

/** A self-naming line is a title, not a mention: at most this many words, longer than every measured self-naming
 *  line and shorter than the sentence that mentions a roster in prose. */
export const TITLE_WORDS = 8;

export interface Line {
  readonly text: string;
  readonly offset: number;
}
export interface SelfLine extends Line {
  readonly kinds: readonly DocKind[];
}

/** Calls `visit` for each non-empty line of a text, in order, holding one line at a time. */
export function eachLine(text: string, visit: (line: Line) => void): void {
  const raw = String(text ?? "");
  let pos = 0;
  while (pos <= raw.length) {
    let end = raw.indexOf("\n", pos);
    if (end < 0) end = raw.length;
    let part = raw.slice(pos, end);
    if (part.endsWith("\r")) part = part.slice(0, -1);
    const t = part.trim();
    if (t)
      visit({
        text: /[^\S ]| {2}/.test(t) ? t.replace(/\s+/g, " ") : t,
        offset: pos + part.length - part.trimStart().length,
      });
    pos = end + 1;
  }
}

/** The self-naming line a line is, with the kinds it names, or null. */
export function selfNamingLine(x: Line, self: readonly SelfPattern[]): SelfLine | null {
  if (countWords(x.text, TITLE_WORDS) > TITLE_WORDS) return null;
  const kinds = new Set<DocKind>();
  for (const p of self) if (hits(p.re, x.text)) for (const k of p.kinds) kinds.add(k);
  return kinds.size ? { ...x, kinds: [...kinds] } : null;
}

export function selfNamingLines(lines: readonly Line[], self: readonly SelfPattern[]): SelfLine[] {
  const out: SelfLine[] = [];
  if (!self.length) return out;
  for (const x of lines) {
    const s = selfNamingLine(x, self);
    if (s) out.push(s);
  }
  return out;
}

/** What a document's self-naming lines name it, for the kind asked: the lines naming it so, and whether it names
 *  itself only as the other kind. */
export function namedAs(selfLines: readonly SelfLine[], kind: DocKind): { as: SelfLine[]; onlyOther: boolean } {
  const as = selfLines.filter((x) => x.kinds.includes(kind));
  return { as, onlyOther: selfLines.length > 0 && !as.length };
}

// ---- dates ----

const MONTH =
  "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// A date in the forms a schedule prints: a month named with a day, or a three-part numeric date.
const DATE_IN_ROWS = `\\b${MONTH}\\.?\\s+\\d{1,2}\\b|\\b\\d{1,2}\\/\\d{1,2}\\/\\d{2,4}\\b`;
const FULL_DATE = new RegExp(
  `\\b(${MONTH})\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})\\b|\\b(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{2,4})\\b|\\b(${MONTH})\\.?,?\\s+(\\d{4})\\b`,
  "i",
);

/** How many dates a text's rows carry. */
export function datesIn(text: string): number {
  const re = new RegExp(DATE_IN_ROWS, "gi");
  let n = 0;
  while (re.exec(text)) n++;
  return n;
}

const pad = (n: string | number): string => String(n).padStart(2, "0");
const monthOf = (s: string): number => MONTHS.indexOf(s.slice(0, 3).toLowerCase()) + 1;

export interface Dated {
  readonly text: string;
  readonly date: string | null;
  readonly precision: "day" | "month" | null;
  readonly offset: number;
}

/** How the jurisdiction writes a numeric date: day before month, month before day, or year first, read from the
 *  runtime's own data for the locale the jurisdiction states; `null` where it states none or the runtime cannot say.
 *  Read per call, and from a fixed instant, never the clock. */
export type NumericOrder = "dmy" | "mdy" | "ymd";
export function numericOrder(j: Jurisdiction): NumericOrder | null {
  const loc = j?.view?.locale as unknown;
  const tag = loc && typeof loc === "object" ? (loc as { value?: unknown }).value : null;
  if (typeof tag !== "string" || !tag) return null;
  try {
    const parts = new Intl.DateTimeFormat(tag, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "UTC",
    }).formatToParts(new Date(Date.UTC(2001, 10, 22)));
    const order = parts
      .filter((x) => x.type === "day" || x.type === "month" || x.type === "year")
      .map((x) => x.type[0])
      .join("");
    return order === "dmy" || order === "mdy" || order === "ymd" ? order : null;
  } catch {
    return null;
  }
}

// A year, month and day that name a day of the calendar, as `YYYY-MM-DD`; null where they name none.
function calendarDay(y: number, m: number, d: number): string | null {
  if (!Number.isInteger(y) || m < 1 || m > 12 || d < 1) return null;
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] ?? 0;
  return d > days ? null : `${String(y).padStart(4, "0")}-${pad(m)}-${pad(d)}`;
}

/** The first date these lines state, as written. Its date is given only where it names a day or month of the
 *  calendar: a two-digit year is never expanded, a numeric date is read in the order the jurisdiction's locale writes
 *  one (none where the locale is not stated, or writes the year first), and a day that is not in its month gives
 *  none. */
export function statedDate(lines: readonly Line[], order: NumericOrder | null): Dated | null {
  for (const x of lines) {
    const m = FULL_DATE.exec(x.text);
    if (!m) continue;
    const text = m[0];
    const offset = x.offset + m.index;
    const day = (date: string | null): Dated => ({ text, date, precision: date ? "day" : null, offset });
    if (m[1] && m[2] && m[3]) return day(calendarDay(Number(m[3]), monthOf(m[1]), Number(m[2])));
    if (m[4] && m[5] && m[6]) {
      if (m[6].length !== 4 || (order !== "mdy" && order !== "dmy")) return day(null);
      const [mo, d] = order === "mdy" ? [m[4], m[5]] : [m[5], m[4]];
      return day(calendarDay(Number(m[6]), Number(mo), Number(d)));
    }
    if (m[7] && m[8]) return { text, date: `${m[8]}-${pad(monthOf(m[7]))}`, precision: "month", offset };
  }
  return null;
}

const LETTER = /\p{L}/u;
const lettersOf = (str: string, a: number, b: number): string =>
  str
    .slice(a, b)
    .replace(/[^\p{L}]/gu, "")
    .toLowerCase();
// Whether str[a, b) holds a letter, looked for in place.
function hasLetter(str: string, a: number, b: number): boolean {
  for (let i = a; i < b; i++) {
    const c = str.charCodeAt(i);
    if (c < 128) {
      if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) return true;
      continue;
    }
    const cp = str.codePointAt(i) ?? c;
    if (cp > 0xffff) i++;
    if (LETTER.test(String.fromCodePoint(cp))) return true;
  }
  return false;
}

/** Whether a short line is a unit's label: its last word, or its first before "of", a kind of unit. Its words are
 *  counted in place, so the common line costs no copy. */
export function isUnitLine(s: string): boolean {
  const str = String(s);
  let n = 0;
  let first = "";
  let second = "";
  let lastA = 0;
  let lastB = 0;
  let i = 0;
  while (i < str.length) {
    while (i < str.length && isSpaceCode(str.charCodeAt(i))) i++;
    const a = i;
    while (i < str.length && !isSpaceCode(str.charCodeAt(i))) i++;
    if (i === a) break;
    if (!hasLetter(str, a, i)) continue;
    if (++n > TITLE_WORDS) return false;
    if (n === 1) first = lettersOf(str, a, i);
    else if (n === 2) second = lettersOf(str, a, i);
    lastA = a;
    lastB = i;
  }
  if (!n) return false;
  if (UNIT_WORDS.has(lettersOf(str, lastA, lastB))) return true;
  return n >= 3 && UNIT_WORDS.has(first) && second === "of";
}

export const wordCount = (s: string): number => countWords(String(s));
