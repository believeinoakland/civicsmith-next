// Some pages of the text a document holds, read again where they stand: as their words land, and as the reading of them
// ends. Until its first words the reading is an account alone; from then on the text held is of it, and the page rows
// of the reading before it (`PAGE_PAST`) say what each page was that it changed.
import { type Counters, compareProvenance, type ReadingProvenance } from "@civicsmith/found-reading";
import type { Chain } from "@civicsmith/found-text-chain";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { joined } from "./carrying.ts";
import { leaveHead, nextOf, tellEnded } from "./clearing.ts";
import type { Ending } from "./ending.ts";
import type { Landing } from "./gate.ts";
import {
  type Account,
  accountOf,
  countUnits,
  digestOf,
  indexed,
  type PageKept,
  type PageStated,
  pageAt,
  pagesRead,
  pagesWithWords,
  say,
  sayProvenance,
  says,
  toCompare,
  writeMissed,
  writePage,
} from "./held.ts";
import { counted, tierOf } from "./missing.ts";
import { placePictures, settlePictures } from "./pictures.ts";
import { landUnits, pagesOf, pagesWithout, statedBy } from "./pieces.ts";
import type { Body, State, Writing } from "./state.ts";
import { BODY, PAGE, PAGE_PAST, READING, SAYS } from "./tables.ts";
import { packed, promised, unpacked } from "./values.ts";

/** Whether a reading of some pages has given the text any word. */
export const gaveWords = ({ body, reading }: Landing): boolean => body.reading === reading;

/** Writes the account of a reading of some pages, which nobody is told of before it gives a word or ends. It stands
 *  beside those of the text held, since a landing of this kind travels in a copy. */
export function beginInPlace(w: Writing, reading: C.ReadingId, begun: C.BodyBegun): void {
  const none = packed({ written: 0, skipped: 0, owed: 0, failed: 0 });
  w.run(
    sql`INSERT INTO ${READING.held} (reading, document, capture, at, build, asked, counts) VALUES (${reading}, ${w.document}, ${begun.capture}, ${w.at}, ${begun.build}, ${begun.asked === null ? null : packed(begun.asked)}, ${none}) ON CONFLICT (reading) DO UPDATE SET build = excluded.build`,
  );
}

// ---- a batch lands ----

export function landInPlace(w: Writing, landing: Landing, given: C.PieceGiven, from: number, to: number): void {
  const { state } = w;
  const { reading } = landing;
  const { piece, digestChecked } = given;
  const batch = pagesOf(piece, from, to);
  if (to > from) {
    promised(batch.size > 0, "a reading of some pages gave words of none");
    const isFirst = !gaveWords(landing);
    if (from === 0) say(w, landing.body, "profile", given.profile);
    const was = accountOf(state, landing.body);
    const before = { reading: landing.body.reading, chain: was.chain };
    const pages = [...batch].flatMap(([page, { first }]) => (first >= from ? [page] : [])).sort((a, b) => a - b);
    if (isFirst) takeOver(w, landing.body, reading, was);
    const body: Body = { ...landing.body, reading };
    const earlier = readingBefore(state, body);
    if (isFirst) {
      landStated(w, body, earlier, says(state, body, "stated") ?? []);
      forgetStated(w, body);
    }
    const { counts: counted } = accountOf(state, body);
    const stood = new Map([...batch.keys()].map((page) => [page, stands(state, body, page)]));
    for (const page of pages) leavePage(w, earlier, body, page);

    const chain = pages.length === 0 ? was.chain : chainWith(state, body, was.chain, piece.chain, pages);
    const units = landUnits(w, body, piece, from, to, digestChecked);
    const listed = units.map((unit) => indexed(unit, chain));
    w.index.take(w.theirs, w.document, reading, listed);
    if (isFirst) w.index.current(w.theirs, w.document, reading);
    const pictures = pages.length === 0 ? [] : settlePictures(w, body, body);
    if (pages.length > 0) {
      placePictures(w, body, chain);
      const now = { reading, chain };
      w.listener(w.theirs, { document: w.document, capture: body.capture, before, now, pages, pictures });
    }
    const counts = recounted(
      counted,
      [...stood].map(([page, before]) => [before, stands(state, body, page)]),
    );
    w.run(
      sql`UPDATE ${READING.held} SET chain = ${chain === null ? null : packed(chain)}, counts = ${packed(counts)} WHERE reading = ${reading}`,
    );
  }
  if (to === piece.units.length) endPieceInPlace(w, landing, given);
  w.run(sql`UPDATE ${READING.held} SET at = ${w.at} WHERE reading = ${reading}`);
}
/** The chain once some pages have other words: the earlier one stays over the words of every other page. */
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
function chainWith(state: State, body: Body, held: Chain | null, now: Chain | null, pages: readonly number[]) {
  const others = pagesWithWords(state, body).filter((page) => !pages.includes(page));
  return joined([
    { chain: held, pages: others },
    { chain: now, pages },
  ]);
}
/** The text held becomes the reading's, as its first words land: the one before is past from here on. */
function takeOver(w: Writing, body: Body, reading: C.ReadingId, was: Account): void {
  leaveHead(w, body, body.reading);
  w.run(sql`DELETE FROM ${PAGE_PAST} WHERE reading = ${reading}`);
  w.run(
    sql`UPDATE ${READING.held} SET n = ${nextOf(w)}, why = NULL, chain = ${was.chain === null ? null : packed(was.chain)}, counts = ${packed(was.counts)} WHERE reading = ${reading}`,
  );
  w.run(sql`UPDATE ${BODY.held} SET reading = ${reading} WHERE body = ${body.body}`);
  w.run(sql`UPDATE ${SAYS.held} SET what = 'before' WHERE body = ${body.body} AND what = 'provenance'`);
}
/** Keeps a page as the reading before had it, once. */
// canon:7kjcr1 — Reading provenance
function leavePage(w: Writing, earlier: C.ReadingId, body: Body, page: number): void {
  const kept = pageAt(w.state, body, page);
  const { producers = [], chars = 0 } = kept?.record ?? {};
  const digest = kept === null ? null : digestOf(w.state, body, kept);
  w.run(
    sql`INSERT OR IGNORE INTO ${PAGE_PAST} (reading, page, document, producers, chars, digest) VALUES (${earlier}, ${page}, ${w.document}, ${packed(producers)}, ${chars}, ${digest})`,
  );
}
/** The reading some pages of which this one read again: the last before it that a text was of. */
function readingBefore(state: State, body: Body): C.ReadingId {
  const [row] = state.rows(
    sql`SELECT reading FROM ${READING.held} WHERE document = ${body.document} AND why IS NULL AND n < (SELECT n FROM ${READING.held} WHERE reading = ${body.reading}) ORDER BY n DESC LIMIT 1`,
  );
  if (row === undefined) throw new Error("text: pages were read again of no reading");
  return row.reading as unknown as C.ReadingId;
}

