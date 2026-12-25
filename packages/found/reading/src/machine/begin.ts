// A reading's first state: what it is told, and what it takes from an earlier reading of the same capture.

import { glyphs } from "@civicsmith/found-recognisers";
import { convertedChain, layerChain } from "@civicsmith/found-text-chain";
import type {
  BeginRefusal,
  HeldPage,
  HeldReading,
  LadderPage,
  PageProducer,
  ReadingInput,
  ReadingState,
} from "../../contract.ts";
import { composeChain } from "../rules/chain.ts";
import { givesOwnText, picturePages, picturesUnlisted } from "../rules/tiers.ts";
import { isUndecoded, layerPartsOf, placed } from "./account.ts";
import { inAskOrder, openPicture, pictureMark, roomFor } from "./pictures.ts";
import { digestIn, noFacts } from "./settle.ts";
import {
  type OpenPicture,
  type PageLine,
  type Reading,
  type StoredChain,
  stateOf,
  storedChain,
  type Way,
} from "./state.ts";

const isPage = (page: unknown): page is number => Number.isSafeInteger(page) && (page as number) >= 0;

/** Whether an engine or a model read the page's picture. */
const isTranscribed = (page: HeldPage): boolean =>
  page.glyphs > 0 && page.producers.some(({ tier }) => tier === 3 || tier === 4);

/** Why the conversion cannot head this reading's chain, or `null` where it can. */
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
function conversionRefused({ conversion, purpose }: ReadingInput): BeginRefusal | null {
  if (conversion === null) return null;
  const layer = layerChain({});
  if (!layer.ok) throw new Error(`a text layer's chain is refused: ${layer.code}`);
  const alone = convertedChain(conversion, layer.chain);
  if (!alone.ok) {
    if (alone.code === "chain_empty" || alone.code === "chain_collapsed")
      throw new Error(`a converted chain is refused: ${alone.code}`);
    return { ok: false, code: "conversion-refused", why: alone };
  }
  const { held } = purpose;
  if (held === null || held.chain === null) return null;
  const pages = held.pages.filter((page) => page.glyphs > 0).map((page) => page.page);
  const behind = composeChain([{ by: "held", chain: held.chain, pages }], conversion);
  return behind.ok ? null : { ok: false, code: "conversion-refused", why: behind.why };
}

/** A held reading's pages as the state keeps them, with the producers and the part of the chain they stand under. */
function linesOf(held: HeldReading): Pick<Reading, "producers" | "ways"> & { readonly lines: readonly PageLine[] } {
  const ways: readonly Way[] = held.chain === null ? [] : [{ by: "held", chain: storedChain(held.chain) }];
  let producers: readonly PageProducer[] = [];
  const lines = held.pages.map((page): PageLine => {
    const by = page.producers.map((producer) => {
      const { list, at } = placed(producers, producer);
      producers = list;
      return at;
    });
    return {
      page: page.page,
      by,
      ways: page.glyphs > 0 ? ways.map((_, at) => at) : [],
      chars: page.chars,
      glyphs: page.glyphs,
      sha: page.textSha256,
      unread: page.unread,
      units: page.units,
      words: page.words,
      discarded: 0,
      pictures: page.unreadPictures,
      unlisted: picturesUnlisted({ undetermined: page.marks }),
      // The words a floor discarded from a page read earlier are in no record of it.
      gap: isTranscribed(page) || page.marks.some(isUndecoded),
      noPdfWorker: page.noPdfWorker === true,
    };
  });
  return { lines, producers, ways };
}

/** A held page as a picture to be read, or `null` where it is none: it is one while its marks say so, and one an engine
 *  or a model read, whose marks no longer do, still is. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
function pictureOf(page: HeldPage, own: string): LadderPage | null {
  const as: LadderPage = { page: page.page, text: own, undetermined: page.marks };
  if (picturePages([as]).length === 1) return as;
  return isTranscribed(page) ? { ...as, undetermined: [...as.undetermined, pictureMark(page.page)] } : null;
}

/** Whether a page to be read from its picture has a text layer too, a page number whose text the caller holds. */
const hasOwnText = (page: HeldPage): boolean =>
  page.glyphs > 0 && page.producers.some(({ tier }) => tier === null || tier < 3);

/** The figure told that is none, or `null`. One that JSON cannot hold would be another in a stored state. */
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
function figureRefused({ size, confidenceFloor: floor }: ReadingInput): BeginRefusal | null {
  if (!Number.isSafeInteger(size) || size < 0) return { ok: false, code: "figure-refused", figure: "size" };
  return floor === null || (floor >= 0 && floor <= 1)
    ? null
    : { ok: false, code: "figure-refused", figure: "confidence-floor" };
}

