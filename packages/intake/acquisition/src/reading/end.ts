// The end of a reading: what only it tells of the document, the kind's reader, and then, in one transaction and last, the
// new reading in its place, the request gone and everybody told.
// canon:18rb1g — The marker that says a piece of work is complete is written last

import type { Extent } from "@civicsmith/found-passages";
import {
  compareProvenance,
  type FinishedReading,
  type PageProducer,
  type ReadingProvenance,
  type StatedWhy,
} from "@civicsmith/found-reading";
import { canonicalChain } from "@civicsmith/found-text-chain";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import {
  aboutOf,
  comeOf,
  hiddenPlaces,
  isFurther,
  lacksRest,
  linesAfter,
  pageRow,
  pagesAfter,
  putAbout,
  putLines,
  putUnread,
  seatOnSheets,
  settlePicture,
  unreadAfter,
} from "../body.ts";
import { judgeComplete } from "../coverage.ts";
import {
  chainOf,
  changeReading,
  documentRow,
  putChain,
  putReadingLong,
  readingLong,
  readingRow,
} from "../documents.ts";
import { type KindRead, kindEnded, profileRefused, readKind, WITHOUT_PDF_WORKER } from "../kinds/index.ts";
import { OF_NO_BODY, putContent } from "../names.ts";
import { standsOf } from "../page-states.ts";
import { type PictureRow, pictureName, pictureNamed, picturesAfter, putPicture } from "../pictures.ts";
import { putFacts } from "../places.ts";
import { beginTry, failTry, finish, goOn, owe, takeBackTry } from "../queue.ts";
import { dropRequest, requestItems } from "../requests.ts";
import { type Ending, textEnded } from "../standing/index.ts";
import { asJson, type State } from "../state.ts";
import { type BodyOf, landUnits, type NewUnit, seqOf, standsNow, unitHeld } from "../units.ts";
import { STEP_TRIES } from "../values.ts";
import { landHidden } from "./hidden.ts";
import { standingNow } from "./land.ts";
import { restUnread, unasked } from "./pages.ts";
import { boxesAll } from "./pdf.ts";
import { landing, type Run } from "./run.ts";
import { dropLadder, type Found, putLadder, saveLadder } from "./saved.ts";

/** What the end is told of: the machine's own account, or, of a reading that stopped without one, what had landed. */
export type Finish = Pick<FinishedReading, "stated" | "chain" | "tier" | "counters" | "totals" | "facts" | "cut"> & {
  readonly words: FinishedReading["words"];
  readonly provenance: ReadingProvenance | null;
};
/** A turn's hold, or that of an end that never opened the file. */
export type Ends = Pick<Run, "state" | "ctx" | "held" | "row" | "request"> & { ladder: Found };

/** Ends the reading, or stops where nothing may land any more, or where its kind's reader is to be tried again, the row
 *  being moved in each case. `isForGood`: the turn threw as often as it may, so nothing that may throw again is run. */
export async function endReading(run: Ends, done: Finish, isForGood = false): Promise<void> {
  const { state, ctx, held, row, ladder } = run;
  const { input } = ladder;
  const short = shortOf(run, done);
  if (short !== null) {
    const back = turnedBack(run, short);
    if (back === "stopped") return;
    if (back === null) return endWithout(run, short, done);
    return endReading(back.run, stoppedAt(back.run, back.code), isForGood);
  }
  const isPages = input.lands === "pages";
  if (isPages && documentRow(state, held.document)?.reading !== ladder.reading)
    return endWithout(run, whyNothing(run), done);
  if (!(await landHidden(run, done.facts?.sheets ?? null, isForGood))) return;
  if (!run.ladder.carried.isClosed && !close(run, done)) return;
  const of: BodyOf = { document: row.document, body: ladder.body };
  const go = beginTry(state, held, KIND);
  if (!go.go && go.why === "lost") return;
  const kind = await readKind(state, ctx, held, of, isForGood || !go.go);
  if (kind === "unreachable") {
    const then = landing(run, KIND, (tx) => failTry(state, tx, held, KIND, "files_unavailable"));
    return then === "spent" ? endReading(run, done, true) : undefined;
  }
  if (kind === null) {
    landing(run, KIND, (tx) => {
      takeBackTry(tx, held, KIND);
      goOn(state, tx, held);
    });
    return;
  }
  landing(run, KIND, (tx) => complete(run, tx, of, done, kind));
}
const KIND = "kind";

/** Why pages asked for gave nothing. */
function whyNothing({ ladder }: Ends): StatedWhy {
  const { isCutOff, failed } = ladder.carried;
  return isCutOff || failed === "reader-ended"
    ? { why: "reader-ended" }
    : { why: "reader-failed", code: failed ?? "nothing-read" };
}

