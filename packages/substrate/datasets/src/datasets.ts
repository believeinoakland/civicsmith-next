// Tables: a member declares one from a capture, read to its end through `found/formats`, held as canonical bytes with
// its schema and declared header and keyed by their fingerprint, or takes up a proposal of one in the same way; reads of
// a table, of the tables held and of which version is valid on a date; what a member says of a table's data later; and
// how the call's sight of a table is judged.

import { type FieldType, fieldTypes, parseFigure } from "@civicsmith/found-calc";
import { isCalendarDate, type Jurisdiction, type Validity, validAt } from "@civicsmith/found-civil-time";
import {
  type CellsRead,
  type CellsRefusal,
  readCells,
  readWorkbook,
  type WorkbookRefusal,
} from "@civicsmith/found-formats";
import { hasLeftOut } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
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
import { type AsJson, type DocumentId, entityByIdentifier, entityOf, type Page } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
import { type DocumentDated, statedOrder } from "@civicsmith/substrate-time";
import type {
  CellUndetermined,
  CellWhy,
  Column,
  ColumnRole,
  CountedGradeWhy,
  FigureLocale,
  FrozenOf,
  SourceExtent,
  SupersessionId,
  Table,
  TableKey,
  TableLeftOut,
  TableRow,
  TableTaking,
  ValidOn,
  Vintage,
} from "../contract.ts";
import { focusAllowed, focusSeen } from "./acts.ts";
import { heldOutOfUse, passageUnseen, readCapture } from "./citations.ts";
import {
  COLUMN_ROLES,
  FIGURE_LOCALES,
  oneOf,
  parseDeclareTable,
  parseReadTable,
  parseStateTableData,
  parseTablesHeld,
  parseValidOn,
  RESOLVED_ROLES,
} from "./declare.ts";
import { editionsRemoved } from "./editions.ts";
import { headingsHeld, leavingOf, leftOutOf, sheetCut, sheetPlace, valueIn } from "./leaving.ts";
import { heldList, holdList, listOf } from "./lists.ts";
import { accept, must, refuse } from "./outcome.ts";
import { utf8 } from "./platform.ts";
import { about, aboutColumn, CODES_OF, dateRefused, over, passedOn } from "./refusals.ts";
import { standingRemoved } from "./removed.ts";
import {
  carriedFrom,
  citedIn,
  dataOf,
  givenDate,
  saidAfter,
  saidAsDeclared,
  saidCited,
  saidGiven,
  standingTold,
  toldByCells,
} from "./said.ts";
import {
  asJson,
  dayOfDateTime,
  idText,
  isObject,
  json,
  keysAre,
  NAME_MAX,
  seqAfter,
  shaKey,
  text,
  wholeIn,
} from "./shapes.ts";
import { holdStandIn, secretOf, throughStandIns } from "./stand-in.ts";
import { type DatasetsState, isMember, runIn } from "./state.ts";
import { type PowerRests, type Rests, restsSeen } from "./stated.ts";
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

/** An extent as it is held: that of a sheet whose name something is left out of has with it the sheet's place in the
 *  workbook, from 0, by which it is found again. */
type HeldExtent = SourceExtent & { readonly at?: number };

/** An extent held, as it is told: a sheet's place is no part of it. */
function extentTold(row: Row): SourceExtent {
  const { at: _, ...extent } = json<HeldExtent>(row.extent);
  return extent;
}

/** Reads the cells of an extent through `found/formats`, a delimited file or a portal's export whole or a sheet's range by
 *  the name the file gives the sheet, and says how the extent is held. The workbook is read for the names of its sheets
 *  only where the one given isn't held as it is; one that is no sheet's is left for the reader to refuse. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
async function cellsAt(
  file: Uint8Array,
  extent: HeldExtent,
  jurisdiction: Jurisdiction,
): Promise<{ readonly held: HeldExtent; readonly read: CellsRead | CellsRefusal | WorkbookRefusal }> {
  if ("whole" in extent) return { held: extent, read: await readCells(file, { whole: "delimited" }) };
  const { sheet, range, at } = extent;
  if (at === undefined && !hasLeftOut(sheet) && sheetCut(jurisdiction, sheet) === sheet)
    return { held: { sheet, range }, read: await readCells(file, { sheet, range }) };
  const book = await readWorkbook(file);
  if (!book.ok) return { held: extent, read: book };
  const names = book.sheets.map(({ name }) => name);
  const place = at ?? sheetPlace(jurisdiction, names, sheet);
  const name = names[place] ?? sheet;
  const cut = sheetCut(jurisdiction, name);
  const held = cut === name ? { sheet: name, range } : { sheet: cut, range, at: place };
  return { held, read: await readCells(file, { sheet: name, range }) };
}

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
 *  both its ends, an amount never a percentage, and nothing said of its contacts but that they are nobody's. */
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
    if (
      !isObject(one) ||
      !keysAre(one, ["name", "type", "role", "resolves", "unit", "combinedMeasure", "locale"], ["contacts"]) ||
      ("contacts" in one && one.contacts !== "not_personal")
    )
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
      ...("contacts" in one ? { contacts: "not_personal" } : {}),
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

