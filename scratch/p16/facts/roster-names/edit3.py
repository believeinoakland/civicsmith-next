exec(open('/tmp/claude-0/s/952222146101/scratchpad/facts/roster-names/edit2.py').read().split("a0=open")[0])
s=open('src/roster/lines.ts').read()
i=s.index("/** A line kept as it is printed, without what may be"); k=s.index("/** Every distinct e-mail address of a text")
s=s[:i]+'''/** A line kept as it is printed, without what may be a house number and street that no word of a street shows, "Birch,
 *  Bo, 1234 Broadway, Apt 5". A number that opens the line may be a row's, and one before a staff title a post's. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function withoutLooseStreets(rw: RosterWords, titles: readonly RegExp[], line: string): string {
  if (!/\\d/.test(line)) return line;
  const out = line.replace(rw.looseStreet, (m, ...rest) =>
    rest.includes(0) || titleSpans(titles, m).length ? m : " ",
  );
  return tidy(out.replace(/([,;])(?:\\s*[,;])+/g, "$1"));
}

/** What is told of a line that gave nothing else: its words without a street, or null where it may be an address: it is
 *  an apartment's number, or opens with a number and words that may be a street. A number of three digits or fewer is a
 *  row's as soon as a house's, so where no apartment follows it is left out and the words are told. */
export function tellable(rw: RosterWords, titles: readonly RegExp[], line: string): string | null {
  if (rw.looseUnit.test(line)) return null;
  const street = /^\\d/.test(line) && !isUnitLine(rw, line) ? new RegExp(rw.looseStreet, "u").exec(line) : null;
  if (street?.index !== 0) return withoutLooseStreets(rw, titles, line) || null;
  const words = line.replace(/^\\d{1,3}\\s+/, "");
  if (words === line || /\\s\\S*\\d\\S*$/.test(street[0])) return null;
  return withoutLooseStreets(rw, titles, words) || null;
}

'''+s[k:]
open('src/roster/lines.ts','w').write(s)