/** A page gives no word: it stays as it was, with its lines and account, or, where the text held never came to it, is
 *  as the reading states it. While the reading has given none, what it tried is all there is to tell of it, and what it
 *  states of a page waits for the first. */
function endPieceInPlace(w: Writing, { body, reading }: Landing, given: C.PieceGiven): void {
  const { state } = w;
  const { piece } = given;
  const stated = pagesWithout(given);
  const [row] = w.run(sql`SELECT reading FROM ${BODY.held} WHERE body = ${body.body}`);
  if (row?.reading === reading) {
    const now = { ...body, reading };
    landStated(w, now, readingBefore(state, now), stated);
    if (piece.units.length > 0) writeMissed(w, body, statedBy(piece));
    return;
  }
  const waiting = new Map(
    [...(says(state, body, "stated") ?? []), ...stated].map((one) => [one.kept.record.page, one]),
  );
  if (waiting.size > 0) say(w, body, "stated", [...waiting.values()]);
  for (const { page, producers, chars, unread } of stated.map(({ kept }) => kept.record)) {
    w.run(
      sql`INSERT OR REPLACE INTO ${PAGE_PAST} (reading, page, document, producers, chars, digest) VALUES (${reading}, ${page}, ${w.document}, ${packed(producers)}, ${chars}, NULL)`,
    );
    const why = packed({ why: "reader-failed", code: unread ?? "nothing-read" });
    w.run(sql`UPDATE ${READING.held} SET why = coalesce(why, ${why}) WHERE reading = ${reading}`);
  }
}
/** Writes what a reading states of pages without a word, of those the text held never came to, and counts them. */
function landStated(w: Writing, body: Body, earlier: C.ReadingId, stated: readonly PageStated[]): void {
  const { state } = w;
  const others = stated.filter(({ kept }) => pageAt(state, body, kept.record.page) === null);
  if (others.length === 0) return;
  for (const { kept, lines } of others) {
    leavePage(w, earlier, body, kept.record.page);
    writePage(w, body, kept, lines);
  }
  const counts = recounted(
    accountOf(state, body).counts,
    others.map(({ kept }) => [
      { units: 0, kept: null },
      { units: 0, kept },
    ]),
  );
  w.run(sql`UPDATE ${READING.held} SET counts = ${packed(counts)} WHERE reading = ${body.reading}`);
}
const forgetStated = (w: Writing, body: Body): void =>
  void w.run(sql`DELETE FROM ${SAYS.held} WHERE body = ${body.body} AND what = 'stated'`);

// ---- the counts ----

/** How a page counts among what a reading gave: its units, and its account. */
export type Stands = { readonly units: number; readonly kept: PageKept | null };
export const stands = (state: State, body: Body, page: number): Stands => ({
  units: countUnits(state, body, page).units,
  kept: pageAt(state, body, page),
});
/** A reading's counts once some of its pages stand otherwise. */
export function recounted(counts: Counters, pages: readonly (readonly [Stands, Stands])[]): Counters {
  let { written, skipped, owed } = counts;
  for (const [was, is] of pages) {
    const [before, now] = [counted(was.kept), counted(is.kept)];
    written += is.units - was.units;
    skipped += now.skipped - before.skipped;
    owed += now.owed - before.owed;
  }
  return { ...counts, written: Math.max(0, written), skipped: Math.max(0, skipped), owed: Math.max(0, owed) };
}

