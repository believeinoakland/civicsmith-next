// Tables: a member declares one from a capture, read to its end through `found/formats`, held as canonical bytes with
// its schema and declared header and keyed by their fingerprint, or takes up a proposal of one in the same way; reads of
// a table, of the tables held and of which version is valid on a date; and how the call's sight of a table is judged.
import { type FieldType, fieldTypes, parseFigure } from "@civicsmith/found-calc";
import { isCalendarDate, type Validity, validAt } from "@civicsmith/found-civil-time";
import { type CellsExtent, readCells } from "@civicsmith/found-formats";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { Grade } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  type Instant,
  type JsonValue,
  type Outcome,
  type Refused,
  sha256,
} from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type AsJson, type DocumentId, entityByIdentifier, type Page } from "@civicsmith/substrate-entities";
import { statedOrder } from "@civicsmith/substrate-time";
import type {
  CellUndetermined,
  CellWhy,
  Column,
  ColumnRole,
  CountedGradeWhy,
  FigureLocale,
  SourceExtent,
  SupersessionId,
  Table,
  TableKey,
  TableRow,
  TableTaking,
  ValidOn,
  Vintage,
} from "../contract.ts";
import { focusAllowed, focusSeen } from "./acts.ts";
import { heldOutOfUse, readCapture } from "./citations.ts";
import {
  COLUMN_ROLES,
  FIGURE_LOCALES,
  oneOf,
  parseDeclareTable,
  parseReadTable,
  parseTablesHeld,
  parseValidOn,
  RESOLVED_ROLES,
} from "./declare.ts";
import { heldList, holdList, listOf } from "./lists.ts";
import { accept, must, refuse } from "./outcome.ts";
import { utf8 } from "./platform.ts";
import { about, aboutColumn, CODES_OF, over, passedOn } from "./refusals.ts";
import { asJson, idText, isObject, json, keysAre, NAME_MAX, seqAfter, shaKey, text, wholeIn } from "./shapes.ts";
import { type DatasetsState, isMember, runIn } from "./state.ts";
import { type Rests, restSeen, restsSeen } from "./stated.ts";
import { DATA_TABLE, ROSTER_MATCH, TABLE_ROW } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How many undetermined cells a table lists by place; the count is always whole. */
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
export const UNDETERMINED_LISTED = 200;

/** The most rows one page of a table answers. */
const PAGE_MAX = 500;
/** The most tables one page of them answers. */
const TABLES_MAX = 100;
/** The most bytes of JSON one row here holds, under what the store takes in a row (about 2 MB). */
const ROW_BYTES = 2_000_000;

// ---- reading what is given ----

