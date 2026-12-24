// Pictures that stand beside a document's text: judging a request for them, and reading each by itself, one a turn.
import { countWords } from "@civicsmith/found-formats";
import { type Extent, readExtent } from "@civicsmith/found-passages";
import { type PictureRead, readPicture, unreadStands } from "@civicsmith/found-reading";
import type { Chain, Step } from "@civicsmith/found-text-chain";
import type { InformationId } from "@civicsmith/intake-capture";
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { pageHas, pageRow, putLines, settlePicture } from "../body.ts";
import { bytesOf, failAsked, HOLDS_FOR_ALL } from "../bytes.ts";
import { judgeComplete } from "../coverage.ts";
import { chainOf } from "../documents.ts";
import { mayLand, standDown } from "../landing.ts";
import { partsAfterPicture } from "../parts/index.ts";
import {
  addPictureTry,
  askable,
  type PictureRow,
  pictureAt,
  pictureName,
  pictureNamed,
  picturesUnread,
} from "../pictures.ts";
import {
  beginTry,
  ENDED_BY_PLATFORM,
  finish,
  goOn,
  type Held,
  passTry,
  putOff,
  takeBackTry,
  type Worker,
} from "../queue.ts";
import {
  dropRequest,
  itemDone,
  putRequestDetail,
  putSpeed,
  type RequestItem,
  type RequestRow,
  requestItems,
  requestOf,
} from "../requests.ts";
import { type Ending, textEnded } from "../standing/index.ts";
import { type HeldText, type InUse, textHeld } from "../standing.ts";
import type { State } from "../state.ts";
import { dropUnits, landUnits } from "../units.ts";
import { ACQUISITION_PAGE_MAX, accept, BATCH_UNITS, refuse, STEP_TRIES } from "../values.ts";
import type { RereadJudged } from "./judged.ts";
import { askOcr, type OcrGave } from "./ocr.ts";

/** Of a document that is no register's and not under way; one refused whole has no body, and so no picture. `"unread"`
 *  is `picturesUnread`; of a picture named, `pictureAt` and `askable` say what may be asked. `stales` is false where none
 *  was read before. */
export const judgePictures = (
  state: State,
  { document }: InUse,
  { pictures }: Extract<C.RereadWhat, { readonly again: "pictures" }>,
): Outcome<RereadJudged, C.RereadRefused> => {
  const text = textHeld(state, document);
  const held = text.ok ? text.value : null;
  const found = pictures === "unread" ? unreadOf(state, held) : namedOf(state, held, pictures);
  if (!found.ok) return found;
  const rows = [...found.value].sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1]);
  return accept({
    what: "pictures",
    pages: [],
    ocrPages: [],
    pictures: rows.map(({ picture }) => picture),
    stales: rows.some(({ words }) => words !== null),
    // Words read of one since are other words to replace.
    standsOn: [held?.reading ?? "", ...rows.map(({ wordsTry }) => String(wordsTry))],
  });
};
function unreadOf(state: State, held: HeldText | null): Outcome<readonly PictureRow[], C.RereadRefused> {
  const rows = held === null ? [] : picturesUnread(state, held);
  if (rows.length === 0) return refuse("nothing_unread");
  return state.given.ocr === null ? refuse("no_ocr_worker") : accept(rows);
}
function namedOf(
  state: State,
  held: HeldText | null,
  asked: readonly unknown[],
): Outcome<readonly PictureRow[], C.RereadRefused> {
  if (asked.length === 0 || asked.length > ACQUISITION_PAGE_MAX) return refuse("pictures_malformed");
  const places: Extent[] = [];
  for (const one of asked) {
    const read = readExtent(one);
    if (!read.ok) return refuse("place_malformed");
    places.push(read.extent);
  }
  if (new Set(places.map(pictureName)).size < places.length) return refuse("pictures_malformed");
  const rows: PictureRow[] = [];
  for (const place of places) {
    const one = held === null ? null : pictureAt(state, held, place);
    if (one === null)
      return refuse(held !== null && isPagesOwn(state, held, place) ? "picture_is_page" : "picture_absent");
    const may = askable(state, one);
    if (may !== true) return refuse(may);
    rows.push(one);
  }
  return accept(rows);
}
/** Whether a place that names no picture beside the text names one that is its page's whole content, but for a page
 *  number: one its page paints, or the page itself, as of a photograph, where the page has no text of its own. */