/** Why what a reading came to may not take the place of the text that stands beside it, or that it was begun again from:
 *  it was refused whole; or the rest of it was not read, and the other had come further or lacks no rest. `null` where it
 *  may. A page that it could not read ends it before that page lands (`land`). */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function shortOf({ state, row, ladder }: Ends, { stated, cut }: Finish): StatedWhy | null {
  const { held, lands } = ladder.input;
  if (stated !== null || cut === null || held === null) return stated;
  const [before, now] = [held, ladder].map(({ body }): BodyOf => ({ document: row.document, body }));
  if (before === undefined || now === undefined) return null;
  const isWhole = lands === "beside" && !lacksRest(state, before);
  return isWhole || isFurther(comeOf(state, before), comeOf(state, now)) ? cut : null;
}
/** Turns a first reading that was begun again, and can't take the place of the text it was begun again from, back to that
 *  text, which then ends as one stopped there; `null` where there is none, or where the file was refused whole and not only
 *  failed at, and `stopped` where nothing may land. An encrypted file refused because the PDF worker that read it is no
 *  longer there was not refused for what it is. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
function turnedBack(run: Ends, why: StatedWhy): { readonly run: Ends; readonly code: string } | "stopped" | null {
  const { state, held, ladder } = run;
  const isGone = why.why === "encrypted" && state.given.pdf === null;
  if (why.why !== "reader-failed" && why.why !== "reader-ended" && !isGone) return null;
  const { document } = held;
  const { input } = ladder;
  const { held: text } = input;
  if (input.lands !== "first" || text === null) return null;
  const code = why.why === "reader-failed" ? why.code : isGone ? "no-pdf-worker" : "reader-ended";
  const back = landing(run, null, (tx) => {
    const { reading, body } = text;
    const stood = documentRow(state, document)?.body ?? null;
    changeReading(state, tx, ladder.reading, { stands: "failed", body: null });
    if (stood !== body) standsNow(state, tx, document, { state: "reading", reading, body });
    for (const gone of new Set([stood, ladder.body]))
      if (gone !== null && gone !== body) owe(state, tx, { document, kind: "clearing", about: `body:${gone}` });
    const began = readingRow(state, reading)?.began ?? ladder.began;
    const stands = { document, reading, body, began, input: { ...input, held: null }, progress: ladder.progress };
    // What the other's reader had told of its file beside the text went with its state. A turn after this one, where its
    // kind's reader is to be tried again, ends it too and begins nothing.
    const carried = { ...ladder.carried, missed: ["image", "link"] as const, hidden: 0, failed: code, stopped: code };
    return putLadder(state, tx, { ...stands, carried }, null);
  });
  return back === null ? "stopped" : { run: { ...run, ladder: back }, code };
}

// ---- what only the end gives the body ----

/** Gives the body what the kind's reader and the last transaction rest on, a batch a transaction. It may be run again,
 *  and then adds nothing twice. */
function close(run: Ends, done: Finish): boolean {
  const { state, row, ladder } = run;
  const of: BodyOf = { document: row.document, body: ladder.body };
  const { held, lands } = ladder.input;
  const put = (work: (tx: Transaction) => void): boolean =>
    landing(run, null, (tx) => {
      work(tx);
      return true;
    }) !== null;
  const sheets = done.facts?.sheets ?? null;
  if (!put((tx) => sheets !== null && seatOnSheets(state, tx, of, [...sheets.keys()]))) return false;
  if (!put((tx) => officePictures(run, tx, of))) return false;
  if (lands === "beside" && held !== null) {
    const from: BodyOf = { ...of, body: held.body };
    let some = picturesAfter(state, from, null, PICTURES);
    while (some.length > 0) {
      const these = some;
      if (!put((tx) => these.forEach((one) => carry(run, tx, from, of, one)))) return false;
      some = picturesAfter(state, from, these.at(-1)?.order ?? null, PICTURES);
    }
  }
  const { cut } = done;
  const kept = landing(run, null, (tx) => {
    if (cut !== null) putUnread(tx, of, [restUnread(cut.why === "reader-ended" ? cut.why : cut.code)]);
    return saveLadder(state, tx, row.document, ladder, { carried: { ...ladder.carried, isClosed: true } }, null);
  });
  if (kept === null) return false;
  run.ladder = kept;
  return true;
}
/** Few, since the words of each may be long. */
const PICTURES = 8;

