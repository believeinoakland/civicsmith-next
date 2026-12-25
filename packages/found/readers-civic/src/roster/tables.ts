// A roster table's columns named from its header by the jurisdiction's `roster_headers`, its rows read through those
// roles in place, and a staff directory's entries read as person references. A roster stays a table: the header names
// roles and a row is read only through them; a contact column is named so that it is left unread.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { localityReader } from "@civicsmith/found-jurisdictions";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DirectoryEntry,
  DirectoryReference,
  OverLimit,
  RosterColumn,
  RosterColumns,
  RosterRole,
  RosterTable,
  RosterTableCode,
  RosterTableRow,
  WordsLacking,
} from "../../contract.ts";
import { compile, hasLanguage, hits, isObj, overLimit, vocabulary, wordsLacking } from "../shared.ts";
import {
  besideTitles,
  isWordSetBefore,
  mayBeLongSurname,
  nameSpans,
  rosterWords,
  surnameFirst,
  surnameFirstBeforeTitle,
  titlePatterns,
  titleSpans,
  withoutContacts,
} from "./lines.ts";

export const MAX_COLUMNS: number = readBounds.sheet.columns.standard;
export const MAX_TABLE_CELLS: number = readBounds.table.cells.standard;
export const MAX_DIRECTORY_ENTRIES: number = readBounds.text.rows.standard;
const MAX_CELL_CHARS: number = readBounds.sheet.cell_chars.standard;
const MAX_TEXT_CHARS: number = readBounds.content.held_text_chars.standard;

/** The parts of an address, which are never read as they are written. */
const ADDRESS_ROLES: readonly RosterRole[] = ["address", "town", "region", "postal_code"];
const ROLES: readonly RosterRole[] = [
  "name",
  "title",
  "unit",
  "start",
  "end",
  "as_of",
  "employee_id",
  ...ADDRESS_ROLES,
  "contact",
];

// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
export function rosterColumns(header: unknown, j: Jurisdiction): RosterColumns {
  if (!Array.isArray(header)) return { ok: false, code: "no_header" };
  if (header.length > MAX_COLUMNS) return overLimit("limit.sheet.columns", MAX_COLUMNS, header.length);
  const entries: { role: RosterRole; re: RegExp }[] = [];
  let skipped = 0;
  for (const e of vocabulary(j, "roster_headers")) {
    const role = ROLES.find((r) => r === e.role);
    const re = role ? compile(e.pattern) : null;
    if (role && re) entries.push({ role, re });
    else skipped++;
  }
  for (const cell of header)
    if (typeof cell === "string" && cell.length > MAX_CELL_CHARS)
      return overLimit("limit.sheet.cell_chars", MAX_CELL_CHARS, cell.length);
  // A header is matched with its white space closed up, and kept as written: an object row is keyed by it so.
  const columns: RosterColumn[] = header.map((cell: unknown, index): RosterColumn => {
    const text = typeof cell === "string" ? cell.replace(/\s+/g, " ").trim() : "";
    if (!text) return { index, header: typeof cell === "string" ? cell : null, role: null, why: "no_header_text" };
    const written = cell as string;
    const found = [...new Set(entries.filter((x) => hits(x.re, text)).map((x) => x.role))];
    const only = found[0];
    if (found.length === 1 && only) return { index, header: written, role: only };
    if (found.length > 1) return { index, header: written, role: null, why: "roles_ambiguous" };
    return { index, header: written, role: null, why: entries.length ? "no_header_word" : "no_header_words" };
  });
  const roster = columns.some((c) => c.role === "name" || c.role === "employee_id");
  return { ok: true, roster, columns, skipped };
}

// The roles a row carries into its reading, and the field each is kept under.
const ROW_FIELDS: readonly [RosterRole, keyof RosterTableRow][] = [
  ["name", "name"],
  ["title", "title"],
  ["unit", "unit"],
  ["start", "start"],
  ["end", "end"],
  ["employee_id", "employeeId"],
];

