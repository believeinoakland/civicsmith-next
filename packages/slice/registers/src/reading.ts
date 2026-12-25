// One reading of a register, for an import or for a plan's count: file by file, each first found out what of it is held,
// then set aside as it arrives, set against the rows held, and what is new or otherwise kept as captures. Every step
// writes last that it is done, so that a reading stopped anywhere goes on from there and ends with the same rows.
//
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last

import { arrivalsOf, documentFacts, type InformationId, recordSourceStatus } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { admitRegisterPart } from "@civicsmith/intake-gathering";
import { type Id, type Instant, type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { DirectingAct } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { appendLook, type LookGiven } from "@civicsmith/slice-looks";
import type { ColumnRole, ImportReading, ReadingCut, RowFilter, SourceFile } from "../contract.ts";
import { type Columns, columnsOf, type HasKey, type SetAside, Taker } from "./arriving.ts";
import { type DelimitedRecord, recordWritten } from "./delimited.ts";
import {
  type Described,
  describe,
  keptColumns,
  limitKnown,
  listsNow,
  noteDescribed,
  noteMeasured,
  thenOf,
} from "./describing.ts";
import { FilesAway, hold, letGo, readHeld } from "./files.ts";
import { isEverything, Wanted } from "./filter.ts";
import { type AreaBases, Cleaner } from "./keeping.ts";
import {
  CAME_BYTES,
  type Came,
  cameRead,
  type Held,
  heldRead,
  type Kept,
  keyOf,
  keyOfHeld,
  match,
  PARTS,
  partOf,
} from "./matching.ts";
import { must } from "./outcome.ts";
import { type LeftOff, readOn } from "./reading-file.ts";
import { homeOf } from "./rows.ts";
import { joined, KNOWN_BYTES, utf8 } from "./segment.ts";
import {
  candidatesIn,
  cellsAt,
  indexOf,
  linesWritten,
  looseIn,
  mayBeWithin,
  passedIn,
  readerOf,
  type Segment,
  segmentsOf,
} from "./segments.ts";
import { fromAddress, fromDocument, type OpenFile, type ServedFacts, type Unread } from "./source.ts";
import { add, RegistersState, runIn } from "./state.ts";
import {
  BARRED,
  BARRING,
  COUNTING,
  COUNTING_FILE,
  FILE,
  filesOf,
  IMPORT,
  KNOWN,
  LOOSE,
  MARK,
  MOVED,
  NAMED,
  PIECE,
  READING,
  readingsOf,
  SEGMENT,
  VERSION,
} from "./tables.ts";
import { base64, fromBase64 } from "./text.ts";
import {
  CLAIM_MS,
  HOUR,
  inBatches,
  json,
  jsonOrNull,
  KEPT_FILE_MAX,
  KEPT_ROWS_MAX,
  MINUTE,
  STRETCH_BYTES,
  textOrNull,
  written,
  writtenOrNull,
} from "./values.ts";

export type Counts = ImportReading["rows"];
export const NO_COUNTS: Counts = Object.freeze({
  added: 0,
  changed: 0,
  gone: 0,
  notFound: 0,
  held: 0,
  undetermined: 0,
  passedOver: 0,
});

// ---- a reading as its rows have it ----

export type Reading = {
  readonly reading: number;
  readonly id: string;
  readonly import: string | null;
  readonly register: string;
  readonly filter: RowFilter;
  readonly because: "member_asked" | "watched";
  readonly member: Actor;
  readonly doing: ImportReading["doing"];
  readonly described: Described;
  readonly counts: Counts & { readonly bytesKept?: number };
};
export const readingOf = (row: Row): Reading => ({
  reading: Number(row.reading),
  id: String(row.id),
  import: textOrNull(row.import),
  register: String(row.register),
  filter: json<RowFilter>(row.filter),
  because: String(row.because) as Reading["because"],
  member: String(row.as_member) as Actor,
  doing: String(row.doing) as Reading["doing"],
  described: json<Described>(row.described),
  counts: json<Reading["counts"]>(row.counts),
});
export const readingRow = (state: RegistersState, reading: number): Row | null =>
  state.row(sql`SELECT * FROM ${readingsOf(reading)} WHERE reading = ${reading}`);
/** The causes for which a file is judged again by itself. For any other it stays held until a member acts. */
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
const STILL_CHECKED: ReadonlySet<string> = new Set([
  "awaiting_scan",
  "scanner_absent",
  "scanner_unreachable",
  "signatures_absent",
  "signatures_stale",
  "scan_undecided",
  "file_unreadable",
]);
/** Whether a file is in use, or may come into use by itself. */
export function mayComeIntoUse(state: RegistersState, ctx: CallContext, document: string): boolean {
  const use = useOf(state.given.safety, ctx, document as Id<string>, null);
  if (!use.ok) return use.code === "file_unknown";
  return use.value.use === "released" || STILL_CHECKED.has(use.value.why);
}

export const isUnderWay = (doing: string): boolean => doing !== "done" && doing !== "cut";

/** Where the work on one file stands, beside what it is doing. */
type Cursor = {
  /** The last kept file whose rows the filter was asked of, and how many of them it meets. */
  readonly covered: number;
  readonly covers: number;
  readonly left: LeftOff | null;
  /** How the file was served, once the whole of it has come. */
  readonly served: ServedFacts | null;
  readonly columns: Columns | null;
  readonly areas: AreaBases;
  readonly pieces: number;
  readonly aside: number;
  /** The part of the digests (`PARTS`) to be set against one another next. */
  readonly next: number;
  /** Where in the pieces the next kept file begins. */
  readonly from: { readonly k: number; readonly i: number };
  readonly files: number;
  /** What the reading had counted before this file's rows were set against those held. */
  readonly counted: Counts | null;
};
const BEGUN: Cursor = {
  covered: 0,
  covers: 0,
  left: null,
  served: null,
  columns: null,
  areas: {},
  pieces: 0,
  aside: 0,
  next: 0,
  from: { k: 0, i: 0 },
  files: 0,
  counted: null,
};

/** More rows covered than this are not looked up as a file arrives: every row with a key is set aside instead. */
const COVERED_MAX = 250_000;
/** How many rows are set against one another at a time, being near 50 MB of memory. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const MATCHED_AT_ONCE = 100_000;
/** How many files are read at a time. */
const AT_ONCE = 24;

export type Step = {
  readonly state: RegistersState;
  readonly ctx: CallContext;
  readonly reading: Reading;
  readonly until: number;
};
type OnFile = Step & { readonly n: number; readonly file: Row; readonly cursor: Cursor };

/** The act that directs what a reading asks of its source: an import that a member began, or a plan's count; or, for
 *  one that a watch began, the interest that is followed. */
export const directedBy = ({ import: act, id, because }: Pick<Reading, "import" | "id" | "because">): DirectingAct => ({
  directed: "act",
  kind: because === "watched" ? "follow" : "register",
  act: (act ?? id) as Id<string>,
});

// ---- beginning one ----

export type Beginning = {
  readonly import: string | null;
  readonly described: Described;
  readonly filter: RowFilter;
  readonly because: Reading["because"];
  readonly member: Actor;
  readonly files: readonly {
    readonly part: string;
    readonly address: string | null;
    readonly inside: string | null;
    readonly document: string | null;
    /** Whether what the address serves is an answer to a query, and not the register's whole file. */
    readonly answers: boolean;
    /** The filter such an answer is read by, `null` for the reading's own. */
    readonly asks: RowFilter | null;
  }[];
};

/** What was counted of a file as it arrived. */
type Arrived = {
  readonly bytes: number;
  readonly rows: number;
  readonly undetermined: number;
  readonly bytesKept: number;
  readonly emptied: { readonly [heading: string]: number };
  /** Whether something was left out of a cell of a kept column. */
  readonly isLessened: boolean;
};
const NOTHING_CAME: Arrived = {
  bytes: 0,
  rows: 0,
  undetermined: 0,
  bytesKept: 0,
  emptied: {},
  isLessened: false,
};
/** Two counts of cells by their columns as one. */
function summed(one: Arrived["emptied"], other: Arrived["emptied"]): Arrived["emptied"] {
  const all = { ...one };
  for (const [heading, cells] of Object.entries(other)) all[heading] = (all[heading] ?? 0) + cells;
  return all;
}
/** Writes what a reading has counted so far of what arrived: what its files did, so that a file begun anew counts once. */
export function sumArrived(tx: Transaction, reading: number): void {
  let all = NOTHING_CAME;
  for (const { tally } of runIn(tx, sql`SELECT tally FROM ${filesOf(reading)} WHERE reading = ${reading}`)) {
    const one = jsonOrNull<Arrived>(tally) ?? NOTHING_CAME;
    all = {
      bytes: all.bytes + one.bytes,
      rows: all.rows + one.rows,
      undetermined: all.undetermined + one.undetermined,
      bytesKept: all.bytesKept + one.bytesKept,
      emptied: summed(all.emptied, one.emptied),
      isLessened: all.isLessened || one.isLessened,
    };
  }
  const table = readingsOf(reading);
  const [row] = runIn(tx, sql`SELECT counts FROM ${table} WHERE reading = ${reading}`);
  const { undetermined, bytesKept, emptied } = all;
  const counts = { ...json<Reading["counts"]>(row?.counts), undetermined, bytesKept };
  runIn(
    tx,
    sql`UPDATE ${table} SET bytes = ${all.bytes}, rows_read = ${all.rows}, counts = ${written(counts)}, emptied = ${written(emptied)} WHERE reading = ${reading}`,
  );
}

/** Writes a reading as begun, due at once, and answers its number: below 0 for a count, which is for no import. */
export function begin(state: RegistersState, tx: Transaction, { files, ...made }: Beginning): number {
  const isCount = made.import === null;
  const next = RegistersState.next(tx, isCount ? COUNTING : READING, "reading");
  const reading = isCount ? -next : next;
  runIn(
    tx,
    sql`INSERT INTO ${readingsOf(reading)} (reading, id, import, register, filter, because, as_member, began, doing, described, counts, emptied, due) VALUES (${reading}, ${state.newId("READ")}, ${made.import}, ${made.described.register}, ${written(made.filter)}, ${made.because}, ${made.member}, ${state.instant()}, 'waiting', ${written(made.described)}, ${written(NO_COUNTS)}, '{}', ${state.now()})`,
  );
  for (const [n, file] of files.entries())
    runIn(
      tx,
      sql`INSERT INTO ${filesOf(reading)} (reading, n, part, address, inside, document, answers, asks, doing) VALUES (${reading}, ${n}, ${file.part}, ${file.address}, ${file.inside}, ${file.document}, ${file.answers ? 1 : 0}, ${writtenOrNull(file.asks)}, 'todo')`,
    );
  if (made.import !== null) runIn(tx, sql`UPDATE ${IMPORT} SET last = ${reading} WHERE import = ${made.import}`);
  return reading;
}

// ---- ending one ----

/** Lets go of what a reading set aside. */
function clear(state: RegistersState, tx: Transaction, reading: number, n: number | null = null): void {
  for (const row of runIn(
    tx,
    sql`DELETE FROM ${PIECE} WHERE reading = ${reading} AND (${n} IS NULL OR n = ${n}) RETURNING digest, text_digest`,
  )) {
    letGo(state, tx, String(row.digest));
    if (row.text_digest !== null) letGo(state, tx, String(row.text_digest));
  }
}

/** Ends a reading that did not come to its end: what it had brought in stays, and nothing of the file it was reading
 *  does, since the file's fingerprint is known only once the whole of it has passed. That the file was asked for is
 *  recorded, unless the caller did (`isLogged`). */
export function cutReading(
  state: RegistersState,
  tx: Transaction,
  ctx: CallContext,
  reading: number,
  cut: ReadingCut,
  isLogged = false,
): void {
  const [row] = isLogged ? [] : runIn(tx, sql`SELECT * FROM ${readingsOf(reading)} WHERE reading = ${reading}`);
  if (row !== undefined)
    for (const { address, doing } of runIn(
      tx,
      sql`SELECT address, doing FROM ${filesOf(reading)} WHERE reading = ${reading} AND address IS NOT NULL AND (doing IN ('aside', 'matching', 'keeping') OR (doing = 'arriving' AND tally IS NOT NULL))`,
    )) {
      const at = String(address);
      const told: Told = doing === "arriving" ? { ...untold(at, cut.why), state: "partial" } : servedAt(at);
      logLook(state, tx, ctx, readingOf(row), told);
    }
  clear(state, tx, reading);
  runIn(
    tx,
    sql`UPDATE ${readingsOf(reading)} SET doing = 'cut', cut = ${written(cut)}, ended = ${state.instant()}, due = NULL, claim = NULL WHERE reading = ${reading}`,
  );
  runIn(tx, sql`UPDATE ${filesOf(reading)} SET cursor = NULL WHERE reading = ${reading}`);
  if (cut.why === "source_whole")
    runIn(
      tx,
      sql`UPDATE ${IMPORT} SET whole_only = 1 WHERE import = (SELECT import FROM ${READING} WHERE reading = ${reading})`,
    );
}

/** Forgets a plan's count, with what it asked; one under way is ended first. */
export function forgetCount(state: RegistersState, tx: Transaction, ctx: CallContext, reading: number): void {
  const [row] = runIn(tx, sql`SELECT doing FROM ${COUNTING} WHERE reading = ${reading}`);
  if (row !== undefined && isUnderWay(String(row.doing)))
    cutReading(state, tx, ctx, reading, { why: "stopped", by: ctx.caller });
  clear(state, tx, reading);
  runIn(tx, sql`DELETE FROM ${COUNTING_FILE} WHERE reading = ${reading}`);
  runIn(tx, sql`DELETE FROM ${COUNTING} WHERE reading = ${reading}`);
}

/** Notes that a reading changed what is held of its register, and with it how large the files were that it read whole:
 *  that one was read and nothing found changed is told to nobody who does not see it, by no date either. */
// canon:m3nb22 — A count is a disclosure
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function noteRead(state: RegistersState, tx: Transaction, register: string, reading: number): void {
  const at = state.instant();
  runIn(
    tx,
    sql`INSERT INTO ${KNOWN} (register, last_read) VALUES (${register}, ${at}) ON CONFLICT (register) DO UPDATE SET last_read = excluded.last_read`,
  );
  const figure = (value: number) => ({ figure: value, how: "counted", at }) as const;
  for (const { part, tally } of runIn(
    tx,
    sql`SELECT part, tally FROM ${FILE} WHERE reading = ${reading} AND answers = 0 AND source IS NOT NULL AND tally IS NOT NULL`,
  )) {
    const { bytes, rows } = json<Arrived>(tally);
    noteMeasured(state, tx, register, { [String(part)]: { bytes: figure(bytes), rows: figure(rows) } });
  }
}

/** Ends a reading once every file it kept is in use and its rows taken out; until then it says what it waits for. */
export function settleReading(state: RegistersState, tx: Transaction, reading: number): void {
  const [row] = runIn(tx, sql`SELECT * FROM ${readingsOf(reading)} WHERE reading = ${reading}`);
  if (row === undefined || !isUnderWay(String(row.doing))) return;
  const [left] = runIn(
    tx,
    sql`SELECT COUNT(*) AS files FROM ${filesOf(reading)} WHERE reading = ${reading} AND doing <> 'done'`,
  );
  if (Number(left?.files) > 0) return;
  const [waits] = runIn(
    tx,
    sql`SELECT COUNT(*) AS files FROM ${SEGMENT} WHERE reading = ${reading} AND state = 'filed'`,
  );
  if (Number(waits?.files) > 0) {
    runIn(tx, sql`UPDATE ${readingsOf(reading)} SET doing = 'awaiting_verdict', due = NULL WHERE reading = ${reading}`);
    return;
  }
  clear(state, tx, reading);
  const { counts, register } = readingOf(row);
  if (counts.added + counts.changed + counts.gone + counts.notFound > 0 && row.import !== null)
    noteRead(state, tx, register, reading);
  runIn(
    tx,
    sql`UPDATE ${readingsOf(reading)} SET doing = 'done', ended = ${state.instant()}, due = NULL, claim = NULL WHERE reading = ${reading}`,
  );
}

// ---- going on with one ----

/** Takes a reading under way for one run, so that no other goes on with it meanwhile; `null` where another has. */
// canon:amzw46 — A claim carries its time and expires by itself
function claim(state: RegistersState, reading: number): Row | null {
  const now = state.now();
  const [row] = state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${readingsOf(reading)} SET claim = ${now + CLAIM_MS} WHERE reading = ${reading} AND doing IN ('waiting', 'reading') AND (claim IS NULL OR claim <= ${now}) RETURNING *`,
    ),
  );
  return row ?? null;
}

/** Goes on with a reading until the instant given, or until it waits. Answers whether it did anything. One that a watch
 *  began takes one stretch of its source for each call. */
export async function goOn(
  state: RegistersState,
  ctx: CallContext,
  number: number,
  until: number,
  once = false,
): Promise<boolean> {
  const row = claim(state, number);
  if (row === null) return false;
  const release = (due: number | null) =>
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${readingsOf(number)} SET claim = NULL, due = ${due} WHERE reading = ${number} AND doing IN ('waiting', 'reading')`,
      ),
    );
  try {
    for (;;) {
      const held = readingRow(state, number);
      if (held === null || !isUnderWay(String(held.doing)) || held.doing === "awaiting_verdict") return true;
      const [file] = state.rows(
        sql`SELECT * FROM ${filesOf(number)} WHERE reading = ${number} AND doing <> 'done' ORDER BY n LIMIT 1`,
      );
      const reading = readingOf(held);
      if (file === undefined) {
        state.write(null, (tx) => settleReading(state, tx, number));
        return true;
      }
      const step: Step = { state, ctx, reading, until };
      const cursor = jsonOrNull<Cursor>(file.cursor) ?? BEGUN;
      const next = await advance({ ...step, n: Number(file.n), file, cursor });
      if (typeof next === "object") {
        release(next.wait);
        return true;
      }
      if (next === "cut") return true;
      if (state.now() >= until || (once && next === "asked")) {
        release(state.now());
        return true;
      }
    }
  } catch (thrown) {
    // Whatever failed is tried again a little later, and from where the last step was done.
    release(state.now() + 5 * MINUTE);
    if (!(thrown instanceof FilesAway)) throw thrown;
    return true;
  }
}

