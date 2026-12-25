// A row as evidence: cited as a piece of the file that keeps it, carried in a case as an extract of its register, and
// matched to somebody of the registry by a number; and what the packages below and above ask of the files that keep rows.

import type { Extent } from "@civicsmith/found-passages";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { PieceNamed } from "@civicsmith/slice-content";
import { cite, type RowPlaces } from "@civicsmith/slice-content";
import type { FollowSubject, IdentifierIs } from "@civicsmith/slice-follow-readings";
import { addIdentifier, entityOf } from "@civicsmith/substrate-entities";
import type {
  RegisterRow,
  Registers,
  RowExtract,
  RowId,
  RowMoved,
  RowMovePosition,
  RowRemovalPosition,
  UseLimit,
} from "../contract.ts";
import { isGone, limitNow, toldOf } from "./describing.ts";
import { namesIn } from "./filter.ts";
import type { Place } from "./ids.ts";
import { PHONE_LEFT_OUT } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import { TOLD_AT_ONCE } from "./reading.ts";
import {
  extentOf,
  findRow,
  fitting,
  heldFrom,
  homeOf,
  type Missing,
  placesOfRow,
  RowsRead,
  rowIdAt,
  sizeOf,
  standingOf,
} from "./rows.ts";
import { isFiledAsPart, lineAt, type Segment, segmentIn } from "./segments.ts";
import { documentSeen } from "./sight.ts";
import { RegistersState } from "./state.ts";
import { FILE, MOVED, READING, REMOVED, SEGMENT, UNDER_HOLD } from "./tables.ts";
import { json, REGISTERS_PAGE_MAX, ROWS_ANSWER_MAX } from "./values.ts";

// ---- citing ----

/** The version of a row that is in a document, or the latest. */
const versionIn = (state: RegistersState, places: readonly Place[], document: string | null): Place | null =>
  document === null ? (places[0] ?? null) : (places.find(({ seg }) => segmentIn(state, document)?.seg === seg) ?? null);

// canon:hf5a4g — Every reference points at content, in one target vocabulary
export async function citeRow(
  state: RegistersState,
  ctx: CallContext,
  { row, document }: { readonly row: string; readonly document: string | null },
): Promise<Outcome<PieceNamed & { readonly useLimit: UseLimit | null }, Missing | "document_unknown" | "row_held">> {
  const found = findRow(state, row);
  if (!found.ok) return found;
  const place = versionIn(state, found.value.places, document);
  const segment = place === null ? null : new RowsRead(state, ctx).open(place.seg);
  if (place === null || segment === null) return refuse("document_unknown");
  if (segment.held !== null) return refuse("row_held");
  const { document: held, columns, register } = segment.segment;
  const cited = await cite(state.given.contents, ctx, held, extentOf(place.n, columns.length) as unknown as JsonValue);
  if (!cited.ok) {
    if (cited.code === "document_not_in_use" || cited.code === "text_waiting") return refuse("row_held");
    if (cited.code === "document_unknown") return refuse("document_unknown");
    throw new TypeError(`registers: a row could not be cited (${cited.code})`);
  }
  return accept({ document: cited.value.document, address: cited.value.address, useLimit: limitNow(state, register) });
}

// ---- a row as it travels ----

