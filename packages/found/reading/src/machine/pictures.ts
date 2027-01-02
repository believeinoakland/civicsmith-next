// Pages that are pictures, read by the OCR worker one at a time or by a model a few at a time. What is read fills the
// page through the ladder's own merge; what is not leaves the page as it stood, with why.

import type { Marker } from "@civicsmith/found-formats-pdf";
import type { Rect } from "@civicsmith/found-passages";
import { glyphs } from "@civicsmith/found-recognisers";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CalibrationAnswer,
  LadderPage,
  OcrWorkerAnswer,
  OcrWorkerRefused,
  PageProducer,
  PageRecord,
  PageStood,
  PageUnread,
  StepFailed,
  TranscriberAnswer,
} from "../../contract.ts";
import { composeChain } from "../rules/chain.ts";
import { linesOnPage, type PlacedAt } from "../rules/line-places.ts";
import { ocrText } from "../rules/ocr.ts";
import { ocrProducer, refusedAs } from "../rules/picture.ts";
import { answeredBy, pageRecord } from "../rules/provenance.ts";
import { isUndecoded, mergePictures, picturesUnlisted } from "../rules/tiers.ts";
import { pageUnits } from "../rules/units.ts";
import { conversionOf, placed, producersAt, withLines } from "./account.ts";
import { landed, unreadBy } from "./settle.ts";
import {
  fewMarks,
  type OpenPicture,
  type PageLine,
  type Reading,
  type ReadPicture,
  type ReadTranscript,
  type Way,
  weaker,
} from "./state.ts";
import { namedBy, nextPicture, nextPictures } from "./step.ts";

/** The mark of a page that is a picture and shows no text, as `found/formats-pdf` writes it. */
export const pictureMark = (page: number): Marker => ({
  page,
  reason: "no-text-layer",
  font: null,
  codes: "",
  count: 0,
});

const OWN_TEXT_MAX = 64;

/** A page number as the state keeps it. A text of so few glyphs may still be long, of white space and characters that
 *  no decode gave; then only its glyphs are kept, a space between them where anything stood. */
const pageNumber = (text: string): string =>
  text.length <= OWN_TEXT_MAX ? text : text.replace(/[\s\u0000\ufffd]+/gu, " ").trim();

/** What is left for the rectangles of a document's pictures in the state: how many, and how many characters they take
 *  there. */
interface Room {
  rects: number;
  chars: number;
}

/** The characters a rectangle takes in the state where a document has as many as may be kept; one alone may take more. */
const RECT_CHARS = 16;

const RECTS_MAX = readBounds.pdf.image_placements.standard;

/** Takes the room of a page's rectangles, or of where its one picture stands, or says there is none. */
function fits(room: Room, regions: readonly Rect[] | PlacedAt, count = regions.length): boolean {
  if (count > room.rects) return false;
  const chars = JSON.stringify(regions).length;
  if (chars > room.chars) return false;
  room.rects -= count;
  room.chars -= chars;
  return true;
}

/** The room beside the pictures held. */
export function roomFor(held: readonly OpenPicture[]): Room {
  const room = { rects: RECTS_MAX, chars: RECTS_MAX * RECT_CHARS };
  for (const { regions, placed } of held) {
    if (regions !== null) fits(room, regions);
    if (placed !== null) fits(room, placed, 0);
  }
  return room;
}

/** A picture to be read, as the state keeps it. The rectangles of one document's pictures are kept while there is room,
 *  which they take; past it they are stated as not listed, and where a page's one picture stands isn't kept. Beside text
 *  of the page's own, decoded or not, it isn't either: a rectangle around lines of the picture would show that text, and
 *  not tell it. */
export const openPicture = (
  page: LadderPage,
  regions: readonly Rect[] | null,
  room: Room,
): Pick<OpenPicture, "page" | "text" | "undetermined" | "regions" | "placed"> => {
  const isKept = regions !== null && fits(room, regions);
  const isAlone = glyphs(page.text) === 0 && page.undetermined.every(({ count }) => count === 0);
  const placed: PlacedAt | null = isKept && isAlone && page.picture ? [page.picture.matrix, page.picture.seen] : null;
  return {
    page: page.page,
    text: pageNumber(page.text),
    undetermined: fewMarks(page.undetermined),
    regions: isKept ? regions : null,
    placed: placed !== null && fits(room, placed, 0) ? placed : null,
  };
};

