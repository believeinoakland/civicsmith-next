// Tables: a member declares one from a capture, read to its end through `found/formats`, held as canonical bytes with
// its schema and declared header and keyed by their fingerprint; reads of a table and of which version is valid on a
// date; and how a table's sight and rows are read by the rest of analysis.
import { type FieldType, fieldTypes, parseFigure } from "@civicsmith/found-calc";
import { isCalendarDate, type Validity, validAt } from "@civicsmith/found-civil-time";
import { type CellsExtent, readCells } from "@civicsmith/found-formats";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type AsJson, entityByIdentifier, type Page } from "@civicsmith/substrate-entities";
import type {
  CellUndetermined,
  CellWhy,
  Column,
  ColumnRole,
  FigureLocale,
  InputGradeWhy,
  SourceExtent,
  Table,
  TableKey,
  TableRow,
  ValidOn,
  Vintage,
} from "../contract.ts";
import { focusAllowed, focusSeen } from "./acts.ts";
import { readCapture } from "./citations.ts";
import {
  COLUMN_ROLES,
  FIGURE_LOCALES,
  oneOf,
  parseDeclareTable,
  parseReadTable,
  parseValidOn,
  RESOLVED_ROLES,
} from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { utf8 } from "./platform.ts";
import { asJson, idText, isObject, json, keysAre, NAME_MAX, seqAfter, shaKey, text, wholeIn } from "./shapes.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { type Rests, restSeen, restsSeen } from "./stated.ts";
import { DATA_TABLE, ROSTER_MATCH, TABLE_ROW } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How many undetermined cells a table lists by place; the count is always whole. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export const UNDETERMINED_LISTED = 200;

/** The most rows one page answers. */
const PAGE_MAX = 500;

// ---- reading what is given ----

/** An extent from outside, or `null`. */
export function sourceExtent(value: unknown): SourceExtent | null {
  if (!isObject(value)) return null;
  if (keysAre(value, ["whole"]) && (value.whole === "file" || value.whole === "export")) return { whole: value.whole };
  if (keysAre(value, ["sheet", "range"]) && typeof value.sheet === "string" && value.sheet.length > 0)
    if (value.range === null || (typeof value.range === "string" && value.range.length > 0))
      return { sheet: value.sheet, range: value.range };
  return null;
}

/** The extent as `found/formats` reads it: a delimited file or a portal's export read whole, or a sheet's range. */
const cellsExtent = (extent: SourceExtent): CellsExtent =>
  "whole" in extent ? { whole: "delimited" } : { sheet: extent.sheet, range: extent.range };

/** A declared header from outside: distinct names, each non-blank and within its limit, or `null`. */
function header(names: readonly string[]): readonly string[] | null {
  if (names.length === 0) return null;
  const trimmed = names.map((name) => name.trim());
  if (trimmed.some((name) => name.length === 0 || name.length > NAME_MAX)) return null;
  return new Set(trimmed).size === trimmed.length ? trimmed : null;
}

type Judged<T> = T | { readonly refused: "schema_refused" | "vocabulary_unknown"; readonly detail: string };

