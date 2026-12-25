// The kept files of a register's rows and the index of each, as the tables name them: which hold a register, which rows
// of one are the latest and stand, and a row's record read back from its file.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { RegisterThen, RowFilter, SourceFile } from "../contract.ts";
import { placeKey, wordsOf } from "./cells.ts";
import { RecordReader } from "./delimited.ts";
import type { KeptColumn } from "./describing.ts";
import { readHeld } from "./files.ts";
import { RowReader } from "./filter.ts";
import type { AreaBases } from "./keeping.ts";
import { type IndexParts, IndexReader, type RowAt, term } from "./segment.ts";
import type { RegistersState } from "./state.ts";
import { INDEX, LOOSE, REMOVED, SEGMENT, VERSION } from "./tables.ts";
import { decoderOf, fromBase64 } from "./text.ts";
import { json, REGISTER_LIMITS, textOrNull } from "./values.ts";

/** One kept file as its row has it. */
export type Segment = {
  readonly seg: number;
  readonly token: string;
  readonly document: Id<"INFO">;
  readonly capture: string;
  readonly register: string;
  readonly part: string;
  readonly reading: number;
  readonly isReady: boolean;
  readonly rows: number;
  readonly columns: readonly KeptColumn[];
  readonly keyed: readonly number[];
  readonly leftOut: readonly string[];
  readonly described: RegisterThen;
  readonly source: SourceFile;
  /** Whether a column or something of a cell was left out of that file as it arrived. */
  readonly isLessened: boolean;
  readonly lines: string;
  readonly areas: AreaBases;
  readonly at: string;
  readonly fromDocument: string | null;
};

export const segmentOf = (row: Row): Segment => {
  const { isLessened, ...source } = json<SourceFile & { readonly isLessened: boolean }>(row.source);
  return {
    seg: Number(row.seg),
    token: String(row.token),
    document: String(row.document) as Id<"INFO">,
    capture: String(row.capture),
    register: String(row.register),
    part: String(row.part),
    reading: Number(row.reading),
    isReady: row.state === "ready",
    rows: Number(row.rows),
    columns: json<KeptColumn[]>(row.columns),
    keyed: json<number[]>(row.keyed),
    leftOut: json<string[]>(row.left_out),
    described: json<RegisterThen>(row.described),
    source,
    isLessened,
    lines: String(row.lines),
    areas: json<AreaBases>(row.areas),
    at: String(row.at),
    fromDocument: textOrNull(row.from_document),
  };
};

export function segmentAt(state: RegistersState, seg: number): Segment | null {
  const row = state.row(sql`SELECT * FROM ${SEGMENT} WHERE seg = ${seg}`);
  return row === null ? null : segmentOf(row);
}
export function segmentIn(state: RegistersState, document: string): Segment | null {
  const row = state.row(sql`SELECT * FROM ${SEGMENT} WHERE document = ${document}`);
  return row === null ? null : segmentOf(row);
}

/** Whether a document first came to the record as a register's kept file. It is filed before its row is written here, so
 *  one of a reading that was stopped between the two has none. */
export const isFiledAsPart = (state: RegistersState, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>)[0]?.came === "register_part";

/** The kept files in use of a register, of one part or of all, in the order they were kept. */
export function segmentsOf(state: RegistersState, register: string, part: string | null = null): readonly Segment[] {
  return state
    .rows(
      sql`SELECT * FROM ${SEGMENT} WHERE register = ${register} AND state = 'ready' AND (${part} IS NULL OR part = ${part}) ORDER BY seg`,
    )
    .map(segmentOf);
}

export function indexOf(state: RegistersState, seg: number): IndexReader | null {
  const row = state.row(sql`SELECT * FROM ${INDEX} WHERE seg = ${seg}`);
  if (row === null) return null;
  const digest = String(row.digest);
  return new IndexReader(json<IndexParts>(row.parts), (offset, length) => readHeld(state, digest, offset, length));
}

/** The rows of a kept file that are not the latest version of theirs, or were removed: none of them is searched. */
export function passedIn(state: RegistersState, seg: number): ReadonlySet<number> {
  const rows = state.rows(
    sql`SELECT n FROM ${VERSION} WHERE seg = ${seg} AND latest = 0 UNION ALL SELECT n FROM ${REMOVED} WHERE seg = ${seg}`,
  );
  return new Set(rows.map(({ n }) => Number(n)));
}
/** The rows of a kept file that are known by their cells, each with its turn among those alike. */
export function looseIn(state: RegistersState, seg: number): ReadonlyMap<number, number> {
  const rows = state.rows(sql`SELECT n, turn FROM ${LOOSE} WHERE seg = ${seg}`);
  return new Map(rows.map(({ n, turn }) => [Number(n), Number(turn)]));
}

// ---- the records of a kept file ----

/** The document of a row is held out of use, or gone. */
export class RowsHeld extends Error {}

/** Reads the cells of rows of a kept file, in the order given. */
export async function cellsAt(
  state: RegistersState,
  ctx: CallContext,
  { document }: Segment,
  rows: readonly RowAt[],
): Promise<readonly (readonly string[])[]> {
  const found = new Map<number, readonly string[]>();
  const order = [...rows].sort((a, b) => a.offset - b.offset);
  for (let i = 0; i < order.length; ) {
    const first = order[i] as RowAt;
    let end = first.offset + first.length;
    let next = i + 1;
    for (; next < order.length; next++) {
      const { offset, length } = order[next] as RowAt;
      if (offset - end > 16_384 || offset + length - first.offset > 4_194_304) break;
      end = Math.max(end, offset + length);
    }
    const range = { offset: first.offset, length: end - first.offset };
    const read = await readForUse(state.given.safety, ctx, document, null, range);
    if (!read.ok) throw new RowsHeld(("why" in read ? read.why : undefined) ?? read.code);
    for (const row of order.slice(i, next)) {
      const from = row.offset - first.offset;
      found.set(row.n, recordIn(read.value.bytes.subarray(from, from + row.length)));
    }
    i = next;
  }
  return rows.map(({ n }) => found.get(n) ?? []);
}