type Cells = { readonly row: number; readonly from: number; readonly to: number };
const cellOf = (name: string): { readonly row: number; readonly column: number } | null => {
  const [, letters, digits] = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(name) ?? [];
  if (letters === undefined || digits === undefined) return null;
  const column = [...letters.toUpperCase()].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
  return { row: Number(digits), column };
};
/** The one row a place takes in, and its columns there; `null` for any other place. */
function cellsOf(place: Extent, columns: number): Cells | null {
  if (place.kind !== "sheet-cell" && place.kind !== "sheet-range") return null;
  if (place.sheet !== "csv") return null;
  const [a = "", b = a] = (place.kind === "sheet-cell" ? place.cell : place.range).split(":");
  const [from, to] = [cellOf(a), cellOf(b)];
  if (from === null || to === null || from.row !== to.row || from.row < 2) return null;
  const [first, last] = [Math.min(from.column, to.column), Math.max(from.column, to.column)];
  return first >= 1 && last <= columns ? { row: from.row, from: first - 1, to: last } : null;
}

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export async function extractOf(
  registers: Registers,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
): Promise<Outcome<RowExtract, "document_unknown" | "not_a_row" | "row_removed" | "row_held">> {
  const state = RegistersState.of(registers);
  if (documentSeen(state, ctx, document) === null) return refuse("document_unknown");
  const segment = segmentIn(state, document);
  const at = segment === null ? null : cellsOf(place, segment.columns.length);
  if (segment === null || at === null || at.row - 2 >= segment.rows) return refuse("not_a_row");
  const row = { seg: segment.seg, n: at.row - 2 };
  if (state.row(sql`SELECT n FROM ${REMOVED} WHERE seg = ${row.seg} AND n = ${row.n}`) !== null)
    return refuse("row_removed");
  if (!segment.isReady) return refuse("row_held");
  const [cells = null] = await new RowsRead(state, ctx).cells([row]);
  if (cells === null) return refuse("row_held");
  const home = homeOf(state, row);
  const [latest] = placesOfRow(state, home);
  const { document: _, ...source } = segment.source;
  const isUnsaid = source.of === "answer" && segment.isLessened;
  return accept({
    is: "register_extract",
    register: segment.described,
    cells: segment.columns
      .map(({ heading }, i) => ({ heading, written: writtenOf(cells[i] ?? "") }))
      .slice(at.from, at.to),
    source: isUnsaid ? { ...source, bytes: null, sha256: null } : source,
    line: lineAt(segment, row.n),
    kept: segment.capture as RowExtract["kept"],
    leftOut: segment.leftOut,
    standing: standingOf(state, home),
    laterVersion: latest !== undefined && (latest.seg !== row.seg || latest.n !== row.n),
    names: namesOf(segment, cells, at),
    useLimit: limitNow(state, segment.register),
  });
}
const writtenOf = (cell: string): string | null => (cell.trim() === PHONE_LEFT_OUT ? null : cell);

/** The names among the cells cited that may be a person's, one written over several columns as one. */
function namesOf({ columns }: Segment, cells: readonly string[], { from, to }: Cells): readonly string[] {
  const roles = columns.map(({ role }) => role);
  const order = ["title", "given", "middle", "family", "suffix"];
  const partOf = (n: number) => {
    const role = roles[n];
    return role?.holds === "name" && role.part !== null ? order.indexOf(role.part.is) : 0;
  };
  return namesIn(roles)
    .map((all) =>
      all
        .filter((n) => n >= from && n < to)
        .sort((a, b) => partOf(a) - partOf(b))
        .map((n) => (cells[n] ?? "").trim())
        .filter(Boolean)
        .join(" "),
    )
    .filter(Boolean);
}

// ---- matching a number ----

type MatchCode = Missing | "row_held" | "not_an_identifier" | "name_alone" | "entity_unknown" | ForeignCode;
/** Judges a match without making it. */
export async function judgeMatch(
  state: RegistersState,
  ctx: CallContext,
  { row, heading, entity }: { readonly row: string; readonly heading: string; readonly entity: string },
): Promise<
  Outcome<
    {
      readonly place: Place;
      readonly space: string;
      readonly value: string;
      readonly segment: Segment;
      readonly column: number;
    },
    Exclude<MatchCode, ForeignCode>
  >
> {
  const found = findRow(state, row);
  if (!found.ok) return found;
  const [place] = found.value.places;
  const rows = new RowsRead(state, ctx);
  const opened = place === undefined ? null : rows.open(place.seg);
  if (place === undefined || opened === null) return refuse("row_unknown");
  const { segment } = opened;
  const column = segment.columns.findIndex((one) => one.heading === heading);
  const role = segment.columns[column]?.role;
  if (role?.holds !== "identifier") return refuse("not_an_identifier");
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  if (role.space === null) return refuse("name_alone");
  const [cells = null] = await rows.cells([place]);
  if (cells === null) return refuse("row_held");
  const value = (cells[column] ?? "").trim();
  if (!/\d/.test(value)) return refuse("not_an_identifier");
  if (!entityOf(state.given.entities, ctx, entity).ok) return refuse("entity_unknown");
  return accept({ place, space: role.space, value, segment, column });
}

