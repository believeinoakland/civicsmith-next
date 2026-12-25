// The texts of rows: where each lies in its kept file, and its cells read from there. A kept file's bytes lie among the
// derived files too, under the same digest, so a cell is read without asking for the whole file; whether it may be read
// is asked of file safety at each use, for the captured document.
import { partText } from "@civicsmith/found-register-files";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, readFile, sql } from "@civicsmith/kernel-store";
import { type Area, type AreaOf, type Column, type Compared, readCell } from "./cells.ts";
import type { CellOf } from "./filter.ts";
import type { Barring } from "./moving.ts";
import { numberOrNull, parsed, rowsIn, type State, textOrNull } from "./state.ts";
import { AREA, FILLED, KEPT_FILE, TEXT } from "./tables.ts";
import { grouped, textIn } from "./values.ts";

export type TextRow = Compared & {
  readonly n: number;
  readonly kept: number;
  readonly line: number;
  readonly begins: number;
  readonly bytes: number;
  readonly file: number;
  readonly fileLine: number;
  readonly reading: string;
  readonly at: string;
  readonly described: number;
  readonly entry: string | null;
  readonly nth: number | null;
};
export const textRow = (row: Row): TextRow => ({
  n: Number(row.n),
  kept: Number(row.kept),
  line: Number(row.line),
  begins: Number(row.begins),
  bytes: Number(row.bytes),
  file: Number(row.file),
  fileLine: Number(row.file_line),
  reading: String(row.reading),
  at: String(row.at),
  described: Number(row.described),
  stated: String(row.stated),
  written: String(row.written),
  view: String(row.view),
  places: parsed(row.places),
  entry: textOrNull(row.entry),
  nth: numberOrNull(row.nth),
});
export const textsAt = (state: State, numbers: readonly number[]): Map<number, TextRow> =>
  new Map(
    rowsIn(
      (statement) => state.rows(statement),
      [...new Set(numbers)],
      (list) => sql`SELECT * FROM ${TEXT} WHERE n IN (SELECT value FROM json_each(${list}))`,
    )
      .map(textRow)
      .map((text) => [text.n, text]),
  );

/** The next texts of a kept file, by its lines. */
export const textsIn = (state: State, kept: number, after: number, most: number): readonly TextRow[] =>
  state
    .rows(sql`SELECT * FROM ${TEXT} WHERE kept = ${kept} AND line > ${after} ORDER BY line LIMIT ${most}`)
    .map(textRow);

/** A kept file as its rows are read. */
export type KeptRow = {
  readonly n: number;
  readonly document: string | null;
  readonly stands: string;
  readonly columns: readonly Column[];
  readonly sha256: string | null;
  readonly searched: string | null;
  readonly file: number | null;
  readonly register: string;
  readonly part: string;
  /** How many lines it has, its headings and the lines of rows removed since among them. */
  readonly lines: number;
  readonly leftOut: readonly string[];
  /** On what ground its document went, where a member's copy stands in its place and isn't read yet. */
  readonly redacted: Pick<Barring, "ground" | "by" | "at"> | null;
};
export const keptOfRow = (row: Row): KeptRow => ({
  n: Number(row.n),
  document: textOrNull(row.document),
  stands: String(row.stands),
  columns: parsed(row.columns),
  sha256: textOrNull(row.sha256),
  searched: textOrNull(row.searched),
  file: numberOrNull(row.file),
  register: String(row.register),
  part: String(row.part),
  lines: Number(row.lines),
  leftOut: parsed(row.left_out),
  redacted: row.redacted === null ? null : parsed(row.redacted),
});
export const keptAt = (state: State, numbers: readonly number[]): Map<number, KeptRow> =>
  new Map(
    rowsIn(
      (statement) => state.rows(statement),
      [...new Set(numbers)],
      (list) => sql`SELECT * FROM ${KEPT_FILE} WHERE n IN (SELECT value FROM json_each(${list}))`,
    )
      .map(keptOfRow)
      .map((kept) => [kept.n, kept]),
  );
