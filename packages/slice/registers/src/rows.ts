// A row as it is told: its versions, each with its cells read back from the file that keeps it; how it stands; whom its
// numbers match; and the limit on its use.
import type { SheetRangeExtent } from "@civicsmith/found-passages";
import type { InformationId } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type ExpungeGround, sql } from "@civicsmith/kernel-store";
import { type AsJson, entityByIdentifier } from "@civicsmith/substrate-entities";
import type { Cell, CellRead, RegisterId, RegisterRow, RowId, RowMatch, RowStanding, RowVersion } from "../contract.ts";
import { amountIn, dayIn } from "./cells.ts";
import { type KeptColumn, limitNow, REGISTERS_WAIT } from "./describing.ts";
import { type Place, placeIn, rowIdOf } from "./ids.ts";
import { type AreaBases, addressIn, PHONE_LEFT_OUT } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import type { IndexReader } from "./segment.ts";
import { cellsAt, indexOf, lineAt, RowsHeld, type Segment, segmentAt } from "./segments.ts";
import type { RegistersState } from "./state.ts";
import { GONE, MARK, REMOVED, SEGMENT, VERSION } from "./tables.ts";
import { json } from "./values.ts";

/** The assistant reads no row until the assisted part has come. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const assistedWaits = (ctx: CallContext): "assisted_waits" | null =>
  ctx.class === "assistant" && REGISTERS_WAIT.assisted !== null ? "assisted_waits" : null;

// ---- which row an id names ----

/** Where a row stands: its first place, which its id names, and every place it has a version at, the last first. */
export type Found = { readonly home: Place; readonly token: string; readonly places: readonly Place[] };
export type Missing = "row_unknown" | "row_removed";

/** The versions of a row in files that are in use, the last first. */
export function placesOfRow(state: RegistersState, home: Place): readonly Place[] {
  const rows = state.rows(
    sql`SELECT v.seg, v.n FROM ${VERSION} v JOIN ${SEGMENT} s ON s.seg = v.seg WHERE v.home = ${home.seg} AND v.home_n = ${home.n} AND s.state = 'ready' ORDER BY v.turn DESC`,
  );
  if (rows.length > 0) return rows.map(({ seg, n }) => ({ seg: Number(seg), n: Number(n) }));
  const hasOthers = state.row(
    sql`SELECT 1 AS held FROM ${VERSION} WHERE home = ${home.seg} AND home_n = ${home.n} LIMIT 1`,
  );
  const segment = hasOthers === null ? segmentAt(state, home.seg) : null;
  return segment?.isReady === true && home.n < segment.rows ? [home] : [];
}

export function findRow(
  state: RegistersState,
  id: string,
): Outcome<Found, Missing, { readonly ground?: ExpungeGround["ground"]; readonly at?: Instant }> {
  const place = placeIn(id);
  if (place === null) return refuse("row_unknown");
  const { token, n } = place;
  const gone = state.row(sql`SELECT * FROM ${GONE} WHERE token = ${token}`);
  const held = state.row(sql`SELECT seg FROM ${SEGMENT} WHERE token = ${token}`);
  const seg = held?.seg ?? gone?.seg ?? null;
  if (seg === null) return refuse("row_unknown");
  const home = { seg: Number(seg), n };
  const removed = state.row(sql`SELECT ground, at FROM ${REMOVED} WHERE home = ${home.seg} AND home_n = ${n} LIMIT 1`);
  const mark = removed ?? gone;
  const places = removed === null ? placesOfRow(state, home) : [];
  if (places.length > 0) return accept({ home, token, places });
  if (mark === null) return refuse("row_unknown");
  const { ground } = json<ExpungeGround>(mark.ground);
  return refuse("row_removed", { ground, at: String(mark.at) as Instant });
}

export const rowIdAt = (state: RegistersState, { seg, n }: Place): RowId => {
  const token =
    state.row(sql`SELECT token FROM ${SEGMENT} WHERE seg = ${seg}`) ??
    state.row(sql`SELECT token FROM ${GONE} WHERE seg = ${seg}`);
  return rowIdOf(String(token?.token), n);
};

/** The first place of a row given that of any version. */
export function homeOf(state: RegistersState, place: Place): Place {
  const row = state.row(sql`SELECT home, home_n FROM ${VERSION} WHERE seg = ${place.seg} AND n = ${place.n}`);
  return row === null ? { seg: place.seg, n: place.n } : { seg: Number(row.home), n: Number(row.home_n) };
}

export function standingOf(state: RegistersState, { seg, n }: Place): RowStanding {
  const row = state.row(sql`SELECT standing, since FROM ${MARK} WHERE home = ${seg} AND home_n = ${n}`);
  if (row === null) return { standing: "stands" };
  return {
    standing: String(row.standing) as Exclude<RowStanding["standing"], "stands">,
    since: String(row.since) as Instant,
  };
}

// ---- cells ----

const lettersOf = (column: number): string =>
  column < 1 ? "" : lettersOf(Math.floor((column - 1) / 26)) + String.fromCharCode(65 + ((column - 1) % 26));
/** The whole of a row as a place of its kept file, whose first row is its headings. */
export function extentOf(n: number, columns: number): SheetRangeExtent {
  const row = n + 2;
  return {
    kind: "sheet-range",
    ref: `row ${row}`,
    sheet: "csv",
    range: `A${row}:${lettersOf(columns)}${row}`,
  } as SheetRangeExtent;
}

function readAs({ role }: KeptColumn, written: string, areas: AreaBases): CellRead {
  const address = written.startsWith("[") ? addressIn(written, areas) : null;
  if (address !== null) return { address };
  if (written.trim() === "") return null;
  if (role.holds === "amount") {
    const amount = amountIn(written);
    return amount === null ? { undetermined: true } : { amount, currency: role.currency };
  }
  if (role.holds === "day") {
    const day = dayIn(written, role.order);
    return day === null ? { undetermined: true } : { day };
  }
  return null;
}

