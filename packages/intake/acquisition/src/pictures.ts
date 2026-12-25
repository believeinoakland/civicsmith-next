// Reading the pictures a member asked for that stand beside a document's text: one call of the OCR worker each, landed
// by itself, so that a report full of pictures holds up no other request.
import type { PageRequest, PictureNamed } from "@civicsmith/fleet-ocr-worker";
import type { ImageExtent } from "@civicsmith/found-passages";
import { type PictureGiven, type PictureRead, readPicture, unreadStands } from "@civicsmith/found-reading";
import { type Chain, canonicalChain } from "@civicsmith/found-text-chain";
import { objectForUse } from "@civicsmith/intake-file-safety";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PictureTry, ReadingAsked, UnitNumber } from "../contract.ts";
import { CONFIDENCE_FLOOR, keepPace, notGiven, ocrRefused, wasEnded } from "./drive.ts";
import { noteChange, readingIn, tellListener } from "./finish.ts";
import { tellEnd } from "./items.ts";
import { keepWords, leftUnread } from "./landing.ts";
import { lookAtText } from "./log.ts";
import { placeFrom } from "./places.ts";
import { utf8 } from "./platform.ts";
import type { PictureReadRow, PictureTried } from "./reads.ts";
import { chainOf, currentReading, type DocumentRow, documentRow } from "./rows.ts";
import { inUse } from "./sight.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { PICTURE, READING, TRY, WORK } from "./tables.ts";
import { foreign, json, STEP_TRIES, written } from "./values.ts";
import {
  type AskedFor,
  type Claimed,
  cameThrough,
  finishWork,
  hadItsTurn,
  letGo,
  putOff,
  stillClaimed,
} from "./work.ts";

type Pictures = Extract<AskedFor, { what: "pictures" }>;

/** The picture as the OCR worker is told of it. */
function namedFor(place: ImageExtent): Pick<PageRequest, "page"> & { readonly picture: PictureNamed } {
  if (place.part !== undefined)
    return { page: 0, picture: { part: place.part as Extract<PictureNamed, { part: unknown }>["part"] } };
  if (place.rect === undefined) throw new Error("a picture beside a text on no rectangle");
  return { page: place.page, picture: { rect: place.rect } };
}

/** Asks the worker for one picture: what it gave, whether the file was held to its digest, or a failure that may
 *  pass; `null` where the document went out of use. */
async function ask(
  state: AcquisitionState,
  ctx: CallContext,
  row: DocumentRow,
  place: ImageExtent,
): Promise<{ readonly answer: PictureGiven["answer"]; readonly digestChecked: boolean } | null> {
  const { ocr } = state.given;
  if (ocr === null)
    return { answer: { ok: false, code: "worker-unreachable", again: false, ended: false }, digestChecked: false };
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  const file = await objectForUse(state.given.safety, ctx, row.document, null);
  if (!file.ok)
    return file.code === "file_not_in_use" || file.code === "document_unknown"
      ? null
      : { answer: notGiven(file.code, true), digestChecked: false };
  const began = state.now();
  const read = await ocr.readPage({
    key: file.value.key,
    digest: row.capture as string as PageRequest["digest"],
    ...namedFor(place),
  });
  if (read.ok) keepPace(state, "pace:page", state.now() - began);
  const answer = read.ok ? read : ocrRefused(read, await wasEnded(ocr, read));
  return { answer, digestChecked: "digestChecked" in read && read.digestChecked };
}

/** Reads the next picture of a request, and says nothing of it until it has landed. */
export async function readNextPicture(state: AcquisitionState, ctx: CallContext, work: Claimed): Promise<void> {
  const what = work.what as Pictures;
  const row = documentRow(state, work.document);
  if (row === null || !inUse(state, ctx, work.document)) return letGo(state, work, null);
  const reading = currentReading(state, work.document);
  const key = what.pictures[what.done];
  const held =
    reading === null || key === undefined
      ? null
      : state.row(sql`SELECT * FROM ${PICTURE} WHERE reading = ${reading.reading} AND picture = ${key}`);
  if (held === null || work.asked === null) return passOver(state, ctx, work, what);
  const isGivenUp = work.cut && work.tries >= STEP_TRIES;
  const got = isGivenUp
    ? { answer: { ok: false, code: "reader-ended", again: false, ended: true } as const, digestChecked: false }
    : await ask(state, ctx, row, placeFrom(held.place) as ImageExtent);
  if (got === null) return letGo(state, work, null);
  const { answer, digestChecked } = got;
  if (!answer.ok && "again" in answer && answer.again && work.tries + 1 < STEP_TRIES)
    return putOff(state, work, work.tries + 1, answer.code);
  const read = readPicture(answer, { engine: what.engine, confidenceFloor: CONFIDENCE_FLOOR, conversion: null });
  const digest = read.ok ? await sha256(utf8(read.text)) : null;
  // A worker that does not answer is waited for once, not picture by picture: the rest are told the same.
  const isGone = !answer.ok && answer.code === "worker-unreachable" && !("ended" in answer && answer.ended);
  state.write(null, (tx) => {
    if (!stillClaimed(state, work) || currentReading(state, work.document)?.reading !== reading?.reading) return;
    const asked = work.asked as ReadingAsked;
    land(state, tx, row, held, read, digestChecked, digest, asked);
    const engine =
      what.engine ?? (read.ok ? { name: read.producer.engine ?? "", version: read.producer.version ?? "" } : null);
    let done = what.done + 1;
    if (isGone)
      for (; done < what.pictures.length; done++) {
        const [next] = runIn(
          tx,
          sql`SELECT * FROM ${PICTURE} WHERE reading = ${String(reading?.reading)} AND picture = ${what.pictures[done] ?? ""}`,
        );
        if (next !== undefined) land(state, tx, row, next, read, false, null, asked);
      }
    cameThrough(tx, work);
    goOn(state, tx, ctx, work, { ...what, done, engine });
  });
}

