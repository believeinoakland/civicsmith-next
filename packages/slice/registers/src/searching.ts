// Searching the rows held, by the member's own words, which are written nowhere; reading one row; and the rows a reading
// brought in or found otherwise.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  ReadingId,
  RegisterId,
  RegisterRow,
  RegistersPage,
  RowFilter,
  RowVersion,
  Searched,
} from "../contract.ts";
import { heldOf, keptColumns, lastReadOf, toldOf } from "./describing.ts";
import { filterFault, unanswerable, Wanted } from "./filter.ts";
import type { Place } from "./ids.ts";
import { seenImport } from "./importing.ts";
import { accept, refuse } from "./outcome.ts";
import { assistedWaits, findRow, fitting, heldFrom, type Missing, placesOfRow, RowsRead, sizeOf } from "./rows.ts";
import type { IndexReader, Order, RowAt } from "./segment.ts";
import {
  candidatesIn,
  cellsAt,
  indexOf,
  mayBeWithin,
  passedIn,
  RowsHeld,
  readerOf,
  type Segment,
  segmentsOf,
  unreadIn,
} from "./segments.ts";
import { seesRow } from "./sight.ts";
import type { RegistersState } from "./state.ts";
import { IMPORT, MARK, MOVED, READING, SEGMENT, VERSION } from "./tables.ts";
import { inBatches, json, jsonOrNull, limitOf, ROWS_ANSWER_MAX, SECOND } from "./values.ts";

/** How long a search works before it answers what it has, so that a page may be short. */
const SEARCH_MS = 10 * SECOND;
/** How many files are opened at a time. */
const AT_ONCE = 24;
/** How many rows of one file are looked through at a time. */
const LOOKED_AT = 400;

// ---- places in a search ----

/** Where a search was left off: the figure of the row last given in the order asked, and its place. */
type Left = { readonly figure: number | null; readonly seg: number; readonly n: number };
const placeWritten = ({ figure, seg, n }: Left): string => `${figure ?? ""}_${seg}_${n}`;
function placeRead(text: string): Left | null {
  const [, figure = "", seg, n] = /^(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)?_(\d{1,12})_(\d{1,9})$/i.exec(text) ?? [];
  if (seg === undefined || n === undefined) return null;
  return { figure: figure === "" ? null : Number(figure), seg: Number(seg), n: Number(n) };
}

const figureOf = (row: RowAt, order: Order): number | null =>
  order === "latest" ? (row.days?.[1] ?? null) : order === "largest" ? (row.amounts?.[1] ?? null) : null;

/** The order rows are told in: the larger figure first, those with none last; then as they are filed. */
function before(one: Left, other: Left): number {
  if (one.figure !== other.figure) {
    if (one.figure === null) return 1;
    return other.figure === null ? -1 : other.figure - one.figure;
  }
  return one.seg - other.seg || one.n - other.n;
}

// ---- one file at a time ----

/** The rows of one kept file that meet a filter, in the order asked, found as they are needed. */
class Stream {
  readonly segment: Segment;
  readonly #index: IndexReader;
  readonly #how: Searching;
  #allowed: ReadonlySet<number> | null = null;
  #passed: ReadonlySet<number> = new Set();
  /** The rows a filter's words can meet, already in order, where they are few enough to be read at once. */
  #few: readonly RowAt[] | null = null;
  #at = 0;
  #ready: { readonly row: RowAt; readonly cells: readonly string[] }[] = [];
  #opened = false;
  #ended = false;

  constructor(segment: Segment, index: IndexReader, how: Searching) {
    this.segment = segment;
    this.#index = index;
    this.#how = how;
  }