/** The columns from outside over the declared header: one per name, in its order, each of a field type and a role of
 *  their lists, a role declared once, a role naming an entity saying how it resolves (an identifier space, or a held
 *  crosswalk the call sees, a table with both crosswalk roles) and no other role saying so, a crosswalk declared by
 *  both its ends, and an amount never a percentage. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
function columns(
  state: AnalysisState,
  ctx: CallContext,
  given: readonly unknown[],
  names: readonly string[],
): Judged<readonly Column[]> {
  if (given.length !== names.length) return { refused: "schema_refused", detail: "columns" };
  const out: Column[] = [];
  const roles = new Set<string>();
  for (const [i, one] of given.entries()) {
    if (!isObject(one) || !keysAre(one, ["name", "type", "role", "resolves", "unit", "combinedMeasure", "locale"]))
      return { refused: "schema_refused", detail: `columns[${i}]` };
    if (one.locale !== null && !oneOf(FIGURE_LOCALES, one.locale))
      return { refused: "vocabulary_unknown", detail: "figure_locales" };
    if (typeof one.name !== "string" || one.name.trim() !== names[i])
      return { refused: "schema_refused", detail: `columns[${i}].name` };
    if (!oneOf<FieldType>(fieldTypes, one.type)) return { refused: "vocabulary_unknown", detail: "field_types" };
    if (one.role !== null && !oneOf(COLUMN_ROLES, one.role))
      return { refused: "vocabulary_unknown", detail: "column_roles" };
    const role = one.role as ColumnRole | null;
    if (role !== null && roles.has(role)) return { refused: "schema_refused", detail: `columns[${i}].role` };
    if (role !== null) roles.add(role);
    if (typeof one.combinedMeasure !== "boolean" || !(one.unit === null || typeof one.unit === "string"))
      return { refused: "schema_refused", detail: `columns[${i}]` };
    const unit = one.unit === null ? null : one.unit.trim();
    if (unit !== null && (unit.length === 0 || unit.length > NAME_MAX))
      return { refused: "schema_refused", detail: `columns[${i}].unit` };
    if (role === "amount" && (unit === "percent" || unit === "%"))
      return { refused: "schema_refused", detail: `columns[${i}].unit` };
    const resolves = resolvesOf(state, ctx, one.resolves);
    if (resolves === undefined) return { refused: "schema_refused", detail: `columns[${i}].resolves` };
    const named = role !== null && RESOLVED_ROLES.includes(role);
    // A crosswalk's far end may name the space its values are identifiers in, so a join read through it resolves.
    const farEnd = role === "crosswalk_to" && (resolves === null || "space" in resolves);
    if (!farEnd && named !== (resolves !== null))
      return { refused: "schema_refused", detail: `columns[${i}].resolves` };
    const locale = one.locale as FigureLocale | null;
    out.push({
      name: names[i] as string,
      type: one.type,
      role,
      resolves,
      unit,
      combinedMeasure: one.combinedMeasure,
      locale,
    });
  }
  if (roles.has("crosswalk_from") !== roles.has("crosswalk_to"))
    return { refused: "schema_refused", detail: "crosswalk" };
  return out;
}

/** Whether a value from outside is a column with every part of its type. Whether it fits its table is for the
 *  declaration to judge. */
export const isColumn = (one: unknown): one is Column =>
  isObject(one) &&
  keysAre(one, ["name", "type", "role", "resolves", "unit", "combinedMeasure", "locale"]) &&
  typeof one.name === "string" &&
  oneOf<FieldType>(fieldTypes, one.type) &&
  (one.role === null || oneOf(COLUMN_ROLES, one.role)) &&
  (one.resolves === null ||
    (isObject(one.resolves) &&
      ((keysAre(one.resolves, ["space"]) && typeof one.resolves.space === "string") ||
        (keysAre(one.resolves, ["crosswalk"]) && shaKey(one.resolves.crosswalk) !== null)))) &&
  (one.unit === null || typeof one.unit === "string") &&
  typeof one.combinedMeasure === "boolean" &&
  (one.locale === null || oneOf(FIGURE_LOCALES, one.locale));

/** How a column resolves, from outside: `null` for none, `undefined` where it is not a space or a crosswalk the call
 *  sees. */
function resolvesOf(state: AnalysisState, ctx: CallContext, value: unknown): Column["resolves"] | undefined {
  if (value === null) return null;
  if (!isObject(value)) return undefined;
  if (keysAre(value, ["space"]) && typeof value.space === "string" && /^[a-z0-9_.-]{1,64}$/.test(value.space))
    return { space: value.space };
  if (keysAre(value, ["crosswalk"])) {
    const key = shaKey(value.crosswalk);
    const held = key === null ? null : tableRow(state, ctx, key);
    if (held === null) return undefined;
    const roles = json<readonly Column[]>(held.columns).map((column) => column.role);
    if (!roles.includes("crosswalk_from") || !roles.includes("crosswalk_to")) return undefined;
    return { crosswalk: key as TableKey };
  }
  return undefined;
}

