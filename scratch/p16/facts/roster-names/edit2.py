import re
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
a0=open('src/roster/lines.ts').read()
i=a0.index("/** The opening of a string that may be a name printed surname first"); k=a0.index("/** The name printed surname first that a comma or semicolon sets off")
new='''/** The opening of a string that may be a name printed surname first, "Birch, Bo A.": where it ends, and the string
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
  const surname = m[1].split(/\\s+/);
  const given = m[2].split(/\\s+/);
  const isPhrase = (w: string): boolean => phraseWord(rw, w) && !INITIAL.test(w);
  const isPhraseSurname = surname.some((w) => phraseWord(rw, w));
  const stop = given.findIndex(isPhrase);
  if (isPhraseSurname || stop === 0) {
    const [word, rest] = isPhraseSurname ? [surname, given] : [given.slice(0, 1), given.slice(1)];
    const isTaken = word.length === 1 && isAlsoName(rw, word[0] ?? "") && !(isPhraseSurname && stop === 0);
    if (!isTaken || rest.some(isPhrase) || !/^\\s*(?:$|[,;(–—-])/.test(s.slice(m[0].length))) return null;
  } else if (stop > 0) {
    // The opening ends before its first phrase word, as a name does.
    const kept = new RegExp(`^(?:\\\\S+\\\\s+){${stop}}`).exec(m[2])?.[0].trimEnd() ?? "";
    return { end: m[0].lastIndexOf(m[2]) + kept.length, whole: null };
  }
  return { end: m[0].length, whole: /^[\\s,;]*$/.test(s.slice(m[0].length)) ? m[0] : null };
}

/** Whether a mark sets off what follows the first `end` characters of a string, and no "and" goes on with a list. */
export const isSetOff = (rw: RosterWords, s: string, end: number): boolean => {
  const mark = /^\\s*(?:[,;(]|[–—-]\\s)\\s*/.exec(s.slice(end));
  return !!mark && !rw.conjunction(firstWord(s.slice(end + mark[0].length)).toLowerCase());
};

/** The words after a name-shaped span and a comma, where they end the string and may be given names, so that the span
 *  may be a surname of several words, "Van Dyke, Dick"; or null. */
export function givenAfterLongSurname(rw: RosterWords, s: string): string[] | null {
  const surname = leadingName(rw, s);
  const rest = surname ? s.slice(surname.length) : "";
  const given = rw.givenAfter.exec(rest)?.[1]?.split(/\\s+/);
  if (!given || hasNameSpan(rw, rest)) return null;
  return given.some((w) => phraseWord(rw, w) && !INITIAL.test(w) && !isAlsoName(rw, w)) ? null : given;
}

// Letters after a name, "Randy Mach, PE": two capitals, or more without a vowel. Measured on the charts: 13 such lines,
// and none whose given name stands in capitals after a surname that doesn't. Any other word in capitals may be a name.
const CREDENTIAL = /^(?:\\p{Lu}{2}|[B-DF-HJ-NP-TV-XZ]{3,})$/u;

/** Whether a string opening with a name-shaped span may be a surname of several words and its given names, as well as a
 *  name and a word about its bearer. */
export const mayBeLongSurname = (rw: RosterWords, s: string): boolean =>
  !!givenAfterLongSurname(rw, s)?.some((w) => !CREDENTIAL.test(w));

/** Whether a string is one name printed surname first, or opens with one that a mark sets off, and is no unit's label:
 *  a person's line, which names no organization. */
export function isSurnameFirstLine(rw: RosterWords, s: string): boolean {
  if (isUnitLine(rw, s)) return false;
  const opening = surnameFirst(rw, s);
  return opening ? !!opening.whole || isSetOff(rw, s, opening.end) : !!givenAfterLongSurname(rw, s);
}

'''
open('src/roster/lines.ts','w').write(a0[:i]+new+a0[k:])
sub('src/roster/lines.ts',[
('''  /** Whether a word, lower-cased, names a kind of unit. */
''','''  /** Whether a phrase word, cleaned and lower-cased, is a name too: a month's, or a function word's but "and". */
  readonly alsoName: (w: string) => boolean;
  /** Whether a word, lower-cased, joins the parts of a list. */
  readonly conjunction: (w: string) => boolean;
  /** Whether a word, lower-cased, names a kind of unit. */
'''),
('''  /** What may follow a name-shaped surname to the end of a string: a comma and one given name, with its initials. */
  readonly oneGivenAfter: RegExp;
''','''  /** What may follow a name-shaped surname to the end of a string: a comma and up to three given names. */
  readonly givenAfter: RegExp;
'''),
('''  readonly street: RegExp;
''','''  readonly street: RegExp;
  readonly looseStreet: RegExp;
  readonly looseUnit: RegExp;
'''),
('''so
  // a word may stand in capitals or have a capital after an apostrophe, and an initial may lack its full stop.
  const LOOSE = `${L}[''','''so
  // a word may stand in capitals, have a capital after an apostrophe or a small particle joined before it, "al-Rashid",
  // and an initial may lack its full stop.
  const LOOSE = `(?:\\\\p{Ll}{1,3}[-'’])?${L}['''),
('''  const MONTH = `(?:''','''  // A street with none of those words, "1234 Broadway, Apt 5": a number that opens the line or follows a mark, or one of
  // four digits or more that is no year, and up to four capitalized words that end there.
  const UNIT_SRC = `${languagePiece(j, "address_unit_words")}\\\\s*#?[\\\\w-]*\\\\d[\\\\w-]*`;
  const LOOSE_STREET_SRC = `(?:(?:^|(?<=[,;:(]\\\\s*))\\\\d{1,6}|(?<=\\\\s)(?!(?:19|20)\\\\d\\\\d\\\\b)\\\\d{4,6})[A-Za-z]?(?:\\\\s+\\\\d\\\\/\\\\d)?(?:\\\\s+(?:${L}[\\\\p{L}'’.-]*|\\\\d{1,3}(?:st|nd|rd|th))){1,4}?(?:,?\\\\s*${UNIT_SRC})?(?=\\\\s*(?:$|[,;()]))`;
  const MONTH = `(?:'''),
('''  return {
    phraseWord:''','''  const conjunction = wordTest(j, ["conjunctions"]);
  const alsoName = wordTest(j, ["months", "sentence_words"]);
  return {
    alsoName: (w) => alsoName(w) && !conjunction(w),
    conjunction,
    phraseWord:'''),
('''    oneGivenAfter: new RegExp(`^\\\\s*,\\\\s*(${GIVEN})(?:\\\\s+${L}\\\\.?)*${SUFFIX}?[\\\\s,;]*$`, "u"),
''','''    givenAfter: new RegExp(`^\\\\s*,\\\\s*(${GIVEN}(?:\\\\s+${GIVEN}){0,2})${SUFFIX}?[\\\\s,;]*$`, "u"),
'''),
('''    street: new RegExp(STREET_SRC, "g"),
''','''    street: new RegExp(STREET_SRC, "g"),
    looseStreet: new RegExp(LOOSE_STREET_SRC, "gu"),
    looseUnit: new RegExp(`^${UNIT_SRC}$`, "i"),
'''),
('''const phraseWord = (rw: RosterWords, w: string): boolean => rw.phraseWord(w.replace(/["“”.,]+/g, "").toLowerCase());

// An initial after a name's first word is never the article or pronoun it is spelled as.
''','''const cleaned = (w: string): string => w.replace(/["“”.,]+/g, "").toLowerCase();
const phraseWord = (rw: RosterWords, w: string): boolean => rw.phraseWord(cleaned(w));
const isAlsoName = (rw: RosterWords, w: string): boolean => rw.alsoName(cleaned(w));

// An initial after a name's first word, or after its comma, is never the article or pronoun it is spelled as.
'''),
('''/** Every distinct e-mail address of a text''','''// Seven digits or more, with the marks a telephone number is written with; dates and years are written so too.
const LONG_NUMBER = /(?<![\\p{L}\\d.,$])\\+?\\(?\\d(?:[\\s()/–-]{0,2}\\d){6,}(?!\\d|[.,]\\d|\\p{L})/gu;
const YEARS = /^(?=.*\\b(?:19|20)\\d\\d\\b)(?:\\d{1,2}|(?:19|20)\\d\\d)(?:[\\s/–-]+(?:\\d{1,2}|(?:19|20)\\d\\d))*$/;

/** A line whose words are kept, without any number long enough to be a telephone's in any plan. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const withoutLongNumbers = (line: string): string =>
  /\\d{2}/.test(line) ? line.replace(LONG_NUMBER, (n) => (YEARS.test(n) ? n : MARK)) : line;

/** A line kept as it is printed, without what may be a house number and street that no word of a street shows, "1234
 *  Broadway, Apt 5". One in which a staff title stands is none. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function withoutLooseStreets(rw: RosterWords, titles: readonly RegExp[], line: string): string {
  const out = /\\d/.test(line)
    ? line.replace(rw.looseStreet, (m) => (titleSpans(titles, m).length ? m : " "))
    : line;
  return tidy(out.replace(/([,;])(?:\\s*[,;])+/g, "$1"));
}

/** What is told of a line that gave nothing else: its words without a street, or null where the line opens with what
 *  may be a house number or is an apartment's, and so may be an address. A number of three digits or fewer is a row's as
 *  soon as a house's: it is left out, and the words are told. */
export function tellable(rw: RosterWords, titles: readonly RegExp[], line: string): string | null {
  if (rw.looseUnit.test(line)) return null;
  const words = line.replace(/^\\d{1,3}[.)]?\\s+(?=\\p{Lu})/u, "");
  const opens = /^\\d/.test(line) && !isUnitLine(rw, line) && withoutLooseStreets(rw, titles, line) !== tidy(line);
  const isUnitNumbered = [...line.matchAll(rw.looseStreet)].some((m) => m.index === 0 && /\\d[\\w-]*$/.test(m[0]));
  if (opens && (words === line || isUnitNumbered)) return null;
  return withoutLooseStreets(rw, titles, opens ? words : line);
}

/** Every distinct e-mail address of a text'''),
])
