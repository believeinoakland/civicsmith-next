// The end of a reading: what the reader of the document's kind found in it, and the one transaction in which it becomes
// the document's, gives way to nothing where it failed, and is told to those who follow.
import type { DocumentFacts } from "@civicsmith/found-passages";
import {
  compareProvenance,
  type FinishedReading,
  type PageProducer,
  type PageRecord,
  type StatedWhy,
} from "@civicsmith/found-reading";
import { type Chain, calibrationsOf } from "@civicsmith/found-text-chain";
import { type ContentHash, stateContentHash } from "@civicsmith/intake-capture";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BesideItem, ReadingChanged, ReadingId } from "../contract.ts";
import { hiddenIn } from "./hidden.ts";
import { tellEnd } from "./items.ts";
import { clearReading, indexedOf, joinUnread, keepBeside, leftUnread, withImages } from "./landing.ts";
import { lookAtContent, lookAtText } from "./log.ts";
import { keepNames } from "./naming.ts";
import { againInterpret } from "./parts.ts";
import { placeFrom, storedFacts } from "./places.ts";
import type { BesideKept } from "./reads.ts";
import { type ContentRead, contentDigest, readContent, textGiven, unreadContent } from "./recognise.ts";
import {
  chainOf,
  chainWritten,
  currentReading,
  type DocumentRow,
  documentRow,
  type ReadingRow,
  readingOf,
  readingRow,
} from "./rows.ts";
import { inUse } from "./sight.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { CHANGE, DOCUMENT, LADDER, PAGE, PICTURE, READING, RESTS, UNIT } from "./tables.ts";
import { json, jsonOrNull, STEP_TRIES, written, writtenOrNull } from "./values.ts";
import { type Claimed, finishWork, letGo, putOff, stillClaimed } from "./work.ts";