/** A vintage from outside: `null` for none, `undefined` where it is not a key and a validity civil time reads. */
export function vintageOf(value: unknown): Vintage | null | undefined {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, ["key", "valid"])) return undefined;
  if (typeof value.key !== "string" || value.key.trim().length === 0 || value.key.length > NAME_MAX) return undefined;
  const valid = asJson(value.valid);
  if (!isObject(valid) || !isObject(valid.valid)) return undefined;
  const probe = validAt(valid as unknown as Validity, { value: "2000-01-01", precision: "day", zone: "UTC" });
  if (typeof probe === "object" && "refused" in probe) return undefined;
  return { key: value.key.trim(), valid: valid as unknown as AsJson<Validity> };
}

// ---- cells ----

/** Whether a figure's text is one two locales would read differently: a single group of three digits after one
 *  separator, which one locale reads as thousands and another as a decimal fraction. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
const localeAmbiguous = (cell: string): boolean =>
  /^[^\d]*\d{1,3}([.,])\d{3}(?![\d.,])/.test(cell.trim()) && !/\d[.,]\d{3}[.,]/.test(cell);

/** A figure of a column whose stated locale writes a comma before the fraction, in canonical form: the comma and the
 *  point exchanged, so `1.234,5` is held as `1,234.5`. Any other cell, and text that is no figure, is held as written. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
function canonicalCell(column: Column, cell: string | null): string | null {
  if (cell === null || column.locale !== "decimal_comma" || (column.type !== "number" && column.type !== "integer"))
    return cell;
  if (!/^[^\d]*[\d.,]+[^\d]*$/.test(cell.trim())) return cell;
  return cell.replace(/[.,]/g, (mark) => (mark === "." ? "," : "."));
}

/** Why a cell is undetermined as its column's type, or `null`: never coerced, and an empty cell is empty, not
 *  undetermined. A figure two locales read differently is undetermined only where the column states no locale. */
// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
export function cellWhy(type: FieldType, cell: string | null, locale: FigureLocale | null): CellWhy | null {
  if (cell === null || cell.trim() === "") return null;
  const v = cell.trim();
  switch (type) {
    case "string":
      return null;
    case "boolean":
      return v === "true" || v === "false" ? null : "type_mismatch";
    case "date":
      return isCalendarDate(v) ? null : "type_mismatch";
    case "datetime":
      return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?Z?$/.test(v) && isCalendarDate(v.slice(0, 10))
        ? null
        : "type_mismatch";
    default: {
      if (locale === null && localeAmbiguous(v)) return "locale_ambiguous";
      const figure = parseFigure(v);
      if (!figure.ok) return "type_mismatch";
      if (type === "integer" && (figure.precision === "range" || /\.\d*[1-9]/.test(figure.value)))
        return "type_mismatch";
      return null;
    }
  }
}

/** One field of a CSV line, quoted only where RFC 4180 needs it. */
const csvField = (cell: string | null): string =>
  cell === null ? "" : /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;