/** Pictures in the order the OCR worker is asked for them: those told to be first in their order, then as they are. */
export function inAskOrder({ told }: Pick<Reading, "told">, pictures: readonly OpenPicture[]): readonly OpenPicture[] {
  if (told.first.length === 0) return pictures;
  const ranks = new Map(told.first.map((page, rank) => [page, rank]));
  const rank = ({ page }: OpenPicture): number => ranks.get(page) ?? told.first.length;
  return [...pictures].sort((a, b) => rank(a) - rank(b));
}

// ---- what a page becomes ----

/** What was read of a page: a line for the state, its record, and its units. */
export interface PageRead {
  readonly line: PageLine;
  readonly record: PageRecord;
  readonly units: ReturnType<typeof pageUnits>;
}

/** Makes a page's record, units and line from its text. */
export async function readPage(given: {
  readonly page: LadderPage;
  readonly producers: readonly PageProducer[];
  readonly triedBy: readonly PageProducer[];
  readonly by: readonly number[];
  readonly ways: readonly number[];
  readonly unread: PageUnread | null;
  readonly refusal?: string | null;
  readonly regions: readonly Rect[] | null;
  readonly legibility?: { readonly words: number; readonly read: number } | null;
  readonly discarded?: number;
  readonly gap?: boolean;
  readonly noPdfWorker?: boolean;
}): Promise<PageRead> {
  const { page, producers, triedBy, unread, refusal = null, regions, legibility = null, noPdfWorker = false } = given;
  const made = await pageRecord({ page, producers, triedBy, unread, refusal, pictures: regions, legibility });
  const record: PageRecord = noPdfWorker ? { ...made, noPdfWorker } : made;
  const units = pageUnits([page]);
  const holds = record.glyphs > 0;
  return {
    record,
    units,
    line: {
      page: page.page,
      by: holds ? given.by : [],
      ways: holds ? given.ways : [],
      chars: record.chars,
      glyphs: record.glyphs,
      sha: record.textSha256,
      unread,
      units: units.length,
      words: units.reduce((n, unit) => n + unit.words, 0),
      discarded: given.discarded ?? 0,
      pictures: record.unreadPictures,
      unlisted: picturesUnlisted(page),
      gap: (given.gap ?? false) || (holds && page.undetermined.some(isUndecoded)),
      noPdfWorker,
    },
  };
}

const without = (reading: Reading, pages: ReadonlySet<number>): Reading => ({
  ...reading,
  pictures: reading.pictures.filter((picture) => !pages.has(picture.page)),
});

/** What a picture's reading gave its page. */
type Given = Pick<ReadPicture, "text" | "producer" | "discarded" | "gap" | "legibility"> & { readonly way: Way };

/** A picture's page with the text read from it: the state with its producer and its part of the chain, and the page.
 *  `null` where the ladder's merge does not take the text. */
async function filled(
  reading: Reading,
  picture: OpenPicture,
  { text, producer, way, discarded, gap, legibility }: Given,
): Promise<{ readonly reading: Reading; readonly read: PageRead } | null> {
  const merged = mergePictures([picture], [{ page: picture.page, text }], [picture.page]);
  const [page] = merged.pages;
  if (page === undefined || merged.filled.length === 0) return null;
  const producers = placed(reading.producers, producer);
  const ways = placed(reading.ways, way);
  const by = [...new Set([...picture.by, producers.at])];
  const read = await readPage({
    page: { page: page.page, text: page.text, undetermined: page.undetermined },
    producers: producersAt(producers.list, by),
    triedBy: producersAt(producers.list, [...picture.tried, producers.at]),
    by,
    ways: [...new Set([...picture.ways, ways.at])],
    unread: null,
    regions: picture.regions,
    legibility,
    discarded,
    gap,
  });
  return {
    reading: {
      ...reading,
      producers: producers.list,
      ways: ways.list,
      pages: withLines(reading.pages, [read.line]),
    },
    read,
  };
}