/** A number as a workbook stores one, in plain digits: `5.105550123E9` is ten digits run together. */
const plainDigits = (cell: string): string => (/^[^a-z]*e[+-]?\d+$/i.test(cell.trim()) ? String(Number(cell)) : cell);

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
      return dayOfDateTime(v) === null ? "type_mismatch" : null;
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
 *  fingerprint whatever delimiter the source used, and a table's types and its rows' numbers are part of what it is. The
 *  columns are given as `throughStandIns` has them. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export function canonicalBytes(
  cols: readonly Column[],
  names: readonly string[],
  rows: readonly TableRow[],
  frozen: FrozenOf | null = null,
): Uint8Array {
  const lines = [
    canonicalJson({
      columns: cols as unknown as JsonValue,
      header: names as unknown as JsonValue,
      ...(frozen === null ? {} : { frozen: frozen as unknown as JsonValue }),
    }),
    names.map(csvField).join(","),
    ...rows.map(({ row, cells }) => [String(row), ...cells.map(csvField)].join(",")),
  ];
  return utf8(`${lines.join("\r\n")}\r\n`);
}

type Built = {
  readonly rows: readonly TableRow[];
  readonly undetermined: readonly CellUndetermined[];
  readonly count: number;
  /** The places of the columns with a cell left undetermined. */
  readonly doubted: ReadonlySet<number>;
  readonly leftOut: TableLeftOut;
};

/** The rows read into canonical cells under the columns: the header row dropped where it repeats the declared header,
 *  the same left out of both;
 *  each row as wide as the header, a cell beyond it refusing the schema; a telephone number or a street address left out
 *  of a cell as `leavingOf` judges, whose rest is then no undetermined cell; any other cell that `found/formats` could
 *  not read, or that is not of its column's type, listed undetermined; a typed boolean in its lower-case form. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
function build(
  cols: readonly Column[],
  names: readonly string[],
  read: Awaited<ReturnType<typeof readCells>> & { readonly ok: true },
  jurisdiction: Jurisdiction,
): Built | null {
  const width = names.length;
  const isHeader = (row: readonly (string | null)[]): boolean => {
    const written = headingsHeld(
      jurisdiction,
      row.slice(0, width).map((cell) => (cell ?? "").trim()),
      cols,
    );
    return row.length >= width && names.every((name, k) => written[k] === name);
  };
  const leaving = leavingOf(jurisdiction, cols);
  const unreadable = new Set(read.undetermined.map((cell) => `${cell.row}:${cell.column}`));
  const typed = new Map(read.typed.map((cell) => [`${cell.row}:${cell.column}`, cell.kind]));
  const rows: TableRow[] = [];
  const undetermined: CellUndetermined[] = [];
  const doubted = new Set<number>();
  let count = 0;
  for (const [i, given] of read.rows.entries()) {
    const number = read.rowNumbers[i] as number;
    const numbers = new Set(read.numbers[i]);
    if (i === 0 && isHeader(given)) {
      if (given.slice(width).every((cell) => cell === null || cell.trim() === "")) continue;
    }
    if (given.slice(width).some((cell) => cell !== null && cell.trim() !== "")) return null;
    const row: (string | null)[] = [];
    const besideOf = leaving.besideOf(given);
    for (let k = 0; k < width; k++) {
      const place = `${number}:${read.firstColumn + k}`;
      const column = cols[k] as Column;
      const written = given[k] ?? null;
      const isStoredNumber = numbers.has(read.firstColumn + k);
      const kind = typed.get(place);
      let cell = written;
      if (cell !== null && isFigures(column.type))
        cell = isStoredNumber ? storedNumber(cell) : canonicalCell(column.type, column.locale, cell);
      if (cell !== null && kind === "boolean") cell = cell.toLowerCase();
      const why: CellWhy | null = unreadable.has(place) ? "unreadable" : cellWhy(column.type, cell, column.locale);
      // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
      const cut =
        written === null
          ? null
          : // A number is looked at in plain digits, however a workbook's file writes it.
            (leaving.columns[k]?.(isStoredNumber ? plainDigits(written) : written, {
              isOfType: why === null,
              isStoredTyped: isStoredNumber || kind === "date" || kind === "boolean",
              beside: besideOf(k),
            }) ?? null);
      if (cut !== null) {
        row.push(cut);
        continue;
      }
      if (why !== null) {
        count++;
        doubted.add(k);
        if (undetermined.length < UNDETERMINED_LISTED) undetermined.push({ row: number, column: column.name, why });
      }
      row.push(cell === null || cell === "" ? null : cell);
    }
    rows.push({ row: number, cells: row });
  }
  return { rows, undetermined, count, doubted, leftOut: leftOutOf(cols, rows, leaving.streetsSought) };
}

// ---- held tables ----

/** A place of a document that something told was read in. */
export type Place = { readonly document: string; readonly extent: Extent };