/** What one step came to: done, having asked the source or not; waiting until an instant; or the reading cut. */
type Next = "asked" | "did" | "cut" | { readonly wait: number };

async function advance(on: OnFile): Promise<Next> {
  if (whatChanged(on.state, on.reading)) return cut(on, { why: "register_changed" });
  switch (String(on.file.doing)) {
    case "todo":
      return await cover(on);
    case "arriving":
      return await arrive(on);
    case "aside":
      return await takeTurn(on);
    case "matching":
      return await setAgainst(on);
    default:
      return await keepNext(on);
  }
}

function writeFile(
  { reading, n }: Pick<OnFile, "reading" | "n">,
  tx: Transaction,
  doing: string,
  cursor: Cursor | null,
): void {
  runIn(
    tx,
    sql`UPDATE ${filesOf(reading.reading)} SET doing = ${doing}, cursor = ${cursor === null ? null : written(cursor)} WHERE reading = ${reading.reading} AND n = ${n}`,
  );
  runIn(
    tx,
    sql`UPDATE ${readingsOf(reading.reading)} SET doing = 'reading' WHERE reading = ${reading.reading} AND doing = 'waiting'`,
  );
}

/** Whether the reading is still under way and its file where this step found it: a member may have stopped it since. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
function isStill(tx: Transaction, { reading: { reading }, n, file }: OnFile): boolean {
  const [now] = runIn(
    tx,
    sql`SELECT r.doing, f.doing AS on_file FROM ${readingsOf(reading)} r JOIN ${filesOf(reading)} f ON f.reading = r.reading WHERE r.reading = ${reading} AND f.n = ${n}`,
  );
  return now !== undefined && isUnderWay(String(now.doing)) && now.on_file === file.doing;
}
/** Writes what a step came to, in one commit, unless its reading ended meanwhile, when nothing of it is kept but that the
 *  source was asked (`asked`). */