/** Notes that a reading of a document ended, or a request for its pictures did. */
export function noteChange(
  state: AcquisitionState,
  tx: Transaction,
  document: string,
  reading: string | null,
  before: string | null,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHANGE} (document, reading, before, at) VALUES (${document}, ${reading}, ${before}, ${state.instant()})`,
  );
}

/** What the program itself is, as the producer of text it read. */
export const thisProgram = (state: AcquisitionState, tier: 1 | null): PageProducer => ({
  tier,
  program: "main",
  build: state.given.build,
  engine: null,
  version: null,
});

/** Notes which calibrations a document's text rests on. */
export function restOn(tx: Transaction, document: string, chain: Chain | null): void {
  runIn(tx, sql`DELETE FROM ${RESTS} WHERE document = ${document}`);
  for (const calibration of chain === null ? [] : calibrationsOf(chain))
    runIn(tx, sql`INSERT INTO ${RESTS} (document, calibration) VALUES (${document}, ${calibration})`);
}

/** Tells the listener that a document's text is now another. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export function tellListener(state: AcquisitionState, tx: Transaction, changed: ReadingChanged): void {
  state.following().listener(tx, changed);
}

/** What a finished reading says of itself, written on its row. */
function writeEnd(state: AcquisitionState, tx: Transaction, reading: ReadingRow, finished: FinishedReading): void {
  const { facts, chain, tier, provenance, counters, words, totals, cut } = finished;
  const producers = provenance.producers.map(({ producer }) => producer);
  const left = leftUnread(tx, reading.reading, cut !== null);
  const kept = facts === null ? null : storedFacts(withImages(tx, reading.reading, facts));
  runIn(
    tx,
    sql`UPDATE ${READING} SET ended = ${state.instant()}, chain = ${chainWritten(chain)}, tier = ${tier}, provenance = ${written(provenance)}, producers = ${written(producers)}, counts = ${written(counters)}, words = ${written(words)}, totals = ${totals === null ? null : written({ paragraphs: totals.paragraphs, rows: totals.rows, setAside: totals.setAside })}, encoding = COALESCE(${writtenOrNull(totals?.encoding)}, encoding), dialect = COALESCE(${writtenOrNull(totals?.dialect)}, dialect), facts = COALESCE(${kept}, facts), pages = COALESCE(${facts?.pages ?? null}, pages), left_unread = ${written(left)}, why = ${writtenOrNull(cut)} WHERE reading = ${reading.reading}`,
  );
}

/** What is worked out of a reading before the transaction that ends it: what its kind's reader found, and its digest. */
interface Worked {
  readonly content: ContentRead;
  readonly digest: ContentHash | null;
  readonly cutAt: number | null;
  /** What a workbook hides, `null` for what is none or was not looked into. */
  readonly hidden: readonly BesideItem[] | null;
}

const factsKnown = ({ facts }: FinishedReading): DocumentFacts | null =>
  facts === null ? null : { ...facts, pageImages: null };

const isBook = ({ profile }: ReadingRow): boolean => ["xlsx", "ods", "xls"].includes(String(profile?.format.format));

/** Notes that what a workbook hides was not looked for, so that a list with none of it is not read as there being
 *  none. */
// canon:2j973e — A container's extents have three states, and are never zero
function unlook(tx: Transaction, { reading, row }: ReadingRow): void {
  const beside = jsonOrNull<BesideKept>(row.beside);
  if (beside === null) return;
  const looked = beside.looked.filter((one) => one !== "envelope");
  runIn(tx, sql`UPDATE ${READING} SET beside = ${written({ ...beside, looked })} WHERE reading = ${reading}`);
}

/** Works out what a reading's text says; or, where its file could not be had just now, puts the end of the reading off
 *  to be tried again and answers `null`. After `STEP_TRIES` tries, or where working it out ended the program as often
 *  (`isGivenUp`), the reading ends all the same, saying that the reader of its kind failed. */
export async function workOut(
  state: AcquisitionState,
  ctx: CallContext,
  work: Claimed,
  row: DocumentRow,
  reading: ReadingRow,
  facts: DocumentFacts | null,
  isGivenUp: boolean,
): Promise<Worked | null> {
  if (isGivenUp) return { content: unreadContent(reading), digest: null, cutAt: null, hidden: null };
  const given = await textGiven(state, ctx, row, reading);
  if (!given.ok) {
    if (!inUse(state, ctx, work.document)) {
      letGo(state, work, null);
      return null;
    }
    if (work.tries + 1 < STEP_TRIES) {
      putOff(state, work, work.tries + 1, given.code);
      return null;
    }
  }
  const made = await contentDigest(state, reading.reading);
  const digest = made === null ? null : { of: made.of, digest: made.digest as string as Sha256Hex };
  const hidden = await hiddenIn(state, ctx, row, reading, facts);
  return given.ok
    ? { content: readContent(state, row, reading, given.value), digest, cutAt: given.value.cut, hidden }
    : { content: unreadContent(reading), digest, cutAt: null, hidden };
}

/** Writes what the reader of a document's kind found, names included, in the place of what an earlier one did. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
export function writeContent(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  reading: ReadingRow,
  worked: Worked,
): void {
  const { content, digest, cutAt, hidden } = worked;
  if (hidden !== null) keepBeside(tx, reading.document, reading.reading, "envelope", hidden);
  else if (isBook(reading)) unlook(tx, reading);
  const profile = reading.profile === null ? null : { ...reading.profile, kind: content.kind ?? reading.profile.kind };
  runIn(
    tx,
    sql`UPDATE ${READING} SET content = ${written(content.held)}, profile = ${writtenOrNull(profile)} WHERE reading = ${reading.reading}`,
  );
  keepNames(tx, reading.document, reading.reading, false, content.names);
  if (digest !== null) {
    // The document may have gone out of use as its reading ended, and then says nothing of its text.
    stateContentHash(state.given.capturing, tx, ctx, reading.document, digest);
  }
  lookAtContent(state, tx, ctx, reading.document, content.held, cutAt);
}

/** Why a whole reading made again has less of the document than the one held: a page with less text than it had, whose
 *  reader or worker failed, was ended, refused it or was not given the file; or the rest of a document that was read to
 *  its end. `null` where it has no less. */
function gaveLess(
  state: AcquisitionState,
  held: ReadingRow,
  now: ReadingRow,
  { cut }: FinishedReading,
): "file-unavailable" | "pdf-worker-failed" | "reader-ended" | null {
  if (cut?.why === "reader-failed" && cut.code === "source-unreadable" && held.left?.rest !== true)
    return "file-unavailable";
  const pages = state.rows(
    sql`SELECT n.record AS now, h.record AS held FROM ${PAGE} n JOIN ${PAGE} h ON h.page = n.page AND h.reading = ${held.reading} WHERE n.reading = ${now.reading}`,
  );
  for (const row of pages) {
    const { unread, refusal, glyphs } = json<PageRecord>(row.now);
    if (refusal === null || json<PageRecord>(row.held).glyphs <= glyphs) continue;
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    return unread === "file-unavailable" || unread === "reader-ended" ? unread : "pdf-worker-failed";
  }
  return null;
}

/** Ends a first reading, or a whole one made again: it becomes the document's, and the one held gives way in one step. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
// canon:rmtktn — The consequences of a change are written before the record of the change
export async function endWhole(
  state: AcquisitionState,
  ctx: CallContext,
  work: Claimed,
  finished: FinishedReading,
  isGivenUp: boolean,
): Promise<void> {
  const row = documentRow(state, work.document);
  const reading = readingRow(state, work.reading);
  if (row === null || reading === null) return;
  const stands = currentReading(state, work.document);
  const less =
    stands?.state === "held" && stands.reading !== reading.reading ? gaveLess(state, stands, reading, finished) : null;
  if (less !== null) {
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    const producers = finished.provenance.producers.map(({ producer }) => producer);
    state.write(null, (tx) => {
      if (gone(state, work)) return;
      clearReading(state, tx, work.document, reading.reading);
      runIn(
        tx,
        sql`UPDATE ${READING} SET state = 'failed', ended = ${state.instant()}, why = ${written({ why: "reader-failed", code: less })}, counts = ${written({ written: 0, skipped: 0, owed: 0, failed: 0 })}, words = ${written({ read: 0, total: null })}, producers = ${written(producers)}, chain = NULL WHERE reading = ${reading.reading}`,
      );
      endFailed(state, tx, ctx, work, reading.reading);
    });
    return;
  }
  // What is left unread is judged with the end itself; the reader of the kind is told of it here.
  const left = state.write(null, (tx) => {
    joinUnread(tx, work.document, reading.reading);
    return leftUnread(tx, reading.reading, finished.cut !== null);
  });
  const worked = await workOut(state, ctx, work, row, { ...reading, left }, factsKnown(finished), isGivenUp);
  if (worked === null) return;
  const held = currentReading(state, work.document);
  const before = held === null || held.reading === reading.reading ? null : held;
  state.write(null, (tx) => {
    if (gone(state, work)) return;
    writeEnd(state, tx, reading, finished);
    const now = readingIn(tx, reading.reading);
    if (before !== null) {
      carryPictures(state, tx, before, now);
      runIn(
        tx,
        sql`UPDATE ${READING} SET left_unread = ${written(leftUnread(tx, now.reading, finished.cut !== null))} WHERE reading = ${now.reading}`,
      );
    }
    writeContent(state, tx, ctx, now, worked);
    const compared = before === null ? null : compareProvenance(before.provenance, now.provenance);
    runIn(
      tx,
      sql`UPDATE ${READING} SET state = 'held', compared = ${writtenOrNull(compared)} WHERE reading = ${now.reading}`,
    );
    const { index } = state.following();
    if (before !== null) {
      const lost = lostPictures(tx, before.reading, now.reading);
      clearReading(state, tx, work.document, before.reading);
      runIn(tx, sql`UPDATE ${READING} SET past = 1 WHERE reading = ${before.reading}`);
      runIn(tx, sql`UPDATE ${DOCUMENT} SET current = ${now.reading} WHERE document = ${work.document}`);
      index.current(tx, work.document, now.reading);
      tellListener(state, tx, {
        document: work.document,
        capture: row.capture,
        before: before.state === "refused" ? null : { reading: before.reading, chain: before.chain },
        now: { reading: now.reading, chain: now.chain },
        pages: null,
        pictures: lost,
      });
    } else {
      tellListener(state, tx, {
        document: work.document,
        capture: row.capture,
        before: null,
        now: { reading: now.reading, chain: now.chain },
        pages: null,
        pictures: [],
      });
    }
    ended(state, tx, ctx, work, now.reading, before?.reading ?? null);
  });
}

/** What every reading that became the document's leaves: its place in the feed, its looks, who is told, and the parts
 *  interpreted to be interpreted once more. */
export function ended(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  work: Claimed,
  reading: ReadingId,
  before: ReadingId | null,
): void {
  const now = readingIn(tx, reading);
  restOn(tx, work.document, now.chain);
  runIn(tx, sql`DELETE FROM ${LADDER} WHERE reading = ${reading}`);
  noteChange(state, tx, work.document, now.state === "refused" ? null : reading, before);
  lookAtText(state, tx, ctx, now, null);
  againInterpret(state, tx, work.document);
  tellEnd(state, tx, work, now);
  finishWork(tx, work);
}

export const readingIn = (tx: Transaction, reading: string): ReadingRow => {
  const [row] = runIn(tx, sql`SELECT * FROM ${READING} WHERE reading = ${reading}`);
  if (row === undefined) throw new Error("a reading that is landing has no row");
  return readingOf(row);
};

/** Whether the work was given up, or taken up by another run, while this one waited. */
const gone = (state: AcquisitionState, work: Claimed): boolean => !stillClaimed(state, work);

/** Ends a reading that was refused whole. A first one makes the document one that is not read; one made again changes
 *  nothing but that it was tried. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export function endRefused(
  state: AcquisitionState,
  ctx: CallContext,
  work: Claimed,
  why: StatedWhy,
  producers: readonly PageProducer[],
): void {
  state.write(null, (tx) => {
    if (gone(state, work)) return;
    const reading = readingIn(tx, String(work.reading));
    const held = currentReading(state, work.document);
    const stands = held !== null && held.reading !== reading.reading && held.state !== "refused";
    clearReading(state, tx, work.document, reading.reading);
    runIn(
      tx,
      sql`UPDATE ${READING} SET state = ${stands ? "failed" : "refused"}, ended = ${state.instant()}, why = ${written(why)}, counts = ${written({ written: 0, skipped: 0, owed: 0, failed: 0 })}, words = ${written({ read: 0, total: null })}, producers = ${written(producers)}, chain = NULL WHERE reading = ${reading.reading}`,
    );
    if (stands) {
      endFailed(state, tx, ctx, work, reading.reading);
      return;
    }
    if (held !== null && held.reading !== reading.reading)
      runIn(tx, sql`UPDATE ${READING} SET past = 1 WHERE reading = ${held.reading}`);
    runIn(tx, sql`UPDATE ${DOCUMENT} SET current = ${reading.reading} WHERE document = ${work.document}`);
    state.following().index.current(tx, work.document, null);
    ended(state, tx, ctx, work, reading.reading, null);
  });
}

/** What an attempt that took no reading's place leaves: that it was made. */
export function endFailed(
  state: AcquisitionState,
  tx: Transaction,
  ctx: CallContext,
  work: Claimed,
  reading: ReadingId,
): void {
  runIn(tx, sql`DELETE FROM ${LADDER} WHERE reading = ${reading}`);
  const held = currentReading(state, work.document);
  if (held !== null) lookAtText(state, tx, ctx, held, null);
  tellEnd(state, tx, work, readingIn(tx, reading));
  finishWork(tx, work);
}

// ---- the pictures read under the reading before ----

/** Carries the words read of pictures to the reading that takes the place of the one they were read under, where it
 *  still shows a picture at that place: they keep their chain, and stand after the unit that shows them. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
function carryPictures(state: AcquisitionState, tx: Transaction, before: ReadingRow, now: ReadingRow): void {
  const read = runIn(
    tx,
    sql`SELECT * FROM ${PICTURE} WHERE reading = ${before.reading} AND (unit IS NOT NULL OR tried IS NOT NULL)`,
  );
  for (const row of read) {
    const [there] = runIn(
      tx,
      sql`SELECT * FROM ${PICTURE} WHERE reading = ${now.reading} AND picture = ${row.picture ?? null}`,
    );
    if (there === undefined) continue;
    runIn(
      tx,
      sql`UPDATE ${PICTURE} SET unit = ${row.unit ?? null}, read = ${row.read ?? null}, lines = ${row.lines ?? null}, tried = ${row.tried ?? null} WHERE reading = ${now.reading} AND picture = ${row.picture ?? null}`,
    );
    if (row.unit === null) continue;
    runIn(
      tx,
      sql`UPDATE ${UNIT} SET reading = ${now.reading}, ord = ${there.ord ?? null}, sub = ${there.sub ?? null}, anchor = ${there.at ?? null} WHERE document = ${now.document} AND unit = ${row.unit ?? null}`,
    );
    const [moved] = runIn(
      tx,
      sql`SELECT * FROM ${UNIT} WHERE document = ${now.document} AND unit = ${row.unit ?? null}`,
    );
    if (moved !== undefined) state.following().index.take(tx, now.document, now.reading, [indexedOf(moved)]);
  }
}

/** The pictures whose words went with the reading before, since the one now shows none at their places. */
function lostPictures(tx: Transaction, before: string, now: string): ReadingChanged["pictures"] {
  return runIn(
    tx,
    sql`SELECT * FROM ${PICTURE} b WHERE b.reading = ${before} AND b.unit IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${PICTURE} n WHERE n.reading = ${now} AND n.picture = b.picture)`,
  ).map((row: Row) => ({
    place: placeFrom(row.place),
    before: chainOf(written(json<{ readonly chain: unknown }>(row.read).chain)),
    now: null,
  }));
}
