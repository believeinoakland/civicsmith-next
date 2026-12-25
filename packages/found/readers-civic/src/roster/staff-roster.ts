// A staff or membership roster: a document whose body is a list of one organization's people or posts, with names
// and titles but no contact points. Four facts decide it, then a raise: its rows are its body (a floor and a share of
// lines carrying a name); contact points are not its body (a directory or contact list is refused first); its rows
// are not dated (dated rows are events that name people); and its posts are not printed apart from names (a chart's
// boxes). A short line the jurisdiction's roster words match raises `likely` to `certain` and is never sufficient
// alone. It cannot see a roster in capitals or in a script without case, a roster laid out as a table the text read
// column by column, or which of two capitalized phrases on one line is the person, so such a line is kept whole.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CivicText,
  Comparison,
  NamedOrganization,
  OverLimit,
  RosterDetection,
  RosterRow,
  StaffRosterReading,
  StatedDate,
  WordsLacking,
} from "../../contract.ts";
import {
  at,
  change,
  diff,
  hasLanguage,
  type Keyed,
  languageEntries,
  languagePiece,
  ordered,
  overLimit,
  wordsLacking,
} from "../shared.ts";
import {
  type Bare,
  datesIn,
  eachLine,
  emailsIn,
  hasNameSpan,
  isName,
  isUnitLine,
  type Line,
  leadingName,
  namedAs,
  numericOrder,
  type RosterWords,
  removeSpans,
  rosterWordPatterns,
  rosterWords,
  type SelfLine,
  selfNamingLine,
  selfNamingLines,
  statedDate,
  titlePatterns,
  titleSpans,
  wholeName,
  withoutContacts,
} from "./lines.ts";

export const MAX_TEXT_CHARS: number = readBounds.content.held_text_chars.standard;

// The fewest lines carrying a name with more beside it for the rows to be the body. Measured with the first
// profile's words: the rosters carry 18, 32 and 131; the look-alikes that stop here at most 4. The staff directory's
// own floor, kept the same so the two list kinds cannot drift apart.
export const ROSTER_FLOOR = 5;
// The share of a document's lines that carry a name. Measured: the rosters at 0.71 to 0.90; the documents past the
// floor that only this refuses at 0.23.
export const ROSTER_SHARE = 0.35;
// A staff directory's deciding leg: this many distinct addresses at one domain.
export const DIRECTORY_FLOOR = 5;

const ROW_NUMBER = /^(?:\d{1,3}[.)]?|[ivx]{1,5}[.)])\s+/i;
// Title-case prose: agendas print item titles with every word capitalized, so a line of prose opens with two
// capitalized words as a row does. What a row never carries is a capitalized function word of the language after its
// first word. Measured on an agenda: 21 of its 22 lines opening with a name-shaped span carry one; no row of the three
// rosters. Names listed together are split at a comma, an ampersand, a slash, a semicolon or the language's "and", but
// not at the comma before a name's suffix.
interface LineWords {
  readonly rw: RosterWords;
  readonly titleCaseProse: RegExp;
  readonly splitNames: RegExp;
}
export function lineWords(j: Jurisdiction): LineWords {
  const and = languageEntries(j, "conjunctions")
    .filter((e) => e.value === "and")
    .map((e) => e.pattern.re);
  return {
    rw: rosterWords(j),
    titleCaseProse: new RegExp(`\\s${languagePiece(j, "sentence_words")}\\b(?![-'.])`),
    splitNames: new RegExp(
      `\\s*(?:,(?!\\s*${languagePiece(j, "name_suffixes")}\\b)|&|\\/|${and.length ? `\\b(?:${and.map((x) => `(?:${x})`).join("|")})\\b|` : ""};)\\s*`,
    ),
  };
}

type LineRow = { name: string; title?: string; unit?: string } | Extract<RosterRow, { line: string }>;
interface LineReading {
  readonly rows: readonly Omit<LineRow, "source">[];
  readonly paired: boolean;
  readonly named: boolean;
}
const none: LineReading = { rows: [], paired: false, named: false };

