import re,sys
def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/roster/lines.ts',[
("""a capitals are not seen""","""""") if False else ("""  readonly contacts: ContactFinder;
  readonly street: RegExp;""","""  /** The opening of a line that may be a name printed surname first: the words before its comma, then those after. */
  readonly surnameFirstAt: RegExp;
  readonly contacts: ContactFinder;
  readonly street: RegExp;"""),
("""  const ext = languagePiece(j, "extension_words");
""","""  // A name printed surname first: up to three words, a comma, and up to three more. A comma is the mark it goes by, so
  // a word may stand in capitals or have a capital after an apostrophe, and an initial may lack its full stop.
  const LOOSE = `${L}[\\\\p{L}'’-]*\\\\.?`;
  const GIVEN = `(?!${suffixes}(?![\\\\p{L}\\\\p{N}]))${LOOSE}`;
  const PARTICLES = `(?:${PARTICLE}\\\\s+){0,2}`;
  const SURNAME_FIRST_SRC = `(${PARTICLES}${LOOSE}(?:\\\\s+${PARTICLES}${LOOSE}){0,2}?)${SUFFIX}?\\\\s*,\\\\s*(${GIVEN}(?:\\\\s+${PARTICLES}(?:${NICK}\\\\s+)?${GIVEN}){0,2}(?:\\\\s+${NICK})?)${SUFFIX}?`;
  const ext = languagePiece(j, "extension_words");
"""),
("""    contacts: contactFinder(j.view),
""","""    surnameFirstAt: new RegExp(`^(?:${SURNAME_FIRST_SRC})(?![\\\\p{L}\\\\p{N}])`, "u"),
    contacts: contactFinder(j.view),
"""),
("""// A name ends where a phrase word begins""","""// An initial after a name's first word is never the article or pronoun it is spelled as.
const INITIAL = /^\\p{Lu}\\.?$/u;

// A name ends where a phrase word begins"""),
("""    if (phraseWord(rw, w)) break;
""","""    if (phraseWord(rw, w) && !(pos > 0 && INITIAL.test(w))) break;
"""),
("""// ---- contact points: found""","""/** The opening of a string that may be a name printed surname first, "Birch, Bo A.": where it ends, and the string
 *  itself, as `wholeName` trims it, where it is that and no more. The same shape is two units, a place or two people by
 *  one name each, so nothing here says that it is a name. Null where the string opens with a name printed the other
 *  way, or a phrase word stands on either side of the comma. */
export function surnameFirst(rw: RosterWords, s: string): { readonly end: number; readonly whole: string | null } | null {
  if (!s.includes(",")) return null;
  const m = rw.surnameFirstAt.exec(s);
  if (!m?.[1] || !m[2] || leadingName(rw, s)) return null;
  if (m[1].split(/\\s+/).some((w) => phraseWord(rw, w))) return null;
  const given = m[2].split(/\\s+/);
  const stop = given.findIndex((w, i) => phraseWord(rw, w) && !(i > 0 && INITIAL.test(w)));
  if (stop === 0) return null;
  const isWhole = stop < 0 && /^[\\s,;]*$/.test(s.slice(m[0].length));
  return { end: m[0].length, whole: isWhole ? m[0] : null };
}

/** The name printed surname first that a comma or semicolon sets off from the staff titles ending a string, as it is
 *  printed, or null. Without that mark, "Planning, Finance Director", the title may belong to the last words alone. */
export function surnameFirstBeforeTitle(rw: RosterWords, s: string, titles: readonly Span[]): string | null {
  const first = titles[0];
  if (!first || removeSpans(s.slice(first.index), titles.map((h) => ({ ...h, index: h.index - first.index })))) return null;
  const head = s.slice(0, first.index).trim();
  return /[,;]$/.test(head) ? (surnameFirst(rw, head)?.whole ?? null) : null;
}

/** What stands beside a string's staff titles, without the marks that set it off from one before it. */
export const besideTitles = (s: string, titles: readonly Span[]): string =>
  removeSpans(s, titles).replace(/^[\\s,;:–—-]+/, "");

// ---- contact points: found"""),
])
sub('src/roster/staff-roster.ts',[
("""alone. It cannot see a roster in capitals or in a script without case, a roster laid out as a table the text read
// column by column, or which of two capitalized phrases on one line is the person, so such a line is kept whole.
""","""alone. A line that may be a name printed surname first may as well be two units or a place, so it counts only beside a
// staff title, or in a document that names itself a roster or prints enough such lines with a title. It cannot see a
// roster in capitals with no comma in its names or in a script without case, a roster laid out as a table the text read
// column by column, or which of two capitalized phrases on one line is the person: a line it sees a name in is kept
// whole, and any other is told as unread.
"""),
("""  StatedDate,
  WordsLacking,""","""  StatedDate,
  UnreadLine,
  WordsLacking,"""),
("""  type Bare,
  datesIn,""","""  type Bare,
  besideTitles,
  datesIn,"""),
("""  statedDate,
  titlePatterns,""","""  statedDate,
  surnameFirst,
  surnameFirstBeforeTitle,
  titlePatterns,"""),
("""  readonly paired: boolean;
  readonly named: boolean;
}
""","""  readonly paired: boolean;
  readonly named: boolean;
  /** For a line that may be a name printed surname first: whether a staff title, other words or nothing stands beside
   *  it. Only the first is `paired` and `named` by itself. */
  readonly surnameFirst?: "titled" | "beside" | "alone";
}
"""),
("""/** One line as a roster reads it: its rows (several for `Chair: A & B`), and whether it carries a name with more
 *  beside it. */""","""/** One line as a roster reads it: its rows (several for `Chair: A & B`, none where no name is seen), and whether it
 *  carries a name with more beside it. */"""),
("""  if (!t || lw.titleCaseProse.test(t)) return none;
""","""  if (!t) return none;
  // The initial "A" of a name printed surname first is no article.
  if (lw.titleCaseProse.test(t) && lw.titleCaseProse.test(t.slice(surnameFirst(rw, t)?.end ?? 0))) return none;
"""),
("""    if (hasNameSpan(rw, rest)) return {""","""    const printed = surnameFirstBeforeTitle(rw, t, ts);
    if (printed)
      return {
        rows: [{ name: printed, title: t.slice(firstSpan.index) }],
        paired: true,
        named: true,
        surnameFirst: "titled",
      };
    if (surnameFirst(rw, besideTitles(t, ts)))
      return {
        rows: [{ line: t, why: "may_be_surname_first" }],
        paired: true,
        named: true,
        surnameFirst: "titled",
      };
    if (hasNameSpan(rw, rest)) return {"""),
("""  return { rows: [], paired: false, named: hasNameSpan(rw, t) };
""","""  const named = hasNameSpan(rw, t);
  const opening = surnameFirst(rw, t);
  if (opening)
    return {
      rows: [{ line: t, why: "may_be_surname_first" }],
      paired: false,
      named,
      surnameFirst: opening.whole ? "alone" : "beside",
    };
  return { rows: [], paired: false, named };
"""),
("""  readonly self: SelfLine[];
  readonly paired: number;
  readonly named: number;
""","""  readonly unread: Line[];
  readonly self: SelfLine[];
  readonly paired: number;
  readonly named: number;
  /** The lines that may be names printed surname first: how many a staff title stands beside, which `paired` and
   *  `named` count, and, of the others, how many carry more beside it and how many `named` leaves out. */
  readonly surnameFirst: { readonly titled: number; readonly paired: number; readonly named: number };
"""),
("""  const rows: Rows["rows"] = [];
""","""  const rows: Rows["rows"] = [];
  const unread: Line[] = [];
  const maybe = { titled: 0, paired: 0, named: 0 };
"""),
("""    if (r.named) named++;
""","""    if (r.surnameFirst === "titled") maybe.titled++;
    else if (r.surnameFirst) {
      if (r.surnameFirst === "beside") maybe.paired++;
      if (!r.named) maybe.named++;
    }
    if (r.named) named++;
"""),
("""    if (keep) for (const row of r.rows) rows.push({ ...row, offset: x.offset });
""","""    if (!keep) return;
    for (const row of r.rows) rows.push({ ...row, offset: x.offset });
    if (!r.rows.length && bare.text) unread.push({ text: bare.text, offset: x.offset });
"""),
("""  return { lines, count, rows, self, paired, named, contactLines, boxes };
""","""  return { lines, count, rows, unread, self, paired, named, surnameFirst: maybe, contactLines, boxes };
"""),
("""  const { count, self, paired, named, contactLines, boxes } = readRows(raw, j, false);
""","""  const read = readRows(raw, j, false);
  const { count, self, contactLines, boxes } = read;
  const n = namedAs(self, "roster");
  // A line that may be a name printed surname first is taken for one where the document itself bears it out.
  const isBorneOut = n.as.length > 0 || read.surnameFirst.titled >= ROSTER_FLOOR;
  const paired = read.paired + (isBorneOut ? read.surnameFirst.paired : 0);
  const named = read.named + (isBorneOut ? read.surnameFirst.named : 0);
"""),
("""  if (boxes >= paired) return no("chart_boxes");
  const n = namedAs(self, "roster");
""","""  if (boxes >= paired) return no("chart_boxes");
"""),
(""" *  no digit and no colon, is not a lone name and prints no staff title. */""",""" *  no digit and no colon, is not a lone name, printed surname first or not, and prints no staff title. */"""),
("""!isName(rw, x.text) && !selfAt""","""!isName(rw, x.text) && !surnameFirst(rw, x.text) && !selfAt"""),
("""export function placedOrganization(""","""export function placedLines(lines: readonly Line[], locate: CivicText["locate"]): UnreadLine[] {
  return lines.map((x) => ({ line: x.text, source: at(locate, x.offset) }));
}
export function placedOrganization("""),
("""  const { lines, rows } = readRows(""","""  const { lines, rows, unread } = readRows("""),
("""    whole: out.filter((r) => "line" in r).length,
""","""    whole: out.filter((r) => "line" in r).length,
    unread: placedLines(unread, locate),
"""),
])
sub('src/roster/org-chart.ts',[
("""import {
  eachLine,""","""import {
  besideTitles,
  eachLine,"""),
("""  type SelfLine,
  selfNamingLine,
  selfNamingLines,
""","""  type SelfLine,
  selfNamingLine,
  selfNamingLines,
  surnameFirstBeforeTitle,
"""),
("""  removeSpans,
""",""""""),
("""asOfOf, compareRows, organizationOf, placedDate, placedOrganization, textOver }""","""asOfOf, compareRows, organizationOf, placedDate, placedLines, placedOrganization, textOver }"""),
("""  readonly pairs: (Omit<StatedReport, "source"> & { offset: number })[];
""","""  readonly pairs: (Omit<StatedReport, "source"> & { offset: number })[];
  readonly unread: Line[];
"""),
("""    pairs: [],
""","""    pairs: [],
    unread: [],
"""),
("""    const ts = titleSpans(titles, text);
    const only = ts[0];
    if (only) {
      const name = wholeName(rw, removeSpans(text, ts));
""","""    // A line is told where its boxes, or a relation stated in words, give all its words.
    let isTold = !!rep;
    const ts = titleSpans(titles, text);
    const only = ts[0];
    if (only) {
      const beside = removeSpans(text, ts);
      const name = wholeName(rw, beside) ?? surnameFirstBeforeTitle(rw, text, ts);
"""),
("""      if (keep) for (const h of ts) b.posts.push({ label: h.text.trim(), offset: x.offset + h.index });
    } else if (isName(rw, text)) {
      named++;
      return;
    }
""","""      if (keep) for (const h of ts) b.posts.push({ label: h.text.trim(), offset: x.offset + h.index });
      if (!/[\\p{L}\\p{N}]/u.test(beside)) isTold = true;
    } else if (isName(rw, text)) {
      named++;
      if (keep) b.unread.push({ text, offset: x.offset });
      return;
    }
"""),
("""      if (keep) b.units.push({ label: text, offset: x.offset });
    }
  });
""","""      if (keep) b.units.push({ label: text, offset: x.offset });
      isTold = true;
    }
    if (keep && !isTold) b.unread.push({ text, offset: x.offset });
  });
"""),
("""    reportsTo: b.pairs.map(place),
""","""    reportsTo: b.pairs.map(place),
    unread: placedLines(b.unread, locate),
"""),
])
s=open('src/roster/org-chart.ts').read().replace("  besideTitles,\n","").replace("  namedAs,\n","  namedAs,\n  removeSpans,\n",1); open('src/roster/org-chart.ts','w').write(s)
sub('src/roster/tables.ts',[
("""import { nameSpans, removeSpans, rosterWords, titlePatterns, titleSpans, withoutContacts } from "./lines.ts";""","""import {
  besideTitles,
  nameSpans,
  rosterWords,
  surnameFirst,
  surnameFirstBeforeTitle,
  titlePatterns,
  titleSpans,
  withoutContacts,
} from "./lines.ts";"""),
("""// two-column directory puts two people's text on one line. A name alone""","""// two-column directory puts two people's text on one line. Of what may be a name printed surname first, the words after
// its comma are never given as the name. A name alone"""),
("""    const spans = withoutContacts(rw, line).parts.flatMap((part) =>
      nameSpans(rw, removeSpans(part, titleSpans(titles, part))),
    );
    const only = spans[0];
    if (spans.length === 1 && only) out.push({ contactKey: e.key, name: only.text, matchGrade: "C" });
    else out.push({ contactKey: e.key, matchGrade: null, why: spans.length ? "spans_several" : "no_name_span" });
""","""    let maybe = 0;
    const names = withoutContacts(rw, line).parts.flatMap((part) => {
      const ts = titleSpans(titles, part);
      const printed = surnameFirstBeforeTitle(rw, part, ts);
      if (printed) return [printed];
      const rest = besideTitles(part, ts);
      const opening = surnameFirst(rw, rest);
      if (opening) maybe++;
      return nameSpans(rw, rest.slice(opening?.end ?? 0)).map((x) => x.text);
    });
    const [only] = names;
    if (names.length === 1 && only && !maybe) out.push({ contactKey: e.key, name: only, matchGrade: "C" });
    else {
      const why = names.length + maybe > 1 ? "spans_several" : maybe ? "may_be_surname_first" : "no_name_span";
      out.push({ contactKey: e.key, matchGrade: null, why });
    }
"""),
])
sub('contract.ts',[
(""" *  carry no contact points as their body, are not dated, and are not a chart's boxes. */""",""" *  carry no contact points as their body, are not dated, and are not a chart's boxes. A line that may be a name printed
 *  surname first, as `LineUndividedCode` says, counts as a name only where a staff title of the jurisdiction stands on
 *  it, or where the document names itself a roster or prints `ROSTER_FLOOR` such lines with a title. */"""),
("""  | "name_not_divided";
""","""  | "name_not_divided"
  /** Words, a comma and words open the line, or stand beside its staff title: a name printed surname first, or as well
   *  two units, a place, or two people by one name each. */
  | "may_be_surname_first";
"""),
("""jurisdiction divides it; or the line kept whole with why, never paired by guess. A contact point is never read. */""","""jurisdiction divides it; or the line kept whole with why, never paired by guess. A name printed surname first is one
 *  only where a comma or semicolon sets a staff title off after it, and is given as printed, never turned round. A
 *  contact point is never read. */"""),
("""/** The document's own stated date: as written,""","""/** A line of a document that its reading does not tell otherwise, without its contact points: a heading, a note, or a
 *  line whose name the reader cannot see, as one in capitals or of a single word. Which of these it is, is not known. */
// canon:8ghvb1 — Undetermined is a first-class answer
export interface UnreadLine {
  readonly line: string;
  readonly source: Position | null;
}

/** The document's own stated date: as written,"""),
("""/** A roster read: its rows, how many divided and how many were kept whole, its stated date and the organization its
 *  heading names (each `null` where the document states none), and the capture's time. Nothing here asserts that a
 *  row's person holds the post. */""","""/** A roster read: its rows, how many divided and how many were kept whole, every line that gave no row (but one of
 *  contact points alone), its stated date and the organization its heading names (each `null` where the document states
 *  none), and the capture's time. Nothing here asserts that a row's person holds the post. */"""),
("""  readonly whole: number;
  readonly asOf: StatedDate | null;""","""  readonly whole: number;
  readonly unread: readonly UnreadLine[];
  readonly asOf: StatedDate | null;"""),
("""/** A chart read: its units and posts as labels, the reporting relations stated in words, its stated date and the
 *  organization its heading names, and the capture's time. */""","""/** A chart read: its units and posts as labels, the reporting relations stated in words, every line whose words these do
 *  not all give (but one of contact points alone), as a name on a line of its own or beside a post it does not divide
 *  from, its stated date and the organization its heading names, and the capture's time. */"""),
("""  readonly reportsTo: readonly StatedReport[];
""","""  readonly reportsTo: readonly StatedReport[];
  readonly unread: readonly UnreadLine[];
"""),
("""  /** No name-shaped span remains once the line's address, phone numbers and staff titles are removed. */
  | "no_name_span";""","""  /** No name-shaped span remains once the line's address, phone numbers and staff titles are removed. */
  | "no_name_span"
  /** What remains may be a name printed surname first, or as well two units, a place, or two people by one name each. */
  | "may_be_surname_first";"""),
])