/** The page of a picture that was not read, landed with why and who answered for it, `null` where nobody did. A page whose
 *  held reading stands is landed as kept. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
async function notRead(
  reading: Reading,
  picture: OpenPicture,
  unread: PageUnread,
  refusal: string | null,
  answered: PageProducer | null,
  more: { readonly legibility?: ReadPicture["legibility"]; readonly discarded?: number; readonly gap?: boolean } = {},
): Promise<Reading> {
  const { list: known, at } =
    answered === null ? { list: reading.producers, at: null } : placed(reading.producers, answered);
  const triedBy = producersAt(known, at === null ? picture.tried : [...picture.tried, at]);
  const left = without({ ...reading, producers: known, at: { at: "pictures" } }, new Set([picture.page]));
  if (picture.standing) {
    const stood: PageStood = { page: picture.page, unread, refusal, triedBy: answeredBy(triedBy) };
    return landed(left, { units: [], kept: [picture.page], stood: [stood] });
  }
  const { page, text, undetermined, regions, by, ways } = picture;
  const read = await readPage({
    page: { page, text, undetermined },
    producers: producersAt(reading.producers, by),
    triedBy,
    by,
    ways,
    unread,
    refusal,
    regions,
    ...more,
  });
  return landed({ ...left, pages: withLines(left.pages, [read.line]) }, { units: read.units, pages: [read.record] });
}

// ---- the OCR worker ----

const current = (reading: Reading): OpenPicture => {
  const picture = nextPicture(reading);
  if (picture === undefined) throw new Error("an answer to no picture");
  return picture;
};

export async function takeOcr(
  reading: Reading,
  answer: OcrWorkerAnswer | OcrWorkerRefused | StepFailed,
): Promise<Reading> {
  const picture = current(reading);
  if (!answer.ok) {
    if ("refused" in answer)
      return notRead(reading, picture, refusedAs[answer.refused], answer.code, ocrProducer(answer), {
        legibility: answer.legibility,
      });
    if (answer.again) return reading;
    return notRead(reading, picture, unreadBy(answer, "worker-failed"), answer.code, null);
  }
  if (answer.page !== picture.page) return notRead(reading, picture, "worker-failed", "page-not-asked", null);
  // An answer from outside may lack what its type promises.
  // canon:z4kz1j — Product packages are written in strict TypeScript
  const { name, version }: OcrWorkerAnswer["engine"] = answer.engine ?? { name: "", version: "" };
  const way: ReadPicture["way"] = {
    by: "ocr",
    engine: name,
    version,
    // canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
    cap: weaker(answer.cap, conversionOf(reading)?.cap ?? null),
    measuredBy: answer.measuredBy,
    calibration: null,
  };
  // An engine that does not say which it is is not believed, whatever it read.
  // canon:e9kdw0 — A chain, never a token
  const named = composeChain([{ ...way, cap: answer.cap, pages: [picture.page] }], null);
  if (!named.ok) return notRead(reading, picture, "worker-failed", named.why.code, null);
  const producer = ocrProducer({ build: answer.build, engine: { name, version } });
  const engine = reading.engine ?? { name, version };
  const told = { ...reading, engine };
  if (engine.name !== name || engine.version !== version)
    return notRead(told, picture, "engine-differs", null, producer);
  // A line of another page is not this page's text; one that names no page at all is counted with the unanchored.
  const own = answer.lines.filter(({ source }) => source?.page === picture.page || !Number.isInteger(source?.page));
  const { lines, text, unreadWords, unanchored, empty } = ocrText(own, reading.told.confidenceFloor);
  const gap = unanchored > 0;
  const { legibility } = answer;
  if (empty)
    return notRead(told, picture, unreadWords > 0 ? "below-floor" : "nothing-read", null, producer, {
      legibility,
      discarded: unreadWords,
      gap,
    });
  const read: ReadPicture = {
    page: picture.page,
    text,
    // Where some of what was read isn't told, a rectangle around the lines that are may show it.
    lines: unreadWords > 0 || gap ? lines : linesOnPage(lines, answer.image, picture.placed),
    discarded: unreadWords,
    gap,
    legibility,
    producer,
    way,
  };
  return calibrated(told, read) ?? landPicture(told, picture, read);
}

/** The reading with the calibration of what read this still to be asked for, or `null` where it was asked for before. */
const calibrated = (reading: Reading, read: ReadPicture | ReadTranscript): Reading | null =>
  calibrationIn(reading, read.way) === undefined ? { ...reading, at: { at: "calibration", read } } : null;

/** The live calibration of the engine or model of this name and version: `null` for none, `undefined` until asked. */
const calibrationIn = (
  { calibrations }: Reading,
  way: ReadPicture["way"] | ReadTranscript["way"],
): CalibrationAnswer["calibration"] | undefined => {
  const { engine, version } = namedBy(way);
  return calibrations.find((of) => of.engine === engine && of.version === version)?.live;
};