  /** The place no row still to come from this file is before, or `null` once there is none. */
  get front(): Left | null {
    const [first] = this.#ready;
    const { seg } = this.segment;
    if (first !== undefined) return { figure: figureOf(first.row, this.#how.order), seg, n: first.row.n };
    if (this.#ended) return null;
    const { first: best } = this.#index.parts;
    const figure = this.#how.order === "latest" ? best.day : this.#how.order === "largest" ? best.amount : null;
    return this.#opened ? this.#from : { figure, seg, n: 0 };
  }
  #from: Left = { figure: null, seg: 0, n: 0 };
  get isOpened(): boolean {
    return this.#opened;
  }
  get isReady(): boolean {
    return this.#ready.length > 0;
  }

  shift() {
    return this.#ready.shift();
  }

  async #open(state: RegistersState): Promise<void> {
    this.#opened = true;
    const { filter, after, order, standing } = this.#how;
    const { seg } = this.segment;
    this.#passed = passedIn(state, seg);
    if (standing) {
      const marked = state.rows(
        sql`SELECT COALESCE(v.n, m.home_n) AS n FROM ${MARK} m LEFT JOIN ${VERSION} v ON v.home = m.home AND v.home_n = m.home_n AND v.latest = 1 WHERE COALESCE(v.seg, m.home) = ${seg}`,
      );
      this.#passed = new Set([...this.#passed, ...marked.map(({ n }) => Number(n))]);
    }
    const rows = await candidatesIn(this.#index, filter);
    this.#allowed = rows;
    if (rows !== null && rows.size <= 5_000) {
      const read = await this.#index.rows([...rows].filter((n) => !this.#passed.has(n)));
      this.#few = [...read].sort((a, b) =>
        before({ figure: figureOf(a, order), seg, n: a.n }, { figure: figureOf(b, order), seg, n: b.n }),
      );
    }
    // A list in the order of the file begins at the row left off at; one by a figure is searched for its place.
    if (after !== null && this.#few === null && order === "as_filed" && after.seg === seg) this.#at = after.n;
    else if (after !== null && this.#few === null && order !== "as_filed") this.#at = await this.#placeOf(after);
  }

  /** Where in a list by a figure the first row stands that is not before the place left off at. */
  async #placeOf(after: Left): Promise<number> {
    let low = 0;
    let high = this.#index.parts.fence[256] ?? 0;
    while (low < high) {
      const middle = (low + high) >> 1;
      const [row] = await this.#index.ordered(this.#how.order, middle, 1);
      if (row === undefined) return middle;
      const place = { figure: figureOf(row, this.#how.order), seg: this.segment.seg, n: row.n };
      if (before(place, after) < 0) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  /** Looks through the next rows of the file, and has those that meet the filter ready. */
  async more(state: RegistersState, ctx: CallContext): Promise<void> {
    if (!this.#opened) await this.#open(state);
    const { filter, order, wanted, after } = this.#how;
    const some =
      this.#few !== null
        ? this.#few.slice(this.#at, this.#at + LOOKED_AT)
        : await this.#index.ordered(order, this.#at, LOOKED_AT * (this.#allowed === null ? 1 : 20));
    this.#at += some.length;
    const { seg } = this.segment;
    const last = some.at(-1);
    if (last === undefined) {
      this.#ended = true;
      return;
    }
    this.#from = { figure: figureOf(last, order), seg, n: last.n };
    const rows = some.filter(
      (row) =>
        !this.#passed.has(row.n) &&
        (this.#allowed === null || this.#allowed.has(row.n)) &&
        mayBeWithin(filter, row) &&
        (after === null || before({ figure: figureOf(row, order), seg, n: row.n }, after) > 0),
    );
    const cells = await cellsAt(state, ctx, this.segment, rows);
    const reader = readerOf(this.segment);
    for (const [i, row] of rows.entries()) {
      const held = cells[i] ?? [];
      if (wanted.meets(reader.read(held)) === "yes") this.#ready.push({ row, cells: held });
    }
  }

  /** Whether some row of the file meets all but a bound on what cannot be read. */
  async hasUnread(state: RegistersState, ctx: CallContext): Promise<boolean> {
    if (!this.#opened) await this.#open(state);
    if (this.#allowed?.size === 0) return false;
    const unread = await unreadIn(this.#index, this.#how.filter);
    const numbers = [...unread].filter((n) => !this.#passed.has(n) && this.#allowed?.has(n) !== false);
    const reader = readerOf(this.segment);
    for (let from = 0; from < numbers.length; from += LOOKED_AT) {
      const rows = await this.#index.rows(numbers.slice(from, from + LOOKED_AT));
      const cells = await cellsAt(state, ctx, this.segment, rows);
      if (cells.some((held) => this.#how.wanted.meets(reader.read(held)) === "unread")) return true;
    }
    return false;
  }
}

type Searching = {
  readonly filter: RowFilter;
  readonly wanted: Wanted;
  readonly order: Order;
  readonly standing: boolean;
  readonly after: Left | null;
};

// ---- the search ----

type SearchAsked = {
  readonly registers: readonly string[] | null;
  readonly filter: RowFilter;
  readonly standing: boolean;
  readonly order: Order;
  readonly after: string | null;
  readonly limit: number;
};
type SearchTold = RegistersPage<RegisterRow> & {
  readonly searched: readonly Searched[];
  readonly cannot: readonly RegisterId[];
  readonly undetermined: boolean;
};

// canon:x2ecqv — A member's own search, view or read is not an observation
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export async function searchRegisters(
  state: RegistersState,
  ctx: CallContext,
  { registers, filter, standing, order, after, limit }: SearchAsked,
): Promise<
  Outcome<
    SearchTold,
    "register_unknown" | "filter_malformed" | "position_malformed" | "assisted_waits",
    { readonly field?: string }
  >
> {
  const waits = assistedWaits(ctx);
  if (waits !== null) return refuse(waits);
  const held = state
    .rows(sql`SELECT DISTINCT register FROM ${SEGMENT} WHERE state = 'ready' ORDER BY register`)
    .map(({ register }) => String(register));
  const asked = registers === null ? held : [...new Set(registers)];
  if (asked.some((register) => toldOf(state, ctx, register) === null)) return refuse("register_unknown");
  const fault = filterFault(filter, registers?.length === 1);
  if (fault !== null) return refuse("filter_malformed", { field: fault.field });
  const left = after === null ? null : placeRead(after);
  if (after !== null && left === null) return refuse("position_malformed");

  const cannot: string[] = [];
  const searched: Searched[] = [];
  const how: Searching = { filter, wanted: new Wanted(filter), order, standing, after: left };
  const streams: Stream[] = [];
  for (const register of asked) {
    const segments = segmentsOf(state, register);
    const roles =
      segments.length > 0
        ? segments.flatMap(({ columns }) => columns.map(({ role }) => role))
        : keptColumns(toldOf(state, ctx, register) ?? { columns: [] }).map(({ role }) => role);
    if (unanswerable(filter, roles) !== null) {
      cannot.push(register);
      continue;
    }
    if (segments.length === 0) continue;
    searched.push(searchedTold(state, ctx, register));
    for (const segment of segments) {
      if (order === "as_filed" && left !== null && segment.seg < left.seg) continue;
      const index = heldFrom(state, ctx, segment.document) === null ? indexOf(state, segment.seg) : null;
      if (index !== null) streams.push(new Stream(segment, index, how));
    }
  }

  const until = state.now() + SEARCH_MS;
  const most = limitOf(limit);
  const found: { readonly place: Left; readonly cells: readonly string[] }[] = [];
  let next: string | null = null;
  let size = 0;
  let last: Left | null = left;
  const alive = new Set(streams);
  while (alive.size > 0) {
    const [first] = [...alive].sort((a, b) => before(a.front as Left, b.front as Left));
    if (first === undefined) break;
    if (!first.isReady) {
      // What was looked through is not looked through again: the page after begins past it, and may follow an empty one.
      if (state.now() >= until && first.isOpened) {
        next = placeWritten(first.front as Left);
        break;
      }
      // Of many files each must be opened before the first row can be told, so several are at once.
      const some = first.isOpened ? [first] : [...alive].filter(({ isOpened }) => !isOpened).slice(0, AT_ONCE);
      await Promise.all(
        some.map(async (stream) => {
          // A file withdrawn while it was read is passed over, as any held from use is.
          const isIn = await stream.more(state, ctx).then(() => true, isHeld);
          if (!isIn || stream.front === null) alive.delete(stream);
        }),
      );
      continue;
    }
    const place = first.front as Left;
    const { cells } = first.shift() as { readonly cells: readonly string[] };
    if (found.length === most || (found.length > 0 && size + sizeOf(cells) > ROWS_ANSWER_MAX)) {
      next = placeWritten(last as Left);
      break;
    }
    size += sizeOf(cells);
    found.push({ place, cells });
    last = place;
    if (first.front === null) alive.delete(first);
  }

  const rows = new RowsRead(state, ctx);
  const items: RegisterRow[] = [];
  for (const { place, cells } of found) items.push(await rows.row(place, cells));
  let undetermined = false;
  if (filter.amount !== null || filter.days !== null)
    for (const some of inBatches(streams, AT_ONCE)) {
      const each = await Promise.all(some.map((stream) => stream.hasUnread(state, ctx).catch(isHeld)));
      undetermined ||= each.includes(true);
      if (undetermined) break;
    }
  return accept({ items, next, searched, cannot: cannot as RegisterId[], undetermined });
}
const isHeld = (thrown: unknown): false => {
  if (thrown instanceof RowsHeld) return false;
  throw thrown;
};

/** What a search covered of a register: by which parts and filters its rows came in, as far as the call may see. One no
 *  reading of which came to its end is not among them, since it would read as though all it asks for had come in. */
// canon:wwwc20 — A "no" always says which kind it is
// canon:m3nb22 — A count is a disclosure
function searchedTold(state: RegistersState, ctx: CallContext, register: string): Searched {
  const by = state
    .rows(
      sql`SELECT i.* FROM ${IMPORT} i WHERE i.register = ${register} AND EXISTS (SELECT 1 FROM ${READING} r WHERE r.import = i.import AND r.doing = 'done') ORDER BY i.seq`,
    )
    .filter((row) => seesRow(ctx, row));
  return {
    register: register as RegisterId,
    lastRead: heldOf(state, ctx, register)?.lastRead ?? lastReadOf(state, ctx, register),
    by: by.map(({ parts, filter }) => ({ parts: jsonOrNull<string[]>(parts), filter: json<RowFilter>(filter) })),
    others: "not_told",
  };
}

// ---- one row ----

export async function readRow(
  state: RegistersState,
  ctx: CallContext,
  { row: id, after, limit }: { readonly row: string; readonly after: string | null; readonly limit: number },
): Promise<
  Outcome<
    RegistersPage<RowVersion> & { readonly row: RegisterRow },
    Missing | "position_malformed" | "assisted_waits",
    { readonly at?: Instant }
  >
> {
  const waits = assistedWaits(ctx);
  if (waits !== null) return refuse(waits);
  const found = findRow(state, id);
  if (!found.ok) return found;
  const { places } = found.value;
  const from = after === null ? 0 : /^\d{1,6}$/.test(after) ? Number(after) : -1;
  if (from < 0 || (after !== null && (from === 0 || from >= places.length))) return refuse("position_malformed");
  const rows = new RowsRead(state, ctx);
  const [latest] = places;
  const page = places.slice(from, from + limitOf(limit));
  const cells = await rows.cells([...(latest === undefined ? [] : [latest]), ...page]);
  const versions = page.map((place, i) => ({ place, cells: cells[i + 1] ?? null }));
  const told = fitting(versions, (one) => sizeOf(one.cells), ROWS_ANSWER_MAX);
  const next = from + told.length;
  return accept({
    items: told.map((one) => rows.version(one.place, one.cells)),
    next: next < places.length ? String(next) : null,
    row: await rows.row(latest as Place, cells[0] ?? null, places.length),
  });
}

// ---- the rows of a reading ----

type ReadingAsked = {
  readonly import: string;
  readonly reading: string;
  readonly which: "added" | "changed" | "gone" | "not_found";
  readonly after: string | null;
  readonly limit: number;
};
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export async function readingRows(
  state: RegistersState,
  ctx: CallContext,
  { import: id, reading, which, after, limit }: ReadingAsked,
): Promise<
  Outcome<
    RegistersPage<{ readonly row: RegisterRow; readonly before: RowVersion | null }>,
    "import_unknown" | "reading_unknown" | "position_malformed" | "assisted_waits"
  >
> {
  const waits = assistedWaits(ctx);
  if (waits !== null) return refuse(waits);
  if (seenImport(state, ctx, id) === null) return refuse("import_unknown");
  const row = state.row(sql`SELECT reading FROM ${READING} WHERE id = ${reading as ReadingId} AND import = ${id}`);
  if (row === null) return refuse("reading_unknown");
  const [, a, b] = after === null ? [] : (/^(\d{1,12})_(\d{1,9})$/.exec(after) ?? []);
  if (after !== null && a === undefined) return refuse("position_malformed");
  const from = a === undefined ? null : { at: Number(a), n: Number(b) };
  const most = limitOf(limit);
  const places =
    which === "added"
      ? addedIn(state, Number(row.reading), from, most + 1)
      : movedIn(state, Number(row.reading), which, from, most + 1);

  const rows = new RowsRead(state, ctx);
  const pairs = places.map(({ place, home }) => {
    const all = placesOfRow(state, home);
    // The version this reading brought, which may not be the latest any longer, and the one it took the place of.
    const at = all.findIndex(({ seg }) => segReading(state, seg) === Number(row.reading));
    return { latest: all[0] ?? place, before: which === "changed" ? (all[at + 1] ?? null) : null };
  });
  const cells = await rows.cells(pairs.flatMap(({ latest, before: old }) => (old === null ? [latest] : [latest, old])));
  const items: { readonly row: RegisterRow; readonly before: RowVersion | null }[] = [];
  let next: string | null = null;
  let size = 0;
  for (let i = 0, c = 0; i < pairs.length; i++) {
    const { latest, before: old } = pairs[i] as (typeof pairs)[number];
    const held = cells[c++] ?? null;
    const heldBefore = old === null ? null : (cells[c++] ?? null);
    const more = sizeOf(held) + (old === null ? 0 : sizeOf(heldBefore));
    if (items.length === most || (items.length > 0 && size + more > ROWS_ANSWER_MAX)) {
      next = places[i - 1]?.position ?? null;
      break;
    }
    size += more;
    items.push({ row: await rows.row(latest, held), before: old === null ? null : rows.version(old, heldBefore) });
  }
  return accept({ items, next });
}

type Listed = { readonly place: Place; readonly home: Place; readonly position: string };
const segReading = (state: RegistersState, seg: number): number =>
  Number(state.row(sql`SELECT reading FROM ${SEGMENT} WHERE seg = ${seg}`)?.reading ?? -1);

/** The rows a reading added: those of its files that are the first version of theirs. */
function addedIn(
  state: RegistersState,
  reading: number,
  from: { readonly at: number; readonly n: number } | null,
  most: number,
): readonly Listed[] {
  const found: Listed[] = [];
  for (const segment of state.rows(
    sql`SELECT seg, rows FROM ${SEGMENT} WHERE reading = ${reading} AND state = 'ready' AND seg >= ${from?.at ?? 0} ORDER BY seg`,
  )) {
    const seg = Number(segment.seg);
    const later = new Set(
      state.rows(sql`SELECT n FROM ${VERSION} WHERE seg = ${seg} AND turn > 1`).map(({ n }) => Number(n)),
    );
    const removed = passedIn(state, seg);
    for (let n = from !== null && from.at === seg ? from.n + 1 : 0; n < Number(segment.rows); n++) {
      const isRemoved = removed.has(n) && placesOfRow(state, { seg, n }).length === 0;
      if (later.has(n) || isRemoved) continue;
      found.push({ place: { seg, n }, home: { seg, n }, position: `${seg}_${n}` });
      if (found.length === most) return found;
    }
  }
  return found;
}

/** The rows a reading found otherwise, as the feed of changes tells of them. */
function movedIn(
  state: RegistersState,
  reading: number,
  did: string,
  from: { readonly at: number; readonly n: number } | null,
  most: number,
): readonly Listed[] {
  const found: Listed[] = [];
  for (const row of state.rows(
    sql`SELECT entry, rows FROM ${MOVED} WHERE reading = ${reading} AND did = ${did} AND entry >= ${from?.at ?? 0} ORDER BY entry`,
  )) {
    const entry = Number(row.entry);
    const places = json<[number, number][]>(row.rows);
    for (let i = from !== null && from.at === entry ? from.n + 1 : 0; i < places.length; i++) {
      const [seg, n] = places[i] as [number, number];
      const home = { seg, n };
      // One removed since is told of nowhere but by its own mark.
      if (placesOfRow(state, home).length === 0) continue;
      found.push({ place: home, home, position: `${entry}_${i}` });
      if (found.length === most) return found;
    }
  }
  return found;
}