function isPagesOwn(state: State, held: HeldText, place: Extent): boolean {
  if (place.kind !== "image" || place.page === undefined) return false;
  const page = pageRow(state, held, place.page);
  if (page === null) return false;
  if (place.rect === undefined) return pageHas(page) !== "own";
  const name = pictureName(place);
  return (page.record.pictures ?? []).some((rect) => pictureName({ ...place, rect }) === name);
}

// ---- reading them ----

/** What a picture is settled by: what the worker gave of it, or that this copy has none. */
type Given = OcrGave["answer"] | "no_worker";
type Request = { readonly request: RequestRow; readonly text: HeldText; readonly waiting: readonly RequestItem[] };
type Next = { readonly item: RequestItem; readonly place: Extent; readonly document: InformationId };

/** The request a turn's transaction goes on with, once it may land; `null` where it may not, or none is left to do, and
 *  the row is then moved already. */
function mayGoOn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: Held,
  step: string | null = null,
): Request | null {
  const may = mayLand(state, ctx, held);
  if (!may.may) {
    standDown(state, tx, held, may.why, step);
    return null;
  }
  const request = requestOf(state, held.document);
  const text = textHeld(state, held.document);
  if (request?.what !== "pictures" || !text.ok) {
    if (request?.what === "pictures") dropRequest(tx, held.document);
    finish(state, tx, held);
    return null;
  }
  const waiting = requestItems(state, held.document).filter(({ gave }) => gave === null);
  return { request, text: text.value, waiting };
}
/** A request's next picture: its words land as a unit of the body that stands, or its try is told, by `settlePicture`. */
export const picturesWorker: Worker = {
  turn: async (state, ctx, held) => {
    const next = nextOf(state, ctx, held);
    if (next === null) return;
    const step = `picture ${next.item.at}`;
    const go = beginTry(state, held, step);
    if (!go.go) {
      if (go.why === "spent")
        land(state, ctx, held, next, step, { answer: failure(go.code), ...notAsked(go.code) }, null, true);
      return;
    }
    const began = state.now();
    const gave = await askOcr(state, ctx, next.document, namedAs(next.place));
    if (gave === "out_of_use") {
      state.transact(null, (tx) => {
        // In use again by now, it is asked for anew, and this was no try.
        if (mayGoOn(state, tx, ctx, held, step) !== null) {
          takeBackTry(tx, held, step);
          goOn(state, tx, held);
        }
        return accept(true);
      });
      return;
    }
    land(state, ctx, held, next, step, gave, state.now() - began);
  },
  end: async (state, ctx, held, code) => {
    state.transact(null, (tx) => {
      const now = mayGoOn(state, tx, ctx, held);
      if (now === null) return accept(false);
      const spent = withDetail(now, { isSpent: true });
      for (const item of now.waiting) settle(state, tx, spent, item, failure(code), false);
      endRequest(state, tx, ctx, held, spent);
      return accept(true);
    });
  },
};
const withDetail = (now: Request, more: RequestRow["detail"]): Request => ({
  ...now,
  request: { ...now.request, detail: { ...now.request.detail, ...more } },
});
const notAsked = (code: string) => ({ digestChecked: null, isDown: HOLDS_FOR_ALL.includes(code) });
const failure = (code: string): OcrGave["answer"] => ({
  ok: false,
  code,
  again: false,
  ended: code === ENDED_BY_PLATFORM,
});
/** How the worker is told of a picture: by the member of an office file it is, or by the page and rectangle it is
 *  painted at. */
function namedAs(place: Extent): Parameters<typeof askOcr>[3] {
  if (place.kind === "image" && place.part !== undefined) return { page: 0, picture: { part: place.part } };
  if (place.kind === "image" && place.page !== undefined && place.rect !== undefined)
    return { page: place.page, picture: { rect: place.rect } };
  throw new TypeError("acquisition: a picture beside the text has no place an engine is given it by");
}