/** The way with its live calibration's letter, who measured it and its id; as it states itself where it has none. */
// canon:8yraw6 — Calibration
function measured<W extends ReadPicture["way"] | ReadTranscript["way"]>(reading: Reading, way: W): W {
  const live = calibrationIn(reading, way) ?? null;
  if (live === null) return way;
  // canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
  const cap = weaker(live.letter, conversionOf(reading)?.cap ?? null);
  return Object.assign({}, way, { cap, measuredBy: live.measuredBy, calibration: live.id });
}

/** The page as its engine read it, under the engine's calibration where it has one. */
async function landPicture(reading: Reading, picture: OpenPicture, read: ReadPicture): Promise<Reading> {
  const got = await filled(reading, picture, { ...read, way: measured(reading, read.way) });
  if (got === null)
    return notRead(reading, picture, "nothing-read", null, read.producer, { legibility: read.legibility });
  const left = without({ ...got.reading, at: { at: "pictures" } }, new Set([picture.page]));
  return landed(left, {
    units: got.read.units,
    pages: [got.read.record],
    lines: read.lines,
  });
}

export async function takeCalibration(
  reading: Reading,
  read: ReadPicture | ReadTranscript,
  answer: CalibrationAnswer | StepFailed,
): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  const calibration = answer.ok ? answer.calibration : null;
  // One that cannot stand in a chain, naming no id or a letter that is none, is none.
  const given = calibration && {
    cap: calibration.letter,
    measuredBy: calibration.measuredBy,
    calibration: calibration.id,
  };
  const stands = given !== null && composeChain([{ ...read.way, ...given, pages: [0] }], null).ok;
  const live = { ...namedBy(read.way), live: stands ? calibration : null };
  const known: Reading = { ...reading, calibrations: [...reading.calibrations, live] };
  return "page" in read ? landPicture(known, current(known), read) : landTranscript(known, read);
}

// ---- a model ----

export async function takeTranscript(reading: Reading, answer: TranscriberAnswer | StepFailed): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  if (!answer.ok)
    return landTranscript(reading, { unread: unreadBy(answer, "worker-failed"), refusal: answer.code, triedBy: null });
  const { model, version } = answer;
  const way = { by: "model", model, version, cap: null, measuredBy: null, calibration: null } as const;
  // A model that does not say which it is is not believed, whatever it read.
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  const named = composeChain([{ ...way, pages: [0] }], null);
  if (!named.ok) return landTranscript(reading, { unread: "worker-failed", refusal: named.why.code, triedBy: null });
  const asked = new Set(nextPictures(reading).map(({ page }) => page));
  const pages = answer.pages.flatMap(({ page, text }) => (asked.has(page) && glyphs(text) > 0 ? [{ page, text }] : []));
  const read: ReadTranscript = { pages, way };
  return (pages.length === 0 ? null : calibrated(reading, read)) ?? landTranscript(reading, read);
}

/** The pages asked of a model: those it gave text of, under the model's calibration where it has one, and the others
 *  standing as they were, with why nothing was read of them now. */
// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
async function landTranscript(reading: Reading, given: ReadTranscript | Omit<PageStood, "page">): Promise<Reading> {
  const read = "way" in given ? given : null;
  const producer: PageProducer | null = read && {
    tier: 4,
    program: "transcriber",
    build: null,
    engine: read.way.model,
    version: read.way.version,
  };
  const why: Omit<PageStood, "page"> =
    "way" in given ? { unread: "nothing-read", refusal: null, triedBy: producer && [producer] } : given;
  const asked = nextPictures(reading);
  let next = without({ ...reading, at: { at: "transcriber" } }, new Set(asked.map((picture) => picture.page)));
  const reads: PageRead[] = [];
  const kept: number[] = [];
  const way = read && measured(reading, read.way);
  const texts = new Map(read?.pages.map(({ page, text }) => [page, text]));
  for (const picture of asked) {
    const text = texts.get(picture.page);
    const got =
      text === undefined || way === null || producer === null
        ? null
        : await filled(next, picture, {
            text,
            way,
            producer,
            discarded: 0,
            gap: false,
            legibility: null,
          });
    if (got === null) kept.push(picture.page);
    else {
      next = got.reading;
      reads.push(got.read);
    }
  }
  return landed(next, {
    units: reads.flatMap((read) => read.units),
    pages: reads.map((read) => read.record),
    kept,
    stood: kept.map((page) => ({ page, ...why })),
  });
}