/** One line as a roster reads it: its rows (several for `Chair: A & B`), and whether it carries a name with more
 *  beside it. */
export function readLine(
  lw: LineWords,
  lineText: string,
  titles: readonly RegExp[],
  bare: Bare = withoutContacts(lw.rw, lineText),
): LineReading {
  const rw = lw.rw;
  const t = bare.text.replace(ROW_NUMBER, "").trim();
  if (!t || lw.titleCaseProse.test(t)) return none;
  // `<post>: <name>[, <name>]`: a staff title inside the post is the title, and what precedes it the unit.
  const colon = t.indexOf(":");
  if (colon > 0) {
    const left = t.slice(0, colon).trim();
    const right = t.slice(colon + 1).trim();
    const parts = right ? right.split(lw.splitNames).filter(Boolean) : [];
    if (left && parts.length && parts.every((x) => isName(rw, x))) {
      const ts = titleSpans(titles, left);
      let title = left;
      let unit: string | undefined;
      const first = ts[0];
      if (first) {
        const before = left.slice(0, first.index).trim();
        title = left.slice(first.index).trim();
        if (before) unit = before;
      }
      return {
        rows: parts.map((name) => (unit ? { name: name.trim(), title, unit } : { name: name.trim(), title })),
        paired: true,
        named: true,
      };
    }
    if (leadingName(rw, right)) return { rows: [{ line: t, why: "colon_not_names" }], paired: true, named: true };
  }
  // A title printed before or after one name: the jurisdiction's titles, never a guess.
  const ts = titleSpans(titles, t);
  const firstSpan = ts[0];
  const lastSpan = ts[ts.length - 1];
  if (firstSpan && lastSpan) {
    const rest = removeSpans(t, ts);
    const lead = firstSpan.index === 0;
    const tail = lastSpan.index + lastSpan.text.length === t.length;
    const contiguous = ts.every((h, i) => {
      const p = ts[i - 1];
      return !p || t.slice(p.index + p.text.length, h.index).trim() === "";
    });
    const name = wholeName(rw, rest);
    if (name && contiguous && (lead || tail))
      return {
        rows: [
          {
            name,
            title: ts
              .map((h) => h.text)
              .join(" ")
              .trim(),
          },
        ],
        paired: true,
        named: true,
      };
    if (hasNameSpan(rw, rest)) return { rows: [{ line: t, why: "titles_not_divided" }], paired: true, named: true };
    // A post with no name on its line is a box, not a row.
    return none;
  }
  if (isName(rw, t)) return { rows: [{ name: t }], paired: false, named: true };
  // A heading ending in a kind of unit names the organization or a part of it, not a person.
  if (
    rw.unitWord(
      t
        .slice(t.lastIndexOf(" ") + 1)
        .replace(/[^\p{L}]/gu, "")
        .toLowerCase(),
    )
  )
    return none;
  if (leadingName(rw, t)) return { rows: [{ line: t, why: "name_not_divided" }], paired: true, named: true };
  return { rows: [], paired: false, named: hasNameSpan(rw, t) };
}

interface Rows {
  readonly lines: Line[];
  readonly count: number;
  readonly rows: (Omit<LineRow, "source"> & { offset: number })[];
  readonly self: SelfLine[];
  readonly paired: number;
  readonly named: number;
  readonly contactLines: number;
  readonly boxes: number;
}

// The rows of a text with the counts the decision reads. With `keep` false (detection) no line and no row is held:
// the counts and the self-naming lines are all it keeps, so a long text is read one line at a time.
function readRows(raw: string, j: Jurisdiction, keep: boolean): Rows {
  const titles = titlePatterns(j);
  const lw = lineWords(j);
  const selfPatterns = keep ? [] : rosterWordPatterns(j);
  const lines: Line[] = [];
  const rows: Rows["rows"] = [];
  const self: SelfLine[] = [];
  let count = 0;
  let paired = 0;
  let named = 0;
  let contactLines = 0;
  let boxes = 0;
  eachLine(raw, (x) => {
    count++;
    if (keep) lines.push(x);
    else {
      const s = selfNamingLine(x, selfPatterns);
      if (s) self.push(s);
    }
    const bare = withoutContacts(lw.rw, x.text, keep);
    if (bare.removed) contactLines++;
    const r = readLine(lw, x.text, titles, bare);
    if (r.paired) paired++;
    if (r.named) named++;
    else if (titleSpans(titles, bare.text).length || isUnitLine(lw.rw, bare.text)) boxes++;
    if (keep) for (const row of r.rows) rows.push({ ...row, offset: x.offset });
  });
  return { lines, count, rows, self, paired, named, contactLines, boxes };
}