function settled(
  on: OnFile,
  actor: Actor | null,
  next: Next,
  work: (tx: Transaction) => void,
  asked: Told | null = null,
): Next {
  const { state, ctx, reading } = on;
  return state.write(actor, (tx) => {
    if (!isStill(tx, on)) {
      logLook(state, tx, ctx, reading, asked);
      return "cut";
    }
    work(tx);
    return next;
  });
}

/** Ends the reading, with what came of asking its source where that is what ends it. */
function cut(on: OnFile, why: ReadingCut, asked: Told | null = null): Next {
  const { state, ctx, reading } = on;
  const end = (tx: Transaction) => {
    logLook(state, tx, ctx, reading, asked);
    cutReading(state, tx, ctx, reading.reading, why, asked !== null);
  };
  return settled(on, null, "cut", end, asked);
}
/** What came of asking for the file, `null` for a document of the record. */
const askedOf = <A extends readonly unknown[]>(
  { file }: OnFile,
  told: (address: string, ...more: A) => Told,
  ...more: A
) => (file.address === null ? null : told(String(file.address), ...more));

/** The filter a file is read by. */
const filterOf = ({ reading, file }: Pick<OnFile, "reading" | "file">): RowFilter =>
  jsonOrNull<RowFilter>(file.asks) ?? reading.filter;

// ---- which rows held the import covers ----

/** The kept files whose rows this reading's are set against: those of the part that are known by the same key. */
const heldFilesOf = ({ state, reading, file }: Pick<OnFile, "state" | "reading" | "file">): readonly Segment[] =>
  segmentsOf(state, reading.register, String(file.part)).filter(
    (segment) => keyHeadings(segment) === written(reading.described.keyed),
  );
const keyHeadings = ({ columns, keyed }: Pick<Segment, "columns" | "keyed">): string =>
  written(keyed.map((n) => columns[n]?.heading ?? null));

/** Has rows held be known by the key a register has now, where their cells tell it; the others are looked for no
 *  longer. Answers whether indexes are to be made again first. */
// canon:nnapet — The store is accretive
// canon:8ghvb1 — Undetermined is a first-class answer
function knowAnew({ state, reading, file }: OnFile): boolean {
  const { keyed } = reading.described;
  let isMade = false;
  for (const segment of segmentsOf(state, reading.register, String(file.part))) {
    if (keyHeadings(segment) === written(keyed)) continue;
    const places = keyed.map((heading) => segment.columns.findIndex((column) => column.heading === heading));
    const { seg } = segment;
    state.write(null, (tx) => {
      if (!places.includes(-1)) {
        isMade = true;
        runIn(
          tx,
          sql`UPDATE ${SEGMENT} SET keyed = ${written(places)}, state = 'filed', changes = 'again' WHERE seg = ${seg}`,
        );
        return;
      }
      const passed = passedIn(state, seg);
      const marked = new Set(
        runIn(tx, sql`SELECT home, home_n FROM ${MARK} WHERE standing = 'not_read'`).map(
          (row) => `${row.home}:${row.home_n}`,
        ),
      );
      const homes = Array.from({ length: segment.rows }, (_, n) => n)
        .filter((n) => !passed.has(n))
        .map((n) => homeOf(state, { seg, n }))
        .filter((home) => !marked.has(keyOfHeld(home)));
      for (const home of homes) markRow(state, tx, home, "not_read", reading.reading);
      tellRows(state, tx, reading, "not_read", homes);
    });
  }
  return isMade;
}

/** Finds, before a file is read, which rows held the filter meets, so that each is looked for by its key whatever it now
 *  says. */
async function cover(on: OnFile): Promise<Next> {
  const { state, ctx, reading, n, cursor, until } = on;
  if (reading.import !== null && knowAnew(on)) return { wait: state.now() + SETTLING };
  const filter = filterOf(on);
  if (!isEverything(filter) && waitsFor(on)) return { wait: state.now() + SETTLING };
  const goingOn = { ...cursor };
  if (!isEverything(filter)) {
    const wanted = new Wanted(filter);
    for (const segment of heldFilesOf(on)) {
      if (segment.seg <= cursor.covered) continue;
      if (state.now() >= until && goingOn.covered > cursor.covered) break;
      const index = indexOf(state, segment.seg);
      const rows = index === null ? [] : await rowsMeeting(state, ctx, segment, filter, wanted);
      Object.assign(goingOn, { covered: segment.seg, covers: goingOn.covers + rows.length });
      if (index === null || rows.length === 0) continue;
      const list = await index.known(0, 255);
      const isIn = new Set(rows);
      const kept: Uint8Array[] = [];
      for (const [i, { n: row }] of [...heldRead(list, segment.seg)].entries())
        if (isIn.has(row)) kept.push(list.subarray(i * KNOWN_BYTES, (i + 1) * KNOWN_BYTES));
      const digest = await hold(state, joined(kept));
      const next = settled(on, null, "did", (tx) => {
        runIn(
          tx,
          sql`INSERT OR REPLACE INTO ${PIECE} (reading, n, kind, k, rows, digest, fence) VALUES (${reading.reading}, ${n}, 'covers', ${segment.seg}, ${kept.length}, ${digest}, '[]')`,
        );
        writeFile(on, tx, "todo", { ...goingOn });
      });
      if (next === "cut") return next;
    }
  }
  const last = heldFilesOf(on).at(-1)?.seg ?? 0;
  const isDone = isEverything(filter) || goingOn.covered >= last;
  return settled(on, null, "did", (tx) => writeFile(on, tx, isDone ? "arriving" : "todo", goingOn));
}