/** What a frozen table of acts is kept with: its acts' events and grades, in row order, and what states each thing its
 *  rows tell. */
export type UsesRead = {
  readonly events: readonly string[];
  readonly grades: readonly Grade[];
  readonly rests: Rests;
  readonly powers: readonly PowerRests[];
  /** The documents among these that had been expunged before the table was made (`goneAmong`). */
  readonly gone: readonly string[];
  /** Where its quotations, and the table its class came from, were read. */
  readonly places: readonly Place[];
};

/** One act of a frozen table of acts, as it is held. */
type UseHeld = { readonly event: string; readonly grade: Grade };

/** Keeps, with a declaration of a frozen table of acts, what it is kept with, in the transaction that declares it. */
export function holdUses(
  tx: Transaction,
  declaration: number,
  { events, grades, rests, powers, gone, places }: UsesRead,
): void {
  const uses = events.map((event, i) => ({ event, grade: grades[i] as unknown as JsonValue }));
  holdList(tx, listOf.uses(declaration), uses);
  holdList(tx, listOf.rests(declaration), rests);
  holdList(tx, listOf.powers(declaration), powers);
  holdList(tx, listOf.gone(declaration), gone);
  holdList(tx, listOf.places(declaration), places as unknown as readonly JsonValue[]);
}

/** What a declaration of a frozen table of acts is kept with. */
export function usesOf(state: DatasetsState, row: Row): UsesRead {
  const uses = heldList<UseHeld>(state, listOf.uses(Number(row.seq)));
  return {
    events: uses.map(({ event }) => event),
    grades: uses.map(({ grade }) => grade),
    rests: heldList(state, listOf.rests(Number(row.seq))),
    powers: heldList(state, listOf.powers(Number(row.seq))),
    gone: heldList(state, listOf.gone(Number(row.seq))),
    places: placesOf(state, row),
  };
}

const placesOf = (state: DatasetsState, row: Row): readonly Place[] => heldList(state, listOf.places(Number(row.seq)));

/** The held table of a key, when the call may see it: its first declaration the call may see, a captured table
 *  following its document's sight and a frozen table of acts its events' (each is among `rests`) and that of what states
 *  each thing its rows
 *  tell of them. A table is never withheld because a capture the call may not see holds the same bytes. */
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function tableRow(state: DatasetsState, ctx: CallContext, key: string): Row | null {
  return declarationsOf(state, key).find((row) => tableSeen(state, ctx, row)) ?? null;
}

/** Every declaration of a key, in the order declared. */
export const declarationsOf = (state: DatasetsState, key: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE key = ${key} ORDER BY seq`);

/** Every declaration of a table named by its key or by its stand-in, whether the table is expunged or not. */
export const declarationsNamed = (state: DatasetsState, name: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE key = ${name} OR stand_in = ${name} ORDER BY seq`);

/** Where in its document a declaration was read from. A sheet held under what is left of its name is no longer told by
 *  it, so that is anywhere. */
export function placeOf(row: Row): Extent {
  const extent = json<HeldExtent>(row.extent);
  if ("whole" in extent || extent.at !== undefined) return { kind: "document", ref: "the whole document" };
  const { sheet, range } = extent;
  return { kind: "sheet-range", ref: range ?? sheet, sheet, range: range ?? "A1:XFD1048576" };
}
/** Whether the words of a table are kept from a call: by any place it was declared from that stands as it was read, since
 *  each holds the same. What was read in a file that gave way says nothing of where its cells stand now. The
 *  words by which another document says how settled its data is are that document's, and kept by themselves (`standingTold`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function isTableKept(state: DatasetsState, ctx: CallContext, key: string): boolean {
  const keptIn = state.keptFrom(ctx);
  return declarationsOf(state, key).some((row) => {
    const read =
      row.document === null ? placesOf(state, row) : [{ document: text(row.document), extent: placeOf(row) }];
    return read.some(
      ({ document, extent }) =>
        state.standsIn(document, text(row.made_at) as Instant) && keptIn(document)?.(extent) === true,
    );
  });
}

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
export const tableSeen = (state: DatasetsState, ctx: CallContext, row: Row): boolean =>
  state.open(ctx, row.focus) && isReadSeen(state, ctx, row);

/** Whether the call sees what a held table was read from, as it was read then, whichever project it was made in; `named`, the
 *  events that its rows are taken to name, where that isn't asked of those that they do. Of a table of acts that may turn
 *  on itself (`Asking`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function isReadSeen(state: DatasetsState, ctx: CallContext, row: Row, named?: readonly string[]): boolean {
  const at = text(row.made_at) as Instant;
  if (row.document !== null) return state.sees(ctx, text(row.document)) && state.standsIn(text(row.document), at);
  const { caller, class: by, session, sight } = ctx;
  const key = canonicalJson([Number(row.seq), named ?? null, caller, by, session, sight] as unknown as JsonValue);
  return state.asking.seen(key, () => {
    const uses = usesOf(state, row);
    const office = frozenOf(row)?.of === "uses" ? (frozenOf(row) as { office: string | null }).office : null;
    if (office !== null && !entityOf(state.entities, ctx, office).ok) return false;
    return restsSeen(state, ctx, named === undefined ? uses : { ...uses, events: named }, at);
  });
}

/** A declaration by its number. */
export const declarationOf = (state: DatasetsState, declaration: number): Row | undefined =>
  state.rows(sql`SELECT * FROM ${DATA_TABLE} WHERE seq = ${declaration}`)[0];