sub('src/roster/staff-roster.ts',[
('''alone. A line that may be a name printed surname first may as well be two units or a place, so it counts only where a
// comma sets a staff title off after it, or in a document that names itself a roster or prints enough such lines with a
// title. It''','''alone. A line that may be a name printed surname first may as well be two units or a place, so it counts only where a
// comma sets a staff title off after it, or in a document that names itself a roster or prints enough such lines with a
// title; and where only the document's name for itself makes such lines count, that name does not also make it certain. It'''),
('''  isName,
  isUnitLine,
''','''  isName,
  isSetOff,
  isSurnameFirstLine,
  isUnitLine,
'''),
('''  surnameFirstBeforeTitle,
  titlePatterns,
  titleSpans,
  wholeName,
  withoutContacts,
''','''  surnameFirstBeforeTitle,
  tellable,
  titlePatterns,
  titleSpans,
  wholeName,
  withoutContacts,
  withoutLongNumbers,
  withoutLooseStreets,
'''),
('''/** One line as a roster reads it: its rows''','''// Whether a line, or what stands on one side of its colon, is title-case prose. Of a name printed surname first, the
// word after its comma and any initial, as "Will" or "A", is no function word.
function isProse(lw: LineWords, s: string): boolean {
  if (!lw.titleCaseProse.test(s)) return false;
  const text = s.trim();
  const end = surnameFirst(lw.rw, text)?.end;
  if (end === undefined) return true;
  const opening = text
    .slice(0, end)
    .replace(/,\\s*\\S+/, ",")
    .replace(/\\s\\p{Lu}(?=\\s|$)/gu, "");
  return lw.titleCaseProse.test(opening) || lw.titleCaseProse.test(text.slice(end));
}

/** One line as a roster reads it: its rows'''),
('''  // The initial "A" of a name printed surname first is no article.
  if (lw.titleCaseProse.test(t) && lw.titleCaseProse.test(t.slice(surnameFirst(rw, t)?.end ?? 0))) return none;
''',''),
('''  const colon = t.indexOf(":");
  if (colon > 0) {
    const left''','''  const colon = t.indexOf(":");
  if (colon > 0 ? isProse(lw, t.slice(0, colon)) || isProse(lw, ` ${t.slice(colon + 1)}`) : isProse(lw, t)) return none;
  if (colon > 0) {
    const left'''),
('''paired: true, named: true };
  }
  // A title''','''paired: true, named: true };
    if (left && surnameFirst(rw, right))
      return {
        rows: [{ line: t, why: "may_be_surname_first" }],
        paired: false,
        named: hasNameSpan(rw, right),
        surnameFirst: titleSpans(titles, left).length ? "titled" : "beside",
      };
  }
  // A title'''),
('''  // A heading ending in a kind of unit names the organization or a part of it, not a person.
  if (
    rw''','''  const name = leadingName(rw, t);
  const opening = surnameFirst(rw, t);
  const end = name?.length ?? opening?.end;
  // A heading ending in a kind of unit names the organization or a part of it, not a person, unless a mark sets the unit
  // off after what may be a name.
  if (
    !(end !== undefined && isSetOff(rw, t, end)) &&
    rw'''),
('''  if (leadingName(rw, t)) return { rows: [{ line: t, why: "name_not_divided" }], paired: true, named: true };
  const named = hasNameSpan(rw, t);
  const opening = surnameFirst(rw, t);
''','''  if (name) return { rows: [{ line: t, why: "name_not_divided" }], paired: true, named: true };
  const named = hasNameSpan(rw, t);
'''),
('''opening.whole ? "alone" : "beside",''','''/\\p{L}/u.test(t.slice(opening.end)) ? "beside" : "alone",'''),
('''  readonly unread: Line[];
  readonly self''','''  readonly unread: Untold[];
  readonly self'''),
('''interface Rows {
''','''/** A line that gave nothing else, its text null where it may be an address. */
export interface Untold {
  readonly text: string | null;
  readonly offset: number;
}

interface Rows {
'''),
('''  const unread: Line[] = [];
''','''  const unread: Untold[] = [];
'''),
('''    const bare = withoutContacts(lw.rw, x.text, keep);
''','''    const bare = withoutContacts(lw.rw, keep ? withoutLongNumbers(x.text) : x.text, keep);
'''),
('''    for (const row of r.rows) rows.push({ ...row, offset: x.offset });
    if (!r.rows.length && bare.text) unread.push({ text: bare.text, offset: x.offset });
''','''    for (const row of r.rows) {
      const told = "line" in row ? { ...row, line: withoutLooseStreets(lw.rw, titles, row.line as string) } : row;
      rows.push({ ...told, offset: x.offset });
    }
    if (!r.rows.length && bare.text) unread.push({ text: tellable(lw.rw, titles, bare.text), offset: x.offset });
'''),
('''  // A line that may be a name printed surname first is taken for one where the document itself bears it out.
  const isBorneOut = n.as.length > 0 || read.surnameFirst.titled >= ROSTER_FLOOR;
  const paired = read.paired + (isBorneOut ? read.surnameFirst.paired : 0);
  const named = read.named + (isBorneOut ? read.surnameFirst.named : 0);
  const boxes = read.boxes - (isBorneOut ? read.surnameFirst.boxes : 0);
  const no = (''','''  // A line that may be a name printed surname first is taken for one where the document itself bears it out.
  const isBorneOut = read.surnameFirst.titled >= ROSTER_FLOOR;
  const counted = (isTaken: boolean) => ({
    paired: read.paired + (isTaken ? read.surnameFirst.paired : 0),
    named: read.named + (isTaken ? read.surnameFirst.named : 0),
    boxes: read.boxes - (isTaken ? read.surnameFirst.boxes : 0),
  });
  const { paired, named, boxes } = counted(isBorneOut || n.as.length > 0);
  // Whether the counts would do without the document's name for itself, which is never sufficient alone.
  const unaided = counted(isBorneOut);
  const isUnaided =
    unaided.paired >= ROSTER_FLOOR && unaided.named / count >= ROSTER_SHARE && unaided.boxes < unaided.paired;
  const no = ('''),
('''    confidence: first ? "certain" : "likely",''','''    confidence: first && isUnaided ? "certain" : "likely",'''),
('''is not a lone name, printed surname first or not, and prints no staff title. */''','''is not a lone name, prints no staff title, and is not a line that a name printed surname first may open, alone or before
 *  a mark, unless a kind of unit ends it. */'''),
('''    !surnameFirst(rw, x.text) &&
''','''    !isSurnameFirstLine(rw, x.text) &&
'''),
('''export function placedLines(lines: readonly Line[], locate''','''export function placedLines(lines: readonly Untold[], locate'''),
])
s=open('src/roster/staff-roster.ts').read()
i=s.index("// The words of a string, case and the order they stand in aside.")
s=s[:i]+'''// The words of a string, case and the order they stand in aside.
const wordsOf = (s: string): Set<string> => new Set(s.toLowerCase().match(/\\p{L}+/gu));

/** The lines that hold all the words of a string, looked for among those of its rarest word. */
export function holding(lines: readonly (string | null)[]): (words: string) => string[] {
  const linesOf = new Map<string, Set<string>>();
  for (const line of lines)
    for (const w of wordsOf(line ?? "")) {
      const at = linesOf.get(w);
      if (at) at.add(line ?? "");
      else linesOf.set(w, new Set([line ?? ""]));
    }
  return (words) => {
    const held = [...wordsOf(words)].map((w) => linesOf.get(w) ?? new Set<string>());
    const [rarest, ...others] = held.sort((a, b) => a.size - b.size);
    return rarest ? [...rarest].filter((x) => others.every((at) => at.has(x))) : [];
  };
}

// canon:k96jgc — Following watches and captures, and never says what a change means
export function compareStaffRosters(before: StaffRosterReading, after: StaffRosterReading): Comparison {
  const held = holding([
    ...(after?.rows ?? []).map((x) => ("line" in x ? x.line : [x.name, x.title, x.unit].join(" "))),
    ...(after?.unread ?? []).map((x) => x.line),
  ]);
  return compareRows(rowEntities(before), rowEntities(after), (key) => held(key.slice("name:".length)).length > 0);
}
'''
open('src/roster/staff-roster.ts','w').write(s)