/** The numbers of the latest rows of a kept file that meet a filter. */
export async function rowsMeeting(
  state: RegistersState,
  ctx: CallContext,
  segment: Segment,
  filter: RowFilter,
  wanted = new Wanted(filter),
): Promise<readonly number[]> {
  const index = indexOf(state, segment.seg);
  if (index === null) return [];
  const passed = passedIn(state, segment.seg);
  const candidates = await candidatesIn(index, filter);
  const numbers = candidates === null ? null : [...candidates].filter((n) => !passed.has(n));
  const found: number[] = [];
  const reader = readerOf(segment);
  for (let from = 0; from < (numbers?.length ?? segment.rows); from += 2_000) {
    const rows =
      numbers === null
        ? (await index.ordered("as_filed", from, 2_000)).filter(({ n }) => !passed.has(n))
        : await index.rows(numbers.slice(from, from + 2_000));
    const within = rows.filter((row) => mayBeWithin(filter, row));
    const cells = await cellsAt(state, ctx, segment, within);
    for (const [i, row] of within.entries()) if (wanted.meets(reader.read(cells[i] ?? [])) === "yes") found.push(row.n);
  }
  return found;
}

// ---- a file as it arrives ----

/** Whether a row that the filter does not want has the key of one held that it covers. */
async function heldKeys({ state, reading, n, cursor }: OnFile): Promise<HasKey> {
  if (cursor.covers === 0) return () => false;
  if (cursor.covers > COVERED_MAX) return () => true;
  const keys = new Set<string>();
  for (const row of state.rows(
    sql`SELECT digest, rows FROM ${PIECE} WHERE reading = ${reading.reading} AND n = ${n} AND kind = 'covers'`,
  ))
    for (const { known } of heldRead(await readHeld(state, String(row.digest), 0, Number(row.rows) * KNOWN_BYTES), 0))
      keys.add(keyOf(known.subarray(0, 8)));
  return (key) => keys.has(keyOf(key.subarray(0, 8)));
}

const openOf = ({ state, ctx, reading, file }: OnFile): OpenFile =>
  file.document !== null
    ? fromDocument(state, ctx, String(file.document))
    : fromAddress(state, ctx, String(file.address), directedBy(reading), validatorsOf(state, reading, file));

/** What the source said of this very file as it was last read whole for the same import, so that it may answer that
 *  nothing changed: asked only for a watched one of a single file, and never where rows wait still for their verdict. */
function validatorsOf(state: RegistersState, reading: Reading, file: Row) {
  if (reading.because !== "watched" || reading.import === null) return null;
  const [last] = state.rows(
    sql`SELECT r.described, f.cursor, f.address, (SELECT COUNT(*) FROM ${FILE} g WHERE g.reading = r.reading) AS files FROM ${READING} r JOIN ${FILE} f ON f.reading = r.reading WHERE r.import = ${reading.import} AND r.doing = 'done' ORDER BY r.reading DESC LIMIT 1`,
  );
  if (last === undefined || Number(last.files) !== 1 || last.address !== file.address) return null;
  if (last.described !== written(reading.described)) return null;
  return jsonOrNull<FileDone>(last.cursor)?.validators ?? null;
}

const TRIES: readonly number[] = [2 * MINUTE, 15 * MINUTE, HOUR];

/** What becomes of a reading whose source gave nothing now: it waits, or is cut once trying again would end so too.
 *  `address` is what was asked, `null` for a document. */
function notRead(on: OnFile, { code, later, counts }: Unread, address = textOrNull(on.file.address)): Next {
  const { state, ctx, reading, file } = on;
  const asked = address === null ? null : untold(address, code);
  const tries = Number(readingRow(state, reading.reading)?.tries ?? 0);
  if (later === null || (counts && tries >= TRIES.length)) {
    if (file.document !== null && code === "file_not_in_use") return cut(on, { why: "held_from_use" }, asked);
    return cut(on, { why: "source", code }, asked);
  }
  state.write(null, (tx) => {
    // What the team's own pacing or pause held back was not asked.
    if (counts) logLook(state, tx, ctx, reading, asked);
    runIn(
      tx,
      sql`UPDATE ${readingsOf(reading.reading)} SET tries = ${counts ? tries + 1 : tries}, held_by = ${counts ? null : code} WHERE reading = ${reading.reading}`,
    );
  });
  return { wait: counts ? Math.max(later, state.now() + (TRIES[tries] ?? HOUR)) : later };
}

/** Reads the headings a form keeps apart from the rows: given, or a file of their own; `null` where the first record
 *  is they. */
async function headingsApart(on: OnFile): Promise<readonly string[] | null | Unread> {
  const { form } = on.reading.described;
  if (form?.as !== "delimited" || form.headings.stand === "first_row") return null;
  if (form.headings.stand === "given") return form.headings.headings;
  const { state, ctx, reading } = on;
  let headings: readonly string[] | null = null;
  const open = fromAddress(state, ctx, form.headings.address, directedBy(reading));
  const comma = { ...form, delimiter: "comma", headings: { stand: "first_row" } } as const;
  const end = await readOn(
    open,
    { form: comma, inside: null },
    null,
    { until: on.until, now: () => state.now(), bytes: 1_000_000 },
    async (records) => {
      for (const { cells } of records) headings ??= cells;
    },
  );
  if (end.end === "unread") return end.unread;
  if (end.end === "left_off" && end.unread !== null) return end.unread;
  if (headings === null) return { code: "no_rows" as ForeignCode, later: null, counts: true };
  const { address } = form.headings;
  state.write(null, (tx) => logLook(state, tx, ctx, reading, servedAt(address)));
  return headings;
}

async function arrive(on: OnFile): Promise<Next> {
  const { state, reading, n, file, cursor, until } = on;
  const { described } = reading;
  const { form } = described;
  if (form === null) return cut(on, { why: "register_changed" });
  let columns = cursor.columns;
  if (columns === null) {
    const apart = await headingsApart(on);
    if (apart !== null && "code" in apart)
      return notRead(
        on,
        apart,
        form.as === "delimited" && form.headings.stand === "at_address" ? form.headings.address : null,
      );
    if (apart !== null) {
      columns = columnsOf(described, apart);
      if (columns === null) return cut(on, { why: "headings_changed" });
    }
  }
  const isCount = reading.import === null;
  const cleaner = new Cleaner(
    state.given.view(),
    keptColumns(described).map(({ role }) => role) as ColumnRole[],
    cursor.areas,
  );
  const isHeld = await heldKeys(on);
  const takerFor = (given: Columns) =>
    new Taker({
      described,
      columns: given,
      filter: filterOf(on),
      cleaner,
      isHeld,
      hold: (bytes) => hold(state, bytes),
      keepsText: !isCount,
    });
  let taker = columns === null ? null : takerFor(columns);
  let isOther = false;
  let headings: readonly string[] | null = null;
  const take = async (records: Iterable<DelimitedRecord>): Promise<void> => {
    const each = records[Symbol.iterator]();
    if (taker === null && !isOther) {
      const first = each.next();
      if (first.done === true) return;
      headings = first.value.cells;
      columns = columnsOf(described, first.value.cells);
      isOther = columns === null;
      if (columns !== null) taker = takerFor(columns);
    }
    // What is left is drawn all the same, so that the reader comes to where it stands.
    if (taker === null) for (; each.next().done !== true; );
    else await taker.take({ [Symbol.iterator]: () => each });
  };
  const inside = textOrNull(file.inside);
  const end = await readOn(
    openOf(on),
    { form, inside },
    cursor.left,
    { until, now: () => state.now(), bytes: STRETCH_BYTES },
    take,
  );
  const others = () => cut(on, { why: "headings_changed" }, askedOf(on, untold, "headings_changed"));
  if (isOther) return others();
  switch (end.end) {
    case "unread":
      return notRead(on, end.unread);
    case "unchanged":
      return unchanged(on);
    case "cut":
      return cut(on, end.cut, askedOf(on, untold, end.cut.why));
    case "no_rows":
      return others();
  }
  const done = taker as Taker | null;
  if (done === null || columns === null) return others();
  await done.flush();
  const facts = end.end === "whole" ? end.facts : end.from.facts;
  const next: Cursor = {
    ...cursor,
    columns,
    areas: done.bases,
    pieces: cursor.pieces + done.pieces.length,
    aside: cursor.aside + done.pieces.reduce((sum, { rows }) => sum + rows, 0),
    left: end.end === "left_off" ? end.from : null,
    served: end.end === "whole" ? facts : null,
  };
  const passed = end.end === "whole" ? end.bytes : end.from.hashed;
  const before = cursor.left?.hashed ?? 0;
  const source: SourceFile | null = end.end === "whole" ? sourceOf(on, end.bytes, end.sha256, facts) : null;
  const known = headings === null ? null : limitKnown(listsNow(state).limits, [textOrNull(file.address)], headings);
  const came = jsonOrNull<Arrived>(file.tally) ?? NOTHING_CAME;
  const tally: Arrived = {
    bytes: came.bytes + passed - before,
    rows: came.rows + done.tally.rowsRead,
    undetermined: came.undetermined + done.tally.undetermined,
    bytesKept: came.bytesKept + done.tally.bytes,
    emptied: summed(came.emptied, done.tally.emptied),
    isLessened: came.isLessened || done.tally.isLessened,
  };
  const files = filesOf(reading.reading);
  const keep = (tx: Transaction) => {
    for (const [i, piece] of done.pieces.entries()) keepPiece(tx, reading.reading, n, cursor.pieces + i, piece);
    runIn(tx, sql`UPDATE ${files} SET tally = ${written(tally)} WHERE reading = ${reading.reading} AND n = ${n}`);
    sumArrived(tx, reading.reading);
    runIn(
      tx,
      sql`UPDATE ${readingsOf(reading.reading)} SET tries = 0, held_by = NULL WHERE reading = ${reading.reading}`,
    );
    if (source !== null)
      runIn(tx, sql`UPDATE ${files} SET source = ${written(source)} WHERE reading = ${reading.reading} AND n = ${n}`);
    // A register a member named has the limit the profiles give its headings from the moment they are known.
    // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
    if (known !== null)
      runIn(tx, sql`UPDATE ${NAMED} SET limit_key = ${written(known)} WHERE register = ${reading.register}`);
    writeFile(on, tx, end.end === "whole" ? "aside" : "arriving", next);
  };
  const asked = askedOf(on, (address) =>
    end.end === "whole" ? servedAt(address) : { ...untold(address, "stopped"), state: "partial" },
  );
  const wrote = settled(on, null, "asked", keep, asked);
  if (wrote !== "cut" && end.end === "left_off" && end.unread !== null) return notRead(on, end.unread);
  return wrote;
}

