// The line-level reading the roster and chart readers share: what a name looks like, which contact points a line
// carries (so that they are left unread), which of the jurisdiction's staff titles it prints, and its stated dates.
//
// What stays in code: the shape of a personal name in Latin script, of an e-mail address and a phone number. The words
// are the jurisdiction's language's (`RosterWords`, read once per reading): the particles and suffixes a name may hold,
// the words that make a capitalized phrase not a name (function words, kinds of unit, the words of a schedule and of a
// blank form, month and weekday names), the words that name a kind of unit, a street address's words, an extension's,
// and the month names a date is written with. A jurisdiction whose language is not named reads no name, no address
// and no date written in words. A span here is only name-shaped: a name in a script without case, a one-word name and
// a name in capitals are not seen, and a two-to-four-word capitalized phrase that is not a person's name is; so
// nothing built on a span asserts that it is a person.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { type ContactFinder, contactFinder, type LanguageWordKind } from "@civicsmith/found-jurisdictions";
import { compile, hits, IN_PROSE, languageEntries, languagePiece, patterns, vocabulary } from "../shared.ts";

// A word list of the language as a test of one word: plain words looked up in a set (so the common word costs no
// pattern), any other entry as a pattern matching the whole word, case aside.
const META = /[\\^$.|?*+()[\]{}]/;
function wordTest(j: Jurisdiction, kinds: readonly LanguageWordKind[]): (w: string) => boolean {
  const plain = new Set<string>();
  const other: string[] = [];
  for (const kind of kinds)
    for (const e of languageEntries(j, kind)) {
      if (META.test(e.pattern.re)) other.push(e.pattern.re);
      else plain.add(e.pattern.re.toLowerCase());
    }
  const re = other.length ? compile({ re: other.map((x) => `(?:${x})`).join("|") }, (x) => `^(?:${x})$`, "iu") : null;
  return (w) => plain.has(w) || (!!re && re.test(w));
}

/** The words of the jurisdiction's language a roster or chart is read by, taken once per reading. */
export interface RosterWords {
  /** Whether a word, cleaned and lower-cased, makes a span a phrase rather than a name. */
  readonly phraseWord: (w: string) => boolean;
  /** Whether a phrase word, cleaned and lower-cased, is a name too: a month's, or a function word's but "and". */
  readonly alsoName: (w: string) => boolean;
  /** Whether a word, lower-cased, joins the parts of a list. */
  readonly conjunction: (w: string) => boolean;
  /** Whether a word, lower-cased, names a kind of unit. */
  readonly unitWord: (w: string) => boolean;
  /** Whether a word, lower-cased, joins a unit's kind to what it is of. */
  readonly unitJoin: (w: string) => boolean;
  /** A generational suffix as a whole word. */
  readonly suffix: RegExp;
  readonly nameAt: RegExp;
  readonly nameWhole: RegExp;
  /** Global, so its `lastIndex` is set to 0 before each use and left at 0 after. */
  readonly nameAll: RegExp;
  /** The opening of a line that may be a name printed surname first: the words before its comma, then those after. */
  readonly surnameFirstAt: RegExp;
  /** What may follow a name-shaped surname to the end of a string: a comma and up to three given names. */
  readonly givenAfter: RegExp;
  readonly contacts: ContactFinder;
  readonly street: RegExp;
  readonly looseStreet: RegExp;
  readonly looseUnit: RegExp;
  readonly phone: RegExp;
  readonly extension: RegExp;
  readonly datesInRows: string;
  readonly fullDate: RegExp;
  readonly monthOf: (name: string) => number;
}

const L = "\\p{Lu}";
const l = "\\p{Ll}";
// One word of a name: a capitalized word (hyphens and apostrophes inside it, internal capitals as in "McDonald"), or
// an initial; a particle may sit between words.
const WORD = `(?:${L}${l}+(?:${L}${l}+)*(?:[-'’]${L}?${l}+)*|${L}\\.)`;
const NICK = `(?:["“][\\p{L}]+["”])`;