/** Why no cell of a kept file is read now, `null` where they are: file safety holds it, or its index isn't ready. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function closedFor(state: State, kept: KeptRow): string | null {
  if (kept.document === null || kept.sha256 === null) return "document_not_in_use";
  return state.heldFrom(kept.document, kept.sha256) ?? (kept.stands === "ready" ? null : "index_not_ready");
}

const DELIMITED = { as: "delimited", delimiter: "comma", quoted: true } as const;
/** One line of a kept file, parted into its cells. */
export function cellsIn(line: string): readonly string[] {
  const parting = partText(DELIMITED, null);
  const [record] = [...parting.take(line), ...parting.end().records];
  if (record === undefined) return [""];
  if ("over" in record) throw new TypeError("registers: a kept row is longer than a row may be");
  return record.fields.map(({ value }) => String(value ?? ""));
}

const NEAR = 32_768;
const AT_ONCE = 1_048_576;
/** The cells of many texts, as they are read, each `null` where its file gives none now. Rows of one file that lie near
 *  each other are read together, as those of a stretch do, since a file has its rows in the order they are known in. */
export async function cellsOf(state: State, texts: Iterable<TextRow>): Promise<Map<number, readonly CellOf[] | null>> {
  const read = new Map<number, readonly CellOf[] | null>();
  const byFile = grouped(texts, ({ kept }) => kept);
  const files = keptAt(state, [...byFile.keys()]);
  for (const [n, group] of byFile) {
    const kept = files.get(n);
    if (kept === undefined || closedFor(state, kept) !== null) {
      for (const text of group) read.set(text.n, null);
      continue;
    }
    const areas = areaReader(state);
    const later = filledIn(state, group);
    group.sort((a, b) => a.begins - b.begins);
    for (let from = 0; from < group.length; ) {
      const first = group[from] as TextRow;
      let [upTo, end] = [from + 1, first.begins + first.bytes];
      for (let next = group[upTo]; next !== undefined; next = group[upTo]) {
        if (next.begins - end > NEAR || next.begins + next.bytes - first.begins > AT_ONCE) break;
        end = Math.max(end, next.begins + next.bytes);
        upTo += 1;
      }
      const range = { offset: first.begins, length: end - first.begins };
      const bytes = await readFile(state.given.derived, kept.sha256 as Sha256Hex, range);
      for (const text of group.slice(from, upTo)) {
        if (!bytes.ok) {
          read.set(text.n, null);
          continue;
        }
        const at = text.begins - first.begins;
        const cells = cellsIn(textIn(bytes.value.bytes.subarray(at, at + text.bytes)));
        const areaOf = areas(text.view);
        read.set(
          text.n,
          kept.columns.map((column, cell) => {
            const written = cells[cell] ?? "";
            return {
              role: column.role,
              written,
              read: readCell(column, written, areaOf, later.get(`${text.n}/${cell}`) ?? null),
            };
          }),
        );
      }
      from = upTo;
    }
  }
  return read;
}
type Later = {
  readonly address: Extract<CellOf["read"], { readonly address: unknown }>["address"];
  readonly since: string;
};
function filledIn(state: State, texts: readonly TextRow[]): ReadonlyMap<string, Later> {
  const rows = rowsIn(
    (statement) => state.rows(statement),
    texts.map(({ n }) => n),
    (list) => sql`SELECT * FROM ${FILLED} WHERE text IN (SELECT value FROM json_each(${list}))`,
  );
  return new Map(
    rows.map((row) => [`${row.text}/${row.cell}`, { address: parsed(row.address), since: String(row.since) }]),
  );
}
/** Whose map told an area, by the view its text was read by; each is asked of the table once. */
function areaReader(state: State): (view: string) => AreaOf {
  const held = new Map<string, Pick<Area, "map" | "basis"> | null>();
  return (view) => (kind, town) => {
    const key = `${view}/${kind}/${town}`;
    const before = held.get(key);
    if (before !== undefined) return before;
    const row = state.one(
      sql`SELECT told FROM ${AREA} WHERE view = ${view} AND kind = ${kind} AND town = ${town ?? ""}`,
    );
    const told = row === null ? null : parsed<Pick<Area, "map" | "basis">>(row.told);
    held.set(key, told);
    return told;
  };
}