function keepPiece(tx: Transaction, reading: number, n: number, k: number, piece: SetAside): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${PIECE} (reading, n, kind, k, rows, text_digest, digest, fence) VALUES (${reading}, ${n}, 'rows', ${k}, ${piece.rows}, ${piece.text}, ${piece.list}, ${written(piece.fence)})`,
  );
}

/** Whether what is said of a register changed so that this reading can't go on by what was said as it began. */
function whatChanged(state: RegistersState, { described, register }: Reading): boolean {
  if (described.listed.from !== "member") return false;
  const now = describe(state, register);
  if (now === null) return true;
  const read = ({ files, form, columns, keyed }: Described) => written([files, form, columns, keyed]);
  return read(now) !== read(described);
}

const sourceOf = (
  { file, state }: OnFile,
  bytes: number,
  sha256: Sha256Hex,
  { at, changed }: { readonly at: Instant; readonly changed: string | null },
): SourceFile => {
  const document = textOrNull<InformationId>(file.document);
  const inside = textOrNull(file.inside);
  return {
    origin:
      document === null ? { came: "served", address: String(file.address), at, changed } : originOf(state, document),
    document,
    inside,
    bytes,
    sha256,
    of: Number(file.answers) === 1 ? "answer" : inside === null ? "file" : "file_in_archive",
  };
};

/** Where a document of the record came from: the address it was served at, and when; or that a member was given it. */
// canon:170x29 — An upload requires the member's statement of where the file came from
function originOf(state: RegistersState, document: string): SourceFile["origin"] {
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  const [first] = arrivalsOf(state.given.capturing, document as Id<string>);
  const at = first?.at ?? facts?.entered ?? state.instant();
  const address = facts === null || facts.addressCut ? null : facts.address;
  return first?.came === "fetched" && address !== null
    ? { came: "served", address, at, changed: null }
    : { came: "given", at, published: address };
}

/** Ends a reading whose source says that its one file is as it was last read. */
function unchanged(on: OnFile): Next {
  const { state, ctx, reading, n, file } = on;
  const held = countHeld(state, reading);
  const asked: Told = { ...servedAt(String(file.address)), change: "unchanged" };
  const end = (tx: Transaction) => {
    logLook(state, tx, ctx, reading, asked);
    runIn(
      tx,
      sql`UPDATE ${READING} SET counts = ${written({ ...NO_COUNTS, held })} WHERE reading = ${reading.reading}`,
    );
    runIn(
      tx,
      sql`UPDATE ${FILE} SET doing = 'done', cursor = (SELECT f.cursor FROM ${FILE} f JOIN ${READING} r ON r.reading = f.reading WHERE r.import = ${reading.import} AND r.doing = 'done' ORDER BY r.reading DESC LIMIT 1), source = NULL WHERE reading = ${reading.reading} AND n = ${n}`,
    );
    settleReading(state, tx, reading.reading);
  };
  return settled(on, null, "cut", end, asked);
}
const countHeld = (state: RegistersState, reading: Reading): number => {
  const [last] = state.rows(
    sql`SELECT counts FROM ${READING} WHERE import = ${reading.import} AND doing = 'done' ORDER BY reading DESC LIMIT 1`,
  );
  const { added, changed, held } = jsonOrNull<Counts>(last?.counts) ?? NO_COUNTS;
  return added + changed + held;
};

// ---- the rows that came against those held ----

const KEPT_BYTES = 28;
function keptWritten(
  rows: readonly Kept[],
  pieces: number,
): { readonly bytes: Uint8Array; readonly fence: readonly number[] } {
  const order = [...rows].sort((a, b) => a.piece - b.piece || a.offset - b.offset);
  const bytes = new Uint8Array(order.length * KEPT_BYTES);
  const of = new DataView(bytes.buffer);
  const fence: number[] = [];
  for (const [i, { piece, offset, length, line, turn, was }] of order.entries()) {
    while (fence.length <= piece) fence.push(i);
    const at = i * KEPT_BYTES;
    of.setUint32(at, piece);
    of.setUint32(at + 4, offset);
    of.setUint32(at + 8, length);
    of.setUint32(at + 12, line);
    of.setInt32(at + 16, turn ?? -1);
    of.setUint32(at + 20, was?.seg ?? 0);
    of.setUint32(at + 24, was?.n ?? 0);
  }
  while (fence.length <= pieces) fence.push(order.length);
  return { bytes, fence };
}
function keptRead(bytes: Uint8Array): readonly Kept[] {
  const of = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return Array.from({ length: bytes.length / KEPT_BYTES }, (_, i) => {
    const at = i * KEPT_BYTES;
    const turn = of.getInt32(at + 16);
    const seg = of.getUint32(at + 20);
    return {
      piece: of.getUint32(at),
      offset: of.getUint32(at + 4),
      length: of.getUint32(at + 8),
      line: of.getUint32(at + 12),
      turn: turn === -1 ? null : turn,
      was: seg === 0 ? null : { seg, n: of.getUint32(at + 24) },
    };
  });
}

/** What rows removed from a part were known by. */
export function barredOf(state: RegistersState, register: string, part: string): ReadonlySet<string> {
  const barred = new Set<string>();
  for (const { digests } of state.rows(
    sql`SELECT digests FROM ${BARRED} WHERE register = ${register} AND part = ${part} ORDER BY seq`,
  )) {
    const bytes = fromBase64(String(digests));
    for (let at = 0; at < bytes.length; at += 16) barred.add(keyOf(bytes.subarray(at, at + 16)));
  }
  return barred;
}

/** Whether an expunged file's rows of the same part are still to be barred: until they are, one would come in again. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const isBarringPart = ({ state, reading, file }: OnFile): boolean =>
  state.row(
    sql`SELECT seg FROM ${BARRING} WHERE register = ${reading.register} AND part = ${String(file.part)} LIMIT 1`,
  ) !== null;

/** How long a reading waits for the rows of a file kept before it. */
const SETTLING = MINUTE;

/** Whether rows of the same part are in a kept file that is still to be judged: until its index is made nobody can tell
 *  which rows are held. One that file safety holds from use is waited for no longer. */
const waitsFor = ({ state, ctx, reading, file }: OnFile): boolean =>
  state
    .rows(
      sql`SELECT document FROM ${SEGMENT} WHERE register = ${reading.register} AND part = ${String(file.part)} AND state = 'filed'`,
    )
    .some(({ document }) => mayComeIntoUse(state, ctx, String(document)));

/** Takes the turn to set a file's rows against those held. One reading does at a time for one part of a register, from
 *  the first row to the last file kept of it: two at once would each keep a row the other did. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function takeTurn(on: OnFile): Promise<Next> {
  const { state, reading, file, cursor } = on;
  if (waitsFor(on)) return { wait: state.now() + SETTLING };
  const others = state.rows(
    sql`SELECT f.*, r.as_member FROM ${FILE} f JOIN ${READING} r ON r.reading = f.reading WHERE r.register = ${reading.register} AND f.part = ${String(file.part)} AND f.reading <> ${reading.reading} AND r.import IS NOT NULL AND r.doing IN ('waiting', 'reading') AND f.doing IN ('matching', 'keeping')`,
  );
  const isCount = reading.import === null;
  const active = others.filter((other) => state.given.activeMember(String(other.as_member) as Actor) === true);
  if (!isCount && active.length > 0) return { wait: state.now() + SETTLING };
  return settled(on, null, "did", (tx) => {
    // One whose member left gives its turn up, and sets its rows against what is held anew once it goes on.
    if (!isCount) for (const other of others) giveUpTurn(tx, other);
    const { counts } = readingOf(readingRow(state, reading.reading) as Row);
    writeFile(on, tx, "matching", { ...cursor, counted: counts });
  });
}

/** Sets back what a reading counted as it set a file's rows against those held, which it does anew. What it found gone
 *  or not found stays marked, and is not counted again. */
export function uncount(tx: Transaction, reading: number, cursor: string | null): void {
  const counted = jsonOrNull<Cursor>(cursor)?.counted ?? null;
  if (counted === null) return;
  const [row] = runIn(tx, sql`SELECT counts FROM ${READING} WHERE reading = ${reading}`);
  const { held, passedOver } = counted;
  const counts = { ...json<Counts>(row?.counts), held, passedOver };
  runIn(tx, sql`UPDATE ${READING} SET counts = ${written(counts)} WHERE reading = ${reading}`);
}

function giveUpTurn(tx: Transaction, other: Row): void {
  const [reading, n] = [Number(other.reading), Number(other.n)];
  const cursor = json<Cursor>(other.cursor);
  uncount(tx, reading, String(other.cursor));
  runIn(tx, sql`DELETE FROM ${PIECE} WHERE reading = ${reading} AND n = ${n} AND kind = 'kept'`);
  runIn(
    tx,
    sql`UPDATE ${FILE} SET doing = 'aside', cursor = ${written({ ...cursor, next: 0, from: BEGUN.from })} WHERE reading = ${reading} AND n = ${n}`,
  );
}

async function setAgainst(on: OnFile): Promise<Next> {
  const { state, ctx, reading, n, file, cursor } = on;
  if (isBarringPart(on)) return { wait: state.now() + SETTLING };
  const segments = heldFilesOf(on);
  const held = segments.map((segment) => ({
    segment,
    index: indexOf(state, segment.seg),
    passed: passedIn(state, segment.seg),
    loose: looseIn(state, segment.seg),
  }));
  const rows = cursor.aside + segments.reduce((sum, one) => sum + one.rows, 0);
  const from = cursor.next;
  const some = Math.max(1, Math.floor((PARTS * MATCHED_AT_ONCE) / Math.max(rows, MATCHED_AT_ONCE)));
  const to = Math.min(PARTS, from + some) - 1;
  const [firstByte, lastByte] = [from >> 8, to >> 8];

  const hasKey = (cursor.columns?.keyed.length ?? 0) > 0;
  const came: (Came & { piece: number })[] = [];
  const pieces = state.rows(
    sql`SELECT * FROM ${PIECE} WHERE reading = ${reading.reading} AND n = ${n} AND kind = 'rows' ORDER BY k`,
  );
  for (const piece of pieces) {
    const fence = json<number[]>(piece.fence);
    const [first = 0, end = 0] = [fence[firstByte], fence[lastByte + 1]];
    if (end === first) continue;
    const bytes = await readHeld(state, String(piece.digest), first * CAME_BYTES, (end - first) * CAME_BYTES);
    for (const row of cameRead(partOf(bytes, CAME_BYTES, from, to), hasKey))
      came.push({ ...row, piece: Number(piece.k) });
  }
  const latest: Held[] = [];
  const loose = new Set<string>();
  for (const { segment, index, passed, loose: known } of held) {
    if (index === null) continue;
    const known_ = partOf(await index.known(firstByte, lastByte), KNOWN_BYTES, from, to);
    for (const row of heldRead(known_, segment.seg)) {
      if (passed.has(row.n)) continue;
      latest.push(row);
      if (known.has(row.n)) loose.add(keyOfHeld(row));
    }
  }
  const covers = isEverything(filterOf(on)) ? null : await coveredIn(on, from, to);
  const matched = match({
    came,
    held: latest,
    covers: (row) => covers === null || covers.has(keyOfHeld(row)),
    isLoose: (row) => loose.has(keyOfHeld(row)),
    hasKey,
    barred: barredOf(state, reading.register, String(file.part)),
    // A row held may be on a line that could not be read.
    isWhole: Number(file.answers) === 0 && (jsonOrNull<Arrived>(file.tally)?.undetermined ?? 0) === 0,
  });
  const isCount = reading.import === null;
  const { bytes, fence } = keptWritten(matched.kept, cursor.pieces);
  const digest = isCount || matched.kept.length === 0 ? null : await hold(state, bytes);
  const isLast = to === PARTS - 1;
  // What this reading kept already of a file it began anew is counted as added, and not as held besides.
  const own = new Set(segments.filter((segment) => segment.reading === reading.reading).map(({ seg }) => seg));
  const stood = matched.stand.filter(({ seg }) => !own.has(seg)).length;
  return settled(on, ctx.caller, "did", (tx) => {
    if (digest !== null)
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${PIECE} (reading, n, kind, k, rows, digest, fence) VALUES (${reading.reading}, ${n}, 'kept', ${from}, ${matched.kept.length}, ${digest}, ${written(fence)})`,
      );
    const before = json<Reading["counts"]>(readingRow(state, reading.reading)?.counts);
    let moved = { gone: matched.gone.length, notFound: matched.lost.length };
    if (!isCount) moved = markRows(on, tx, ctx, matched.stand, matched.gone, matched.lost);
    const counts = {
      ...before,
      gone: before.gone + moved.gone,
      notFound: before.notFound + moved.notFound,
      held: before.held + stood,
      passedOver: before.passedOver + matched.passedOver,
      // What an import adds is counted as its rows are taken out of the files that keep them.
      ...(isCount ? { added: before.added + matched.added, changed: before.changed + matched.changed.length } : {}),
    };
    runIn(
      tx,
      sql`UPDATE ${readingsOf(reading.reading)} SET counts = ${written(counts)} WHERE reading = ${reading.reading}`,
    );
    const next = { ...cursor, next: to + 1 };
    if (!isLast) return writeFile(on, tx, "matching", next);
    if (isCount) {
      logLook(state, tx, ctx, reading, askedOf(on, servedAt, null));
      return finishFile(on, tx);
    }
    writeFile(on, tx, "keeping", next);
  });
}