export async function matchRow(
  state: RegistersState,
  ctx: CallContext,
  given: { readonly row: string; readonly heading: string; readonly entity: string },
): Promise<Outcome<RegisterRow, MatchCode>> {
  const judged = await judgeMatch(state, ctx, given);
  if (!judged.ok) return judged;
  const { place, space, value, segment, column } = judged.value;
  const letter = extentOf(place.n, column + 1) as unknown as { readonly range: string };
  const cell = letter.range.split(":")[1] ?? "";
  const added = await call(state.given.ops, ctx, addIdentifier, {
    entity: given.entity,
    space,
    value,
    valid: null,
    basis: { document: segment.document, extent: { kind: "sheet-cell", ref: `cell ${cell}`, sheet: "csv", cell } },
  });
  if (!added.ok) return refuse(added.code as string as ForeignCode);
  const rows = new RowsRead(state, ctx);
  const [cells = null] = await rows.cells([place]);
  return accept(await rows.row(place, cells));
}

// ---- following one number ----

type OneNumber = { readonly register: string; readonly is: IdentifierIs; readonly value: string };
type OneCode = "register_unknown" | "no_answer_for_one" | "identifier_unnamed";
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export async function identifierSubject(
  state: RegistersState,
  ctx: CallContext,
  { register, is, value }: OneNumber,
): Promise<Outcome<Extract<FollowSubject, { readonly of: "register_query" }>, OneCode>> {
  const described = toldOf(state, ctx, register);
  if (described === null) return refuse("register_unknown");
  const answer = isGone(described) ? undefined : described.answers.find((one) => one.is === is);
  if (answer === undefined) return refuse("no_answer_for_one");
  const number = value.trim();
  if (number.length > 100 || !/\d/.test(number)) return refuse("identifier_unnamed");
  const spaces = described.columns.flatMap((column) =>
    column.keeps && column.role.holds === "identifier" && column.role.is === is && column.role.space !== null
      ? [column.role.space]
      : [],
  );
  let entity: string | null = null;
  for (const space of new Set(spaces)) {
    const [match] = await new RowsRead(state, ctx).matches(
      { columns: [{ heading: "", role: { holds: "identifier", is, space } }] } as unknown as Segment,
      [number],
    );
    entity ??= match?.entity ?? null;
  }
  const address = answer.address.replaceAll("{value}", encodeURIComponent(number));
  return accept({ of: "register_query", address, identifier: number, is, entity });
}

// ---- for the packages below and above ----

// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export function rowPlaces(registers: Registers): RowPlaces {
  const state = RegistersState.of(registers);
  return Object.freeze<RowPlaces>({
    holds: (document) => segmentIn(state, document) !== null || isFiledAsPart(state, document),
    size: (document) => {
      const segment = segmentIn(state, document);
      return segment?.isReady === true ? { rows: segment.rows + 1, columns: segment.columns.length } : null;
    },
    cells: async (ctx, document, first, last) => {
      if (documentSeen(state, ctx, document) === null) return refuse("document_unknown");
      const segment = segmentIn(state, document);
      const isIn = segment !== null && first >= 1 && last >= first && last <= segment.rows + 1;
      if (segment === null || !isIn) return refuse("not_a_row");
      if (!segment.isReady || heldFrom(state, ctx, segment.document) !== null) return refuse("row_held");
      const numbers: Place[] = [];
      for (let row = Math.max(2, first); row <= last && numbers.length < 1_000; row++)
        numbers.push({ seg: segment.seg, n: row - 2 });
      const rows = await new RowsRead(state, ctx).cells(numbers);
      if (rows.includes(null)) return refuse("row_held");
      const all = [
        ...(first === 1 ? [segment.columns.map(({ heading }) => heading)] : []),
        ...rows.map((cells) => cells ?? []),
      ].slice(0, 1_000);
      return accept(fitting(all, sizeOf, ROWS_ANSWER_MAX));
    },
    limitOn: (document) => {
      // Rows of several registers may have been taken from one document: a limit on any is a limit on it.
      for (const { register } of state.rows(
        sql`SELECT DISTINCT register FROM ${SEGMENT} WHERE document = ${document} OR from_document = ${document} ORDER BY register`,
      )) {
        const limit = limitNow(state, String(register));
        if (limit !== null) return limit;
      }
      return null;
    },
  });
}

// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
export async function rowsNamed(
  registers: Registers,
  ctx: CallContext,
  asked: readonly RowId[],
): Promise<readonly (RegisterRow | null)[]> {
  if (asked.length > REGISTERS_PAGE_MAX)
    throw new RangeError("registers: more rows were asked of at once than one ask holds");
  const state = RegistersState.of(registers);
  const rows = new RowsRead(state, ctx);
  const places = asked.map((id) => {
    const found = findRow(state, id);
    return found.ok ? (found.value.places[0] ?? null) : null;
  });
  const cells = await rows.cells(places.filter((place) => place !== null));
  let next = 0;
  const read = places.map((place) => ({ place, cells: place === null ? null : (cells[next++] ?? null) }));
  const told: (RegisterRow | null)[] = [];
  for (const one of fitting(read, (held) => (held.cells === null ? 0 : sizeOf(held.cells)), ROWS_ANSWER_MAX))
    told.push(one.place === null || one.cells === null ? null : await rows.row(one.place, one.cells));
  return told;
}

/** Whether rows were taken from a document, or are being taken by a reading for an import. */
function restsOn(state: RegistersState, document: string): boolean {
  const held = state.row(
    sql`SELECT seg FROM ${SEGMENT} WHERE from_document = ${document} OR document = ${document} LIMIT 1`,
  );
  if (held !== null) return true;
  return (
    state.row(
      sql`SELECT f.n FROM ${FILE} f JOIN ${READING} r ON r.reading = f.reading WHERE f.document = ${document} AND r.import IS NOT NULL AND r.doing NOT IN ('done', 'cut') LIMIT 1`,
    ) !== null
  );
}
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const rowsTakenFrom = (registers: Registers): ((document: Id<string>) => boolean) => {
  const state = RegistersState.of(registers);
  return (document) => restsOn(state, document);
};
export const registersResting =
  (registers: Registers): RestingReader =>
  (documents) => {
    const state = RegistersState.of(registers);
    // Rows are the whole team's, so they rest outside whatever projects a document would be limited to.
    return documents.filter((document) => restsOn(state, document));
  };

// ---- the feeds ----

const most = (limit: number): number => (Number.isInteger(limit) && limit > 0 ? Math.min(limit, 1_000) : 1);

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function rowsRemovedUnderHold(registers: Registers, after: RowRemovalPosition | null, limit: number) {
  const state = RegistersState.of(registers);
  const removed = state
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most(limit)}`)
    .map((row) => ({
      position: Number(row.position) as RowRemovalPosition,
      row: rowIdAt(state, { seg: Number(row.home), n: Number(row.home_n) }),
      ground: json<ExpungeGround>(row.ground).ground,
      by: String(row.by) as never,
      at: String(row.at) as never,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { removed, next: removed.at(-1)?.position ?? after };
}

/** The feed holds many rows in one entry: a place in it is the entry and which of its rows. */
const PLACES = TOLD_AT_ONCE + 1;
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function rowsMovedAfter(registers: Registers, after: RowMovePosition | null, limit: number) {
  const state = RegistersState.of(registers);
  const from = after === null ? { entry: 0, row: 0 } : { entry: Math.floor(after / PLACES), row: after % PLACES };
  const moved: RowMoved[] = [];
  const count = most(limit);
  for (let entry = from.entry; moved.length < count; ) {
    const [held] = state.rows(sql`SELECT * FROM ${MOVED} WHERE entry >= ${entry} ORDER BY entry LIMIT 1`);
    if (held === undefined) break;
    entry = Number(held.entry);
    const skip = entry === from.entry ? from.row : 0;
    const same = { register: String(held.register) as never, at: String(held.at) as never };
    const at = (row: number) => (entry * PLACES + row) as RowMovePosition;
    if (held.rows === null) {
      if (skip === 0) moved.push({ position: at(1), ...same, row: null, did: String(held.did) as "register_changed" });
    } else
      for (const [i, [seg, n]] of json<[number, number][]>(held.rows).entries()) {
        if (i < skip || moved.length === count) continue;
        moved.push({
          position: at(i + 1),
          ...same,
          row: rowIdAt(state, { seg, n }),
          did: String(held.did) as "changed",
        });
      }
    entry += 1;
  }
  return { moved, next: moved.at(-1)?.position ?? after };
}
