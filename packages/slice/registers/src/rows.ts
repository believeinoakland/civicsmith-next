// Rows as they are answered: a version, a row whole, and what became of a reading's files and rows.

import { localDay } from "@civicsmith/found-civil-time";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { describedNow, REGISTERS_PAGE_MAX } from "@civicsmith/slice-register-list";
import { type EntityId, entityByIdentifier } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { ROWS_ANSWER_MAX } from "./bounds.ts";
import { cellShown } from "./cells.ts";
import { idOf, type FileRow, fileAt, nameFile, sourceOf, tellFile, worldOf } from "./files.ts";
import type { CellOf } from "./filter.ts";
import { type History, historyOf, type Run, type World } from "./history.ts";
import { rowsKept } from "./kept.ts";
import { alikeIn, type Ready, type RowRow, readied, rootOf, rowOf, spoke, worldFor } from "./moving.ts";
import { numberAt, numberOrNull, positionAt, State } from "./state.ts";
import { DATA, DESCRIBED, FOUND, KEPT_FILE, KEPT_NONE, MEANT, ROW, TEXT } from "./tables.ts";
import { cellsOf, closedFor, type KeptRow, keptAt, type TextRow, textsAt } from "./texts.ts";
import { accept, jsonOf, limitOf, refuse, there, utf8 } from "./values.ts";

/** The one sheet of a kept file, as `found/formats` names that of a delimited one. */
export const SHEET = "csv";
/** The column a number stands for as a sheet names it, counted from 1. */
export const lettersOf = (column: number): string =>
  column <= 26
    ? String.fromCharCode(64 + column)
    : `${lettersOf(Math.floor((column - 1) / 26))}${String.fromCharCode(65 + ((column - 1) % 26))}`;
export const columnAt = (letters: string): number =>
  [...letters].reduce((column, letter) => column * 26 + letter.charCodeAt(0) - 64, 0);
/** The place of a row in its kept file: its whole line, as a sheet of one name is cited. */
export function placeAt(line: number, columns: number): C.RowVersion["place"] {
  const range = columns === 1 ? `A${line}` : `A${line}:${lettersOf(columns)}${line}`;
  return { kind: "sheet-range", ref: `${SHEET}!${range}`, sheet: SHEET, range };
}

/** What a page of rows is told by, read once for all of them. */
export type Shelf = {
  readonly state: State;
  readonly ctx: CallContext;
  readonly ready: Ready;
  readonly files: Map<number, C.SourceFile>;
  readonly kept: Map<number, KeptRow>;
  readonly described: Map<number, C.RegisterThen>;
  readonly worlds: Map<string, (row: RowRow) => World>;
  readonly isKept: ReturnType<typeof rowsKept>["row"];
};
const GONE: readonly string[] = ["barring", "gone"];
const once = <K, V>(held: Map<K, V>, key: K, make: () => V): V => {
  const before = held.get(key);
  if (before !== undefined) return before;
  const made = make();
  held.set(key, made);
  return made;
};
export async function shelfFor(
  state: State,
  ctx: CallContext,
  rows: readonly RowRow[],
  more: readonly number[] = [],
  forAll = false,
): Promise<Shelf> {
  const ready = await readied(state, rows, [...new Set(rows.map(({ data }) => data))], forAll);
  for (const [n, text] of textsAt(state, more)) ready.texts.set(n, text);
  const kept = keptAt(
    state,
    [...ready.texts.values()].map((text) => text.kept),
  );
  // A text whose file was expunged is none any more, though the marks of its rows are still being written.
  const isGone = (text: number | null): boolean =>
    text !== null && GONE.includes(kept.get(ready.texts.get(text)?.kept ?? -1)?.stands ?? "");
  const alike = alikeIn(ready.texts);
  for (const [row, says] of ready.says) {
    // The same cells kept elsewhere are the same version, and stand.
    const left = says.flatMap(({ text }) => (text === null || isGone(text) ? [] : [text]));
    const instead = (gone: number | null): number | null =>
      gone === null ? null : (left.find((text) => alike(text, gone)) ?? null);
    ready.says.set(
      row,
      says.map((say) => (isGone(say.text) ? { ...say, text: instead(say.text) } : say)),
    );
  }
  return {
    state,
    ctx,
    ready,
    files: new Map(),
    kept,
    described: new Map(),
    worlds: new Map(),
    isKept: rowsKept(state, ctx).row,
  };
}
type OfRow = { readonly register: C.RegisterId; readonly part: string; readonly covers: C.FileCovers };
const dataOf = (state: State, data: number): OfRow => {
  const row = there(state.one(sql`SELECT register, part, covers FROM ${DATA} WHERE data = ${data}`), "the data");
  return {
    register: String(row.register) as C.RegisterId,
    part: String(row.part),
    covers: JSON.parse(String(row.covers)),
  };
};
export function worldIn(shelf: Shelf, row: RowRow): World {
  const { register, part } = dataOf(shelf.state, row.data);
  return once(shelf.worlds, `${register}\n${part}`, () => worldFor(shelf.state, register, part))(row);
}
export const fileIn = (shelf: Shelf, n: number): C.SourceFile =>
  once(shelf.files, n, () => {
    const file: FileRow = there(fileAt(shelf.state, n), "a file");
    return tellFile(shelf.state, shelf.ctx, file, worldOf(shelf.state, file.data));
  });