/** Whether the call may see a declaration, by its number. */
export function declarationSeen(state: DatasetsState, ctx: CallContext, declaration: number): boolean {
  const row = declarationOf(state, declaration);
  return row !== undefined && tableSeen(state, ctx, row);
}

/** A supersession as it is kept: the number of the declaration superseded, of the one superseding, and of each further
 *  declaration of the superseded table that the superseding one isn't later than. They stand in a table that travels,
 *  so a copy put back has the same. */
const SUPERSESSION = /^\d+-\d+(?:-\d+)*$/;

/** The declarations of one vintage key and period, those of each table together, in the order declared, and whether one
 *  of them is later than another. */
type Dataset = {
  readonly tables: ReadonlyMap<string, readonly Row[]>;
  readonly isLater: (one: Row, other: Row) => boolean;
  /** Whether one table supersedes another, each pair judged once. */
  readonly isSuperseded: (key: string, by: string) => boolean;
};

/** The datasets read for one page or table, each once, by vintage key and period. */
type Datasets = Map<string, Dataset>;

/** The vintages a table was declared with, whoever may see the declarations. */
const vintagesOf = (state: DatasetsState, key: string): readonly Row[] =>
  state.rows(
    sql`SELECT DISTINCT vintage_key, vintage FROM ${DATA_TABLE} WHERE key = ${key} AND vintage_key IS NOT NULL ORDER BY vintage_key, vintage`,
  );

/** The declarations of a vintage that are asked about, and their order: by the dates their documents state of
 *  themselves, as far as the call may see these, all read at once, or, for one that states none, by the date a member
 *  gave it with that declaration. Two readings of one place in one capture have the same dates, so there alone the
 *  later reading is the later. A table supersedes another where one of its declarations is later than every one of the
 *  other's, so that no two supersede each other. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function datasetOf(state: DatasetsState, ctx: CallContext, vintage: Row, asked: (row: Row) => boolean): Dataset {
  const rows = state
    .rows(
      sql`SELECT seq, key, capture, extent, document, focus, made_at FROM ${DATA_TABLE} WHERE vintage_key = ${text(vintage.vintage_key)} AND vintage = ${text(vintage.vintage)} ORDER BY seq`,
    )
    .filter(asked);
  const tables = new Map<string, Row[]>();
  for (const row of rows) {
    const of = tables.get(text(row.key));
    if (of === undefined) tables.set(text(row.key), [row]);
    else of.push(row);
  }
  const documentOf = (row: Row) => text(row.document) as DocumentId;
  const dated = new Map<Row, DocumentDated>();
  const datedAs = (row: Row): DocumentDated => {
    const known = dated.get(row);
    if (known !== undefined) return known;
    const made = { document: documentOf(row), byMember: givenDate(state, Number(row.seq)) };
    dated.set(row, made);
    return made;
  };
  // Most tables stand alone in their vintage, and then no date is read.
  let order: ReturnType<typeof statedOrder> | undefined;
  const isLater = (one: Row, other: Row) =>
    one.capture === other.capture && one.extent === other.extent
      ? Number(one.seq) > Number(other.seq)
      : (order ??= statedOrder(state.time, ctx, rows.map(documentOf)))(datedAs(one), datedAs(other)) === "later";
  const judged = new Map<string, boolean>();
  const isSuperseded = (key: string, by: string) => {
    const pair = `${key} ${by}`;
    const known = judged.get(pair);
    if (known !== undefined) return known;
    const own = tables.get(key) ?? [];
    const found = own.length > 0 && (tables.get(by) ?? []).some((other) => own.every((one) => isLater(other, one)));
    judged.set(pair, found);
    return found;
  };
  return { tables, isLater, isSuperseded };
}

/** Every supersession of a table by the dates the call may see, whoever may see the declarations, the superseding one
 *  declared first before the others: each keeps by which declarations of its own the table would stand, for a call that
 *  sees one of them. */
export const supersessionsIn = (state: DatasetsState, ctx: CallContext, key: string): readonly SupersessionId[] =>
  vintagesOf(state, key).flatMap((vintage) => {
    const { tables, isLater } = datasetOf(state, ctx, vintage, () => true);
    const own = tables.get(key) ?? [];
    return [...tables]
      .filter(([other]) => other !== key)
      .flatMap(([, others]) => others)
      .sort((a, b) => Number(a.seq) - Number(b.seq))
      .flatMap((other) => {
        const earlier = own.filter((one) => isLater(other, one));
        const standing = own.filter((one) => !earlier.includes(one));
        return earlier.map(
          (one) => [one, other, ...standing].map(({ seq }) => Number(seq)).join("-") as SupersessionId,
        );
      });
  });

