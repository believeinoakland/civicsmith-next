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
  PageUnread,
  StepFailed,
  TranscriberAnswer,
} from "../../contract.ts";
import { composeChain } from "../rules/chain.ts";
import { ocrText } from "../rules/ocr.ts";
import { pageRecord } from "../rules/provenance.ts";
import { mergePictures } from "../rules/tiers.ts";
import { pageUnits } from "../rules/units.ts";
import { conversionOf, isUndecoded, placed, producersAt, withLines } from "./account.ts";
import { landed } from "./settle.ts";
import {
  fewMarks,
  type OpenPicture,
  type PageLine,
  type Reading,
  type ReadPicture,
  type Way,
  weaker,
} from "./state.ts";
import { nextPicture, nextPictures } from "./step.ts";

/** The mark of a page that is a picture and shows no text, as `found/formats-pdf` writes it. */
export const pictureMark = (page: number): Marker => ({
  page,
  reason: "no-text-layer",
  font: null,
  codes: "",
  count: 0,
});

/** Whether a page has no text and nothing undecoded, and a picture is marked on it. */
export const isBarePicture = ({ text, undetermined }: LadderPage): boolean =>
  glyphs(text) === 0 &&
  !undetermined.some(isUndecoded) &&
  undetermined.some((mark) => mark.reason !== "word-gap-undetermined");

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

/** Takes the rectangles' room, or says there is none. */
function fits(room: Room, regions: readonly Rect[]): boolean {
  if (regions.length > room.rects) return false;
  const chars = JSON.stringify(regions).length;
  if (chars > room.chars) return false;
  room.rects -= regions.length;
  room.chars -= chars;
  return true;
}

/** The room beside the pictures held. */
export function roomFor(held: readonly OpenPicture[]): Room {
  const room = { rects: RECTS_MAX, chars: RECTS_MAX * RECT_CHARS };
  for (const { regions } of held) if (regions !== null) fits(room, regions);
  return room;
}

/** A picture to be read, as the state keeps it. The rectangles of one document's pictures are kept while there is room,
 *  which they take; past it they are stated as not listed. */
export const openPicture = (
  page: LadderPage,
  regions: readonly Rect[] | null,
  room: Room,
): Pick<OpenPicture, "page" | "text" | "undetermined" | "regions"> => ({
  page: page.page,
  text: pageNumber(page.text),
  undetermined: fewMarks(page.undetermined),
  regions: regions !== null && fits(room, regions) ? regions : null,
});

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
  const { page, producers, unread, refusal = null, regions, legibility = null, noPdfWorker = false } = given;
  const made = await pageRecord({ page, producers, unread, refusal, pictures: regions, legibility });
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

/** The page of a picture that was not read, landed with why. A page whose held reading stands is landed as kept. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
async function notRead(
  reading: Reading,
  picture: OpenPicture,
  unread: PageUnread,
  refusal: string | null,
  more: { readonly legibility?: ReadPicture["legibility"]; readonly discarded?: number; readonly gap?: boolean } = {},
): Promise<Reading> {
  const left = without({ ...reading, at: { at: "pictures" } }, new Set([picture.page]));
  if (picture.standing) return landed(left, { units: [], kept: [picture.page] });
  const { page, text, undetermined, regions, by, ways } = picture;
  const read = await readPage({
    page: { page, text, undetermined },
    producers: producersAt(reading.producers, by),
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

const refusedAs: { readonly [R in OcrWorkerRefused["refused"]]: PageUnread } = {
  "not-legible": "not-legible",
  "nothing-read": "nothing-read",
  "page-refused": "refused",
};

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
      return notRead(reading, picture, refusedAs[answer.refused], answer.code, { legibility: answer.legibility });
    if (answer.again) return reading;
    return notRead(reading, picture, answer.ended ? "reader-ended" : "worker-failed", answer.code);
  }
  if (answer.page !== picture.page) return notRead(reading, picture, "worker-failed", "page-not-asked");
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
  if (!named.ok) return notRead(reading, picture, "worker-failed", named.why.code);
  const engine = reading.engine ?? { name, version };
  const told = { ...reading, engine };
  if (engine.name !== name || engine.version !== version) return notRead(told, picture, "engine-differs", null);
  // A line of another page is not this page's text; one that names no page at all is counted with the unanchored.
  const own = answer.lines.filter(({ source }) => source?.page === picture.page || !Number.isInteger(source?.page));
  const { lines, text, unreadWords, unanchored, empty } = ocrText(own, reading.told.confidenceFloor);
  const gap = unanchored > 0;
  const { legibility } = answer;
  if (empty)
    return notRead(told, picture, unreadWords > 0 ? "below-floor" : "nothing-read", null, {
      legibility,
      discarded: unreadWords,
      gap,
    });
  const read: ReadPicture = {
    page: picture.page,
    text,
    lines,
    discarded: unreadWords,
    gap,
    legibility,
    producer: { tier: 3, program: "ocr-worker", build: answer.build, engine: name, version },
    way,
  };
  return told.calibration === null ? { ...told, at: { at: "calibration", read } } : landPicture(told, picture, read);
}

/** The page as its engine read it, under the engine's calibration where it has one. */
// canon:8yraw6 — Calibration
async function landPicture(reading: Reading, picture: OpenPicture, read: ReadPicture): Promise<Reading> {
  const live = reading.calibration?.answer ?? null;
  const measured: ReadPicture["way"] =
    live === null
      ? read.way
      : {
          ...read.way,
          // canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
          cap: weaker(live.letter, conversionOf(reading)?.cap ?? null),
          measuredBy: live.measuredBy,
          calibration: live.id,
        };
  const got = await filled(reading, picture, { ...read, way: measured });
  if (got === null) return notRead(reading, picture, "nothing-read", null, { legibility: read.legibility });
  const left = without({ ...got.reading, at: { at: "pictures" } }, new Set([picture.page]));
  return landed(left, {
    units: got.read.units,
    pages: [got.read.record],
    lines: read.lines,
  });
}

export async function takeCalibration(
  reading: Reading,
  read: ReadPicture,
  answer: CalibrationAnswer | StepFailed,
): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  const calibration = answer.ok ? answer.calibration : null;
  // One that cannot stand in a chain, naming no id or a letter that is none, is none.
  const live = calibration && {
    cap: calibration.letter,
    measuredBy: calibration.measuredBy,
    calibration: calibration.id,
  };
  const stands = live !== null && composeChain([{ ...read.way, ...live, pages: [read.page] }], null).ok;
  return landPicture({ ...reading, calibration: { answer: stands ? calibration : null } }, current(reading), read);
}

// ---- a model ----

// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
export async function takeTranscript(reading: Reading, answer: TranscriberAnswer | StepFailed): Promise<Reading> {
  if (!answer.ok && answer.again) return reading;
  const asked = nextPictures(reading);
  let next = without(reading, new Set(asked.map((picture) => picture.page)));
  const reads: PageRead[] = [];
  const kept: number[] = [];
  const way: Way | null = answer.ok ? { by: "model", model: answer.model, version: answer.version } : null;
  const named = way !== null && composeChain([{ ...way, pages: [0] }], null).ok;
  const texts = new Map(answer.ok && named ? answer.pages.map(({ page, text }) => [page, text]) : []);
  for (const picture of asked) {
    const text = texts.get(picture.page);
    const got =
      text === undefined || way === null || !answer.ok
        ? null
        : await filled(next, picture, {
            text,
            way,
            producer: {
              tier: 4,
              program: "transcriber",
              build: null,
              engine: answer.model,
              version: answer.version,
            },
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
  });
}