/** The canonical bytes of a table: the canonical JSON of its columns and declared header, then its header and each
 *  row as RFC 4180 lines ended CRLF, in UTF-8. One table has one fingerprint whatever delimiter the source used, and a
 *  table's types are part of what it is. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export function canonicalBytes(
  cols: readonly Column[],
  names: readonly string[],
  rows: readonly (readonly (string | null)[])[],
): Uint8Array {
  const lines = [
    canonicalJson({ columns: cols as unknown as JsonValue, header: names as unknown as JsonValue }),
    names.map(csvField).join(","),
    ...rows.map((row) => row.map(csvField).join(",")),
  ];
  return utf8(`${lines.join("\r\n")}\r\n`);
}

type Built = {
  readonly rows: readonly (readonly (string | null)[])[];
  readonly rowNumbers: readonly number[];
  readonly undetermined: readonly CellUndetermined[];
  readonly count: number;
};

/** The rows read into canonical cells under the columns: the header row dropped where it repeats the declared header;
 *  each row as wide as the header, a cell beyond it refusing the schema; a cell `found/formats` could not read, or one
 *  not of its column's type, listed undetermined; a typed boolean in its lower-case form. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
function build(
  cols: readonly Column[],
  names: readonly string[],
  read: Awaited<ReturnType<typeof readCells>> & { readonly ok: true },
): Built | null {
  const width = names.length;
  const unreadable = new Set(read.undetermined.map((cell) => `${cell.row}:${cell.column}`));
  const booleans = new Set(read.typed.filter((cell) => cell.kind === "boolean").map((c) => `${c.row}:${c.column}`));
  const rows: (string | null)[][] = [];
  const numbers: number[] = [];
  const undetermined: CellUndetermined[] = [];
  let count = 0;
  for (const [i, given] of read.rows.entries()) {
    const number = read.rowNumbers[i] as number;
    if (i === 0 && given.length >= width && names.every((name, k) => (given[k] ?? "").trim() === name)) {
      if (given.slice(width).every((cell) => cell === null || cell.trim() === "")) continue;
    }
    if (given.slice(width).some((cell) => cell !== null && cell.trim() !== "")) return null;
    const row: (string | null)[] = [];
    for (let k = 0; k < width; k++) {
      const place = `${number}:${read.firstColumn + k}`;
      const column = cols[k] as Column;
      let cell = canonicalCell(column, given[k] ?? null);
      if (cell !== null && booleans.has(place)) cell = cell.toLowerCase();
      const why: CellWhy | null = unreadable.has(place) ? "unreadable" : cellWhy(column.type, cell, column.locale);
      if (why !== null) {
        count++;
        if (undetermined.length < UNDETERMINED_LISTED) undetermined.push({ row: number, column: column.name, why });
      }
      row.push(cell === null || cell === "" ? null : cell);
    }
    rows.push(row);
    numbers.push(number);
  }
  return { rows, rowNumbers: numbers, undetermined, count };
}

// ---- held tables ----

/** What a frozen table of uses is kept with: its acts' events and grades, in row order, and what states each thing its
 *  rows tell, absent in one frozen before that was kept. */
export type UsesRead = {
  readonly events: readonly string[];
  readonly grades: readonly Grade[];
  readonly rests?: Rests;
};

/** The held table of a key, when the call may see it: its first declaration the call may see, a captured table
 *  following its document's sight and a frozen table of uses its events' and that of what states each thing its rows
 *  tell of them. A table is never withheld because a capture the call may not see holds the same bytes. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function tableRow(state: AnalysisState, ctx: CallContext, key: string): Row | null {
  return declarationsOf(state, key).find((row) => tableSeen(state, ctx, row)) ?? null;
}

/** Every declaration of a key, in the order declared. */
export const declarationsOf = (state: AnalysisState, key: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE key = ${key} ORDER BY seq`);

/** The declaration of a key a new act repeats, when the call may see it and its focus: one that `same` says matches;
 *  else `null`, and the act is held as a declaration of its own. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export function repeated(state: AnalysisState, ctx: CallContext, key: string, same: (row: Row) => boolean): Row | null {
  return (
    declarationsOf(state, key).find(
      (row) => tableSeen(state, ctx, row) && (row.focus === null || focusSeen(ctx, row.focus) !== null) && same(row),
    ) ?? null
  );
}

/** Whether the call may see a held table: not made in a project fenced from it, and resting on what it sees. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function tableSeen(state: AnalysisState, ctx: CallContext, row: Row): boolean {
  if (!state.open(ctx, row.focus)) return false;
  if (row.document !== null) return state.sees(ctx, text(row.document));
  if (row.uses === null) return true;
  const { events, rests } = json<UsesRead>(row.uses);
  return restsSeen(state, ctx, rests) && events.every((event) => restSeen(state, ctx, event));
}

/** Whether the call may see a declaration, by its number. */
export function declarationSeen(state: AnalysisState, ctx: CallContext, declaration: number): boolean {
  const [row] = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${declaration}`);
  return row !== undefined && tableSeen(state, ctx, row);
}

/** One declaration of a table superseded by a later one of another table with the same vintage and period. */
export type Supersession = { readonly superseded: number; readonly superseding: number };