/** The cells of the one record some bytes of a kept file hold. */
export function recordIn(bytes: Uint8Array): readonly string[] {
  const [record] = new RecordReader("comma", REGISTER_LIMITS.rowBytes * 4).read(decoderOf().decode(bytes), true);
  return record?.cells ?? [];
}

export const readerOf = ({ columns, areas }: Pick<Segment, "columns" | "areas">): RowReader =>
  new RowReader(
    columns.map(({ role }) => role),
    areas,
  );

// ---- the lines rows stood on ----

/** The lines of a file's rows, each as how far it is past the one before, a run of ones as one number: seven bits to a
 *  byte, the least first. */
export function linesWritten(lines: readonly number[]): Uint8Array {
  const out: number[] = [];
  const put = (value: number): void => {
    let left = value;
    while (left > 127) {
      out.push((left % 128) + 128);
      left = Math.floor(left / 128);
    }
    out.push(left);
  };
  let before = 0;
  for (let i = 0; i < lines.length; ) {
    const step = (lines[i] ?? 0) - before;
    let run = 1;
    while (i + run < lines.length && (lines[i + run] ?? 0) - (lines[i + run - 1] ?? 0) === 1) run += 1;
    put(step);
    put(run);
    before = lines[i + run - 1] ?? 0;
    i += run;
  }
  return Uint8Array.from(out);
}

/** The line a row of a kept file stood on in the file it came from. */
export function lineAt({ lines }: Pick<Segment, "lines">, n: number): number {
  const bytes = fromBase64(lines);
  let at = 0;
  const next = (): number => {
    let value = 0;
    for (let scale = 1; ; scale *= 128) {
      const byte = bytes[at++] ?? 0;
      value += (byte & 127) * scale;
      if (byte < 128) return value;
    }
  };
  let before = 0;
  let passed = 0;
  while (at < bytes.length) {
    const first = before + next();
    const run = next();
    if (n < passed + run) return first + n - passed;
    before = first + run - 1;
    passed += run;
  }
  return 0;
}

// ---- which rows a filter can meet ----

const ANY = async (each: readonly (() => Promise<Iterable<number>>)[]): Promise<ReadonlySet<number>> => {
  const all = new Set<number>();
  for (const one of each) for (const n of await one()) all.add(n);
  return all;
};

/** The rows of a kept file that a filter's words can meet, `null` where it has no words and any may. What its bounds
 *  say, and whether the words stand as they must, is asked of each row. */
export async function candidatesIn(index: IndexReader, filter: RowFilter): Promise<ReadonlySet<number> | null> {
  const both = (one: ReadonlySet<number> | null, other: ReadonlySet<number>): ReadonlySet<number> =>
    one === null ? other : new Set([...one].filter((n) => other.has(n)));
  const allWords = async (of: (word: string) => string, name: string): Promise<ReadonlySet<number>> => {
    let held: ReadonlySet<number> | null = null;
    for (const word of wordsOf(name)) {
      held = both(held, new Set(await index.withTerm(of(word))));
      if (held.size === 0) break;
    }
    return held ?? new Set();
  };
  const { names, organizations, identifiers, places, entryKinds } = filter;
  let rows: ReadonlySet<number> | null = null;
  const narrow = async (each: readonly (() => Promise<ReadonlySet<number>>)[] | null): Promise<void> => {
    if (each !== null && rows?.size !== 0) rows = both(rows, await ANY(each));
  };
  await narrow(
    identifiers?.map(
      ({ is, space, value }) =>
        async () =>
          new Set(await index.withTerm(term.number(is, space, value.trim()))),
    ) ?? null,
  );
  await narrow(names?.map((name) => () => allWords(term.name, name)) ?? null);
  await narrow(organizations?.map((name) => () => allWords(term.organization, name)) ?? null);
  await narrow(places?.map((place) => () => index.withPlace(placeKey(place))) ?? null);
  await narrow(entryKinds?.map((kind) => async () => new Set(await index.withTerm(term.kind(placeKey(kind))))) ?? null);
  return rows;
}

/** The rows of a kept file whose amount or day cannot be read, of those a filter has a bound on. */
export const unreadIn = (index: IndexReader, { amount, days }: RowFilter): Promise<ReadonlySet<number>> =>
  ANY([
    ...(amount === null ? [] : [() => index.withTerm(term.unread("amount"))]),
    ...(days === null ? [] : [() => index.withTerm(term.unread("days"))]),
  ]);

/** Whether a row's figures, as its index has them, can be within a filter's bounds. What it says no to is outside. */
export function mayBeWithin({ amount, days }: RowFilter, row: RowAt): boolean {
  const meets = (held: readonly [number, number] | null, from: number | null, to: number | null): boolean =>
    held !== null && (from === null || held[1] >= from) && (to === null || held[0] <= to);
  const figure = (text: string | null) => (text === null ? null : Number(text));
  const day = (text: string | null) => (text === null ? null : Number(text.replaceAll("-", "")));
  return (
    (amount === null || meets(row.amounts, figure(amount.from), figure(amount.to))) &&
    (days === null || meets(row.days, day(days.from), day(days.to)))
  );
}