export const thenIn = (shelf: Shelf, n: number): C.RegisterThen =>
  once(shelf.described, n, () => {
    const row = there(
      shelf.state.one(sql`SELECT name, source, address FROM ${DESCRIBED} WHERE n = ${n}`),
      "a register",
    );
    return { name: String(row.name), source: String(row.source), address: String(row.address) };
  });
/** A row's versions and how it stands; it has no version once its last document is expunged, and is then in no answer. */
export const historyIn = (shelf: Shelf, row: RowRow): History =>
  historyOf(shelf.ready.says.get(row.n) ?? [], worldIn(shelf, row), alikeIn(shelf.ready.texts));

/** Whether a version's cells are kept from the call. */
export function isVersionKept(shelf: Shelf, run: Run): boolean {
  const text = there(shelf.ready.texts.get(run.text), "a text");
  return shelf.isKept(there(shelf.kept.get(text.kept), "a kept file"), text);
}
/** One version of a row, with its cells, which are left out while its file is held from use, and where they are kept
 *  from the call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function versionOf(shelf: Shelf, run: Run, cells: readonly CellOf[] | null): C.RowVersion {
  const text = there(shelf.ready.texts.get(run.text), "a text");
  const kept = there(shelf.kept.get(text.kept), "a kept file");
  const closed = closedFor(shelf.state, kept) ?? (cells === null ? "index_not_ready" : null);
  const isKept = isVersionKept(shelf, run);
  return {
    then: thenIn(shelf, text.described),
    document: kept.document as C.RowVersion["document"],
    place: placeAt(text.line, kept.columns.length),
    source: fileIn(shelf, text.file),
    line: text.fileLine,
    from: nameFile(fileIn(shelf, run.from)),
    order: run.order,
    at: text.at as Instant,
    cells:
      closed === null && !isKept
        ? kept.columns.map((column, at) => cellShown(column, there(cells?.[at], "a cell")))
        : [],
    heldFrom: closed as C.RowVersion["heldFrom"],
    ...(isKept ? { membersOnly: true as const } : {}),
  };
}

/** The last file told to every member to speak of a row, by what is written of it or by how it was found. */
function speaksLast(shelf: Shelf, row: RowRow, history: History): number {
  const world = worldIn(shelf, row);
  const place = history.speaks === null ? 0 : (world.get(history.speaks) ?? 0);
  const later = [...world].filter(([, at]) => at !== null && at > place).sort(([, a], [, b]) => (b ?? 0) - (a ?? 0));
  const found = later.find(([file]) => spoke(shelf.state, shelf.ready, row, file));
  return found?.[0] ?? history.speaks ?? there(history.runs[0], "a version").from;
}

// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
function amendmentOf(state: State, row: RowRow, text: TextRow, world: World): C.RowAmendment {
  // Files out of order come after those that have a place, as they were brought in.
  const beside = [...world.keys()];
  const orderOf = (file: number): number =>
    world.get(file) ?? beside.length + (world.has(file) ? beside.indexOf(file) + 1 : beside.length + 1);
  const shown = (entry: string): readonly { readonly row: C.RowId; readonly nth: number | null }[] =>
    [
      ...state.rows(
        sql`SELECT r.row, t.nth, t.file, t.file_line FROM ${TEXT} t JOIN ${ROW} r ON r.shown = t.n WHERE t.entry = ${entry} AND r.data = ${row.data} AND r.into_row IS NULL AND r.n <> ${row.n}`,
      ),
    ]
      .sort((a, b) => orderOf(Number(a.file)) - orderOf(Number(b.file)) || Number(a.file_line) - Number(b.file_line))
      .map((one) => ({ row: String(one.row) as C.RowId, nth: numberOrNull(one.nth) }));
  const by = shown(row.known).filter(({ nth }) => nth === null);
  if (text.entry === null) return { of: null, by: by.map((one) => one.row) };
  if (text.nth === null) {
    const amended = state.rows(
      sql`SELECT row FROM ${ROW} WHERE data = ${row.data} AND known = ${text.entry} AND into_row IS NULL AND n <> ${row.n}`,
    );
    const of = amended.length === 1 ? (String(amended[0]?.row) as C.RowId) : "not_held";
    return { of, by: by.map((one) => one.row) };
  }
  const nth = text.nth;
  const states = shown(text.entry).flatMap((one) => (one.nth === null ? [] : [{ row: one.row, nth: one.nth }]));
  const before = states.filter((one) => one.nth < nth).sort((a, b) => b.nth - a.nth)[0];
  const next = Math.min(...states.map((one) => one.nth).filter((one) => one > nth));
  return {
    of: before?.row ?? (nth === 0 ? null : "not_held"),
    by: states.filter((one) => one.nth === next).map((one) => one.row),
  };
}

/** Whom the numbers in a row belong to in the registry, on the row's own day. */
// canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
async function matchesOf(state: State, ctx: CallContext, version: C.RowVersion): Promise<readonly C.RowMatch[]> {
  const days = version.cells.flatMap(({ read }) => (read !== null && "day" in read ? [read.day] : []));
  const read = localDay(version.at.replace(/\.\d+Z$/, "Z"), state.given.zone() ?? "UTC");
  const at = days[0] ?? (typeof read === "string" ? read : version.at.slice(0, 10));
  const matches: C.RowMatch[] = [];
  for (const { heading, role, written } of version.cells) {
    if (role.holds !== "identifier" || role.space === null || (written ?? "").trim() === "") continue;
    const found = await call(state.given.ops, ctx, entityByIdentifier, {
      space: role.space,
      value: (written ?? "").trim(),
      at,
    });
    if (found.ok && found.value.found === "entity") matches.push({ heading, entity: found.value.entity as EntityId });
  }
  return matches;
}

/** Rows as a call reads them, in the order given, with the cells of their latest versions. */
export async function registerRows(shelf: Shelf, rows: readonly RowRow[]): Promise<readonly C.RegisterRow[]> {
  const { state, ctx } = shelf;
  const latest = rows.map((row) => ({ row, history: historyIn(shelf, row) }));
  const cells = await cellsOf(
    state,
    latest.map(({ history }) => there(shelf.ready.texts.get(there(history.runs[0], "a version").text), "a text")),
  );
  const told: C.RegisterRow[] = [];
  for (const { row, history } of latest) {
    const run = there(history.runs[0], "a version");
    const { register, part, covers: of } = dataOf(state, row.data);
    const version = versionOf(shelf, run, cells.get(run.text) ?? null);
    told.push({
      row: row.row,
      register,
      of: { part, covers: of },
      latest: version,
      versions: history.runs.length,
      beside: history.runs.filter(({ order }) => order === "out_of_order").length,
      standing:
        row.standing === "stands"
          ? { standing: "stands" }
          : { standing: row.standing, since: there(row.since, "since when") as Instant },
      asOf: nameFile(fileIn(shelf, speaksLast(shelf, row, history))),
      amendment: amendmentOf(state, row, there(shelf.ready.texts.get(run.text), "a text"), worldIn(shelf, row)),
      matches: await matchesOf(state, ctx, version),
      useLimit: describedNow(state.given.list, register)?.useLimit ?? null,
    });
  }
  return told;
}
/** How many bytes of cells a version has, by which a page of rows is bounded. */
export const bytesOf = ({ cells }: Pick<C.RowVersion, "cells">): number =>
  cells.reduce((sum, { written }) => sum + utf8(written ?? "").length, 0);

// ---- a reading ----