/** The kinds of picture that are decoded. */
const DECODED: readonly string[] = ["image/png", "image/jpeg"];
/** Lands an office file's pictures, once it is known whether its text shows any: a list's mark or a likeness kept beside
 *  is none that stands beside the text. The file says where pictures are shown and which it holds, and not which is
 *  where: so only of a file with one picture is it known what is unread at each place, and of any other only once all are
 *  read (`settlePicture`); and never where it shows one that it doesn't hold. Of several, each is hidden only where every
 *  place that shows one is. */
function officePictures({ state, ladder }: Ends, tx: Transaction, of: BodyOf): void {
  const { images, isLinked } = ladder.carried;
  if (images.length === 0) return;
  const places = new Map<string, { readonly at: Extent | null; readonly seq: number }>();
  for (let after: readonly [number, number] | null = null; ; ) {
    const some = unreadAfter(state, of, after, UNREAD_AT_ONCE);
    for (const { item, seq } of some)
      if (item.of === "part" && item.code === "picture-unread")
        places.set(asJson(item.at), { at: item.at as Extent | null, seq });
    const last = some.at(-1);
    if (last === undefined || some.length < UNREAD_AT_ONCE) break;
    after = [last.seq, last.n];
  }
  if (places.size === 0) return;
  const [only] = places.values();
  const shown = images.length === 1 && places.size === 1 && !isLinked ? (only ?? null) : null;
  const anchor = shown?.at ?? null;
  const seq = anchor === null ? seqOf(state, of, null) : (shown?.seq ?? seqOf(state, of, null));
  const isHidden = hiddenPlaces(state, of);
  const hidden = [...places.values()].every(({ at }) => at !== null && isHidden(at));
  if (!isLinked) putAbout(state, tx, of, { holdsPictures: true });
  for (const [i, { part, ref, mime }] of images.entries()) {
    const place = { kind: "image", ref, part, citedAs: "text" } as const;
    const picture = pictureName(place);
    if (pictureNamed(state, of, picture) !== null) continue;
    const readable = DECODED.includes(mime);
    putPicture(tx, of, {
      picture,
      order: [seq, i],
      place,
      anchor,
      hidden,
      readable,
      unit: null,
      words: null,
      wordsTry: null,
      unread: unasked(state.given.ocr !== null, readable),
      triedSince: null,
    });
  }
}
const UNREAD_AT_ONCE = 200;

/** Carries what was read of a picture, or that it was asked for in vain, to the body that takes the old one's place. */
function carry({ state, ladder }: Ends, tx: Transaction, from: BodyOf, to: BodyOf, one: PictureRow): void {
  const now = pictureNamed(state, to, one.picture);
  if (now === null || now.words !== null) return;
  const { words, unit, wordsTry, unread, triedSince } = one;
  if (words === null || unit === null) {
    if (unread !== null && unread.asked !== null) putPicture(tx, to, { ...now, unread });
    return;
  }
  const read = unitHeld(state, from, unit);
  if (read === null) throw new TypeError("acquisition: a picture read has no words");
  const { unit: _, says: __, ...own } = read;
  const carried: NewUnit = { ...own, order: [now.order[0], 1, now.order[1]], anchor: now.anchor, hidden: now.hidden };
  const [landed] = landUnits(state, tx, { ...to, reading: ladder.reading }, [carried]);
  if (landed === undefined) throw new TypeError("acquisition: a picture's words landed as no unit");
  const lines = linesAfter(state, from, { picture: one.picture }, -1, Number.MAX_SAFE_INTEGER);
  putLines(
    tx,
    to,
    { picture: one.picture },
    lines.map(({ line }) => line),
  );
  settlePicture(state, tx, to, { ...now, unit: landed, words, wordsTry, unread: null, triedSince });
}
/** The pictures read that the new body doesn't show at their places, whose words go with the old one. */
function goneOf(state: State, from: BodyOf, to: BodyOf): C.ReadingChanged["pictures"] {
  return picturesAfter(state, from, null, Number.MAX_SAFE_INTEGER).flatMap(({ picture, place, words }) =>
    words === null || pictureNamed(state, to, picture) !== null ? [] : [{ place, before: words.chain, now: null }],
  );
}

// ---- the last transaction ----

const boundOf = ({ ladder }: Ends, why: StatedWhy | null): Ending["bound"] => {
  if (why?.why === "refused" && why.refusal.code === "over-limit" && "limit" in why.refusal)
    return { bound: "document_over_limit", limit: why.refusal.limit };
  const { isSpent, isCutOff } = ladder.carried;
  return isSpent || isCutOff || why?.why === "reader-ended" ? { bound: "step_tries", limit: STEP_TRIES } : null;
};
/** How many pages of those tried were read, and how many not; `null` for a document without pages. A page with nothing on
 *  it is read. */