export const cellsTold = ({ columns, areas }: Segment, cells: readonly string[]): readonly Cell[] =>
  columns.map((column, i) => {
    const written = cells[i] ?? "";
    const isPhone = written.trim() === PHONE_LEFT_OUT;
    return {
      heading: column.heading,
      role: column.role,
      written: isPhone ? null : written,
      read: readAs(column, written, areas),
    };
  });

/** Why a document is held out of use, or `null`. */
export function heldFrom(state: RegistersState, ctx: CallContext, document: InformationId): ForeignCode | null {
  const use = useOf(state.given.safety, ctx, document, null);
  if (use.ok && use.value.use === "released") return null;
  return (use.ok && use.value.use !== "released" ? use.value.why : "awaiting_scan") as string as ForeignCode;
}

/** The files a call reads rows of, each opened once. */
export class RowsRead {
  readonly #state: RegistersState;
  readonly #ctx: CallContext;
  readonly #segments = new Map<
    number,
    { readonly segment: Segment; readonly index: IndexReader; readonly held: ForeignCode | null }
  >();
  readonly #matches = new Map<string, RowMatch["entity"] | null>();

  constructor(state: RegistersState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  open(seg: number) {
    const known = this.#segments.get(seg);
    if (known !== undefined) return known;
    const segment = segmentAt(this.#state, seg);
    const index = indexOf(this.#state, seg);
    if (segment === null || index === null) return null;
    const opened = { segment, index, held: heldFrom(this.#state, this.#ctx, segment.document) };
    this.#segments.set(seg, opened);
    return opened;
  }

  /** The cells of rows at the places given, in the order given; `null` for one held from use or gone since. */
  async cells(places: readonly Place[]): Promise<readonly (readonly string[] | null)[]> {
    const found = new Map<string, readonly string[]>();
    const bySeg = new Map<number, number[]>();
    for (const { seg, n } of places) bySeg.set(seg, [...(bySeg.get(seg) ?? []), n]);
    for (const [seg, numbers] of bySeg) {
      const opened = this.open(seg);
      if (opened === null || opened.held !== null) continue;
      try {
        const rows = await opened.index.rows(numbers);
        const cells = await cellsAt(this.#state, this.#ctx, opened.segment, rows);
        for (const [i, { n }] of rows.entries()) found.set(`${seg}:${n}`, cells[i] ?? []);
      } catch (thrown) {
        if (!(thrown instanceof RowsHeld)) throw thrown;
      }
    }
    return places.map(({ seg, n }) => found.get(`${seg}:${n}`) ?? null);
  }

  /** One version of a row, given its cells. */
  version({ seg, n }: Place, cells: readonly string[] | null): RowVersion {
    const opened = this.open(seg);
    if (opened === null) throw new TypeError("registers: a version of a row is in no file");
    const { segment, held } = opened;
    return {
      then: segment.described,
      document: segment.document,
      place: extentOf(n, segment.columns.length) as unknown as AsJson<SheetRangeExtent>,
      source: segment.source,
      line: lineAt(segment, n),
      at: segment.at as Instant,
      cells: cells === null ? [] : cellsTold(segment, cells),
      heldFrom: cells === null ? (held ?? ("awaiting_scan" as string as ForeignCode)) : null,
    };
  }

  /** Whom the numbers of a row are of, in the registry: compared within each column's space, and never by a name. */
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  async matches({ columns }: Segment, cells: readonly string[]): Promise<readonly RowMatch[]> {
    const found: RowMatch[] = [];
    const at = this.#state.instant();
    for (const [i, { heading, role }] of columns.entries()) {
      const value = (cells[i] ?? "").trim();
      if (role.holds !== "identifier" || role.space === null || value === "") continue;
      const key = `${role.space}\u0000${value}`;
      let entity = this.#matches.get(key);
      if (entity === undefined) {
        const asked = await call(this.#state.given.ops, this.#ctx, entityByIdentifier, {
          space: role.space,
          value,
          at,
        });
        const one = asked.ok ? (asked.value as { readonly found: string; readonly entity?: RowMatch["entity"] }) : null;
        entity = one?.entity ?? null;
        this.#matches.set(key, entity);
      }
      if (entity !== null) found.push({ heading, entity });
    }
    return found;
  }

  /** A row, given the place of its latest version and its cells there. */
  async row(place: Place, cells: readonly string[] | null, versions: number | null = null): Promise<RegisterRow> {
    const opened = this.open(place.seg);
    if (opened === null) throw new TypeError("registers: a row is in no file");
    const { segment } = opened;
    const home = homeOf(this.#state, place);
    return {
      row: rowIdAt(this.#state, home),
      register: segment.register as RegisterId,
      latest: this.version(place, cells),
      versions: versions ?? Math.max(1, placesOfRow(this.#state, home).length),
      standing: standingOf(this.#state, home),
      matches: cells === null ? [] : await this.matches(segment, cells),
      useLimit: limitNow(this.#state, segment.register),
    };
  }
}

/** How many bytes a row's cells take in an answer. */
export const sizeOf = (cells: readonly string[] | null): number =>
  2 * (cells ?? []).reduce((sum, cell) => sum + cell.length + 40, 200);

/** As many from the first as an answer holds, and one at least. */
export function fitting<T>(items: readonly T[], size: (item: T) => number, most: number): readonly T[] {
  let total = 0;
  for (const [i, item] of items.entries()) {
    total += size(item);
    if (i > 0 && total > most) return items.slice(0, i);
  }
  return items;
}