/** The rows held that the filter covers, of those whose digest begins in this part. */
async function coveredIn({ state, reading, n }: OnFile, from: number, to: number): Promise<ReadonlySet<string>> {
  const covered = new Set<string>();
  for (const piece of state.rows(
    sql`SELECT * FROM ${PIECE} WHERE reading = ${reading.reading} AND n = ${n} AND kind = 'covers' ORDER BY k`,
  )) {
    const bytes = await readHeld(state, String(piece.digest), 0, Number(piece.rows) * KNOWN_BYTES);
    for (const row of heldRead(partOf(bytes, KNOWN_BYTES, from, to), Number(piece.k))) covered.add(keyOfHeld(row));
  }
  return covered;
}

/** Writes how rows stand, tells of each that stands otherwise than it did, and has the files they stand in say that
 *  their source changed. Answers how many went, and how many were not found, that were there before. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function markRows(
  { state, reading }: OnFile,
  tx: Transaction,
  ctx: CallContext,
  stand: readonly Held[],
  gone: readonly Held[],
  lost: readonly Held[],
): { readonly gone: number; readonly notFound: number } {
  const marks = new Map(
    runIn(
      tx,
      sql`SELECT m.* FROM ${MARK} m JOIN ${SEGMENT} s ON s.seg = m.home WHERE s.register = ${reading.register}`,
    ).map((row) => [`${row.home}:${row.home_n}`, String(row.standing)]),
  );
  const homes = new Map(
    runIn(
      tx,
      sql`SELECT v.* FROM ${VERSION} v JOIN ${SEGMENT} s ON s.seg = v.seg WHERE s.register = ${reading.register} AND v.latest = 1`,
    ).map((row) => [`${row.seg}:${row.n}`, { seg: Number(row.home), n: Number(row.home_n) }]),
  );
  const home = (row: Held) => homes.get(keyOfHeld(row)) ?? { seg: row.seg, n: row.n };
  const flagged = new Set<number>();
  if (marks.size > 0) {
    const back = stand.map(home).filter((place) => marks.has(keyOfHeld(place)));
    for (const place of back) unmark(tx, place);
    tellRows(state, tx, reading, "came_back", back);
  }
  const put = (rows: readonly Held[], standing: "gone" | "not_found"): number => {
    const places = rows.map(home).filter((place) => {
      const before = marks.get(keyOfHeld(place));
      return before !== standing && !(before === "gone" && standing === "not_found");
    });
    for (const place of places) {
      flagged.add(place.seg);
      markRow(state, tx, place, standing, reading.reading);
    }
    tellRows(state, tx, reading, standing, places);
    return places.length;
  };
  const counted = { gone: put(gone, "gone"), notFound: put(lost, "not_found") };
  for (const row of [...gone, ...lost]) flagged.add(row.seg);
  if (counted.gone + counted.notFound > 0) flagFiles(state, tx, ctx, [...flagged]);
  return counted;
}

export const unmark = (tx: Transaction, { seg, n }: { readonly seg: number; readonly n: number }): void =>
  void runIn(tx, sql`DELETE FROM ${MARK} WHERE home = ${seg} AND home_n = ${n}`);
export const markRow = (
  state: RegistersState,
  tx: Transaction,
  { seg, n }: { readonly seg: number; readonly n: number },
  standing: "gone" | "not_found" | "not_read",
  reading: number | null,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${MARK} (home, home_n, standing, since, reading) VALUES (${seg}, ${n}, ${standing}, ${state.instant()}, ${reading}) ON CONFLICT (home, home_n) DO UPDATE SET standing = excluded.standing, since = excluded.since, reading = excluded.reading`,
  );

/** Has the kept files say that their source changed, and flags what cites them. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export function flagFiles(state: RegistersState, tx: Transaction, ctx: CallContext, segs: readonly number[]): void {
  for (const seg of segs) {
    const [row] = runIn(tx, sql`SELECT document FROM ${SEGMENT} WHERE seg = ${seg}`);
    if (row !== undefined)
      recordSourceStatus(state.given.capturing, tx, ctx, String(row.document) as Id<string>, "modified");
  }
}

/** How many rows one entry of the feed of changes holds. */
export const TOLD_AT_ONCE = 1_000;
export function tellRows(
  state: RegistersState,
  tx: Transaction,
  reading: { readonly register: string; readonly reading: number | null },
  did: string,
  places: readonly { readonly seg: number; readonly n: number }[],
): void {
  for (const some of inBatches(places, TOLD_AT_ONCE))
    add(tx, MOVED, {
      entry: RegistersState.next(tx, MOVED, "entry"),
      register: reading.register,
      at: state.instant(),
      did,
      reading: reading.reading,
      rows: written(some.map(({ seg, n }) => [seg, n])),
    });
}