/** The roster words of the jurisdiction's language. */
export function rosterWords(j: Jurisdiction): RosterWords {
  const PARTICLE = languagePiece(j, "name_particles");
  const suffixes = languagePiece(j, "name_suffixes");
  const SUFFIX = `(?:,?\\s+${suffixes})`;
  // A suffix is never taken for one more word of the name, which would leave its full stop behind.
  const NEXT = `(?!${suffixes}(?![\\p{L}\\p{N}]))${WORD}`;
  // Two to four name words, optionally one quoted nickname and one generational suffix.
  const NAME_SRC = `${WORD}(?:\\s+(?:${PARTICLE}\\s+)?(?:${NICK}\\s+)?${NEXT}){1,3}${SUFFIX}?`;
  // A name printed surname first: up to three words, a comma, and up to three more. A comma is the mark it goes by, so
  // a word may stand in capitals, have a capital after an apostrophe or a small particle joined before it, "al-Rashid",
  // and an initial may lack its full stop.
  const LOOSE = `(?:\\p{Ll}{1,3}[-'’])?${L}[\\p{L}'’-]*\\.?`;
  const GIVEN = `(?!${suffixes}(?![\\p{L}\\p{N}]))${LOOSE}`;
  const PARTICLES = `(?:${PARTICLE}\\s+){0,2}`;
  const SURNAME_FIRST_SRC = `(${PARTICLES}${LOOSE}(?:\\s+${PARTICLES}${LOOSE}){0,2}?)${SUFFIX}?\\s*,\\s*(${GIVEN}(?:\\s+${PARTICLES}(?:${NICK}\\s+)?${GIVEN}){0,2}(?:\\s+${NICK})?)${SUFFIX}?`;
  const ext = languagePiece(j, "extension_words");
  // A phone number in any numbering plan: one written with its country code (`+` and groups of digits), or a local
  // number of three digits and four, by a separator or a space, with its area code before it in parentheses or as
  // three digits; an extension after it in the language's words.
  const PHONE_SRC = `(?:\\+\\d{1,3}(?:[\\s.-]?\\(?\\d{1,5}\\)?){1,6}(?!\\d)|(?:\\(\\d{3}\\)\\s?|\\b\\d{3}[-.\\s])?\\b\\d{3}[-.\\s]\\d{4}\\b)(?:\\s*${ext}\\s*\\d{1,6})?`;
  const EXTENSION_SRC = `\\b${ext}\\s*\\d{3,6}\\b`;
  // A street address: a number, up to four capitalized words, a street word, and a suite, floor or room.
  const STREET_SRC = `\\b\\d{1,6}\\s+(?:[NSEW]\\.?\\s+)?(?:[A-Z0-9][\\w'.-]*\\s+){0,4}${languagePiece(j, "street_words")}\\b\\.?(?:,?\\s*${languagePiece(j, "address_unit_words")}\\s*[\\w-]+)?`;
  // A street with none of those words, "1234 Broadway, Apt 5": a number that opens the line or follows a mark, or one of
  // four digits or more that is no year, and up to four capitalized words that end there.
  const UNIT_SRC = `${languagePiece(j, "address_unit_words")}\\s*#?[\\w-]*\\d[\\w-]*`;
  const LOOSE_STREET_SRC = `(?:(?:^|(?<=[,;:(]\\s*))\\d{1,6}|(?<=\\s)(?!(?:19|20)\\d\\d\\b)\\d{4,6})[A-Za-z]?(?:\\s+\\d\\/\\d)?(?:\\s+(?:${L}[\\p{L}'’.-]*|\\d{1,3}(?:st|nd|rd|th))){1,4}?(?:,?\\s*${UNIT_SRC})?(?=\\s*(?:$|[,;()]))`;
  const MONTH = `(?:${languagePiece(j, "months")}|${languagePiece(j, "month_abbreviations")})`;
  const months = [...languageEntries(j, "months"), ...languageEntries(j, "month_abbreviations")].map((e) => ({
    re: compile(e.pattern, (x) => `^(?:${x})$`, "i"),
    value: e.value,
  }));
  const conjunction = wordTest(j, ["conjunctions"]);
  const alsoName = wordTest(j, ["months", "sentence_words"]);
  return {
    alsoName: (w) => alsoName(w) && !conjunction(w),
    conjunction,
    phraseWord: wordTest(j, ["not_name_words", "months", "weekdays"]),
    unitWord: wordTest(j, ["unit_words"]),
    unitJoin: wordTest(j, ["unit_joiners"]),
    suffix: new RegExp(`^${languagePiece(j, "name_suffixes")},?$`),
    nameAt: new RegExp(`^(?:${NAME_SRC})`, "u"),
    nameWhole: new RegExp(`^(?:${NAME_SRC})$`, "u"),
    nameAll: new RegExp(`(?<![\\p{L}\\p{N}])${NAME_SRC}(?![\\p{L}\\p{N}])`, "gu"),
    surnameFirstAt: new RegExp(`^(?:${SURNAME_FIRST_SRC})(?![\\p{L}\\p{N}])`, "u"),
    givenAfter: new RegExp(`^\\s*,\\s*(${GIVEN}(?:\\s+${GIVEN}){0,2})${SUFFIX}?[\\s,;]*$`, "u"),
    contacts: contactFinder(j.view),
    street: new RegExp(STREET_SRC, "g"),
    looseStreet: new RegExp(LOOSE_STREET_SRC, "gu"),
    looseUnit: new RegExp(`^${UNIT_SRC}$`, "i"),
    phone: new RegExp(PHONE_SRC, "gi"),
    extension: new RegExp(EXTENSION_SRC, "gi"),
    // A date in the forms a schedule prints: a month named with a day, or a three-part numeric date.
    datesInRows: `\\b${MONTH}\\.?\\s+\\d{1,2}\\b|\\b\\d{1,2}\\/\\d{1,2}\\/\\d{2,4}\\b`,
    fullDate: new RegExp(
      `\\b(${MONTH})\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})\\b|\\b(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{2,4})\\b|\\b(${MONTH})\\.?,?\\s+(\\d{4})\\b`,
      "i",
    ),
    monthOf: (name) => {
      const m = months.find((x) => x.re?.test(name));
      return m && typeof m.value === "number" ? m.value : 0;
    },
  };
}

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