sub('src/roster/org-chart.ts',[
('''  compareRows,
''','''  compareRows,
  holding,
'''),
('''  textOver,
} from''','''  textOver,
  type Untold,
} from'''),
('''  surnameFirstBeforeTitle,
  titlePatterns,''','''  surnameFirstBeforeTitle,
  tellable,
  titlePatterns,'''),
('''  withoutContacts,
  wordCount,''','''  withoutContacts,
  withoutLongNumbers,
  wordCount,'''),
('''  readonly unread: Line[];''','''  readonly unread: Untold[];'''),
('''withoutContacts(rw, x.text, keep);''','''withoutContacts(rw, keep ? withoutLongNumbers(x.text) : x.text, keep);'''),
('''    if (keep && !isTold) b.unread.push({ text, offset: x.offset });''','''    if (keep && !isTold) b.unread.push({ text: tellable(rw, titles, text), offset: x.offset });'''),
('''function boxEntities(r: OrgChartReading): Keyed[] {
''','''// A chart's boxes keyed by label, a post with the names beside it. `other` is the reading compared: where a line left
// unread here holds all the words of a post and of a name that stands beside it there, that line stands for the name.
function boxEntities(r: OrgChartReading, other: OrgChartReading): Keyed[] {
  const held = holding((r?.unread ?? []).map((x) => x.line));
'''),
('''    by.set(k, names);
  }
  return''','''    by.set(k, names);
  }
  for (const p of other?.posts ?? []) {
    const names = by.get(`post:${p.label}`);
    if (names && p.name && !names.has(p.name)) for (const x of held(`${p.label} ${p.name}`)) names.add(x);
  }
  return'''),
('''  return compareRows(boxEntities(before), boxEntities(after));''','''  const held = holding((after?.unread ?? []).map((x) => x.line));
  return compareRows(
    boxEntities(before, after),
    boxEntities(after, before),
    (key) => held(key.replace(/^(?:unit|post):/, "")).length > 0,
  );'''),
])
sub('src/roster/tables.ts',[
('''two people's text on one line. Of what may be a name printed surname first, the words after
// its comma are never given as the name.''','''two people's text on one line. Of what may be a name printed surname first, the words after
// its comma are never given as the name, though the word before it is one the reader takes for no surname.'''),
('''      if (opening) maybe++;
''','''      if (opening || isWordSetBefore(rw, rest)) maybe++;
'''),
])
sub('src/roster/lines.ts',[
('''/** What stands beside a string's staff titles''','''/** Whether one word, no kind of unit, and a comma open a string: a surname, though of a form or a sense that
 *  `surnameFirst` doesn't take for one, as "Page, Jimmy". */
export const isWordSetBefore = (rw: RosterWords, s: string): boolean => {
  const word = /^([\\p{L}'’-]+)\\s*,/u.exec(s)?.[1];
  return !!word && !rw.unitWord(word.toLowerCase());
};

/** What stands beside a string's staff titles'''),
])