/** Every supersession of a table, whoever may see it, the earliest superseding declaration first. */
export const supersessionsOf = (state: AnalysisState, key: string): readonly Supersession[] => {
  const period = (vintage: unknown) => canonicalJson(json<Vintage>(vintage).valid as unknown as JsonValue);
  return state
    .rows(
      sql`SELECT a.seq AS superseded, a.vintage AS held, b.seq AS superseding, b.vintage AS later FROM ${DATA_TABLE} a JOIN ${DATA_TABLE} b ON b.vintage_key = a.vintage_key AND b.seq > a.seq AND b.key != a.key WHERE a.key = ${key} ORDER BY b.seq, a.seq`,
    )
    .filter((one) => period(one.held) === period(one.later))
    .map((one) => ({ superseded: Number(one.superseded), superseding: Number(one.superseding) }));
};

/** Whether a supersession holds for the call: only where it may see both declarations. */
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const supersessionSeen = (state: AnalysisState, ctx: CallContext, one: Supersession): boolean =>
  declarationSeen(state, ctx, one.superseded) && declarationSeen(state, ctx, one.superseding);

/** The first table the call may see that superseded a table, or `null`. */
function supersededBy(state: AnalysisState, ctx: CallContext, key: string): TableKey | null {
  const first = supersessionsOf(state, key).find((one) => supersessionSeen(state, ctx, one));
  if (first === undefined) return null;
  const [later] = state.rows(sql`SELECT key FROM ${DATA_TABLE} WHERE seq = ${first.superseding}`);
  return later === undefined ? null : (text(later.key) as TableKey);
}

/** A held table as the call reads it: a table that superseded it is named only where the call may see that one. */
export function tableOf(state: AnalysisState, ctx: CallContext, row: Row): Table {
  const vintage = row.vintage === null ? null : json<Vintage>(row.vintage);
  return {
    key: text(row.key) as TableKey,
    capture: text(row.capture) as Table["capture"],
    extent: json<SourceExtent>(row.extent),
    columns: json<readonly Column[]>(row.columns),
    header: json<readonly string[]>(row.header),
    rows: Number(row.rows),
    bytes: Number(row.bytes),
    undetermined: {
      count: Number(row.undetermined_count),
      listed: json<readonly CellUndetermined[]>(row.undetermined),
    },
    vintage,
    supersededBy: supersededBy(state, ctx, text(row.key)),
    focus: focusSeen(ctx, row.focus),
    by: text(row.author) as Table["by"],
    at: text(row.made_at) as Instant,
  };
}

/** A table's rows in their order: the row number and the cells. */
export function rowsOf(
  state: AnalysisState,
  key: string,
): readonly {
  readonly row: number;
  readonly cells: readonly (string | null)[];
}[] {
  return state.rows(sql`SELECT row, cells FROM ${TABLE_ROW} WHERE data_table = ${key} ORDER BY seq`).map((one) => ({
    row: Number(one.row),
    cells: json<readonly (string | null)[]>(one.cells),
  }));
}

/** The crosswalks read for one page or table, each once: its pairs by the value at its near end, and its far end's
 *  space. */
export type Walks = Map<string, { readonly pairs: ReadonlyMap<string, string>; readonly space: string | null } | null>;

/** A crosswalk read once: the first partner its far end lists for each value at its near end. */
function walkOf(state: AnalysisState, key: string, walks: Walks) {
  if (walks.has(key)) return walks.get(key) ?? null;
  const [walk] = state.rows(sql`SELECT columns FROM ${DATA_TABLE} WHERE key = ${key} LIMIT 1`);
  let read: { readonly pairs: ReadonlyMap<string, string>; readonly space: string | null } | null = null;
  if (walk !== undefined) {
    const cols = json<readonly Column[]>(walk.columns);
    const from = cols.findIndex((one) => one.role === "crosswalk_from");
    const end = cols[cols.findIndex((one) => one.role === "crosswalk_to")];
    const to = end === undefined ? -1 : cols.indexOf(end);
    const pairs = new Map<string, string>();
    for (const row of rowsOf(state, key)) {
      const near = row.cells[from]?.trim();
      const far = row.cells[to];
      if (near !== undefined && far !== null && far !== undefined && !pairs.has(near)) pairs.set(near, far);
    }
    read =
      end === undefined
        ? null
        : { pairs, space: end.resolves !== null && "space" in end.resolves ? end.resolves.space : null };
  }
  walks.set(key, read);
  return read;
}