function directoryShape(raw: string): number {
  const byDomain = new Map<string, number>();
  for (const a of emailsIn(raw)) {
    const d = a.split("@")[1] ?? "";
    byDomain.set(d, (byDomain.get(d) ?? 0) + 1);
  }
  return Math.max(0, ...byDomain.values());
}

/** A text over the held-text limit, or none. */
export function textOver(document: CivicText): OverLimit | null {
  const n = typeof document?.text === "string" ? document.text.length : 0;
  return n > MAX_TEXT_CHARS ? overLimit("limit.content.held_text_chars", MAX_TEXT_CHARS, n) : null;
}

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export function detectStaffRoster(document: CivicText, j: Jurisdiction): RosterDetection {
  const over = textOver(document);
  if (over) return { match: false, ...over };
  const raw = String(document?.text ?? "");
  if (!hasLanguage(j)) return { match: false, code: "no_language", lines: 0 };
  const { count, self, paired, named, contactLines, boxes } = readRows(raw, j, false);
  const no = (code: Extract<RosterDetection, { code: string; lines: number }>["code"]): RosterDetection => ({
    match: false,
    code,
    lines: count,
  });
  if (!count) return no("no_text");
  if (paired < ROSTER_FLOOR) return no("below_floor");
  // Contact points are decided before the share, so a directory is refused as one.
  if (directoryShape(raw) >= DIRECTORY_FLOOR) return no("directory_shape");
  if (contactLines >= Math.max(3, paired / 2)) return no("contact_list");
  if (datesIn(rosterWords(j), raw) >= Math.max(3, paired / 2)) return no("dated_rows");
  if (named / count < ROSTER_SHARE) return no("below_share");
  if (boxes >= paired) return no("chart_boxes");
  const n = namedAs(self, "roster");
  if (n.onlyOther) return no("named_other_kind");
  const first = n.as[0];
  return {
    match: true,
    confidence: first ? "certain" : "likely",
    lines: count,
    named,
    selfNamed: first ? first.text.slice(0, 80) : null,
  };
}

/** The organization a title names: the heading just before the self-naming line; else the self-naming line itself,
 *  its roster words removed, when what remains names a unit; else the first line when it is a heading. A heading has
 *  no digit and no colon, is not a lone name and prints no staff title. */
export function organizationOf(lines: readonly Line[], selfLines: readonly SelfLine[], j: Jurisdiction): Line | null {
  const titles = titlePatterns(j);
  const rw = rosterWords(j);
  const selfAt = new Set(selfLines.map((x) => x.offset));
  const heading = (x: Line | undefined): x is Line =>
    !!x && !/[\d:]/.test(x.text) && !isName(rw, x.text) && !selfAt.has(x.offset) && !titleSpans(titles, x.text).length;
  const firstSelf = selfLines[0];
  const pos = firstSelf ? lines.findIndex((x) => x.offset === firstSelf.offset) : -1;
  const before = lines[pos - 1];
  if (pos > 0 && heading(before)) return { text: withoutContacts(rw, before.text).text, offset: before.offset };
  const self = lines[pos];
  if (pos >= 0 && self) {
    let rest = self.text;
    for (const p of rosterWordPatterns(j))
      rest = rest.replace(new RegExp(p.re.source, p.re.flags.includes("g") ? p.re.flags : `${p.re.flags}g`), " ");
    rest = rest
      .replace(/[\s\-–—:]+$/, "")
      .replace(/\s+/g, " ")
      .trim();
    const words = rest.split(" ");
    if (words.length >= 2 && words.some((w) => rw.unitWord(w.toLowerCase())))
      return { text: rest, offset: self.offset };
  }
  const first = lines[0];
  if (heading(first)) return { text: withoutContacts(rw, first.text).text, offset: first.offset };
  return null;
}