function countsOf(state: State, of: BodyOf, asked: ReadonlySet<number> | null): Ending["counts"] {
  const pages = pagesAfter(state, of, -1, Number.MAX_SAFE_INTEGER)
    .map(({ record }) => record)
    .filter(({ page }) => asked === null || asked.has(page));
  if (pages.length === 0) return null;
  const read = pages.filter(({ unread }) => unread === null).length;
  return { read, unread: pages.length - read };
}
/** Who made what landed, of a reading that kept no record of it. */
function producersOf(state: State, of: BodyOf): readonly PageProducer[] {
  const all = new Map<string, PageProducer>();
  for (const { record } of pagesAfter(state, of, -1, Number.MAX_SAFE_INTEGER))
    for (const one of record.producers) all.set(asJson(one), one);
  return [...all.values()];
}

function complete(run: Ends, tx: Transaction, of: BodyOf, done: Finish, kind: KindRead): void {
  const { state, ctx, held, row, request, ladder } = run;
  const { document } = row;
  const { input, reading, body, began, carried } = ladder;
  const { chain, provenance, facts } = done;
  const isPages = input.lands === "pages";
  const items = requestItems(state, document);
  // One of whose words only some landed differs too, though it is not done.
  const isChanged = (page: number, did: boolean | null): boolean => {
    const row = did === true ? null : pageRow(state, of, page);
    return did === true || (row !== null && standsOf(row.record).is === "part");
  };
  const gave = items.flatMap(({ page, gave: did }) => (page !== null && isChanged(page, did) ? [page] : []));
  const before =
    input.before === null ? null : { reading: input.before, chain: chainOf(state, document, input.before) };
  const told = chainOf(state, document, reading);
  putChain(state, tx, document, reading, chain);
  putReadingLong(state, tx, document, reading, "provenance", provenance);
  const earlier = before && (readingLong(state, document, before.reading, "provenance") as ReadingProvenance | null);
  putReadingLong(state, tx, document, reading, "compared", before && compareProvenance(earlier, provenance));
  const producers = provenance?.producers.map(({ producer }) => producer) ?? producersOf(state, of);
  putReadingLong(state, tx, document, reading, "producers", producers);
  if (facts !== null) putFacts(state, tx, of, { ...facts, pageBoxes: boxesAll(facts.pageBoxes, carried.boxes) });
  if (!isPages) aboutAtEnd(run, tx, of, done);
  changeReading(state, tx, reading, {
    ended: state.instant(),
    tier: done.tier,
    counts: done.counters,
    words: done.words,
    why: carried.isCutOff ? { why: "reader-ended" } : null,
    asked: request?.asked ?? null,
  });
  dropRequest(tx, document);
  dropLadder(tx, document);
  standsNow(state, tx, document, { state: "read", reading, body });
  judgeComplete(state, tx, document);
  kindEnded(state, tx, ctx, of, kind);
  const now = { reading, chain };
  const sameChain = told !== null && chain !== null && canonicalChain(told) === canonicalChain(chain);
  const from = input.lands === "beside" && input.held !== null ? { ...of, body: input.held.body } : null;
  // Of pages read again the listener was told as each landed.
  if (!isPages || !sameChain)
    state.listener?.(tx, {
      document,
      capture: row.capture,
      before: isPages ? { reading, chain: told } : before,
      now,
      pages: isPages ? gave : null,
      pictures: from === null ? [] : goneOf(state, from, of),
    });
  clearOld(run, tx, body);
  // Before the ending is told, which wakes the document's rows, and would have this one done once more.
  finish(state, tx, held);
  textEnded(state, tx, ctx, {
    document,
    what: input.what,
    began,
    asked: request?.asked ?? null,
    before,
    now,
    pages: isPages ? gave : null,
    counts: countsOf(state, of, isPages ? new Set(items.flatMap(({ page }) => page ?? [])) : null),
    picturesRead: null,
    why: null,
    bound: boundOf(run, null),
    isShort: request?.detail.isShort === true,
  });
}
/** What the end tells of the document whole takes the place of what its first window did. */
function aboutAtEnd({ state, ladder }: Ends, tx: Transaction, of: BodyOf, { totals, facts, cut }: Finish): void {
  const about = aboutOf(state, of);
  // Of a PDF no list says that it was read whole, but each range did; of a page that none gave, `coverageAt` tells.
  const listed = (["image", "link"] as const).filter((kind) => !ladder.carried.missed.includes(kind));
  const isPdf = facts === null ? ladder.carried.detection?.format === "pdf" : facts.container === "pdf";
  putAbout(state, tx, of, {
    pages: facts?.pages ?? about.pages,
    encoding: totals?.encoding ?? about.encoding,
    dialect: totals?.dialect ?? about.dialect,
    totals: totals && { paragraphs: totals.paragraphs, rows: totals.rows, setAside: totals.setAside },
    ...(isPdf && cut === null ? { lookedFor: listed } : {}),
  });
}
/** Has the bodies cleared that this reading was made of or landed in, and the one that stood until it ended, all but the
 *  one that stands. */