/** The held digest, where it stands if this reading gives a recognizer nothing: it was made over text that is all kept.
 *  A reading of some pages keeps every text it does not replace. */
// canon:7kjcr1 — Reading provenance
function digestHeld({ read, held }: ReadingInput["purpose"]): Reading["heldDigest"] {
  if (held === null || held.provenance === null || held.provenance.textSha256 === null) return null;
  const kept =
    read !== "whole" || held.pages.every((page) => page.glyphs === 0 || !givesOwnText(page) || isTranscribed(page));
  return kept ? digestIn(held.provenance) : null;
}

export function beginReading(input: ReadingInput): { readonly ok: true; readonly state: ReadingState } | BeginRefusal {
  const { purpose, first, ...told } = input;
  const refused = figureRefused(input) ?? conversionRefused(input);
  if (refused !== null) return refused;
  const base: Reading = {
    told: { ...told, first: [...new Set(first ?? [])].filter(isPage) },
    purpose: purpose.read,
    at: { at: "format" },
    landing: null,
    n: 0,
    first: null,
    document: null,
    facts: null,
    totals: null,
    pageCount: null,
    asked: 0,
    noted: [],
    lost: null,
    layerMaker: null,
    beside: null,
    pages: [],
    kept: [],
    producers: [],
    ways: [],
    pictures: [],
    engine: null,
    calibrations: [],
    digested: null,
    heldDigest: digestHeld(purpose),
    tally: { written: 0, skipped: 0, owed: 0, failed: 0, words: 0 },
  };
  if (purpose.read === "whole") {
    const facts = noFacts(null);
    if (purpose.held === null) return { ok: true, state: stateOf({ ...base, facts }) };
    const { lines, producers, ways } = linesOf(purpose.held);
    const transcribed = new Set(purpose.held.pages.filter(isTranscribed).map((page) => page.page));
    const kept = ways.length === 0 ? [] : lines.filter((line) => transcribed.has(line.page));
    return { ok: true, state: stateOf({ ...base, facts, kept, producers, ways }) };
  }
  if (purpose.read === "ocr-pages" && !told.workers.ocr) return { ok: false, code: "no-ocr-worker" };
  return beginPages(base, purpose.pages, purpose.held);
}

/** A reading of some pages of a held one: every page stands as held until it is read. */
function beginPages(
  base: Reading,
  asked: readonly number[],
  held: HeldReading,
): { readonly ok: true; readonly state: ReadingState } | BeginRefusal {
  const { lines, producers, ways } = linesOf(held);
  const chain: StoredChain | null = held.chain === null ? null : storedChain(held.chain);
  const records = new Map(held.pages.map((page) => [page.page, page]));
  const texts = new Map(held.texts.map(({ page, text }) => [page, text]));
  const layerOf = chain === null ? null : layerPartsOf(chain);
  const placesOf = new Map<number, number>();
  const room = roomFor([]);
  let all = ways;
  const pictures: OpenPicture[] = [];
  const pages = [...new Set(asked)];
  if (pages.length === 0) return { ok: false, code: "no-page-asked" };
  for (const page of pages) {
    const record = records.get(page);
    if (record === undefined) return { ok: false, code: "no-such-page", page };
    const own = hasOwnText(record) ? (texts.get(page) ?? "") : "";
    // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
    const read = isTranscribed(record) && record.unread === null && base.purpose === "transcribe-pages";
    const picture = read ? null : pictureOf(record, own);
    if (picture === null) return { ok: false, code: "page-not-a-picture", page };
    if (hasOwnText(record) && glyphs(own) === 0) return { ok: false, code: "page-number-not-given", page };
    // The page number stays under the part of the chain that read it, and no longer under the picture's.
    const layer = layerOf === null || own === "" ? null : layerOf(page);
    let of: readonly number[] = [];
    if (layer !== null) {
      const known = placesOf.get(layer.at);
      const { list, at } =
        known === undefined ? placed<Way>(all, { by: "held-layer", chain: layer.chain }) : { list: all, at: known };
      placesOf.set(layer.at, at);
      all = list;
      of = [at];
    }
    const by = own === "" ? [] : record.producers.filter(({ tier }) => tier === null || tier < 3);
    pictures.push({
      ...openPicture(picture, record.pictures, room),
      by: by.map((producer) => placed(producers, producer).at),
      ways: of,
      tried: [],
      standing: isTranscribed(record) || base.purpose === "transcribe-pages",
    });
  }
  const byOcr = base.purpose === "ocr-pages";
  return {
    ok: true,
    state: stateOf({
      ...base,
      at: { at: byOcr ? "pictures" : "transcriber" },
      pages: lines,
      producers,
      ways: all,
      pictures: byOcr ? inAskOrder(base, pictures) : pictures,
      asked: pages.length,
    }),
  };
}