/** Marks a file as read, keeping only what its source is to be asked by when it is read again, and what was left out. */
function finishFile({ state, reading, n, cursor }: OnFile, tx: Transaction): void {
  clear(state, tx, reading.reading, n);
  const { served, columns } = cursor;
  const left: FileDone = {
    validators: { etag: served?.etag ?? null, lastModified: served?.changed ?? null },
    leftOut: columns?.leftOut ?? [],
  };
  runIn(
    tx,
    sql`UPDATE ${filesOf(reading.reading)} SET doing = 'done', cursor = ${written(left)} WHERE reading = ${reading.reading} AND n = ${n}`,
  );
  settleReading(state, tx, reading.reading);
}
/** What is left of a file's cursor once it is done with. */
export type FileDone = {
  readonly validators: { readonly etag: string | null; readonly lastModified: string | null };
  readonly leftOut: ImportReading["leftOut"];
};

// ---- keeping what is new ----

/** The rows of a reading's file to be kept from a place on, piece by piece. */
async function* keptFrom(
  { state, reading, n, cursor }: OnFile,
  from: Cursor["from"],
): AsyncGenerator<{ readonly k: number; readonly text: string; readonly rows: readonly Kept[] }> {
  const lists = state.rows(
    sql`SELECT * FROM ${PIECE} WHERE reading = ${reading.reading} AND n = ${n} AND kind = 'kept' ORDER BY k`,
  );
  const fences = lists.map((list) => json<number[]>(list.fence));
  for (let { k } = from; k < cursor.pieces; k++) {
    const rows: Kept[] = [];
    for (const some of inBatches([...lists.entries()], AT_ONCE)) {
      const each = await Promise.all(
        some.map(async ([i, list]) => {
          const [first = 0, end = 0] = [fences[i]?.[k], fences[i]?.[k + 1]];
          if (end === first) return [];
          return keptRead(await readHeld(state, String(list.digest), first * KEPT_BYTES, (end - first) * KEPT_BYTES));
        }),
      );
      for (const found of each) for (const row of found) rows.push(row);
    }
    rows.sort((a, b) => a.offset - b.offset);
    const [piece] = state.rows(
      sql`SELECT text_digest FROM ${PIECE} WHERE reading = ${reading.reading} AND n = ${n} AND kind = 'rows' AND k = ${k}`,
    );
    yield { k, text: String(piece?.text_digest), rows: k === from.k ? rows.slice(from.i) : rows };
  }
}

/** How many blank lines a kept file may end with, for which room is left in the largest. */
const BLANK_ROOM = 65_536;
/** How many blank lines tell a file from every other kept that may hold the same rows; none where no other can. */
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
const blankAfter = (state: RegistersState, rows: number, bytes: number): number =>
  Number(
    state.row(sql`SELECT MAX(blank) + 1 AS blank FROM ${SEGMENT} WHERE rows = ${rows} AND bytes = ${bytes}`)?.blank ??
      0,
  );
/** Whether a document was filed here, and holds the rows of no kept file yet: a run stopped before it could say so. */
const isOurs = (state: RegistersState, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>)[0]?.came === "register_part" &&
  state.row(sql`SELECT seg FROM ${SEGMENT} WHERE document = ${document}`) === null;
/** Whether a kept row is noted as known by its cells: every one is where its register has no key. */
const isLooseKept = ({ cursor }: Pick<OnFile, "cursor">, turn: number | null): turn is number =>
  turn !== null && (turn > 0 || (cursor.columns?.keyed.length ?? 0) > 0);

/** The kept file of the same part that has these very rows, as the same rows' later versions or as new, and that file
 *  safety held from use as an earlier reading ended; `null` for none. */
async function waitingAs(
  on: OnFile,
  rows: readonly Kept[],
  bytes: number,
  text: (blank: number) => AsyncIterable<Uint8Array>,
): Promise<{ readonly seg: number; readonly blank: number } | null> {
  const { state, reading, file } = on;
  for (const held of state.rows(
    sql`SELECT seg, blank, capture, reading FROM ${SEGMENT} WHERE rows = ${rows.length} AND bytes = ${bytes} AND state = 'filed' AND changes IS NULL AND register = ${reading.register} AND part = ${String(file.part)}`,
  )) {
    const seg = Number(held.seg);
    const before = readingRow(state, Number(held.reading));
    if (before !== null && isUnderWay(String(before.doing)) && before.reading !== reading.reading) continue;
    const versions = new Map(
      state
        .rows(sql`SELECT n, home, home_n FROM ${VERSION} WHERE seg = ${seg}`)
        .map(({ n, home, home_n }) => [Number(n), `${home}:${home_n}`]),
    );
    const loose = looseIn(state, seg);
    const isAlike = rows.every(({ turn, was }, n) => {
      const home = was === null ? undefined : keyOfHeld(homeOf(state, was));
      return versions.get(n) === home && loose.get(n) === (isLooseKept(on, turn) ? turn : undefined);
    });
    if (!isAlike) continue;
    const hash = startSha256();
    for await (const piece of text(Number(held.blank))) hash.update(piece);
    if (hash.digest() === held.capture) return { seg, blank: Number(held.blank) };
  }
  return null;
}