/** Passes over a picture the document no longer shows. */
function passOver(state: AcquisitionState, ctx: CallContext, work: Claimed, what: Pictures): void {
  state.write(null, (tx) => {
    if (stillClaimed(state, work)) goOn(state, tx, ctx, work, { ...what, done: what.done + 1 });
  });
}

/** Lets the next picture take its turn, behind the pictures and pages of others; or ends the request. */
function goOn(state: AcquisitionState, tx: Transaction, ctx: CallContext, work: Claimed, what: Pictures): void {
  const progress = { of: "pictures", read: what.done, total: what.pictures.length };
  if (what.done < what.pictures.length) {
    runIn(
      tx,
      sql`UPDATE ${WORK} SET what = ${written(what)}, progress = ${written(progress)}, due = ${state.now()}, claim = NULL WHERE document = ${work.document} AND kind = ${work.kind}`,
    );
    runIn(tx, hadItsTurn(state, work.document));
    return;
  }
  const reading = currentReading(state, work.document);
  if (reading !== null) {
    noteChange(state, tx, work.document, reading.reading, reading.reading);
    lookAtText(state, tx, ctx, readingIn(tx, reading.reading), what.pictures.length);
    tellEnd(state, tx, work, readingIn(tx, reading.reading));
  }
  finishWork(tx, work);
}

const plainChain = (chain: Chain): PictureReadRow["chain"] => json(canonicalChain(chain));

/** Lands what a picture gave: its words as a unit of their own with a chain of their own, or that it gave none. Words
 *  read before stand until words are read there again. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
function land(
  state: AcquisitionState,
  tx: Transaction,
  row: DocumentRow,
  held: Row,
  read: PictureRead,
  digestChecked: boolean,
  digest: Sha256Hex | null,
  asked: ReadingAsked,
): void {
  const reading = String(held.reading);
  const picture = String(held.picture);
  const before = held.unit === null ? null : (Number(held.unit) as UnitNumber);
  let gave: PictureTry["gave"];
  if (read.ok) {
    const chain = plainChain(read.chain);
    const earlier = held.read === null ? null : chainOf(written(json<PictureReadRow>(held.read).chain));
    const unit = keepWords(state, tx, held, read.text, read.producer, before);
    const kept: PictureReadRow = {
      producer: read.producer,
      chain,
      partlyLegible: read.partlyLegible,
      digestChecked,
      asked,
    };
    runIn(
      tx,
      sql`UPDATE ${PICTURE} SET unit = ${unit}, read = ${written(kept)}, lines = ${written(read.lines)}, tried = NULL WHERE reading = ${reading} AND picture = ${picture}`,
    );
    const now = readingIn(tx, reading);
    tellListener(state, tx, {
      document: row.document,
      capture: row.capture,
      before: { reading: now.reading, chain: now.chain },
      now: { reading: now.reading, chain: now.chain },
      pages: [],
      pictures: [{ place: placeFrom(held.place), before: earlier, now: read.chain }],
    });
    gave = { gave: "words", chain: chain as never, digest: digest as Sha256Hex, current: true };
  } else {
    const refusal = read.refusal === null ? null : foreign(read.refusal);
    const tried: PictureTried = { why: read.unread, refusal, owed: unreadStands[read.unread] === "owed", asked };
    runIn(tx, sql`UPDATE ${PICTURE} SET tried = ${written(tried)} WHERE reading = ${reading} AND picture = ${picture}`);
    gave = { gave: "nothing", why: read.unread, refusal };
  }
  runIn(
    tx,
    sql`INSERT INTO ${TRY} (document, picture, asked, ended, producer, gave) VALUES (${row.document}, ${picture}, ${written(asked)}, ${state.instant()}, ${read.producer === null ? null : written(read.producer)}, ${written(gave)})`,
  );
  const now = readingIn(tx, reading);
  runIn(
    tx,
    sql`UPDATE ${READING} SET left_unread = ${written(leftUnread(tx, reading, now.left?.rest ?? false))} WHERE reading = ${reading}`,
  );
}