const cleaned = (w: string): string => w.replace(/["“”.,]+/g, "").toLowerCase();
const phraseWord = (rw: RosterWords, w: string): boolean => rw.phraseWord(cleaned(w));
const isAlsoName = (rw: RosterWords, w: string): boolean => rw.alsoName(cleaned(w));

// An initial after a name's first word, or after its comma, is never the article or pronoun it is spelled as.
const INITIAL = /^\p{Lu}\.?$/u;

// A name ends where a phrase word begins: a run is cut at its first phrase word, and what is left is a name only while
// it keeps two name words. A span is never shortened from its front, which would choose a name inside a phrase.
function cut(rw: RosterWords, run: string): string | null {
  let end = 0;
  let n = 0;
  let pos = 0;
  while (pos < run.length) {
    let to = pos;
    while (to < run.length && !isSpaceCode(run.charCodeAt(to))) to++;
    const w = run.slice(pos, to);
    if (phraseWord(rw, w) && !(pos > 0 && INITIAL.test(w))) break;
    end = to;
    if (!/^["“]/.test(w) && !rw.suffix.test(w) && !/^\p{Ll}/u.test(w)) n++;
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
export function nameSpans(rw: RosterWords, s: string): Span[] {
  const out: Span[] = [];
  const re = rw.nameAll;
  re.lastIndex = 0;
  for (let m = re.exec(s); m !== null; m = re.exec(s)) {
    if (phraseWord(rw, firstWord(m[0]))) continue;
    const t = cut(rw, m[0]);
    if (t) out.push({ text: t, index: m.index });
  }
  re.lastIndex = 0;
  return out;
}

/** Whether the string holds a name-shaped span. */
export function hasNameSpan(rw: RosterWords, s: string): boolean {
  const re = rw.nameAll;
  re.lastIndex = 0;
  let found = false;
  for (let m = re.exec(s); !found && m !== null; m = re.exec(s))
    found = !phraseWord(rw, firstWord(m[0])) && cut(rw, m[0]) !== null;
  re.lastIndex = 0;
  return found;
}

/** The one name-shaped span a whole string is, trimmed and without the comma or semicolon that set off what stood after
 *  it, or null. A comma inside the name, before its suffix, stays. */
export function wholeName(rw: RosterWords, s: string): string | null {
  const t = String(s)
    .trim()
    .replace(/[,;]+$/, "")
    .trim();
  return !!t && rw.nameWhole.test(t) && cut(rw, t) === t ? t : null;
}

/** Whether the whole string is one name-shaped span, as `wholeName` reads it. */
export const isName = (rw: RosterWords, s: string): boolean => wholeName(rw, s) !== null;

/** The leading name-shaped span of a string, or null. */
export function leadingName(rw: RosterWords, s: string): string | null {
  const m = rw.nameAt.exec(String(s).trim());
  return m && !phraseWord(rw, firstWord(m[0])) ? cut(rw, m[0]) : null;
}

/** The opening of a string that may be a name printed surname first, "Birch, Bo A.": where it ends, and the string
 *  itself, as `wholeName` trims it, where it is that and no more. The same shape is two units, a place or two people by
 *  one name each, so nothing here says that it is a name. Null where the string opens with a name printed the other
 *  way, or a phrase word stands on either side of the comma; but a word that is a name too, as "June" or "Will", is
 *  taken for one where nothing, or a mark, follows the whole. */
export function surnameFirst(
  rw: RosterWords,
  s: string,
): { readonly end: number; readonly whole: string | null } | null {
  if (!s.includes(",")) return null;
  const m = rw.surnameFirstAt.exec(s);
  if (!m?.[1] || !m[2] || leadingName(rw, s)) return null;
  const surname = m[1].split(/\s+/);
  const given = m[2].split(/\s+/);
  const isPhrase = (w: string): boolean => phraseWord(rw, w) && !INITIAL.test(w);
  const isPhraseSurname = surname.some((w) => phraseWord(rw, w));
  const stop = given.findIndex(isPhrase);
  if (isPhraseSurname || stop === 0) {
    const [word, rest] = isPhraseSurname ? [surname, given] : [given.slice(0, 1), given.slice(1)];
    const isTaken = word.length === 1 && isAlsoName(rw, word[0] ?? "") && !(isPhraseSurname && stop === 0);
    if (!isTaken || rest.some(isPhrase) || !/^\s*(?:$|[,;(–—-])/.test(s.slice(m[0].length))) return null;
  } else if (stop > 0) {
    // The opening ends before its first phrase word, as a name does.
    const kept = new RegExp(`^(?:\\S+\\s+){${stop}}`).exec(m[2])?.[0].trimEnd() ?? "";
    return { end: m[0].lastIndexOf(m[2]) + kept.length, whole: null };
  }
  return { end: m[0].length, whole: /^[\s,;]*$/.test(s.slice(m[0].length)) ? m[0] : null };
}

/** Whether a mark sets off what follows the first `end` characters of a string, and no "and" goes on with a list. */
export const isSetOff = (rw: RosterWords, s: string, end: number): boolean => {
  const mark = /^\s*(?:[,;(]|[–—-]\s)\s*/.exec(s.slice(end));
  return !!mark && !rw.conjunction(firstWord(s.slice(end + mark[0].length)).toLowerCase());
};

/** The words after a name-shaped span and a comma, where they end the string and may be given names, so that the span
 *  may be a surname of several words, "Van Dyke, Dick"; or null. */
export function givenAfterLongSurname(rw: RosterWords, s: string): string[] | null {
  const surname = leadingName(rw, s);
  const rest = surname ? s.slice(surname.length) : "";
  const given = rw.givenAfter.exec(rest)?.[1]?.split(/\s+/);
  if (!given || hasNameSpan(rw, rest)) return null;
  return given.some((w) => phraseWord(rw, w) && !INITIAL.test(w) && !isAlsoName(rw, w)) ? null : given;
}

// Letters after a name, "Randy Mach, PE": two capitals, more without a vowel, or a word ending in a capital after a small
// letter, "PhD". Measured on the charts: 13 such lines, and none whose given name stands in capitals after a surname that
// doesn't. Any other word in capitals may be a name.
const CREDENTIAL = /^(?:\p{Lu}{2}|[B-DF-HJ-NP-TV-XZ]{3,}|\p{Lu}\p{L}*\p{Ll}\p{Lu})$/u;

/** Whether a string opening with a name-shaped span may be a surname of several words and its given names, as well as a
 *  name and a word about its bearer. */
export const mayBeLongSurname = (rw: RosterWords, s: string): boolean =>
  !!givenAfterLongSurname(rw, s)?.some((w) => !CREDENTIAL.test(w));

/** Whether a string may be one name printed surname first, or open with one that a mark sets off: a person's line,
 *  which names no organization, as "Parks, Recreation Commission" does. */
export function isSurnameFirstLine(rw: RosterWords, s: string): boolean {
  const opening = surnameFirst(rw, s);
  return opening ? !!opening.whole || isSetOff(rw, s, opening.end) : !!givenAfterLongSurname(rw, s);
}

/** The name printed surname first that a comma or semicolon sets off from the staff titles ending a string, as it is
 *  printed, or null. Without that mark, "Planning, Finance Director", the title may belong to the last words alone. */
export function surnameFirstBeforeTitle(rw: RosterWords, s: string, titles: readonly Span[]): string | null {
  const first = titles[0];
  if (
    !first ||
    removeSpans(
      s.slice(first.index),
      titles.map((h) => ({ ...h, index: h.index - first.index })),
    )
  )
    return null;
  const head = s.slice(0, first.index).trim();
  return /[,;]$/.test(head) ? (surnameFirst(rw, head)?.whole ?? null) : null;
}

/** Whether one word, no kind of unit, and a comma open a string: a surname, though of a form or a sense that
 *  `surnameFirst` doesn't take for one, as "Page, Jimmy". */
export const isWordSetBefore = (rw: RosterWords, s: string): boolean => {
  const word = /^([\p{L}'’-]+)\s*,/u.exec(s)?.[1];
  return !!word && !rw.unitWord(word.toLowerCase());
};

/** What stands beside a string's staff titles, from its first letter on. */
export const besideTitles = (s: string, titles: readonly Span[]): string =>
  removeSpans(s, titles).replace(/^[^\p{L}]+/u, "");

// ---- contact points: found so that they are left unread, never kept ----

export const EMAIL_SRC = "\\b[A-Za-z0-9][A-Za-z0-9._%+-]*@(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}\\b";
const EMAIL = new RegExp(EMAIL_SRC, "g");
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
 *  runs across), and how many were removed. Of a line whose words are kept, not only counted, every telephone number
 *  and street address the view's finder knows is removed too. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function withoutContacts(rw: RosterWords, line: string, isKept = false): Bare {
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
  if (isKept) {
    let words = "";
    let at = 0;
    for (const { from, to } of rw.contacts.in(marked)) {
      cuts++;
      words += marked.slice(at, from) + MARK;
      at = to;
    }
    marked = words + marked.slice(at);
  }
  marked = cutAll(rw.street, marked);
  marked = cutAll(rw.phone, marked);
  marked = cutAll(rw.extension, marked);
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

// Seven digits or more, with the marks a telephone number is written with. Years and dates are written so too, and so is
// a number before a term's two years, "Local 107 17-19".
const LONG_NUMBER = /(?<![\p{L}\d.,$/])\+?\(?\d(?:[\s()–-]{0,2}\d){6,}(?!\d|[.,]\d|\p{L})/gu;
const YEARS = /^(?=.*\b(?:19|20)\d\d\b)(?:\d{1,2}|(?:19|20)\d\d)(?:[\s–-]+(?:\d{1,2}|(?:19|20)\d\d))*$|\s\d\d[–-]\d\d$/;

/** A line whose words are kept, without any number long enough to be a telephone's in any plan. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const withoutLongNumbers = (line: string): string =>
  /\d{2}/.test(line) ? line.replace(LONG_NUMBER, (n) => (YEARS.test(n) ? n : MARK)) : line;

/** A line kept as it is printed, without what may be a house number and street that no word of a street shows, "Birch,
 *  Bo, 1234 Broadway, Apt 5". A number that opens the line may be a row's, and one before a staff title a post's. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function withoutLooseStreets(rw: RosterWords, titles: readonly RegExp[], line: string): string {
  if (!/\d/.test(line)) return line;
  const out = line.replace(rw.looseStreet, (m, ...rest) =>
    rest.includes(0) || titleSpans(titles, m).length ? m : " ",
  );
  return tidy(out.replace(/([,;])(?:\s*[,;])+/g, "$1"));
}

/** What is told of a line that gave nothing else: its words without a street, or null where it may be an address: it is
 *  an apartment's number, or opens with a number and words that may be a street. A number of three digits or fewer is a
 *  row's as soon as a house's, so where no apartment follows it is left out and the words are told. */
export function tellable(rw: RosterWords, titles: readonly RegExp[], line: string): string | null {
  if (rw.looseUnit.test(line)) return null;
  const street = /^\d/.test(line) && !isUnitLine(rw, line) ? new RegExp(rw.looseStreet, "u").exec(line) : null;
  if (street?.index !== 0) return withoutLooseStreets(rw, titles, line) || null;
  const words = line.replace(/^\d{1,3}\s+/, "");
  if (words === line || /\s\S*\d\S*$/.test(street[0])) return null;
  return withoutLooseStreets(rw, titles, words) || null;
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

/** How many dates a text's rows carry. */
export function datesIn(rw: RosterWords, text: string): number {
  const re = new RegExp(rw.datesInRows, "gi");
  let n = 0;
  while (re.exec(text)) n++;
  return n;
}

const pad = (n: string | number): string => String(n).padStart(2, "0");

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
export function statedDate(rw: RosterWords, lines: readonly Line[], order: NumericOrder | null): Dated | null {
  const monthOf = rw.monthOf;
  for (const x of lines) {
    const m = rw.fullDate.exec(x.text);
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

/** Whether a short line is a unit's label: its last word, or its first before a joining word ("of"), a kind of unit.
 *  Its words are counted in place, so the common line costs no copy. */
export function isUnitLine(rw: RosterWords, s: string): boolean {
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
  if (rw.unitWord(lettersOf(str, lastA, lastB))) return true;
  return n >= 3 && rw.unitWord(first) && rw.unitJoin(second);
}

export const wordCount = (s: string): number => countWords(String(s));