/** Keeps the next so many new rows as one file, a capture with its receipt. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
async function keepNext(on: OnFile): Promise<Next> {
  const { state, ctx, reading, n, file, cursor } = on;
  const { described } = reading;
  const columns = keptColumns(described);
  const heading = utf8(recordWritten(columns.map((column) => column.heading)));
  const chosen: { readonly text: string; readonly rows: readonly Kept[] }[] = [];
  let size = heading.length;
  let count = 0;
  let next: Cursor["from"] | null = null;
  for await (const { k, text, rows } of keptFrom(on, cursor.from)) {
    let i = 0;
    for (; i < rows.length; i++) {
      const { length } = rows[i] as Kept;
      if (count + i >= KEPT_ROWS_MAX || size + length > KEPT_FILE_MAX - BLANK_ROOM) break;
      size += length;
    }
    if (i > 0) chosen.push({ text, rows: rows.slice(0, i) });
    count += i;
    if (i === rows.length) continue;
    next = { k, i: (k === cursor.from.k ? cursor.from.i : 0) + i };
    break;
  }
  if (count === 0)
    return settled(on, null, "did", (tx) => {
      logLook(state, tx, ctx, reading, askedOf(on, servedAt, null));
      finishFile(on, tx);
    });
  const rows = chosen.flatMap((one) => one.rows);
  const source = json<SourceFile>(file.source);
  const isLessened = (cursor.columns?.leftOut.length ?? 0) > 0 || jsonOrNull<Arrived>(file.tally)?.isLessened !== false;
  const said = `${described.name}, ${String(file.part)}`;
  const day = state.instant().slice(0, 10);
  const name = `${said.replace(/[\\/:*?"<>|]+/g, " ").slice(0, 160)}, rows kept ${day}, ${cursor.files + 1}.csv`;
  async function* text(blank: number): AsyncGenerator<Uint8Array> {
    yield heading;
    for (const { text: digest, rows } of chosen) {
      const first = rows[0] as Kept;
      const last = rows.at(-1) as Kept;
      const all = await readHeld(state, digest, first.offset, last.offset + last.length - first.offset);
      yield joined(
        rows.map(({ offset, length }) => all.subarray(offset - first.offset, offset - first.offset + length)),
      );
    }
    if (blank > 0) yield utf8("\n".repeat(blank));
  }
  const { origin, document } = source;
  const observed = {
    route: "register_part",
    locator: { locator: "address", address: origin.came === "served" ? origin.address : described.address },
    fetch:
      document === null
        ? {
            retrievedFrom: cursor.served?.made?.retrievedFrom ?? String(file.address),
            onBehalfOf: reading.member,
            directedBy: directedBy(reading),
            signedInAs: null,
          }
        : null,
    servedBy: document === null ? (cursor.served?.servedBy ?? null) : null,
    fromDocument: document,
    file: source.sha256,
    fileOf: source.of,
    inside: source.inside,
    fileAt: origin.at,
    dropped: (cursor.columns?.leftOut ?? []).map((one) => one.heading),
  } as const;
  const waiting = await waitingAs(on, rows, size, text);
  let blank = waiting?.blank ?? blankAfter(state, rows.length, size);
  const admit = () => admitRegisterPart(state.given.gathering, ctx, observed, text(blank), name, reading.member);
  let kept = await admit();
  // Bytes the record holds already as something else are no file of these rows' own, and a file is told by its document.
  while (kept.ok && waiting === null && !isOurs(state, kept.value.document) && blank < BLANK_ROOM) {
    blank += 1;
    kept = await admit();
  }
  if (!kept.ok) {
    if (kept.code === "files_unavailable") return { wait: state.now() + 2 * MINUTE };
    if (kept.code === "member_gone") return { wait: state.now() + HOUR };
    if (kept.code === "document_unknown") return cut(on, { why: "source", code: kept.code as string as ForeignCode });
    throw new TypeError(`registers: a kept file was refused (${kept.code})`);
  }
  const { document: filed, capture } = kept.value;
  const drawn = state.newId("").slice(1);
  state.write(null, (tx) => {
    // One held from use since an earlier reading: this one waits for the same verdict.
    if (waiting !== null)
      runIn(tx, sql`UPDATE ${SEGMENT} SET reading = ${reading.reading} WHERE seg = ${waiting.seg} AND state = 'filed'`);
    else {
      const seg = RegistersState.next(tx, SEGMENT, "seg");
      runIn(
        tx,
        sql`INSERT INTO ${SEGMENT} (seg, token, document, capture, register, part, reading, state, rows, columns, keyed, left_out, described, source, lines, areas, at, from_document, bytes, blank) VALUES (${seg}, ${drawn}, ${filed}, ${capture}, ${reading.register}, ${String(file.part)}, ${reading.reading}, 'filed', ${rows.length}, ${written(columns)}, ${written(cursor.columns?.keyed ?? [])}, ${written((cursor.columns?.leftOut ?? []).map((one) => one.heading))}, ${written(thenOf(described))}, ${written({ ...source, isLessened })}, ${base64(linesWritten(rows.map(({ line }) => line)))}, ${written(cursor.areas)}, ${state.instant()}, ${document}, ${size}, ${blank})`,
      );
      for (const [i, { turn, was }] of rows.entries()) {
        if (isLooseKept(on, turn)) runIn(tx, sql`INSERT INTO ${LOOSE} (seg, n, turn) VALUES (${seg}, ${i}, ${turn})`);
        if (was !== null) nextVersion(tx, was, { seg, n: i });
      }
      noteDescribed(state, tx, describe(state, reading.register) ?? described);
    }
    // What is filed is told of, as whatever else a reading brought in before it was stopped.
    if (!isStill(tx, on)) return;
    const going: Cursor = { ...cursor, files: cursor.files + 1, from: next ?? cursor.from };
    if (next !== null) return writeFile(on, tx, "keeping", going);
    logLook(state, tx, ctx, reading, askedOf(on, servedAt, capture));
    finishFile({ ...on, cursor: going }, tx);
  });
  await state.arm();
  return "did";
}

/** Writes a later version of a row, which is not the latest until its file is in use. */
function nextVersion(
  tx: Transaction,
  was: { readonly seg: number; readonly n: number },
  place: { readonly seg: number; readonly n: number },
): void {
  const [held] = runIn(tx, sql`SELECT * FROM ${VERSION} WHERE seg = ${was.seg} AND n = ${was.n}`);
  if (held === undefined)
    runIn(
      tx,
      sql`INSERT INTO ${VERSION} (seg, n, home, home_n, turn, latest) VALUES (${was.seg}, ${was.n}, ${was.seg}, ${was.n}, 1, 1)`,
    );
  const home = held === undefined ? was : { seg: Number(held.home), n: Number(held.home_n) };
  const [last] = runIn(
    tx,
    sql`SELECT MAX(turn) AS turn FROM ${VERSION} WHERE home = ${home.seg} AND home_n = ${home.n}`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${VERSION} (seg, n, home, home_n, turn, latest) VALUES (${place.seg}, ${place.n}, ${home.seg}, ${home.n}, ${Number(last?.turn) + 1}, 0)`,
  );
}

// ---- the log of looks ----

/** What came of asking an address: `present` where all of it was served, `partial` where part of it was. */
type Told = Pick<LookGiven, "state" | "condition" | "result" | "change"> & { readonly address: string };
const servedAt = (address: string, capture: Sha256Hex | null = null): Told => ({
  address,
  state: "present",
  condition: null,
  result: capture === null ? { kind: "address", address } : { kind: "capture", capture },
  change: null,
});
/** What came of asking for an answer that told no rows, by the code of why. */
const untold = (address: string, why: string): Told => ({
  address,
  state: "looked_indeterminate",
  condition: why as ForeignCode,
  result: null,
  change: null,
});

/** Records what came of asking a source, once for each file however its reading ends, and for each time the source
 *  gave nothing. A document of the record, which has no address, is no look at a source. */
// canon:sygewt — Every look is recorded, including one that found nothing
function logLook(state: RegistersState, tx: Transaction, ctx: CallContext, reading: Reading, told: Told | null): void {
  if (told === null) return;
  const { address, ...came } = told;
  const { act } = directedBy(reading);
  must(
    appendLook(state.given.looks, tx, ctx, {
      at: state.instant(),
      level: "documents",
      authority: { kind: reading.because === "watched" ? "follow" : "register", act },
      subject: { kind: "address", address },
      governed: false,
      bound: null,
      detail: null,
      ...came,
    }),
    "a look",
  );
}