export const keptOf: typeof C.keptOf = (registers, reading) => {
  const state = State.of(registers);
  const kept = state.rows(sql`SELECT * FROM ${KEPT_FILE} WHERE reading = ${reading}`);
  const meant = state.rows(sql`SELECT file_no FROM ${MEANT} WHERE reading = ${reading}`);
  const none = state.rows(sql`SELECT file_no FROM ${KEPT_NONE} WHERE reading = ${reading}`);
  const sum = (field: string): number => kept.reduce((all, row) => all + Number(row[field]), 0);
  const files = [
    ...meant.map((row) => ({ file: Number(row.file_no), document: null, stands: "meant" as const, heldFrom: null })),
    ...none.map((row) => ({ file: Number(row.file_no), document: null, stands: "gone" as const, heldFrom: null })),
    ...kept.map((row) => {
      const document = row.document === null ? null : (String(row.document) as InformationId);
      const stands = String(row.stands) as C.KeptState;
      const isJudged = document !== null && stands !== "gone" && stands !== "barring";
      const code = isJudged ? state.heldFrom(document, String(row.sha256)) : null;
      return {
        file: Number(row.file_no),
        document,
        stands,
        heldFrom: code === "awaiting_scan" ? null : (code as C.KeptOf["heldFrom"]),
      };
    }),
  ].sort((a, b) => a.file - b.file);
  return { files, added: sum("added"), changed: sum("changed"), behind: sum("behind") };
};

export const rowsOfReading: typeof C.rowsOfReading = async (registers, ctx, reading, which, after, limit) => {
  const state = State.of(registers);
  const list = jsonOf(["reading", reading, which]);
  const from = after === null ? accept(0) : numberAt(state, list, after);
  if (!from.ok) return refuse("position_malformed");
  const most = limitOf(limit, REGISTERS_PAGE_MAX);
  const found = state
    .rows(
      sql`SELECT f.n AS place, f.before, f.text, r.* FROM ${FOUND} f JOIN ${ROW} r ON r.n = f.row WHERE f.reading = ${reading} AND f.did = ${which} AND f.n > ${from.value} AND r.shown IS NOT NULL ORDER BY f.n LIMIT ${most + 1}`,
    )
    .map((row) => ({
      place: Number(row.place),
      before: numberOrNull(row.before),
      text: numberOrNull(row.text),
      row: rootOf(state, rowOf(row)),
    }));
  const whole = found.slice(0, most);
  const others = whole.flatMap(({ before, text }) => [
    which === "changed" ? before : null,
    which === "behind" ? text : null,
  ]);
  const shelf = await shelfFor(
    state,
    ctx,
    whole.map(({ row }) => row),
    others.filter((text) => text !== null),
  );
  const page = whole.filter(({ row }) => historyIn(shelf, row).runs.length > 0);
  const rows = await registerRows(
    shelf,
    page.map(({ row }) => row),
  );
  const cells = await cellsOf(
    state,
    others.flatMap((text) => (text === null ? [] : (shelf.ready.texts.get(text) ?? []))),
  );
  const versionAt = (row: RowRow, text: number | null): C.RowVersion | null => {
    const held = text === null ? undefined : shelf.ready.texts.get(text);
    if (text === null || held === undefined) return null;
    const runs = historyIn(shelf, row).runs;
    const alike = alikeIn(shelf.ready.texts);
    const run = runs.find((one) => one.text === text) ?? runs.find((one) => alike(one.text, text));
    return versionOf(
      shelf,
      { text, from: run?.from ?? held.file, order: run?.order ?? "earlier" },
      cells.get(text) ?? null,
    );
  };
  const items: { row: C.RegisterRow; before: C.RowVersion | null; behind: C.RowVersion | null }[] = [];
  let [bytes, last, isCut] = [0, whole.at(-1)?.place ?? from.value, false];
  for (const [at, one] of page.entries()) {
    const row = there(rows[at], "a row");
    bytes += bytesOf(row.latest);
    if (items.length > 0 && bytes > ROWS_ANSWER_MAX) {
      last = page[at - 1]?.place ?? last;
      isCut = true;
      break;
    }
    items.push({
      row,
      before: which === "changed" ? versionAt(one.row, one.before) : null,
      behind: which === "behind" ? versionAt(one.row, one.text) : null,
    });
  }
  return accept({ items, next: isCut || found.length > most ? positionAt(state, list, last) : null });
};

export const sourceFileIdOf: typeof C.sourceFileIdOf = (registers, register, part, from) =>
  idOf(State.of(registers), register, part, from);
export const sourceFileOf: typeof C.sourceFileOf = (registers, ctx, register, file) =>
  sourceOf(State.of(registers), ctx, register, file);
