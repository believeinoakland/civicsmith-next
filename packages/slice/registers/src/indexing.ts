// Taking the rows out of a kept file once it is in use: its index is made, and only then are its rows searched, counted
// and told, a later version taking the place of the one before it.
//
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
import { type SafetyFeedPosition, useChangesAfter, useOf } from "@civicsmith/intake-file-safety";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { BEGINNING, RecordReader, recordWritten } from "./delimited.ts";
import { FilesAway, holdPieces, letGo } from "./files.ts";
import type { Place } from "./ids.ts";
import { digestsOf, heldRead, keyOf, knownWritten, looseOf } from "./matching.ts";
import {
  cutReading,
  flagFiles,
  isUnderWay,
  mayComeIntoUse,
  noteRead,
  type Reading,
  readingOf,
  readingRow,
  settleReading,
  tellRows,
  unmark,
} from "./reading.ts";
import { IndexMaker, utf8 } from "./segment.ts";
import { indexOf, looseIn, readerOf, type Segment, segmentOf, segmentsOf } from "./segments.ts";
import { fromDocument } from "./source.ts";
import { type RegistersState, runIn, setReached } from "./state.ts";
import { INDEX, READING, REMOVED, SEGMENT, VERSION } from "./tables.ts";
import { decoderOf } from "./text.ts";
import { MINUTE, REGISTER_LIMITS, written } from "./values.ts";

const USES = "uses";
const ASKED = "rows.asked";
/** How long a file nothing was told of waits before it is asked about again. */
const ASKED_EVERY = 10 * MINUTE;

const filed = (state: RegistersState): readonly Segment[] =>
  state.rows(sql`SELECT * FROM ${SEGMENT} WHERE state = 'filed' ORDER BY seg`).map(segmentOf);

const isTold = (state: RegistersState): boolean =>
  useChangesAfter(state.given.safety, state.reached(USES) as SafetyFeedPosition, 1).changes.length > 0;

/** When rows are next to be taken out of kept files, `null` while none waits. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
export function rowsNext(state: RegistersState): number | null {
  if (state.row(sql`SELECT seg FROM ${SEGMENT} WHERE state = 'filed' LIMIT 1`) === null) return null;
  return isTold(state) ? state.now() : state.reached(ASKED) + ASKED_EVERY;
}

export async function takeRows(state: RegistersState, ctx: CallContext, until: number): Promise<boolean> {
  let did = false;
  let after = state.reached(USES) as SafetyFeedPosition;
  for (;;) {
    const { changes, next } = useChangesAfter(state.given.safety, after, 200);
    if (changes.length === 0 || next === null) break;
    after = next;
  }
  for (const segment of filed(state)) {
    if (state.now() >= until && did) return did;
    const use = useOf(state.given.safety, ctx, segment.document, null);
    if (use.ok && use.value.use === "released") {
      // Where the bucket is away the file waits, and is asked about again with the rest.
      did = await index(state, ctx, segment).then(() => true, isAway);
    } else if (!mayComeIntoUse(state, ctx, segment.document)) did = holdFrom(state, ctx, segment) || did;
  }
  state.write(null, (tx) => {
    setReached(tx, USES, after);
    setReached(tx, ASKED, state.now());
  });
  return did;
}

const isAway = (thrown: unknown): boolean => {
  if (thrown instanceof FilesAway) return false;
  throw thrown;
};

/** Cuts the reading a file was kept for, where file safety holds the file from use. */
function holdFrom(state: RegistersState, ctx: CallContext, { reading }: Segment): boolean {
  const row = readingRow(state, reading);
  if (row === null || !isUnderWay(String(row.doing))) return false;
  state.write(null, (tx) => cutReading(state, tx, ctx, reading, { why: "held_from_use" }));
  return true;
}

/** Makes the index of a kept file from the file alone, with what the tables say of its rows. */
async function indexMade(state: RegistersState, ctx: CallContext, segment: Segment) {
  const open = await fromDocument(state, ctx, segment.document)(0, null);
  if (open.came !== "served") return null;
  const loose = looseIn(state, segment.seg);
  const removed = new Set(
    state.rows(sql`SELECT n FROM ${REMOVED} WHERE seg = ${segment.seg}`).map(({ n }) => Number(n)),
  );
  const reader = readerOf(segment);
  const maker = new IndexMaker();
  const records = new RecordReader("comma", REGISTER_LIMITS.rowBytes * 4, BEGINNING);
  const decoder = decoderOf();
  let offset = 0;
  let n = -1;
  const take = (text: string, isLast: boolean): void => {
    for (const { cells } of records.read(text, isLast)) {
      const { length } = utf8(recordWritten(cells));
      if (n >= 0) {
        const digests = digestsOf(cells, segment.keyed);
        const turn = loose.get(n) ?? (digests.key === null ? 0 : null);
        const known = turn === null && digests.key !== null ? digests.key : looseOf(digests, turn ?? 0);
        maker.add(
          offset,
          length,
          removed.has(n) ? null : { read: reader.read(cells), known: knownWritten(known, digests.cells) },
        );
      }
      offset += length;
      n += 1;
    }
  };
  for (;;) {
    const piece = await open.stretch.next();
    if (piece === "broken") return null;
    if (piece === null) break;
    for (let at = 0; at < piece.length; at += 1_048_576)
      take(decoder.decode(piece.subarray(at, at + 1_048_576), { stream: true }), false);
  }
  take(decoder.decode(new Uint8Array(0)), true);
  if (n !== segment.rows) throw new TypeError(`registers: a kept file has ${n} rows, not ${segment.rows}`);
  return maker.make();
}