/** A cell's value and the space it resolves in: through its column's space, or through its captured crosswalk to the
 *  partner its other end lists and that end's space; `null` where the crosswalk lists none. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
export function crossed(
  state: AnalysisState,
  column: Column,
  value: string,
  walks: Walks,
): { readonly value: string; readonly space: string | null } | null {
  const resolves = column.resolves;
  if (resolves === null) return { value, space: null };
  if ("space" in resolves) return { value, space: resolves.space };
  const walk = walkOf(state, resolves.crosswalk, walks);
  const found = walk?.pairs.get(value.trim());
  if (walk === null || found === undefined) return null;
  return { value: found, space: walk.space };
}

/** The entities the roster rows of a declaration resolved to, by each row's order in the table. */
export const rosterMatches = (
  state: AnalysisState,
  declaration: number,
): ReadonlyMap<number, Readonly<Record<string, string>>> =>
  new Map(
    state
      .rows(sql`SELECT seq, resolved FROM ${ROSTER_MATCH} WHERE declaration = ${declaration}`)
      .map((one) => [Number(one.seq), json<Record<string, string>>(one.resolved)]),
  );

/** A held table's grade as an input, with why: its capture's grade, capped by the reading of its cells, a single
 *  machine reading, at C; a frozen table of uses takes its weakest row's. */
// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
export function tableGrade(row: Row): { readonly grade: Grade; readonly why: InputGradeWhy } {
  const grade = json<Grade>(row.grade);
  if (row.document === null) return { grade, why: "testimony" };
  if (grade.scale === "capture" && (grade.letter === "A" || grade.letter === "B"))
    return { grade: { scale: "capture", letter: "C" }, why: "derivation_cap" };
  return { grade, why: "capture" };
}

// ---- the ops ----

/** Declares a table from a capture, as the member's act. */
// canon:sma7zs — A table is declared by a member from a captured source, never by a machine
// canon:skqqds — The raw file of a table is never changed
// canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
export async function declareTableRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Table,
  | "arguments_malformed"
  | "not_a_member"
  | "capture_unknown"
  | "document_not_in_use"
  | "vocabulary_unknown"
  | "schema_refused"
  | "date_malformed"
  | "table_over"
  | "port_refused"
  | "focus_refused"
  | "hypotheses_unreadable"