/** Whether a supersession holds for the call: it sees both declarations, and none by which the table stands. One of
 *  these no longer held says that the supersession is no longer as it was named, so it holds for nobody. */
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isSupersessionSeen(state: DatasetsState, ctx: CallContext, one: SupersessionId): boolean {
  if (!SUPERSESSION.test(one)) throw new TypeError("datasets: what was given is no supersession");
  const [own, other, ...standing] = one.split("-").map((declaration) => declarationOf(state, Number(declaration)));
  if (own === undefined || other === undefined) return false;
  return (
    tableSeen(state, ctx, own) &&
    tableSeen(state, ctx, other) &&
    standing.every((row) => row !== undefined && !tableSeen(state, ctx, row))
  );
}

/** Of several tables, one that no other of them supersedes: the one declared first where they stand in no order. */
function latestOf(keys: readonly string[], isSuperseded: (key: string, by: string) => boolean): TableKey | null {
  let latest = keys[0];
  const passed = new Set<string>();
  for (let moved = latest !== undefined; moved; ) {
    moved = false;
    for (const key of keys)
      if (latest !== undefined && !passed.has(key) && isSuperseded(latest, key)) {
        passed.add(latest);
        latest = key;
        moved = true;
      }
  }
  return (latest as TableKey | undefined) ?? null;
}

/** The latest table that superseded a table, and the latest of those that stand beside it in no order, among those the
 *  call may see; and what the call is told went of the editions of its datasets, one of which may have superseded it. */
// canon:m3nb22 — A count is a disclosure
function orderOf(
  state: DatasetsState,
  ctx: CallContext,
  key: string,
  read: Datasets,
): Pick<Table, "supersededBy" | "unordered" | "editionsRemoved"> {
  const vintages = vintagesOf(state, key);
  const among = vintages.map((vintage) => {
    const name = canonicalJson([text(vintage.vintage_key), text(vintage.vintage)]);
    const held = read.get(name) ?? datasetOf(state, ctx, vintage, (row) => tableSeen(state, ctx, row));
    read.set(name, held);
    return held;
  });
  const isSuperseded = (one: string, by: string) => among.some((dataset) => dataset.isSuperseded(one, by));
  // A vintage of which the call sees no declaration of this table says nothing of it.
  const beside = among.filter(({ tables }) => tables.has(key)).flatMap(({ tables }) => [...tables.keys()]);
  const others = [...new Set(beside)].filter((other) => other !== key);
  const own = vintages.filter((_, i) => among[i]?.tables.has(key));
  return {
    editionsRemoved: editionsRemoved(state, ctx, [...new Set(own.map((vintage) => text(vintage.vintage_key)))]),
    supersededBy: latestOf(
      others.filter((other) => isSuperseded(key, other)),
      isSuperseded,
    ),
    unordered: latestOf(
      others.filter((other) => !isSuperseded(key, other) && !isSuperseded(other, key)),
      isSuperseded,
    ),
  };
}

/** What a frozen table of acts was asked for; `null` for any other. */
export const frozenOf = (row: Row): FrozenOf | null =>
  row.frozen === null || row.frozen === undefined ? null : json<FrozenOf>(row.frozen);

/** A held table as the call reads it: another table is named only where the call may see that one. */
export function tableOf(state: DatasetsState, ctx: CallContext, row: Row, read: Datasets = new Map()): Table {
  const vintage = row.vintage === null ? null : json<Vintage>(row.vintage);
  const columns = json<readonly Column[]>(row.columns);
  const data = dataOf(state, ctx, Number(row.seq), columns);
  return {
    key: text(row.key) as TableKey,
    // A frozen table of acts is held under no document, and what stands for a capture and an extent in its row names none.
    capture: row.document === null ? null : (text(row.capture) as Table["capture"]),
    extent: row.document === null ? null : extentTold(row),
    columns,
    header: json<readonly string[]>(row.header),
    rows: Number(row.rows),
    bytes: Number(row.bytes),
    undetermined: {
      count: Number(row.undetermined_count),
      listed: json<readonly CellUndetermined[]>(row.undetermined),
    },
    leftOut: row.left_out === null ? null : json<TableLeftOut>(row.left_out),
    vintage,
    ...orderOf(state, ctx, text(row.key), read),
    ...data,
    standing: standingTold(state, ctx, data.standing),
    standingRemoved: standingRemoved(state, ctx, Number(row.seq)),
    focus: focusSeen(ctx, row.focus),
    frozen: frozenOf(row),
    by: text(row.author) as Table["by"],
    at: text(row.made_at) as Instant,
  };
}