/** The picture a turn asks the worker for; `null` where it asks for none, having settled some without it, or nothing. */
function nextOf(state: State, ctx: CallContext, held: Held): Next | null {
  const next = state.transact(null, (tx) => {
    const now = mayGoOn(state, tx, ctx, held);
    if (now === null) return accept<Next | null>(null);
    // Whether the bytes are those captured is being judged, whose end wakes this.
    if (bytesOf(state, held.document).doubted) {
      putOff(state, tx, held, null);
      return accept<Next | null>(null);
    }
    const [item] = now.waiting;
    const down: Given | null = state.given.ocr === null ? "no_worker" : (now.request.detail.down ?? null);
    const one = item === undefined ? null : pictureNamed(state, now.text, item.picture ?? "");
    if (item !== undefined && one !== null && down === null)
      return accept<Next | null>({ item, place: one.place, document: now.text.document });
    const some = now.waiting.slice(0, down === null ? 1 : BATCH_UNITS);
    for (const each of some) settle(state, tx, now, each, down ?? failure("picture_absent"), false);
    moveOn(state, tx, ctx, held, now, some.length);
    return accept<Next | null>(null);
  });
  return next.ok ? next.value : null;
}
/** Lands what the worker gave of a picture, or puts it off where trying again may pass. */
function land(
  state: State,
  ctx: CallContext,
  held: Held,
  { item }: Next,
  step: string,
  { answer, digestChecked, isDown }: OcrGave,
  took: number | null = null,
  wasSpent = false,
): void {
  state.transact(null, (tx) => {
    const found = mayGoOn(state, tx, ctx, held, step);
    if (found === null) return accept(false);
    const isFailed = !answer.ok && "again" in answer;
    if (isFailed && answer.again && failAsked(state, tx, held, step, answer.code) === "again") return accept(false);
    const given = isFailed ? { ...answer, again: false } : answer;
    const isSpent = wasSpent || (isFailed && answer.again);
    const now = withDetail(found, {
      ...(isDown && !given.ok ? { down: given } : {}),
      ...(isSpent ? { isSpent } : {}),
    });
    if (isDown || isSpent) putRequestDetail(tx, held.document, now.request.detail);
    if (!isFailed && took !== null) putSpeed(tx, "picture", 1, took);
    settle(state, tx, now, item, given, digestChecked === true);
    passTry(tx, held, step);
    moveOn(state, tx, ctx, held, now, 1);
    return accept(true);
  });
}

/** Writes what a request made of one of its pictures: the try, and its words in place of those before, or why it gave
 *  none, which leaves them. */