function clearOld({ state, held, ladder }: Ends, tx: Transaction, stands: number | null, stood = stands): void {
  for (const body of new Set([ladder.body, ladder.input.held?.body, stood]))
    if (body !== undefined && body !== null && body !== stands)
      owe(state, tx, { document: held.document, kind: "clearing", about: `body:${body}` });
}

/** Ends an attempt that gave nothing. Where a text stands, nothing of it changes; where none does, the document is
 *  refused, and what had landed goes. */
function endWithout(run: Ends, why: StatedWhy, done: Finish): void {
  const { state, ctx, held, row, request, ladder } = run;
  const { document } = row;
  const { input, reading, began, carried } = ladder;
  landing(run, null, (tx) => {
    const isRefused = input.lands === "first";
    const stands = isRefused ? null : standingNow(state, document);
    // Of a reading begun again more than once it need not be the one that it was made of (`furthest`).
    const stood = documentRow(state, document)?.body ?? null;
    const items = requestItems(state, document).flatMap(({ page }) => page ?? []);
    const counts = input.lands === "pages" ? { read: 0, unread: items.length } : null;
    // Of a document whose bytes had been altered, the reading that was given up.
    const before = input.before && { reading: input.before, chain: chainOf(state, document, input.before) };
    const asked = request?.asked ?? null;
    changeReading(state, tx, reading, {
      stands: "failed",
      body: null,
      ended: state.instant(),
      counts: done.counters,
      why,
      asked,
    });
    const main = { tier: null, program: "main", build: state.given.build, engine: null, version: null } as const;
    const producers = input.lands === "pages" ? carried.tried : [main, ...carried.tried];
    putReadingLong(state, tx, document, reading, "producers", producers);
    dropRequest(tx, document);
    dropLadder(tx, document);
    if (isRefused) {
      standsNow(state, tx, document, { state: "not_read", reading, body: null });
      const { detection } = carried;
      const first = detection && { detection, title: null, head: null, pageCount: null, notes: [] };
      const profile = profileRefused(state, why, first);
      const madeBy = state.given.pdf === null ? WITHOUT_PDF_WORKER : null;
      putContent(tx, { document, body: OF_NO_BODY }, { profile, content: null, run: 0, madeBy });
    }
    clearOld(run, tx, isRefused ? null : stood, stood);
    finish(state, tx, held);
    textEnded(state, tx, ctx, {
      document,
      what: input.what,
      began,
      asked,
      before: stands ?? before,
      now: stands,
      pages: [],
      counts,
      picturesRead: null,
      why,
      bound: boundOf(run, why),
    });
  });
}

/** What a reading that stopped for good without its machine's account had come to: refused where nothing landed, else
 *  as much as did, the rest unread. Where every page has landed there is no rest, nor of pages read again: each says itself
 *  why it is unread. */
export function stoppedAt({ state, row, ladder }: Ends, code: string): Finish {
  const { reading, body, input } = ladder;
  const of: BodyOf = { document: row.document, body };
  const why: Exclude<Finish["cut"], null> = code === "reader-ended" ? { why: code } : { why: "reader-failed", code };
  const soFar = readingRow(state, reading);
  const counts = soFar?.counts ?? { written: 0, skipped: 0, owed: 0, failed: 0 };
  const isPages = input.lands === "pages";
  const hasLanded = input.lands === "first" && documentRow(state, row.document)?.body === body;
  const tiers = producersOf(state, of).flatMap(({ tier }) => tier ?? []);
  const { pages } = aboutOf(state, of);
  const hasRest = !isPages && (pages === null || pagesAfter(state, of, -1, pages).length < pages);
  return {
    stated: isPages || hasLanded ? null : why,
    chain: chainOf(state, row.document, reading),
    tier: tiers.length === 0 ? null : (Math.max(...tiers) as FinishedReading["tier"]),
    counters: hasRest ? { ...counts, failed: counts.failed + 1 } : counts,
    words: { read: soFar?.words.read ?? 0, total: null },
    totals: null,
    facts: null,
    provenance: null,
    cut: hasRest ? why : null,
  };
}