/** A table's rows in their order. */
export const rowsOf = (state: DatasetsState, key: string): readonly TableRow[] =>
  state.rows(sql`SELECT row, cells FROM ${TABLE_ROW} WHERE data_table = ${key} ORDER BY seq`).map(rowFrom);

/** Whether a table's rows are held: they are not where it has none, nor once the last document they were read from is
 *  expunged, though its declarations stay. */
export const isRead = (state: DatasetsState, key: string): boolean =>
  state.rows(sql`SELECT 1 AS held FROM ${TABLE_ROW} WHERE data_table = ${key} LIMIT 1`).length > 0;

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

/** A crosswalk read once: the first partner its far end lists for each value at its near end, an end that something was
 *  left out of being none. */
function walkOf(state: DatasetsState, key: string, walks: Walks) {
  if (walks.has(key)) return walks.get(key) ?? null;
  const [walk] = state.rows(sql`SELECT columns FROM ${DATA_TABLE} WHERE key = ${key} AND columns <> '[]' LIMIT 1`);
  let read: { readonly pairs: ReadonlyMap<string, string>; readonly space: string | null } | null = null;
  if (walk !== undefined) {
    const cols = json<readonly Column[]>(walk.columns);
    const from = cols.findIndex((one) => one.role === "crosswalk_from");
    const end = cols[cols.findIndex((one) => one.role === "crosswalk_to")];
    const to = end === undefined ? -1 : cols.indexOf(end);
    const pairs = new Map<string, string>();
    for (const row of rowsOf(state, key)) {
      const near = valueIn(row.cells[from])?.trim();
      const far = valueIn(row.cells[to]);
      if (near !== undefined && far !== null && !pairs.has(near)) pairs.set(near, far);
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
 *  partner its other end lists and that end's space; `null` where the crosswalk lists none, and for a cell that
 *  something was left out of. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
export function crossed(
  state: DatasetsState,
  column: Column,
  cell: string,
  walks: Walks,
): { readonly value: string; readonly space: string | null } | null {
  const value = valueIn(cell);
  if (value === null) return null;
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
 *  machine reading, at C; a frozen table of acts takes its weakest row's. */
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
  readonly extent: HeldExtent;
  readonly columns: readonly unknown[];
  readonly header: readonly string[];
  readonly vintage: unknown;
  readonly focus: string | null;
  readonly said: unknown;
  /** The declaration whose data was described already, where this is another reading of the same place. */
  readonly rereads: number | null;
};

type DeclareCode =
  | "arguments_malformed"
  | "not_a_member"
  | "capture_unknown"
  | "document_not_in_use"
  | "passage_unknown"
  | "passages_unreadable"
  | "text_malformed"
  | ContactInText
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
  return { ...args.value, said: args.value.said ?? null, capture, extent, rereads: null };
}

/** What a held table with other columns asks to declare: from the capture and extent of the one the call sees, with its
 *  header, its vintage and the project it names, and what a member said there of a column's contacts still said of the
 *  column of that name; or a refusal. */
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
  // A frozen table of acts was read from no capture, so there is none to read again.
  if (row.document === null) return refuse("capture_unknown");
  return {
    capture: text(row.capture),
    extent: json<HeldExtent>(row.extent),
    columns: withContacts(columns, json<readonly Column[]>(row.columns)),
    header: json<readonly string[]>(row.header),
    vintage: row.vintage === null ? null : json<Vintage>(row.vintage),
    focus: row.focus === null ? null : text(row.focus),
    said: null,
    rereads: Number(row.seq),
  };
}

/** The columns given for a held table, with what a member said there of a column's contacts wherever they don't say it:
 *  whoever gives other types has not taken that back. */
function withContacts(given: readonly unknown[], held: readonly Column[]): readonly unknown[] {
  const kept = new Set(held.filter(({ contacts }) => contacts !== undefined).map(({ name }) => name));
  return given.map((one) =>
    isObject(one) && typeof one.name === "string" && kept.has(one.name.trim()) && !("contacts" in one)
      ? { ...one, contacts: "not_personal" }
      : one,
  );
}

/** What is given judged by what the call may see and name: the header as it is held, the columns with each crosswalk they
 *  name, the vintage, the project and what is said of its data. */
function judged(state: DatasetsState, ctx: CallContext, given: Given) {
  const written = header(given.header);
  if (written === null) return about("schema_refused", "header");
  const declared = columns(state, ctx, given.columns, written);
  if ("ok" in declared) return declared;
  const names = header(headingsHeld(state.jurisdiction(), written, declared));
  if (names === null) return about("schema_refused", "header");
  const cols = declared.map((column, k) => ({ ...column, name: names[k] as string }));
  const vintage = vintageOf(given.vintage);
  if (vintage === undefined) return dateRefused("vintage");
  if (given.focus !== null && (idText(given.focus) === null || !focusAllowed(state, ctx, given.focus)))
    return refuse("focus_refused");
  const said = saidGiven(given.said, state.jurisdiction());
  return said.ok ? accept({ names, cols, vintage, said: said.value }) : said;
}

/** Declares a table, as the member's act, and answers its declaration, the same one where it is held already. A
 *  proposal taken up is `open` before anything is judged and after each wait, and is marked in the transaction that
 *  declares; nothing stands where the mark refuses. Since a wait lets another act in, what the call may see and name,
 *  and whether the table is held, are judged again after the last, in the turn that writes. So is whether the capture
 *  read is still its document's file; and where the file gave way in which the passage that says how settled the data is
 *  was judged, all is begun again. */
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
  const isMoved = state.fileMoved(citedIn(first.value.said));
  const cited = await saidCited(state, ctx, first.value.said);
  const decidedAsCited = closed();
  if (decidedAsCited !== null) return decidedAsCited;
  if (!cited.ok) return cited;
  const said = cited.value;
  const says = citedIn(said);

  const bound = "whole" in given.extent ? boundOf("table", "bytes") : boundOf("workbook", "bytes");
  const captured = await readCapture(state, ctx, given.capture, bound);
  const decidedAsRead = closed();
  if (decidedAsRead !== null) return decidedAsRead;
  if (!captured.ok) return captured;
  const { document, grade, bytes: file } = captured.value;

  const { held: extent, read } = await cellsAt(file, given.extent, state.jurisdiction());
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
  const built = build(cols, names, read, state.jurisdiction());
  if (built === null) return about("schema_refused", "width");
  const cells = built.rows.length * names.length;
  const cellsBound = boundOf("table", "cells");
  if (cells > cellsBound) return over("table_over", cells, cellsBound);
  // The secret is there before the first stand-in is asked for.
  secretOf(state, ctx);
  const through = throughStandIns(state, cols);
  const bytes = canonicalBytes(through, names, built.rows);
  const bytesBound = boundOf("table", "bytes");
  if (bytes.byteLength > bytesBound) return over("table_over", bytes.byteLength, bytesBound);
  const declared = {
    extent: canonicalJson(extent as unknown as JsonValue),
    columns: JSON.stringify(cols),
    header: JSON.stringify(names),
    undetermined: JSON.stringify(built.undetermined),
    leftOut: JSON.stringify(built.leftOut),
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
  if (!state.sees(ctx, document) || !state.isFile(document, given.capture)) return refuse("capture_unknown");
  if (says !== null && !state.sees(ctx, says)) return passageUnseen(says);
  const waiting = heldOutOfUse(state, ctx, says === null ? [document] : [document, says]);
  if (waiting !== null) return waiting;
  if (isMoved()) return declaring(state, ctx, asks, { open, mark });
  // A crosswalk that was expunged and came in again meanwhile is another table.
  const throughNow = throughStandIns(state, cols);
  const isSame = JSON.stringify(throughNow) === JSON.stringify(through);
  const key = sha256(isSame ? bytes : canonicalBytes(throughNow, names, built.rows)) as TableKey;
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
  const rowsHeld = isRead(state, key);
  const told = toldByCells(cols, built, state.jurisdiction());
  // Another reading of the same place in a capture is of the same data, so what was said of that goes with it.
  const carried = again.rereads === null ? [] : carriedFrom(state, ctx, again.rereads);
  const at = state.nowOf(says === null ? [document] : [document, says]);
  const declare = (tx: Transaction): number => {
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${DATA_TABLE} (key, capture, extent, document, grade, columns, header, rows, bytes, undetermined_count, undetermined, left_out, vintage_key, vintage, focus, author, made_at) VALUES (${key}, ${given.capture}, ${declared.extent}, ${document}, ${JSON.stringify(grade)}, ${declared.columns}, ${declared.header}, ${rows.length}, ${bytes.byteLength}, ${built.count}, ${declared.undetermined}, ${declared.leftOut}, ${vintage?.key ?? null}, ${declared.vintage}, ${given.focus}, ${ctx.caller}, ${at}) RETURNING seq`,
    );
    const seq = Number(made?.seq);
    holdStandIn(state, tx, key);
    saidAsDeclared(tx, seq, { cells: told, said, carried }, { by: ctx.caller, at });
    for (const [place, matched] of Object.entries(resolved))
      must(
        append(tx, ROSTER_MATCH, { declaration: seq, seq: Number(place), resolved: JSON.stringify(matched) }),
        "a roster's match",
      );
    if (!rowsHeld)
      for (const [place, one] of rows.entries())
        must(append(tx, TABLE_ROW, { data_table: key, declaration: seq, seq: place, ...one }), "a table's row");
    return seq;
  };
  return state.transact(ctx, (tx): Outcome<{ readonly key: TableKey; readonly seq: number }, C> => {
    const seq = held === null ? declare(tx) : Number(held.seq);
    // Of a table that is held, what is said now is said as it is later, and streets looked for now have been.
    if (held !== null) {
      saidAfter(state, ctx, tx, seq, said, { by: ctx.caller, at });
      if (held.left_out === null || built.leftOut.streetsSought)
        runIn(tx, sql`UPDATE ${DATA_TABLE} SET left_out = ${declared.leftOut} WHERE seq = ${seq}`);
    }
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

/** Holds what a member says of a table's data after it was declared: of every declaration of it from the capture named,
 *  in the project named, that the call sees. Since judging a passage lets another act in, all is judged again after, and
 *  the passage too where its document's file gave way meanwhile. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export async function stateTableDataRun(
  state: DatasetsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Table,
  | "arguments_malformed"
  | "not_a_member"
  | "table_unknown"
  | "vocabulary_unknown"
  | "text_malformed"
  | ContactInText
  | "date_malformed"
  | "passage_unknown"
  | "passages_unreadable"
  | "document_not_in_use"
  | "focus_refused"
> {
  const args = parseStateTableData(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { table, capture, focus } = args.value;
  const judgedSaid = saidGiven(args.value.said, state.jurisdiction());
  if (!judgedSaid.ok) return judgedSaid;
  if (Object.keys(judgedSaid.value).length === 0) return refuse("arguments_malformed");
  const described = () => {
    if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
    const key = shaKey(table);
    const rows = (key === null ? [] : declarationsOf(state, key)).filter(
      (row) => row.document !== null && row.capture === capture && row.focus === focus && tableSeen(state, ctx, row),
    );
    return rows.length === 0 ? refuse("table_unknown") : accept(rows);
  };
  const before = described();
  if (!before.ok) return before;
  const isMoved = state.fileMoved(citedIn(judgedSaid.value));
  const said = await saidCited(state, ctx, judgedSaid.value);
  if (!said.ok) return said;
  const says = citedIn(said.value);
  if (says !== null && !state.sees(ctx, says)) return passageUnseen(says);
  const waiting = says === null ? null : heldOutOfUse(state, ctx, [says]);
  if (waiting !== null) return waiting;
  const rows = described();
  if (!rows.ok) return rows;
  if (isMoved()) return stateTableDataRun(state, ctx, given);
  const by = { by: ctx.caller, at: state.nowOf(says === null ? [] : [says]) };
  state.write(ctx, (tx) => {
    for (const row of rows.value) saidAfter(state, ctx, tx, Number(row.seq), said.value, by);
  });
  return accept(tableOf(state, ctx, rows.value[0] as Row));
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
 *  vintage's first day or today; a value that comes to no space, or to no entity, and a cell that something was left
 *  out of, is left unresolved. */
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
      const value = valueIn(cells[index]);
      if (value === null) continue;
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
  "arguments_malformed" | "table_unknown" | "position_malformed" | "not_a_session"
> {
  const args = parseReadTable(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const after = seqAfter(args.value.after);
  if (after === null) return refuse("position_malformed");
  const row = tableRow(state, ctx, args.value.table);
  if (row === null) return refuse("table_unknown");
  if (isTableKept(state, ctx, text(row.key))) return refuse("not_a_session");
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
): Answer<
  Page<Table> & { readonly membersOnly?: true },
  "arguments_malformed" | "position_malformed" | "not_a_session"
> {
  const args = parseTablesHeld(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, TABLES_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const from = args.value.after === null ? null : tableRow(state, ctx, args.value.after);
  if (args.value.after !== null && from === null) return refuse("position_malformed");
  let before = from === null ? Number.MAX_SAFE_INTEGER : Number(from.seq);
  const found: Row[] = [];
  let leftOut: { readonly membersOnly?: true } = {};
  // One more than the page is looked for, so that a next page is told of only where the call sees something on it.
  while (found.length <= limit) {
    const rows = state.rows(
      sql`SELECT * FROM ${DATA_TABLE} WHERE seq < ${before} ORDER BY seq DESC LIMIT ${TABLES_MAX}`,
    );
    for (const row of rows) {
      if (found.length > limit || tableRow(state, ctx, text(row.key))?.seq !== row.seq) continue;
      if (isTableKept(state, ctx, text(row.key))) leftOut = { membersOnly: true };
      else found.push(row);
    }
    const last = rows.at(-1);
    if (last === undefined) break;
    before = Number(last.seq);
  }
  const read: Datasets = new Map();
  const items = found.slice(0, limit).map((row) => tableOf(state, ctx, row, read));
  if (items.length === 0 && leftOut.membersOnly) return refuse("not_a_session");
  return accept({ items, next: found.length > limit ? (items.at(-1)?.key ?? null) : null, ...leftOut });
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
function validOn(state: DatasetsState, ctx: CallContext, key: string, at: string): ValidOn {
  const removed = editionsRemoved(state, ctx, [key]);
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
  if (open) return { undetermined: "vintage_open", tables: read, removed };
  if (inside.length > 1) return { undetermined: "several_settle", tables: read, removed };
  const [one] = inside;
  if (one === undefined) return { undetermined: "none_settles", tables: read, removed };
  return { table: text(one.key) as TableKey, removed };
}