/** Takes a file's rows out: they are searched and counted from this commit on. */
async function index(state: RegistersState, ctx: CallContext, segment: Segment): Promise<void> {
  const made = await indexMade(state, ctx, segment);
  if (made === null) return;
  const digest = await holdPieces(state, made.pieces);
  const { seg, reading, register } = segment;
  const doubled = await doubledIn(state, segment, made.known);
  const isAgain = state.row(sql`SELECT seg FROM ${INDEX} WHERE seg = ${seg}`) !== null;
  state.write(ctx.caller, (tx) => {
    const [still] = runIn(tx, sql`SELECT state, changes FROM ${SEGMENT} WHERE seg = ${seg}`);
    if (still === undefined || still.state !== "filed") return;
    putIndex(state, tx, seg, digest, made.parts);
    for (const { n, held } of doubled) standAside(tx, { seg, n }, held);
    runIn(tx, sql`UPDATE ${SEGMENT} SET state = 'ready' WHERE seg = ${seg}`);
    // One whose index is made again, its rows known already, tells of nothing new.
    if (isAgain || still.changes !== null) return;
    const versions = runIn(tx, sql`SELECT * FROM ${VERSION} WHERE seg = ${seg} AND turn > 1`);
    const homes = versions.map((row) => ({ seg: Number(row.home), n: Number(row.home_n) }));
    const before = new Set<number>();
    for (const row of versions) {
      for (const { seg: earlier } of runIn(
        tx,
        sql`UPDATE ${VERSION} SET latest = 0 WHERE home = ${row.home ?? null} AND home_n = ${row.home_n ?? null} AND latest = 1 AND turn < ${row.turn ?? null} RETURNING seg`,
      ))
        before.add(Number(earlier));
      runIn(
        tx,
        sql`UPDATE ${VERSION} SET latest = 1 WHERE seg = ${seg} AND n = ${row.n ?? null} AND turn = (SELECT MAX(w.turn) FROM ${VERSION} w WHERE w.home = ${row.home ?? null} AND w.home_n = ${row.home_n ?? null})`,
      );
    }
    for (const home of homes) unmark(tx, home);
    const count = { register, reading };
    tellRows(state, tx, count, "changed", homes);
    // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
    if (before.size > 0) flagFiles(state, tx, ctx, [...before]);
    noteRead(state, tx, register, reading);
    const row = readingRow(state, reading);
    if (row === null) return;
    addCounts(tx, readingOf(row), segment.rows - versions.length - doubled.length, versions.length);
    if (row.doing === "awaiting_verdict")
      runIn(tx, sql`UPDATE ${READING} SET doing = 'taking_rows' WHERE reading = ${reading}`);
    settleReading(state, tx, reading);
  });
}

/** The rows of a file held from use until now that another file came to hold meanwhile. */
async function doubledIn(state: RegistersState, segment: Segment, own: Uint8Array) {
  const row = readingRow(state, segment.reading);
  if (row?.doing !== "cut") return [];
  const known = new Map([...heldRead(own, segment.seg)].map((one) => [keyOf(one.known), one.n]));
  const found = new Map<number, Place>();
  for (const other of segmentsOf(state, segment.register, segment.part)) {
    const index = other.seg === segment.seg ? null : indexOf(state, other.seg);
    for (const one of index === null ? [] : heldRead(await index.known(0, 255), other.seg)) {
      const n = known.get(keyOf(one.known));
      if (n !== undefined) found.set(n, { seg: other.seg, n: one.n });
    }
  }
  return [...found].map(([n, held]) => ({ n, held }));
}

/** Makes a row that another file holds already an earlier version of that one, and no row of its own. */
function standAside(tx: Transaction, place: Place, held: Place): void {
  const [version] = runIn(tx, sql`SELECT home, home_n FROM ${VERSION} WHERE seg = ${held.seg} AND n = ${held.n}`);
  const home = version === undefined ? held : { seg: Number(version.home), n: Number(version.home_n) };
  if (version === undefined)
    runIn(
      tx,
      sql`INSERT INTO ${VERSION} (seg, n, home, home_n, turn, latest) VALUES (${held.seg}, ${held.n}, ${held.seg}, ${held.n}, 1, 1)`,
    );
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${VERSION} (seg, n, home, home_n, turn, latest) VALUES (${place.seg}, ${place.n}, ${home.seg}, ${home.n}, (SELECT MIN(turn) - 1 FROM ${VERSION} WHERE home = ${home.seg} AND home_n = ${home.n}), 0)`,
  );
}

function addCounts(
  tx: Parameters<typeof runIn>[0],
  { reading, counts }: Reading,
  added: number,
  changed: number,
): void {
  const next = { ...counts, added: counts.added + added, changed: counts.changed + changed };
  runIn(tx, sql`UPDATE ${READING} SET counts = ${written(next)} WHERE reading = ${reading}`);
}

export function putIndex(
  state: RegistersState,
  tx: Parameters<typeof runIn>[0],
  seg: number,
  digest: string,
  parts: object,
): void {
  const [held] = runIn(tx, sql`SELECT digest FROM ${INDEX} WHERE seg = ${seg}`);
  if (held !== undefined && held.digest !== digest) letGo(state, tx, String(held.digest));
  runIn(tx, sql`INSERT OR REPLACE INTO ${INDEX} (seg, digest, parts) VALUES (${seg}, ${digest}, ${written(parts)})`);
}