// ---- the end ----

/** Ends a reading of some pages with what it gave: another reading of the document, or an attempt that changed
 *  nothing. */
export function endInPlace(w: Writing, landing: Landing, ending: Ending): C.BodyEnded {
  const { state } = w;
  const { body, reading } = landing;
  const provenance = ending.finished?.provenance ?? null;
  if (!gaveWords(landing)) {
    attemptedInPlace(w, landing, ending, provenance);
    return { took: false, pages: [], reading: body.reading };
  }
  const earlier = readingBefore(state, body);
  const was = provenanceBefore(state, body, earlier);
  w.run(sql`DELETE FROM ${SAYS.held} WHERE body = ${body.body} AND what = 'before'`);
  if (provenance !== null) sayProvenance(w, body, provenance);
  const { counts } = accountOf(state, body);
  const { units, words } = countUnits(state, body, null);
  const total = ending.finished === null || ending.finished.words.total === null ? null : words;
  w.run(
    sql`UPDATE ${READING.held} SET at = ${w.at}, counts = ${packed({ ...counts, written: units })}, words_read = ${words}, words_total = ${total}, tier = ${tierOf(state, body)}, digest = ${provenance?.textSha256 ?? null}, compared = ${packed(compareProvenance(was, toCompare(state, body)))} WHERE reading = ${reading}`,
  );
  tellEnded(w, reading, earlier);
  return { took: true, pages: pagesChanged(state, body, earlier), reading };
}
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function attemptedInPlace(
  w: Writing,
  { body, reading }: Landing,
  { finished, cut }: Ending,
  provenance: ReadingProvenance | null,
): void {
  const { state } = w;
  forgetStated(w, body);
  const [row] = w.run(sql`SELECT why, counts FROM ${READING.held} WHERE reading = ${reading}`);
  const counts =
    finished === null
      ? { ...(unpacked(String(row?.counts)) as Counters), failed: 1 }
      : { ...finished.counters, written: 0 };
  const stated = finished?.stated ?? cut;
  const why = stated !== null ? packed(stated) : (row?.why ?? packed({ why: "reader-ended" }));
  const tried = pastPages(state, reading).flatMap(({ producers }) =>
    (unpacked(String(producers)) as unknown[]).map(packed),
  );
  const producers = `[${[...new Set(tried)].join(",")}]`;
  // One that gave no word, and that nobody finished, leaves the text it was to read again as it is.
  const stood = toCompare(state, body);
  const compared = packed(compareProvenance(stood, provenance ?? stood));
  const complete = finished?.stated ? "stated" : "partial";
  w.run(
    sql`UPDATE ${READING.held} SET n = ${nextOf(w)}, at = ${w.at}, why = ${why}, counts = ${packed(counts)}, complete = ${complete}, producers = ${producers}, words_read = 0, compared = ${compared} WHERE reading = ${reading}`,
  );
}
const pastPages = (state: State, reading: C.ReadingId): readonly Row[] =>
  state.rows(sql`SELECT page, producers, chars, digest FROM ${PAGE_PAST} WHERE reading = ${reading}`);
/** The provenance of the reading before, each page as that one had it. */
function provenanceBefore(state: State, body: Body, earlier: C.ReadingId): ReadingProvenance {
  const pages = new Map(pagesRead(state, body).map((page) => [page.page, page]));
  for (const { page, producers, chars, digest } of pastPages(state, earlier))
    pages.set(Number(page), {
      page: Number(page),
      producers: unpacked(String(producers)),
      chars: Number(chars),
      textSha256: digest,
    } as NonNullable<ReadingProvenance["pages"]>[number]);
  const inOrder = [...pages.values()].sort((a, b) => a.page - b.page);
  return toCompare(state, body, says(state, body, "before"), inOrder);
}
/** The pages whose words, or whose reader, are others than in the reading before, of those either has words of. One half
 *  landed has no digest to tell its words by, and got others from this reading, or it wouldn't be asked about. */
const pagesChanged = (state: State, body: Body, earlier: C.ReadingId): readonly number[] =>
  state
    .rows(
      sql`SELECT a.page FROM ${PAGE_PAST} a LEFT JOIN ${PAGE.held} b ON b.body = ${body.body} AND b.page = a.page
        WHERE a.reading = ${earlier} AND (a.chars > 0 OR b.record ->> '$.chars' > 0) AND (b.page IS NULL OR b.record ->> '$.textSha256' IS NULL OR a.digest IS NOT b.record ->> '$.textSha256' OR a.producers <> b.record ->> '$.producers') ORDER BY a.page`,
    )
    .map(({ page }) => Number(page));