/** The document's own stated date: from its first eight lines, or a line beside its self-naming line. */
export function asOfOf(lines: readonly Line[], selfLines: readonly SelfLine[], j: Jurisdiction) {
  const near = new Set(lines.slice(0, 8));
  for (const s of selfLines) {
    const i = lines.findIndex((x) => x.offset === s.offset);
    for (const k of [i - 1, i, i + 1]) {
      const x = lines[k];
      if (x) near.add(x);
    }
  }
  return statedDate(
    rosterWords(j),
    lines.filter((x) => near.has(x)),
    numericOrder(j),
  );
}

export function placedDate(d: ReturnType<typeof statedDate>, locate: CivicText["locate"]): StatedDate | null {
  return d ? { text: d.text, date: d.date, precision: d.precision, source: at(locate, d.offset) } : null;
}
export function placedOrganization(o: Line | null, locate: CivicText["locate"]): NamedOrganization | null {
  return o ? { text: o.text, source: at(locate, o.offset) } : null;
}

// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
export function readStaffRoster(document: CivicText, j: Jurisdiction): StaffRosterReading | OverLimit | WordsLacking {
  const over = textOver(document);
  if (over) return over;
  if (!hasLanguage(j)) return wordsLacking("no_language");
  const { lines, rows } = readRows(String(document?.text ?? ""), j, true);
  const self = selfNamingLines(lines, rosterWordPatterns(j));
  const locate = document?.locate;
  const out: RosterRow[] = rows.map(({ offset, ...r }) => ({ ...r, source: at(locate, offset) }) as RosterRow);
  return {
    rows: out,
    divided: out.filter((r) => "name" in r).length,
    whole: out.filter((r) => "line" in r).length,
    asOf: placedDate(asOfOf(lines, self, j), locate),
    organization: placedOrganization(organizationOf(lines, self, j), locate),
    at: typeof document?.at === "string" ? document.at : null,
  };
}

/** A reading's rows keyed by name, one per name with its titles and units as facts; a row kept whole by its line. */
function rowEntities(r: StaffRosterReading): Keyed[] {
  const by = new Map<string, { titles: Set<string>; units: Set<string> }>();
  for (const row of r?.rows ?? []) {
    const key = "name" in row ? `name:${row.name}` : `line:${row.line}`;
    const e = by.get(key) ?? { titles: new Set<string>(), units: new Set<string>() };
    if ("name" in row && row.title) e.titles.add(row.title);
    if ("name" in row && row.unit) e.units.add(row.unit);
    by.set(key, e);
  }
  return [...by].map(([key, e]) => ({
    key,
    facts: { title: [...e.titles].sort().join(" | ") || null, unit: [...e.units].sort().join(" | ") || null },
  }));
}

/** Two sets of keyed rows compared: gone, added, or a fact moved. */
export function compareRows(before: readonly Keyed[], after: readonly Keyed[]): Comparison {
  if (!before.length || !after.length) return { ok: false, code: "reading_empty" };
  const d = diff(before, after);
  const changes = [
    ...d.gone.map((e) => change("delisted", e.key, null, e.key, null)),
    ...d.appeared.map((e) => change("item_added", e.key, null, null, e.key)),
    ...d.altered.flatMap((x) => x.moved.map((m) => change("item_changed", x.now.key, m.fact, m.was, m.now))),
  ];
  const moved = new Set(d.altered.map((x) => x.now.key));
  const keysAfter = new Set(after.map((e) => e.key));
  return {
    ok: true,
    changes: ordered(changes),
    unchanged: before.filter((e) => keysAfter.has(e.key) && !moved.has(e.key)).length,
    rows: after.length,
  };
}

// canon:k96jgc — Following watches and captures, and never says what a change means
export function compareStaffRosters(before: StaffRosterReading, after: StaffRosterReading): Comparison {
  return compareRows(rowEntities(before), rowEntities(after));
}