/** An extent from outside, or `null`. */
function sourceExtent(value: unknown): SourceExtent | null {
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

/** The columns from outside over the declared header: one per name, in its order, each of a field type and a role of
 *  their lists, a role declared once, a role naming an entity saying how it resolves (an identifier space, or a held
 *  crosswalk the call sees, a table with both crosswalk roles) and no other role saying so, a crosswalk declared by
 *  both its ends, and an amount never a percentage. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
function columns(
  state: DatasetsState,
  ctx: CallContext,
  given: readonly unknown[],
  names: readonly string[],
): readonly Column[] | Refused<"schema_refused" | "vocabulary_unknown", OffendingItems> {
  if (given.length !== names.length) return about("schema_refused", "columns");
  const out: Column[] = [];
  const roles = new Set<string>();
  for (const [i, one] of given.entries()) {
    if (!isObject(one) || !keysAre(one, ["name", "type", "role", "resolves", "unit", "combinedMeasure", "locale"]))
      return aboutColumn("schema_refused", "column", i);
    if (one.locale !== null && !oneOf(FIGURE_LOCALES, one.locale)) return about("vocabulary_unknown", "figure_locales");
    if (typeof one.name !== "string" || one.name.trim() !== names[i])
      return aboutColumn("schema_refused", "column_name", i);
    if (!oneOf<FieldType>(fieldTypes, one.type)) return about("vocabulary_unknown", "field_types");
    if (one.role !== null && !oneOf(COLUMN_ROLES, one.role)) return about("vocabulary_unknown", "column_roles");
    const role = one.role as ColumnRole | null;
    if (role !== null && roles.has(role)) return aboutColumn("schema_refused", "column_role", i);
    if (role !== null) roles.add(role);
    if (typeof one.combinedMeasure !== "boolean" || !(one.unit === null || typeof one.unit === "string"))
      return aboutColumn("schema_refused", "column", i);
    const unit = one.unit === null ? null : one.unit.trim();
    if (unit !== null && (unit.length === 0 || unit.length > NAME_MAX))
      return aboutColumn("schema_refused", "column_unit", i);
    if (role === "amount" && (unit === "percent" || unit === "%"))
      return aboutColumn("schema_refused", "column_unit", i);
    const resolves = resolvesOf(state, ctx, one.resolves);
    if (resolves === undefined) return aboutColumn("schema_refused", "column_resolves", i);
    const named = role !== null && RESOLVED_ROLES.includes(role);
    // A crosswalk's far end may name the space its values are identifiers in, so a join read through it resolves.
    const farEnd = role === "crosswalk_to" && (resolves === null || "space" in resolves);
    if (!farEnd && named !== (resolves !== null)) return aboutColumn("schema_refused", "column_resolves", i);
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
  if (roles.has("crosswalk_from") !== roles.has("crosswalk_to")) return about("schema_refused", "crosswalk");
  return out;
}

/** How a column resolves, from outside: `null` for none, `undefined` where it is not a space or a crosswalk the call
 *  sees. */
function resolvesOf(state: DatasetsState, ctx: CallContext, value: unknown): Column["resolves"] | undefined {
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
function vintageOf(value: unknown): Vintage | null | undefined {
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

/** Whether a figure's text holds a number two locales would read differently, a range's either end being one: a single
 *  group of three digits after one mark, which one locale reads as thousands and another as a decimal fraction. After a
 *  lone zero it is a fraction in both. The evaluator tells one so too. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
const localeAmbiguous = (cell: string): boolean =>
  (cell.match(/\d[\d.,]*/g) ?? []).some((number) => /^[1-9]\d{0,2}[.,]\d{3}$/.test(number));

const isFigures = (type: FieldType): boolean => type === "number" || type === "integer";

/** A figure of a column whose stated locale writes a comma before the fraction, in canonical form: the comma and the
 *  point of each number in it exchanged, so `1.234,5` is held as `1,234.5` and `1.500-2.000` as `1,500-2,000`. Any other
 *  cell, and text that is a figure in neither form, is held as written. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
export function canonicalCell(type: FieldType, locale: FigureLocale | null, cell: string): string {
  if (locale !== "decimal_comma" || !isFigures(type) || !/[.,]/.test(cell)) return cell;
  const exchanged = cell.replace(/(?<=\d)[.,]|[.,](?=\d)/g, (mark) => (mark === "." ? "," : "."));
  return parseFigure(exchanged).ok || parseFigure(cell).ok ? exchanged : cell;
}

/** A number as a workbook stores one, in canonical form: a point before its fraction, whatever locale its column states,
 *  since the file stores the number and not how a sheet shows it. One with three places gets a fourth, a zero, so that
 *  nothing that reads the table takes the point for a mark between thousands. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
const storedNumber = (cell: string): string => (/^-?[1-9]\d{0,2}\.\d{3}$/.test(cell) ? `${cell}0` : cell);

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

/** The canonical bytes of a table: the canonical JSON of its columns and declared header, then its header, and each row
 *  with the number its sheet gave it before its cells, as RFC 4180 lines ended CRLF, in UTF-8. One table has one
 *  fingerprint whatever delimiter the source used, and a table's types and its rows' numbers are part of what it is. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export function canonicalBytes(
  cols: readonly Column[],
  names: readonly string[],
  rows: readonly TableRow[],
): Uint8Array {
  const lines = [
    canonicalJson({ columns: cols as unknown as JsonValue, header: names as unknown as JsonValue }),
    names.map(csvField).join(","),
    ...rows.map(({ row, cells }) => [String(row), ...cells.map(csvField)].join(",")),
  ];
  return utf8(`${lines.join("\r\n")}\r\n`);
}

type Built = {
  readonly rows: readonly TableRow[];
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
  const rows: TableRow[] = [];
  const undetermined: CellUndetermined[] = [];
  let count = 0;
  for (const [i, given] of read.rows.entries()) {
    const number = read.rowNumbers[i] as number;
    const numbers = new Set(read.numbers[i]);
    if (i === 0 && given.length >= width && names.every((name, k) => (given[k] ?? "").trim() === name)) {
      if (given.slice(width).every((cell) => cell === null || cell.trim() === "")) continue;
    }
    if (given.slice(width).some((cell) => cell !== null && cell.trim() !== "")) return null;
    const row: (string | null)[] = [];
    for (let k = 0; k < width; k++) {
      const place = `${number}:${read.firstColumn + k}`;
      const column = cols[k] as Column;
      let cell = given[k] ?? null;
      if (cell !== null && isFigures(column.type))
        cell = numbers.has(read.firstColumn + k) ? storedNumber(cell) : canonicalCell(column.type, column.locale, cell);
      if (cell !== null && booleans.has(place)) cell = cell.toLowerCase();
      const why: CellWhy | null = unreadable.has(place) ? "unreadable" : cellWhy(column.type, cell, column.locale);
      if (why !== null) {
        count++;
        if (undetermined.length < UNDETERMINED_LISTED) undetermined.push({ row: number, column: column.name, why });
      }
      row.push(cell === null || cell === "" ? null : cell);
    }
    rows.push({ row: number, cells: row });
  }
  return { rows, undetermined, count };
}

// ---- held tables ----

/** What a frozen table of uses is kept with: its acts' events and grades, in row order, and what states each thing its
 *  rows tell. */
export type UsesRead = {
  readonly events: readonly string[];
  readonly grades: readonly Grade[];
  readonly rests: Rests;
};

/** One act of a frozen table of uses, as it is held. */
type UseHeld = { readonly event: string; readonly grade: Grade };

/** Keeps, with a declaration of a frozen table of uses, what it is kept with, in the transaction that declares it. */
export function holdUses(tx: Transaction, declaration: number, { events, grades, rests }: UsesRead): void {
  const uses = events.map((event, i) => ({ event, grade: grades[i] as unknown as JsonValue }));
  holdList(tx, listOf.uses(declaration), uses);
  holdList(tx, listOf.rests(declaration), rests);
}

/** What a declaration of a frozen table of uses is kept with. */
export function usesOf(state: DatasetsState, row: Row): UsesRead {
  const uses = heldList<UseHeld>(state, listOf.uses(Number(row.seq)));
  return {
    events: uses.map(({ event }) => event),
    grades: uses.map(({ grade }) => grade),
    rests: heldList(state, listOf.rests(Number(row.seq))),
  };
}

/** The held table of a key, when the call may see it: its first declaration the call may see, a captured table
 *  following its document's sight and a frozen table of uses its events' and that of what states each thing its rows
 *  tell of them. A table is never withheld because a capture the call may not see holds the same bytes. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function tableRow(state: DatasetsState, ctx: CallContext, key: string): Row | null {
  return declarationsOf(state, key).find((row) => tableSeen(state, ctx, row)) ?? null;
}

/** Every declaration of a key, in the order declared. */
export const declarationsOf = (state: DatasetsState, key: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE key = ${key} ORDER BY seq`);

/** The declaration of a key a new act repeats, when the call may see it and its focus: one that `same` says matches;
 *  else `null`, and the act is held as a declaration of its own. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export function repeated(state: DatasetsState, ctx: CallContext, key: string, same: (row: Row) => boolean): Row | null {
  return (
    declarationsOf(state, key).find(
      (row) => tableSeen(state, ctx, row) && (row.focus === null || focusSeen(ctx, row.focus) !== null) && same(row),
    ) ?? null
  );
}

/** Whether the call may see a held table: not made in a project fenced from it, and resting on what it sees. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function tableSeen(state: DatasetsState, ctx: CallContext, row: Row): boolean {
  if (!state.open(ctx, row.focus)) return false;
  if (row.document !== null) return state.sees(ctx, text(row.document));
  const { events, rests } = usesOf(state, row);
  return restsSeen(state, ctx, rests) && events.every((event) => restSeen(state, ctx, event));
}

/** A declaration by its number. */
const declarationOf = (state: DatasetsState, declaration: number): Row | undefined =>
  state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${declaration}`)[0];

/** Whether the call may see a declaration, by its number. */
export function declarationSeen(state: DatasetsState, ctx: CallContext, declaration: number): boolean {
  const row = declarationOf(state, declaration);
  return row !== undefined && tableSeen(state, ctx, row);
}

/** A supersession as it is kept: the number of the declaration superseded, and of the one superseding, which stand in a
 *  table that travels, so a copy put back has the same. */
const SUPERSESSION = /^(\d+)-(\d+)$/;
const declarationsIn = (one: SupersessionId): readonly [number, number] => {
  const read = SUPERSESSION.exec(one);
  if (read === null) throw new TypeError("datasets: what was given is no supersession");
  return [Number(read[1]), Number(read[2])];
};

/** Two declarations of different tables with one vintage: one of the table asked about, and one of another. */
type Beside = { readonly own: Row; readonly other: Row };

/** Each declaration of a table beside each of another table with the same vintage key and period, whoever may see them,
 *  in the order the others were declared. */
const besides = (state: DatasetsState, key: string): readonly Beside[] => {
  const rows = state.rows(
    sql`SELECT seq, key, capture, extent, document, focus, vintage FROM ${DATA_TABLE} WHERE (vintage_key, vintage) IN (SELECT vintage_key, vintage FROM ${DATA_TABLE} WHERE key = ${key}) ORDER BY seq`,
  );
  const own = rows.filter((row) => row.key === key);
  return rows
    .filter((row) => row.key !== key)
    .flatMap((other) => own.filter(({ vintage }) => vintage === other.vintage).map((one) => ({ own: one, other })));
};

/** How one declaration stands to another of the same vintage and period: by the dates their documents state of
 *  themselves, as far as the call may see these. Two readings of one place in one capture have the same dates, so there
 *  alone the later reading is the later. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
const orderOf = (state: DatasetsState, ctx: CallContext, { own, other }: Beside) =>
  own.capture === other.capture && own.extent === other.extent
    ? Number(own.seq) < Number(other.seq)
      ? "earlier"
      : "later"
    : statedOrder(state.time, ctx, text(own.document) as DocumentId, text(other.document) as DocumentId);

/** Every supersession of a table by the dates the call may see, whoever may see the declarations, the superseding one
 *  declared first before the others. */
export const supersessionsIn = (state: DatasetsState, ctx: CallContext, key: string): readonly SupersessionId[] =>
  besides(state, key)
    .filter((beside) => orderOf(state, ctx, beside) === "earlier")
    .map(({ own, other }) => `${Number(own.seq)}-${Number(other.seq)}` as SupersessionId);

/** Whether a supersession holds for the call: only where it may see both declarations, and the order still stands. */
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isSupersessionSeen(state: DatasetsState, ctx: CallContext, one: SupersessionId): boolean {
  const [own, other] = declarationsIn(one).map((declaration) => declarationOf(state, declaration));
  if (own === undefined || other === undefined) return false;
  return (
    tableSeen(state, ctx, own) && tableSeen(state, ctx, other) && orderOf(state, ctx, { own, other }) === "earlier"
  );
}

/** The first table the call may see that superseded a table, and the first it may see that stands beside it in no
 *  order, by any declaration of either. */
// canon:m3nb22 — A count is a disclosure
function standingOf(state: DatasetsState, ctx: CallContext, key: string): Pick<Table, "supersededBy" | "unordered"> {
  let supersededBy: TableKey | null = null;
  const ordered = new Map<TableKey, boolean>();
  for (const beside of besides(state, key)) {
    if (!tableSeen(state, ctx, beside.own) || !tableSeen(state, ctx, beside.other)) continue;
    const other = text(beside.other.key) as TableKey;
    const order = orderOf(state, ctx, beside);
    if (order === "earlier") supersededBy ??= other;
    ordered.set(other, ordered.get(other) === true || order !== "undetermined");
  }
  return { supersededBy, unordered: [...ordered].find(([, isOrdered]) => !isOrdered)?.[0] ?? null };
}

/** A held table as the call reads it: another table is named only where the call may see that one. */
export function tableOf(state: DatasetsState, ctx: CallContext, row: Row): Table {
  const vintage = row.vintage === null ? null : json<Vintage>(row.vintage);
  return {
    key: text(row.key) as TableKey,
    // A frozen table of uses is held under no document, and what stands for a capture and an extent in its row names none.
    capture: row.document === null ? null : (text(row.capture) as Table["capture"]),
    extent: row.document === null ? null : json<SourceExtent>(row.extent),
    columns: json<readonly Column[]>(row.columns),
    header: json<readonly string[]>(row.header),
    rows: Number(row.rows),
    bytes: Number(row.bytes),
    undetermined: {
      count: Number(row.undetermined_count),
      listed: json<readonly CellUndetermined[]>(row.undetermined),
    },
    vintage,
    ...standingOf(state, ctx, text(row.key)),
    focus: focusSeen(ctx, row.focus),
    by: text(row.author) as Table["by"],
    at: text(row.made_at) as Instant,
  };
}

/** A table's rows in their order. */
export const rowsOf = (state: DatasetsState, key: string): readonly TableRow[] =>
  state.rows(sql`SELECT row, cells FROM ${TABLE_ROW} WHERE data_table = ${key} ORDER BY seq`).map(rowFrom);

/** One row of a table as held. */
export const rowFrom = (one: Row): TableRow => ({
  row: Number(one.row),
  cells: json<readonly (string | null)[]>(one.cells),
});

/** The numbers of a table's rows, in their order. */
export const rowNumbersOf = (state: DatasetsState, key: string): readonly number[] =>
  state.rows(sql`SELECT row FROM ${TABLE_ROW} WHERE data_table = ${key} ORDER BY seq`).map((one) => Number(one.row));

/** The crosswalks read for one page or table, each once: its pairs by the value at its near end, and its far end's
 *  space. */
export type Walks = Map<string, { readonly pairs: ReadonlyMap<string, string>; readonly space: string | null } | null>;

/** A crosswalk read once: the first partner its far end lists for each value at its near end. */
function walkOf(state: DatasetsState, key: string, walks: Walks) {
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
  state: DatasetsState,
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
  state: DatasetsState,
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
export function tableGrade(row: Row): { readonly grade: Grade; readonly why: CountedGradeWhy } {
  const grade = json<Grade>(row.grade);
  if (row.document === null) return { grade, why: "testimony" };
  if (grade.scale === "capture" && (grade.letter === "A" || grade.letter === "B"))
    return { grade: { scale: "capture", letter: "C" }, why: "derivation_cap" };
  return { grade, why: "capture" };
}

// ---- the ops ----

/** What a table is declared from, already parsed. */
type Given = {
  readonly capture: string;
  readonly extent: SourceExtent;
  readonly columns: readonly unknown[];
  readonly header: readonly string[];
  readonly vintage: unknown;
  readonly focus: string | null;
};

type DeclareCode =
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
  | "hypotheses_unreadable";

/** What `declareTable`'s arguments ask to declare, or their refusal. */
function givenBy(state: DatasetsState, ctx: CallContext, given: unknown): Given | Refused<DeclareCode> {
  const args = parseDeclareTable(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (state.hypothesis === null) return refuse("hypotheses_unreadable");
  const capture = shaKey(args.value.capture);
  const extent = sourceExtent(args.value.extent);
  if (capture === null || extent === null) return refuse("arguments_malformed");
  return { ...args.value, capture, extent };
}

/** What a held table with other columns asks to declare: from the capture and extent of the one the call sees, with its
 *  header, its vintage and the project it names; or a refusal. */
function givenByTypes(
  state: DatasetsState,
  ctx: CallContext,
  { table, columns }: { readonly table: unknown; readonly columns: unknown },
): Given | Refused<DeclareCode | "table_unknown"> {
  if (!isMember(ctx)) return refuse("not_a_member");
  if (state.hypothesis === null) return refuse("hypotheses_unreadable");
  const key = shaKey(table);
  if (!Array.isArray(columns)) return refuse("arguments_malformed");
  const row = key === null ? null : tableRow(state, ctx, key);
  if (row === null) return refuse("table_unknown");
  // A frozen table of uses was read from no capture, so there is none to read again.
  if (row.document === null) return refuse("capture_unknown");
  return {
    capture: text(row.capture),
    extent: json<SourceExtent>(row.extent),
    columns,
    header: json<readonly string[]>(row.header),
    vintage: row.vintage === null ? null : json<Vintage>(row.vintage),
    focus: row.focus === null ? null : text(row.focus),
  };
}

/** What is given judged by what the call may see and name: the header, the columns with each crosswalk they name, the
 *  vintage and the project. */
function judged(state: DatasetsState, ctx: CallContext, given: Given) {
  const names = header(given.header);
  if (names === null) return about("schema_refused", "header");
  const cols = columns(state, ctx, given.columns, names);
  if ("ok" in cols) return cols;
  const vintage = vintageOf(given.vintage);
  if (vintage === undefined) return refuse("date_malformed");
  if (given.focus !== null && (idText(given.focus) === null || !focusAllowed(state, ctx, given.focus)))
    return refuse("focus_refused");
  return accept({ names, cols, vintage });
}

/** Declares a table, as the member's act, and answers its declaration, the same one where it is held already. A
 *  proposal taken up is `open` before anything is judged and after each wait, and is marked in the transaction that
 *  declares; nothing stands where the mark refuses. Since a wait lets another act in, what the call may see and name,
 *  and whether the table is held, are judged again after the last, in the turn that writes. */
// canon:sma7zs — A table is declared by a member from a captured source, never by a machine
// canon:skqqds — The raw file of a table is never changed
// canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
async function declaring<C extends string, G extends string>(
  state: DatasetsState,
  ctx: CallContext,
  asks: () => Given | Refused<G, OffendingItems>,
  { open, mark }: Pick<TableTaking<C>, "open" | "mark">,
): Promise<Outcome<{ readonly key: TableKey; readonly seq: number }, C | G | DeclareCode, OffendingItems>> {
  const closed = () => {
    const why = open();
    return why === null ? null : refuse(why);
  };
  const decided = closed();
  if (decided !== null) return decided;
  const given = asks();
  if ("ok" in given) return given;
  const first = judged(state, ctx, given);
  if (!first.ok) return first;
  const { names, cols, vintage } = first.value;

  const bound = "whole" in given.extent ? boundOf("table", "bytes") : boundOf("workbook", "bytes");
  const captured = await readCapture(state, ctx, given.capture, bound);
  const decidedAsRead = closed();
  if (decidedAsRead !== null) return decidedAsRead;
  if (!captured.ok) return captured;
  const { document, grade, bytes: file } = captured.value;

  const read = await readCells(file, cellsExtent(given.extent));
  const decidedAsParsed = closed();
  if (decidedAsParsed !== null) return decidedAsParsed;
  if (!read.ok) {
    if (read.code === "over-limit") return over("table_over", read.size, read.limit);
    return passedOn("port_refused", read.code, CODES_OF.formats);
  }
  // A file whose delimiter could not be told is read as one column; it is never taken as the declared columns.
  if (read.dialect !== null && read.dialect.delimiter === null && names.length > 1) {
    const why = read.dialect.delimiterUndetermined;
    return why === null ? refuse("port_refused") : passedOn("port_refused", why, CODES_OF.formats);
  }
  const built = build(cols, names, read);
  if (built === null) return about("schema_refused", "width");
  const cells = built.rows.length * names.length;
  const cellsBound = boundOf("table", "cells");
  if (cells > cellsBound) return over("table_over", cells, cellsBound);
  const bytes = canonicalBytes(cols, names, built.rows);
  const bytesBound = boundOf("table", "bytes");
  if (bytes.byteLength > bytesBound) return over("table_over", bytes.byteLength, bytesBound);
  const key = sha256(bytes) as TableKey;
  const declared = {
    extent: canonicalJson(given.extent as unknown as JsonValue),
    columns: JSON.stringify(cols),
    header: JSON.stringify(names),
    undetermined: JSON.stringify(built.undetermined),
    vintage: vintage === null ? null : canonicalJson(vintage as unknown as JsonValue),
  };
  const rows = built.rows.map((one) => ({ row: one.row, cells: JSON.stringify(one.cells) }));
  const widest = [Object.values(declared).join(""), ...rows.map((one) => one.cells)]
    .filter((held) => held.length * 3 > ROW_BYTES)
    .reduce((most, held) => Math.max(most, utf8(held).byteLength), 0);
  if (widest > ROW_BYTES) return over("table_over", widest, ROW_BYTES);

  const resolved = await resolveRosters(state, ctx, cols, built, vintage);
  const decidedAsResolved = closed();
  if (decidedAsResolved !== null) return decidedAsResolved;
  const again = asks();
  if ("ok" in again) return again;
  const still = judged(state, ctx, given);
  if (!still.ok) return still;
  if (!state.sees(ctx, document)) return refuse("capture_unknown");
  const waiting = heldOutOfUse(state, ctx, [document]);
  if (waiting !== null) return waiting;
  // The same bytes declared again from the same capture, extent, vintage and focus are the declaration held; from
  // another capture, or one the call may not see, they are a declaration of their own, whose sight is its capture's.
  const held = repeated(
    state,
    ctx,
    key,
    (row) =>
      text(row.capture) === given.capture &&
      text(row.extent) === declared.extent &&
      row.vintage === declared.vintage &&
      row.focus === given.focus,
  );
  const rowsHeld = declarationsOf(state, key).length > 0;
  const declare = (tx: Transaction): number => {
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${DATA_TABLE} (key, capture, extent, document, grade, columns, header, rows, bytes, undetermined_count, undetermined, vintage_key, vintage, focus, author, made_at) VALUES (${key}, ${given.capture}, ${declared.extent}, ${document}, ${JSON.stringify(grade)}, ${declared.columns}, ${declared.header}, ${rows.length}, ${bytes.byteLength}, ${built.count}, ${declared.undetermined}, ${vintage?.key ?? null}, ${declared.vintage}, ${given.focus}, ${ctx.caller}, ${state.now()}) RETURNING seq`,
    );
    const seq = Number(made?.seq);
    for (const [at, matched] of Object.entries(resolved))
      must(
        append(tx, ROSTER_MATCH, { declaration: seq, seq: Number(at), resolved: JSON.stringify(matched) }),
        "a roster's match",
      );
    if (!rowsHeld)
      for (const [at, one] of rows.entries())
        must(append(tx, TABLE_ROW, { data_table: key, seq: at, ...one }), "a table's row");
    return seq;
  };
  return state.transact(ctx, (tx): Outcome<{ readonly key: TableKey; readonly seq: number }, C> => {
    const seq = held === null ? declare(tx) : Number(held.seq);
    const marked = mark(tx, key);
    return marked.ok ? accept({ key, seq }) : marked;
  });
}

/** Declares a table from a capture, as the member's act. */
export async function declareTableRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<Table, DeclareCode> {
  const made = await declaring<never, DeclareCode>(state, ctx, () => givenBy(state, ctx, given), {
    open: () => null,
    mark: () => accept(true),
  });
  if (!made.ok) return made;
  const [row] = state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${made.value.seq}`);
  if (row === undefined) throw new TypeError("datasets: a declared table was not held");
  return accept(tableOf(state, ctx, row));
}

/** Declares the table a proposal makes, as the member's act, and marks the proposal in the same transaction. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export async function takeUpRun<C extends string>(
  state: DatasetsState,
  ctx: CallContext,
  taking: TableTaking<C>,
): Answer<{ readonly made: TableKey }, C | DeclareCode | "table_unknown"> {
  const { makes } = taking;
  const made = await declaring<C, DeclareCode | "table_unknown">(
    state,
    ctx,
    () => ("types" in makes ? givenByTypes(state, ctx, makes.types) : givenBy(state, ctx, makes.table)),
    taking,
  );
  return made.ok ? accept({ made: made.value.key }) : made;
}

/** The entities a roster's organisation and person columns name, each value resolved once through the identifier
 *  space its column resolves through, or through its captured crosswalk and the space of that one's far end, on the
 *  vintage's first day or today; a value that comes to no space, or to no entity, is left unresolved. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
async function resolveRosters(
  state: DatasetsState,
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
  for (const [seq, { cells }] of built.rows.entries())
    for (const { column, index } of roster) {
      const value = cells[index];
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
  state: DatasetsState,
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
  const items = page.slice(0, limit).map(rowFrom);
  const next = page.length > limit ? String(after + limit) : null;
  return accept({ table: tableOf(state, ctx, row), rows: { items, next } });
}

/** Answers a page of the tables the call may see, the last declared first, each once, where the declaration that
 *  answers for it stands. */
// canon:m3nb22 — A count is a disclosure
export async function tablesHeldRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Table>, "arguments_malformed" | "position_malformed"> {
  const args = parseTablesHeld(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, TABLES_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const from = args.value.after === null ? null : tableRow(state, ctx, args.value.after);
  if (args.value.after !== null && from === null) return refuse("position_malformed");
  let before = from === null ? Number.MAX_SAFE_INTEGER : Number(from.seq);
  const found: Row[] = [];
  // One more than the page is looked for, so that a next page is told of only where the call sees something on it.
  while (found.length <= limit) {
    const rows = state.rows(
      sql`SELECT * FROM ${DATA_TABLE} WHERE seq < ${before} ORDER BY seq DESC LIMIT ${TABLES_MAX}`,
    );
    for (const row of rows)
      if (found.length <= limit && tableRow(state, ctx, text(row.key))?.seq === row.seq) found.push(row);
    const last = rows.at(-1);
    if (last === undefined) break;
    before = Number(last.seq);
  }
  const items = found.slice(0, limit).map((row) => tableOf(state, ctx, row));
  return accept({ items, next: found.length > limit ? (items.at(-1)?.key ?? null) : null });
}

/** Answers which version of a dataset is valid on a date, among those the call may see. */
// canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
export async function tableValidOnRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<ValidOn, "arguments_malformed" | "date_malformed"> {
  const args = parseValidOn(given);
  if (!args.ok) return args;
  if (!isCalendarDate(args.value.at)) return refuse("date_malformed");
  return accept(validOn(state, ctx, args.value.vintage, args.value.at));
}

/** Which held version of a dataset the call may see is valid on a day. */
export function validOn(state: DatasetsState, ctx: CallContext, key: string, at: string): ValidOn {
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