> {
  const args = parseDeclareTable(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (state.hypothesis === null) return refuse("hypotheses_unreadable");
  const capture = shaKey(args.value.capture);
  const extent = sourceExtent(args.value.extent);
  if (capture === null || extent === null) return refuse("arguments_malformed");
  return declareFrom(state, ctx, {
    capture,
    extent,
    columns: args.value.columns,
    header: args.value.header,
    vintage: args.value.vintage,
    focus: args.value.focus,
  });
}

/** Declares a table from what is given, already parsed. */
async function declareFrom(state: AnalysisState, ctx: CallContext, given: TableGiven) {
  const judged = await judgeTable(state, ctx, given);
  if (!judged.ok) return judged;
  const { key, held, write } = judged.value;
  if (held !== null) return accept(tableOf(state, ctx, held));
  state.write(ctx, write);
  const made = declarationsOf(state, key).at(-1);
  if (made === undefined) throw new TypeError("analysis: a declared table was not held");
  return accept(tableOf(state, ctx, made));
}

/** What a table is declared from, already parsed. */
type TableGiven = {
  readonly capture: string;
  readonly extent: SourceExtent;
  readonly columns: readonly unknown[];
  readonly header: readonly string[];
  readonly vintage: unknown;
  readonly focus: string | null;
};

/** Judges and reads a table from what is given, and returns its key, the same declaration where it is already held, and
 *  what writes it in a transaction (nothing where it is held): the act `declareTable` and an adopted proposal perform. */
export async function judgeTable(state: AnalysisState, ctx: CallContext, given: TableGiven) {
  const names = header(given.header);
  if (names === null) return refuse("schema_refused", { detail: "header" });
  const cols = columns(state, ctx, given.columns, names);
  if ("refused" in cols) return refuse(cols.refused, { detail: cols.detail });
  const vintage = vintageOf(given.vintage);
  if (vintage === undefined) return refuse("date_malformed");
  if (given.focus !== null && (idText(given.focus) === null || !focusAllowed(state, ctx, given.focus)))
    return refuse("focus_refused");
  const bound = "whole" in given.extent ? boundOf("table", "bytes") : boundOf("workbook", "bytes");
  const captured = await readCapture(state, ctx, given.capture, bound, "table_over");
  if (!captured.ok) return captured;
  const read = await readCells(captured.value.bytes, cellsExtent(given.extent));
  if (!read.ok) {
    if (read.code === "over-limit") return refuse("table_over", { size: read.size, bound: read.limit });
    return refuse("port_refused", { portCode: read.code });
  }
  // A file whose delimiter could not be told is read as one column; it is never taken as the declared columns.
  if (read.dialect !== null && read.dialect.delimiter === null && names.length > 1)
    return refuse("port_refused", { portCode: read.dialect.delimiterUndetermined });
  const built = build(cols, names, read);
  if (built === null) return refuse("schema_refused", { detail: "width" });
  const cells = built.rows.length * names.length;
  const cellsBound = boundOf("table", "cells");
  if (cells > cellsBound) return refuse("table_over", { size: cells, bound: cellsBound });
  const bytes = canonicalBytes(cols, names, built.rows);
  const bytesBound = boundOf("table", "bytes");
  if (bytes.byteLength > bytesBound) return refuse("table_over", { size: bytes.byteLength, bound: bytesBound });
  const key = sha256(bytes);
  // The same bytes declared again from the same capture, extent, vintage and focus are the declaration held; from
  // another capture, or one the call may not see, they are a declaration of their own, whose sight is its capture's.
  const extentJson = canonicalJson(given.extent as unknown as JsonValue);
  const vintageJson = vintage === null ? null : JSON.stringify(vintage);
  const held = repeated(
    state,
    ctx,
    key,
    (row) =>
      text(row.capture) === given.capture &&
      text(row.extent) === extentJson &&
      row.vintage === vintageJson &&
      row.focus === given.focus,
  );
  if (held !== null) return accept({ key, held, write: (_: Transaction): void => undefined });
  const rowsHeld = declarationsOf(state, key).length > 0;
  const resolved = await resolveRosters(state, ctx, cols, built, vintage);
  const now = state.now();
  const write = (tx: Transaction): void => {
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${DATA_TABLE} (key, capture, extent, document, grade, columns, header, rows, bytes, undetermined_count, undetermined, vintage_key, vintage, uses, focus, author, made_at) VALUES (${key}, ${given.capture}, ${extentJson}, ${captured.value.document}, ${JSON.stringify(captured.value.grade)}, ${JSON.stringify(cols)}, ${JSON.stringify(names)}, ${built.rows.length}, ${bytes.byteLength}, ${built.count}, ${JSON.stringify(built.undetermined)}, ${vintage?.key ?? null}, ${vintageJson}, ${null}, ${given.focus}, ${ctx.caller}, ${now}) RETURNING seq`,
    );
    for (const [seq, matched] of Object.entries(resolved))
      must(
        append(tx, ROSTER_MATCH, {
          declaration: Number(made?.seq),
          seq: Number(seq),
          resolved: JSON.stringify(matched),
        }),
        "a roster's match",
      );
    if (rowsHeld) return;
    for (const [seq, row] of built.rows.entries())
      must(
        append(tx, TABLE_ROW, {
          data_table: key,
          seq,
          row: built.rowNumbers[seq] as number,
          cells: JSON.stringify(row),
        }),
        "a table's row",
      );
  };
  return accept({ key, held: null, write });
}

/** The entities a roster's organisation and person columns name, each value resolved once through the identifier
 *  space its column resolves through, or through its captured crosswalk and the space of that one's far end, on the
 *  vintage's first day or today; a value that comes to no space, or to no entity, is left unresolved. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
async function resolveRosters(
  state: AnalysisState,
  ctx: CallContext,
  cols: readonly Column[],
  built: Built,
  vintage: Vintage | null,
): Promise<Record<number, Record<string, string>>> {
  const out: Record<number, Record<string, string>> = {};
  const roster = cols
    .map((column, index) => ({ column, index }))
    .filter(({ column }) => column.role === "roster_organisation" || column.role === "roster_person");
  if (roster.length === 0) return out;
  const from = vintage === null ? null : (vintage.valid as unknown as Validity).valid.from;
  const at = typeof from === "string" && isCalendarDate(from) ? from : state.now().slice(0, 10);
  const memo = new Map<string, string | null>();
  const walks: Walks = new Map();
  for (const [seq, row] of built.rows.entries())
    for (const { column, index } of roster) {
      const value = row[index];
      if (value === null || value === undefined) continue;
      const through = crossed(state, column, value, walks);
      if (through === null || through.space === null) continue;
      const { space } = through;
      const memoKey = `${space}\u0000${through.value}`;
      if (!memo.has(memoKey)) {
        const found = await call(state.ops, ctx, entityByIdentifier, { space, value: through.value.trim(), at });
        memo.set(memoKey, found.ok && found.value.found === "entity" ? found.value.entity : null);
      }
      const entity = memo.get(memoKey);
      if (entity !== null && entity !== undefined) out[seq] = { ...(out[seq] ?? {}), [column.role as string]: entity };
    }
  return out;
}

/** Answers a table with a page of its rows. */
export async function readTableRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly table: Table; readonly rows: Page<TableRow> },
  "arguments_malformed" | "table_unknown" | "position_malformed"
> {
  const args = parseReadTable(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const after = seqAfter(args.value.after);
  if (after === null) return refuse("position_malformed");
  const row = tableRow(state, ctx, args.value.table);
  if (row === null) return refuse("table_unknown");
  const page = state.rows(
    sql`SELECT seq, row, cells FROM ${TABLE_ROW} WHERE data_table = ${text(row.key)} AND seq >= ${after} ORDER BY seq LIMIT ${limit + 1}`,
  );
  const items = page.slice(0, limit).map((one) => ({
    row: Number(one.row),
    cells: json<readonly (string | null)[]>(one.cells),
  }));
  const next = page.length > limit ? String(after + limit) : null;
  return accept({ table: tableOf(state, ctx, row), rows: { items, next } });
}

/** Answers which version of a dataset is valid on a date, among those the call may see. */
// canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
export async function tableValidOnRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<ValidOn, "arguments_malformed" | "date_malformed"> {
  const args = parseValidOn(given);
  if (!args.ok) return args;
  if (!isCalendarDate(args.value.at)) return refuse("date_malformed");
  return accept(validOn(state, ctx, args.value.vintage, args.value.at));
}

/** Which held version of a dataset the call may see is valid on a day. */
export function validOn(state: AnalysisState, ctx: CallContext, key: string, at: string): ValidOn {
  const seen = new Set<string>();
  const held = state
    .rows(sql`SELECT * FROM ${DATA_TABLE} WHERE vintage_key = ${key} ORDER BY key, seq`)
    .filter((row) => tableSeen(state, ctx, row))
    .filter((row) => !seen.has(text(row.key)) && seen.add(text(row.key)) !== undefined);
  const read = held.map((row) => text(row.key) as TableKey);
  const day = { value: at, precision: "day" as const, zone: state.zone() };
  const answers = held.map((row) => validAt(json<Vintage>(row.vintage).valid as unknown as Validity, day));
  const inside = held.filter((_, i) => answers[i] === "in");
  const open = answers.some((answer) => answer !== "in" && answer !== "out");
  if (open) return { undetermined: "vintage_open", tables: read };
  if (inside.length > 1) return { undetermined: "several_settle", tables: read };
  const [one] = inside;
  if (one === undefined) return { undetermined: "none_settles", tables: read };
  return { table: text(one.key) as TableKey };
}