function settle(
  state: State,
  tx: Transaction,
  { request, text }: Request,
  item: RequestItem,
  given: Given,
  digestChecked: boolean,
): void {
  const { document } = text;
  const one = pictureNamed(state, text, item.picture ?? "");
  const { asked, detail } = request;
  const ended = state.instant();
  const chain = chainOf(state, document, text.reading);
  const read = one === null ? null : readBy(given, chain, detail.engine ?? null);
  itemDone(tx, document, item.at, read?.ok === true);
  if (one === null || read === null) return;
  if (!read.ok) {
    const { why, refusal, producer } = read;
    addPictureTry(tx, document, one.picture, { asked, ended, producer, gave: { gave: "nothing", why, refusal } });
    const nothing = { why, refusal, owed: unreadStands[why] === "owed", asked };
    settlePicture(state, tx, text, one.words === null ? { ...one, unread: nothing } : { ...one, triedSince: nothing });
    return;
  }
  const { engine, version } = read.producer;
  if (detail.engine === undefined && engine !== null && version !== null)
    putRequestDetail(tx, document, { ...detail, engine: { engine, version } });
  if (one.unit !== null) dropUnits(state, tx, document, [one.unit]);
  const [seq, at] = one.order;
  const producer = read.producer;
  const [unit] = landUnits(state, tx, text, [
    {
      order: [seq, 1, at],
      kind: "picture-words",
      place: one.place,
      text: read.text,
      lead: "",
      words: countWords(read.text),
      hidden: one.hidden,
      level: null,
      cell: null,
      anchor: one.anchor,
      lineRows: null,
      producers: [producer],
      machineRead: true,
    },
  ]);
  if (unit === undefined) throw new TypeError("acquisition: a picture's words landed as no unit");
  putLines(tx, text, { picture: one.picture }, read.lines);
  const wordsTry = addPictureTry(tx, document, one.picture, {
    asked,
    ended,
    producer,
    gave: { gave: "words", chain: read.chain, digest: sha256(read.text) },
  });
  const words = { producer, chain: read.chain, partlyLegible: read.partlyLegible, digestChecked, asked };
  settlePicture(state, tx, text, { ...one, unit, words, wordsTry, unread: null, triedSince: null });
  judgeComplete(state, tx, document);
  partsAfterPicture(state, tx, document, one.picture);
  const reading = { reading: text.reading, chain };
  state.listener?.(tx, {
    document,
    capture: text.row.capture,
    before: reading,
    now: reading,
    pages: [],
    pictures: [{ place: one.place, before: one.words?.chain ?? null, now: read.chain }],
  });
}
type Read =
  | Extract<PictureRead, { readonly ok: true }>
  | {
      readonly ok: false;
      readonly why: C.PictureUnread;
      readonly refusal: ForeignCode | null;
      readonly producer: Extract<PictureRead, { readonly ok: false }>["producer"];
    };
function readBy(given: Given, chain: Chain | null, first: NonNullable<RequestRow["detail"]["engine"]> | null): Read {
  if (given === "no_worker") return { ok: false, why: "no-ocr-worker", refusal: null, producer: null };
  const head: Step | undefined = chain?.[0];
  const read = readPicture(given, {
    engine: first === null ? null : { name: first.engine, version: first.version },
    confidenceFloor: null,
    conversion: head?.step === "convert" ? head : null,
  });
  if (read.ok) return read;
  return { ok: false, why: read.unread, refusal: read.refusal as ForeignCode | null, producer: read.producer };
}

/** Goes on to the request's next picture, or ends it with its last. */
function moveOn(state: State, tx: Transaction, ctx: CallContext, held: Held, now: Request, settled: number): void {
  if (now.waiting.length > settled) goOn(state, tx, held);
  else endRequest(state, tx, ctx, held, now);
}
/** Ends a request, its reading unchanged. That it failed is told only where every picture did, and none was read or
 *  found to hold nothing. */
function endRequest(state: State, tx: Transaction, ctx: CallContext, held: Held, { request, text }: Request): void {
  const { document } = held;
  const items = requestItems(state, document);
  const picturesRead = items.filter(({ gave }) => gave === true).length;
  const stood = { reading: text.reading, chain: chainOf(state, document, text.reading) };
  const why = picturesRead > 0 ? null : failedBy(state, text, items);
  dropRequest(tx, document);
  // Before the ending is told, which wakes the document's rows, and would have this one done once more.
  finish(state, tx, held);
  textEnded(state, tx, ctx, {
    document,
    what: "pictures",
    began: request.asked.at,
    asked: request.asked,
    before: stood,
    now: stood,
    pages: [],
    counts: null,
    picturesRead,
    why,
    bound: request.detail.isSpent === true ? { bound: "step_tries", limit: STEP_TRIES } : null,
  });
}
function failedBy(state: State, text: HeldText, items: readonly RequestItem[]): Ending["why"] {
  let code: string | null = null;
  for (const { picture } of items) {
    const one = pictureNamed(state, text, picture ?? "");
    const last = one?.triedSince ?? one?.unread ?? null;
    if (last !== null && last.why !== "worker-failed" && last.why !== "no-ocr-worker") return null;
    code ??= last?.refusal ?? null;
  }
  if (code === ENDED_BY_PLATFORM) return { why: "reader-ended" };
  return { why: "reader-failed", code: code ?? "worker-absent" };
}