// canon:q12cj6 — Staffing as of a date is read from rosters as tables, and an overlap read says so
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function readRosterTable(
  table: RosterTable,
  j: Jurisdiction,
):
  | { ok: true; columns: readonly RosterColumn[]; rows: RosterTableRow[]; asOf: string | null }
  | { ok: false; code: RosterTableCode }
  | OverLimit
  | WordsLacking {
  if (!isObj(table) || !Array.isArray(table.header)) return { ok: false, code: "no_header" };
  const cols = rosterColumns(table.header, j);
  if (!cols.ok) return cols.code === "no_header" ? { ok: false, code: "no_header" } : cols;
  if (!cols.roster) return { ok: false, code: "not_a_roster" };
  if (!Array.isArray(table.rows)) return { ok: false, code: "no_rows" };
  // Every cell the table holds is counted, a row longer than its header included, and every value is bounded.
  let cells = 0;
  for (const row of table.rows)
    cells += Math.max(1, Array.isArray(row) ? row.length : isObj(row) ? Object.keys(row).length : 0);
  if (cells > MAX_TABLE_CELLS) return overLimit("limit.table.cells", MAX_TABLE_CELLS, cells);
  for (const row of table.rows)
    for (const v of Array.isArray(row) ? row : isObj(row) ? Object.values(row) : [])
      if (typeof v === "string" && v.length > MAX_CELL_CHARS)
        return overLimit("limit.sheet.cell_chars", MAX_CELL_CHARS, v.length);
  if (!hasLanguage(j)) return wordsLacking("no_language");
  const named = cols.columns.filter(
    (c): c is Extract<RosterColumn, { role: RosterRole }> => c.role !== null && c.role !== "contact",
  );
  const where = named.some((c) => ADDRESS_ROLES.includes(c.role)) ? localityReader(j.view) : null;
  // A cell's value as written, with any contact point inside it left unread.
  const rw = rosterWords(j);
  const written = (row: unknown, c: Extract<RosterColumn, { role: RosterRole }>): string | null => {
    const v = Array.isArray(row) ? row[c.index] : isObj(row) ? row[c.header] : undefined;
    return v === null || v === undefined || typeof v === "object" ? null : String(v);
  };
  const cell = (row: unknown, c: Extract<RosterColumn, { role: RosterRole }>): string | null =>
    withoutContacts(rw, written(row, c) ?? "", true).text || null;
  // canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
  const localityOf = (row: unknown) => {
    const part = (role: RosterRole): string | null =>
      named
        .filter((c) => c.role === role)
        .map((c) => written(row, c)?.trim() || null)
        .find((x) => x !== null) ?? null;
    const read = where?.({
      street: part("address"),
      town: part("town"),
      region: part("region"),
      postalCode: part("postal_code"),
    });
    return !read || (read.town === null && read.postalCode === null) ? {} : { locality: read };
  };
  const rows: RosterTableRow[] = [];
  table.rows.forEach((row, i) => {
    const out: Record<string, string> = {};
    for (const [role, field] of ROW_FIELDS) {
      const v = named
        .filter((c) => c.role === role)
        .map((c) => cell(row, c))
        .find((x) => x !== null);
      if (v) out[field] = v;
    }
    // A row is read only where a roster column (a name or an employee id) holds a value.
    if (!out.name && !out.employeeId) return;
    const asOf = named
      .filter((c) => c.role === "as_of")
      .map((c) => cell(row, c))
      .find((x) => x !== null);
    rows.push({ ...out, ...(asOf ? { asOf } : {}), ...localityOf(row), row: i });
  });
  return {
    ok: true,
    columns: cols.columns,
    rows,
    asOf: typeof table.asOf === "string" && table.asOf ? table.asOf : null,
  };
}

// A directory keys an entry by its address, the identifier the document assigns; a name is read beside it only when
// the line, its address, phone numbers and staff titles removed, leaves exactly one name-shaped span, since a
// two-column directory puts two people's text on one line. Of what may be a name printed surname first, the words after
// its comma are never given as the name, though the word before it is one the reader takes for no surname. A name alone is grade C, a ceiling the matcher applies.
// canon:4633p7 — A roster, chart or directory is read as content, for who is in an organization and in which post
export function directoryPersonRefs(
  entries: readonly DirectoryEntry[],
  j: Jurisdiction,
): DirectoryReference[] | OverLimit | WordsLacking {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length > MAX_DIRECTORY_ENTRIES) return overLimit("limit.text.rows", MAX_DIRECTORY_ENTRIES, list.length);
  let chars = 0;
  for (const e of list) chars += isObj(e) && typeof e.line === "string" ? e.line.length : 0;
  if (chars > MAX_TEXT_CHARS) return overLimit("limit.content.held_text_chars", MAX_TEXT_CHARS, chars);
  if (!hasLanguage(j)) return wordsLacking("no_language");
  const titles = titlePatterns(j);
  const rw = rosterWords(j);
  const out: DirectoryReference[] = [];
  for (const e of list) {
    // One reference for each entry given, in order: an entry with no key the directory assigns says so.
    if (!isObj(e) || typeof e.key !== "string" || !e.key) {
      out.push({ contactKey: null, matchGrade: null, why: "no_key" });
      continue;
    }
    const line = typeof e.line === "string" ? e.line : "";
    if (!line.trim()) {
      out.push({ contactKey: e.key, matchGrade: null, why: "no_line" });
      continue;
    }
    let maybe = 0;
    const names = withoutContacts(rw, line).parts.flatMap((part) => {
      const ts = titleSpans(titles, part);
      const printed = surnameFirstBeforeTitle(rw, part, ts);
      if (printed) return [printed];
      const rest = besideTitles(part, ts);
      if (mayBeLongSurname(rw, rest)) {
        maybe++;
        return [];
      }
      const opening = surnameFirst(rw, rest);
      const spans = nameSpans(rw, rest.slice(opening?.end ?? 0)).map((x) => x.text);
      if (opening) maybe++;
      else if (spans.length === 1 && isWordSetBefore(rw, rest)) {
        maybe++;
        return [];
      }
      return spans;
    });
    const [only] = names;
    if (names.length === 1 && only && !maybe) out.push({ contactKey: e.key, name: only, matchGrade: "C" });
    else {
      const why = names.length + maybe > 1 ? "spans_several" : maybe ? "may_be_surname_first" : "no_name_span";
      out.push({ contactKey: e.key, matchGrade: null, why });
    }
  }
  return out;
}
