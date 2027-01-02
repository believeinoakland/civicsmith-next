// A reading in progress as plain data, and its form in storage. Everything a step or an answer needs is here, and
// nothing that JSON cannot hold: a chain is kept as its stored steps, a map as its entries. The contract's own shapes
// are made from it when a step is given out.

import {
  type Detection,
  type DocumentFormat,
  type DocumentHead,
  type DocumentProperties,
  type DocumentRefusal,
  type DocumentTotals,
  type StructureCursor,
  type Unit,
  type UnitsCursor,
  type Unread,
  unitKinds,
} from "@civicsmith/found-formats";
import { crc32, type Sha256Hex } from "@civicsmith/found-formats-container";
import type { Marker, Note, Producer } from "@civicsmith/found-formats-pdf";
import type { DocumentFacts, Rect } from "@civicsmith/found-passages";
import { type CapLetter, type Chain, canonicalChain, readChain } from "@civicsmith/found-text-chain";
import type {
  CalibrationAnswer,
  Classifiable,
  Counters,
  FinishedReading,
  LadderPage,
  OcrLine,
  PageProducer,
  PageRecord,
  PageStood,
  PageUnread,
  ReadActive,
  ReadingInput,
  ReadingProvenance,
  ReadingPurpose,
  ReadingState,
  ReadLink,
  ReadPart,
  StateRefused,
  StructureRead,
  Tier,
} from "../../contract.ts";
import type { PlacedAt } from "../rules/line-places.ts";
import { givesOwnText, isLaidOn } from "../rules/tiers.ts";

// ---- what the state holds ----

/** A chain as its stored steps. */
export type StoredChain = readonly unknown[];

/** A page as the finished reading needs it: what its record says that is counted, and what its units come to. */
export interface PageLine {
  readonly page: number;
  /** Its producers and the parts of the chain it is in, as places in the state's lists. */
  readonly by: readonly number[];
  readonly ways: readonly number[];
  readonly chars: number;
  readonly glyphs: number;
  readonly sha: Sha256Hex | null;
  readonly unread: PageUnread | null;
  readonly units: number;
  readonly words: number;
  /** The words an engine read there and the floor discarded. */
  readonly discarded: number;
  /** The pictures that stand unread beside its text, and whether its pictures could not be listed. */
  readonly pictures: number;
  readonly unlisted: boolean;
  /** Text is missing from it that nobody can count. */
  readonly gap: boolean;
  /** It needed the PDF worker and none is installed. */
  readonly noPdfWorker: boolean;
}

/** One way pages were read, as a part of the chain without its pages. */
export type Way =
  | { readonly by: "layer"; readonly tier: 1 | 2 }
  | Omit<Extract<ReadPart, { readonly by: "ocr" }>, "pages">
  | Omit<Extract<ReadPart, { readonly by: "model" }>, "pages">
  | { readonly by: "held-layer" | "held"; readonly chain: StoredChain };

/** A picture still to be read: its page's own text, which is at most a page number, with the producers and parts of
 *  that text, the page's marks and its pictures; and who this reading asked for the page before, and answered, as places
 *  in the state's list; and where its one picture stands, where that is known and the page has no text of its own.
 *  `standing` says the page has a held reading, which stands where this one fails. */
export interface OpenPicture extends Omit<LadderPage, "lines" | "picture"> {
  readonly regions: readonly Rect[] | null;
  readonly placed: PlacedAt | null;
  readonly by: readonly number[];
  readonly ways: readonly number[];
  readonly tried: readonly number[];
  readonly standing: boolean;
}

/** A range of pages in hand: each page as tier 1 read it, with its pictures' rectangles (`null` where they could not be
 *  listed), and what its reader noted,
 *  save of the first range, whose notes are the document's. */
export interface Hand {
  readonly notes: readonly Note[];
  readonly pages: readonly LadderPage[];
  readonly regions: readonly (readonly Rect[] | null)[] | null;
}

/** What a model gave of the pages asked of it, waiting for the model's calibration: each page's text, a blank one left
 *  out. */
export interface ReadTranscript {
  readonly pages: readonly { readonly page: number; readonly text: string }[];
  readonly way: Extract<Way, { readonly by: "model" }>;
}

/** A page an engine read, waiting for its engine's calibration. */
export interface ReadPicture {
  readonly page: number;
  readonly text: string;
  readonly lines: readonly OcrLine[];
  readonly discarded: number;
  readonly gap: boolean;
  readonly legibility: { readonly words: number; readonly read: number } | null;
  readonly producer: PageProducer;
  readonly way: Extract<Way, { readonly by: "ocr" }>;
}

/** Where a range of pages stands: its first page, how many are asked for, and the end of a range that failed, inside
 *  which the asking goes by halves; and whether the range's notes were given with the document's facts. */
export interface RangeAt {
  readonly from: number;
  readonly count: number;
  readonly failing: number | null;
  readonly noted: boolean;
}

/** Where the reading stands: the step it is at, once nothing waits to be stored. */
export type At =
  | { readonly at: "format" }
  /** `beside` is where what the document holds beside its text goes on, once its text is read. */
  | {
      readonly at: "piece";
      readonly cursor: UnitsCursor | null;
      readonly through: number;
      readonly started: boolean;
      readonly beside: StructureCursor | null;
    }
  /** `total` is what the document's pieces were counted in. */
  | { readonly at: "structure"; readonly cursor: StructureCursor | null; readonly total: number }
  | ({ readonly at: "pages" } & RangeAt)
  /** `hand` is `null` for an encrypted document, of which only the PDF worker reads anything. */
  | ({ readonly at: "pdf-worker"; readonly hand: Hand | null } & RangeAt)
  | { readonly at: "pictures" }
  | { readonly at: "calibration"; readonly read: ReadPicture | ReadTranscript }
  | { readonly at: "transcriber" }
  | { readonly at: "finished"; readonly finished: StoredFinished };

/** A document's facts, its maps as their entries, and each page box once with the pages it is the box of. */
export type StoredFacts = Omit<DocumentFacts, "pageBoxes" | "shapes" | "sheets" | "pageImages"> & {
  readonly pageBoxes: readonly (readonly [Rect, readonly number[]])[] | null;
  readonly shapes: readonly (readonly [number, number])[] | null;
  readonly sheets:
    | readonly (readonly [
        string,
        NonNullable<DocumentFacts["sheets"]> extends ReadonlyMap<string, infer S> ? S : never,
      ])[]
    | null;
  readonly pageImages: readonly (readonly [number, readonly Rect[]])[] | null;
};

/** What the first piece says of the document, waiting for that piece. */
export interface StoredFirst {
  readonly detection: Extract<Detection, { readonly ok: true }>;
  readonly title: string | null;
  readonly head: DocumentHead | null;
  readonly pageCount: number | null;
  readonly notes: readonly Note[];
}

/** A piece of a document's structure, its facts as stored. */
export type StoredStructure = Omit<StructureRead, "end"> & {
  readonly end: (Omit<NonNullable<StructureRead["end"]>, "facts"> & { readonly facts: StoredFacts }) | null;
};

/** What a PDF holds beside its text: the items read that no piece has given yet, at most what one gives; what the file
 *  says of itself; the page from which on nothing was gathered; how many pages were looked through for links, and
 *  whether links may be missing all the same; whether the document whole was looked through, for the files attached to
 *  it and its active parts; and what of the pages before that one is still to be asked for again: their links from the
 *  first page with some left, of which so many are given, and of the whole's active parts and files the same. */
export interface PdfBeside {
  readonly links: readonly ReadLink[];
  readonly active: readonly ReadActive[];
  readonly unread: readonly Unread[];
  readonly properties: DocumentProperties | null;
  readonly through: number;
  readonly looked: number;
  readonly linksShort: boolean;
  readonly wholeSeen: boolean;
  readonly rest: {
    readonly links: { readonly page: number; readonly given: number } | null;
    readonly whole: { readonly active: number; readonly files: number } | null;
  };
}

/** A page, and the rectangle of each line of its own text that has a letter: its words are the page's unit's. */
export type LinesAt = readonly [page: number, places: readonly Rect[]];

/** A piece to store. `classify` says that its text is what a recognizer reads, and what of the document that is. */
export interface StoredPiece {
  readonly n: number;
  readonly units: readonly Unit[];
  readonly pages: readonly PageRecord[];
  readonly kept: readonly number[];
  readonly stood: readonly PageStood[];
  readonly lines: readonly OcrLine[];
  readonly places: readonly LinesAt[];
  readonly chain: StoredChain | null;
  readonly unread: readonly Unread[];
  readonly notes: readonly Note[];
  readonly structure: StoredStructure | DocumentRefusal | null;
  readonly counters: Counters;
  readonly progress: { readonly of: "pages" | "bytes"; readonly read: number; readonly total: number };
  readonly first: StoredFirst | null;
  readonly classify: { readonly scope: Classifiable["scope"] } | null;
}

/** A finished reading, its chain and facts as stored. */
export type StoredFinished = Omit<FinishedReading, "chain" | "facts"> & {
  readonly chain: StoredChain | null;
  readonly facts: StoredFacts | null;
};

/** What a reading's provenance says of the text a recognizer was given. */
export type Digested = Pick<ReadingProvenance, "textSha256" | "noDigest" | "chars" | "scope">;

/** A reading in progress. */
export interface Reading {
  readonly told: Omit<ReadingInput, "purpose" | "first"> & { readonly first: readonly number[] };
  readonly purpose: ReadingPurpose["read"];
  readonly at: At;
  /** The piece waiting to be stored, before anything else is asked. */
  readonly landing: StoredPiece | null;
  /** The number of the next piece. */
  readonly n: number;
  readonly first: StoredFirst | null;
  /** The document read by pieces: its format and its tier. */
  readonly document: { readonly format: DocumentFormat; readonly tier: Tier | null } | null;
  readonly facts: StoredFacts | null;
  readonly totals: DocumentTotals | null;
  readonly pageCount: number | null;
  /** The pages asked for, in a reading of some pages alone. */
  readonly asked: number;
  /** The codes of a PDF's reader's notes that are counted as text that may be missing. */
  readonly noted: readonly Note["code"][];
  /** The first page, given up before any page was read. */
  readonly lost: { readonly page: number; readonly unread: PageUnread; readonly refusal: string } | null;
  readonly layerMaker: Producer | null;
  /** Of a PDF read whole, until its end is given. */
  readonly beside: PdfBeside | null;
  /** The pages read so far or standing as held, ascending; and, of a document read whole, the held pages an engine or
   *  a model read, until their place is reached. */
  readonly pages: readonly PageLine[];
  readonly kept: readonly PageLine[];
  readonly producers: readonly PageProducer[];
  readonly ways: readonly Way[];
  /** The pictures to be read, in the order they are asked for. */
  readonly pictures: readonly OpenPicture[];
  readonly engine: { readonly name: string; readonly version: string } | null;
  /** The calibration of each engine or model asked about so far, by its name and version; `null` for one with none. */
  readonly calibrations: readonly {
    readonly engine: string;
    readonly version: string;
    readonly live: CalibrationAnswer["calibration"];
  }[];
  readonly digested: Digested | null;
  /** The earlier reading's digest, where it stands if this reading gives a recognizer nothing. */
  readonly heldDigest: Digested | null;
  /** The counts that belong to no page. */
  readonly tally: Counters & { readonly words: number };
}

export const stateOf = (reading: Reading): ReadingState => reading as unknown as ReadingState;
export const readingOf = (state: ReadingState): Reading => state as unknown as Reading;

// ---- the shapes JSON cannot hold ----

export const storedChain = (chain: Chain): StoredChain => JSON.parse(canonicalChain(chain)) as StoredChain;

/** The chain the stored steps are. They were a chain when they were stored, so a refusal is a defect. */
export function chainFrom(stored: StoredChain): Chain {
  const read = readChain(stored);
  if (!read.ok) throw new Error(`a stored chain is refused: ${read.code}`);
  return read.chain;
}

export function storedFacts(facts: DocumentFacts): StoredFacts {
  const boxes = new Map<string, readonly [Rect, number[]]>();
  for (const [page, box] of facts.pageBoxes ?? []) {
    const key = box.join();
    const same = boxes.get(key);
    if (same === undefined) boxes.set(key, [box, [page]]);
    else same[1].push(page);
  }
  return {
    ...facts,
    pageBoxes: facts.pageBoxes === null ? null : [...boxes.values()],
    shapes: facts.shapes === null ? null : [...facts.shapes],
    sheets: facts.sheets === null ? null : [...facts.sheets],
    pageImages: facts.pageImages === null ? null : [...facts.pageImages],
  };
}

export function factsFrom(stored: StoredFacts): DocumentFacts {
  const boxes = stored.pageBoxes?.flatMap(([box, pages]) => pages.map((page) => [page, box] as const));
  return {
    ...stored,
    pageBoxes: boxes === undefined ? null : new Map(boxes.sort(([a], [b]) => a - b)),
    shapes: stored.shapes === null ? null : new Map(stored.shapes),
    sheets: stored.sheets === null ? null : new Map(stored.sheets),
    pageImages: stored.pageImages === null ? null : new Map(stored.pageImages),
  };
}

/**
 * What a recognizer reads of a piece: the document's own words in its body, by page or by paragraph where its places
 * are those, else as one text with each sheet's apart; and what could not be decoded, a picture beside text, unread or
 * not looked for, being no undecoded character. The runs of one page or paragraph are joined again. The page number of a page that is
 * otherwise unread is left out: it says nothing of the document, and the page's picture is read apart.
 */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
export function classifiableOf(
  units: readonly Unit[],
  pages: readonly PageRecord[],
  scope: Classifiable["scope"],
): Classifiable {
  const items: { readonly unit: Unit; text: string }[] = [];
  const unread = new Set(pages.flatMap((page) => (givesOwnText(page) ? [] : [page.page])));
  for (const unit of units) {
    if (pages.length > 0 && unread.has(unit.seq)) continue;
    if (unitKinds[unit.kind].says !== "document" || unit.place.kind === "doc-part") continue;
    const last = items.at(-1);
    if (last !== undefined && last.unit.seq === unit.seq && unit.kind !== "sheet-rows") last.text += unit.text;
    else items.push({ unit, text: unit.text });
  }
  const undetermined = pages.flatMap((page) =>
    page.marks.filter(({ reason }) => reason !== "image-unread" && reason !== "images-undetermined"),
  );
  const placed = items.map(({ unit: { place }, text }) => ({ place, text }));
  if (pages.length > 0)
    return {
      text: {
        pages: placed.map(({ place, text }) => ({ page: "page" in place ? place.page : null, text })),
        undetermined,
      },
      scope,
    };
  if (placed.every(({ place }) => place.kind === "doc-para"))
    return {
      text: { paragraphs: placed.map(({ place, text }) => ({ para: "para" in place ? place.para : null, text })) },
      scope,
    };
  const sheets = new Map<string, string[]>();
  for (const { place, text } of placed)
    if (place.kind === "sheet-range") {
      const rows = sheets.get(place.sheet);
      if (rows === undefined) sheets.set(place.sheet, [text]);
      else rows.push(text);
    }
  return {
    text: {
      document: placed.map(({ text }) => text).join("\n"),
      ...(sheets.size > 0 ? { sheets: [...sheets.values()].map((rows) => ({ text: rows.join("\n") })) } : {}),
    },
    scope,
  };
}

// ---- in storage ----

// The form of the state. It changes with any change to what a reading keeps or to how a document is cut into pieces,
// so a state stored under an earlier form is refused, never read as this one.
const FORM = "reading-state/10";

/** The state as it is stored: the reading in one text, behind a checksum over it and the capture it is of. The checksum
 *  finds a mistake, so that nothing read back need be checked field by field; it is no signature. */
interface StoredState {
  readonly form: string;
  readonly capture: Sha256Hex;
  readonly check: number;
  readonly reading: string;
}

/** A list of one shape as rows of values without their names, which a state of thousands of pages would otherwise repeat
 *  on each. The fields are a record of all of the shape's, so that one added to it cannot be left out here. */
const table = <T extends object>(fields: { readonly [K in keyof T]-?: true }) => {
  const names = Object.keys(fields) as (keyof T)[];
  return {
    rows: (list: readonly T[]): unknown[][] => list.map((item) => names.map((name) => item[name])),
    items: (rows: unknown): T[] =>
      (rows as unknown[][]).map((row) => Object.fromEntries(names.map((name, at) => [name, row[at]])) as T),
  };
};
const lineTable = table<PageLine>({
  page: true,
  by: true,
  ways: true,
  chars: true,
  glyphs: true,
  sha: true,
  unread: true,
  units: true,
  words: true,
  discarded: true,
  pictures: true,
  unlisted: true,
  gap: true,
  noPdfWorker: true,
});
const pictureTable = table<OpenPicture>({
  page: true,
  text: true,
  undetermined: true,
  regions: true,
  placed: true,
  by: true,
  ways: true,
  tried: true,
  standing: true,
});

const packed = (reading: Reading): string =>
  JSON.stringify({
    ...reading,
    pages: lineTable.rows(reading.pages),
    kept: lineTable.rows(reading.kept),
    pictures: pictureTable.rows(reading.pictures),
  });

function unpacked(text: string): Reading {
  const read = JSON.parse(text) as Reading;
  return {
    ...read,
    pages: lineTable.items(read.pages),
    kept: lineTable.items(read.kept),
    pictures: pictureTable.items(read.pictures),
  };
}

type Encoder = { readonly TextEncoder: new () => { encode(input: string): Uint8Array } };

const checkOf = (capture: string, reading: string): number => {
  const { TextEncoder } = globalThis as unknown as Encoder;
  return crc32(new TextEncoder().encode(`${FORM}\u0000${capture}\u0000${reading}`));
};

export function stateJson(state: ReadingState): unknown {
  const { capture } = readingOf(state).told;
  const reading = packed(readingOf(state));
  return { form: FORM, capture, check: checkOf(capture, reading), reading } satisfies StoredState;
}

export function readState(
  value: unknown,
  capture: Sha256Hex,
): { readonly ok: true; readonly state: ReadingState } | { readonly ok: false; readonly code: StateRefused } {
  const unreadable = { ok: false, code: "state-unreadable" } as const;
  try {
    const stored = value as Partial<StoredState> | null | undefined;
    const reading = stored?.reading;
    const of = stored?.capture;
    if (stored?.form !== FORM || typeof reading !== "string" || typeof of !== "string") return unreadable;
    if (stored.check !== checkOf(of, reading)) return unreadable;
    if (of !== capture) return { ok: false, code: "state-of-another-capture" };
    return { ok: true, state: stateOf(unpacked(reading)) };
  } catch {
    // A value whose fields throw when they are read is no state.
    return unreadable;
  }
}

// ---- small things every part of the machine needs ----

/** The most characters a page's marks take in the state as its reader wrote them. */
const MARKS_CHARS = 1024;

/** The marks as the state keeps them: one of each reason, its count the sum, where a page has more than a few. That of
 *  what is laid over the page stays as it is, since its rectangle alone tells it from text that wasn't decoded. */
export function fewMarks(marks: readonly Marker[]): readonly Marker[] {
  if (marks.length <= 16 && JSON.stringify(marks).length <= MARKS_CHARS) return marks;
  const byReason = new Map<string, Marker>();
  for (const mark of marks) {
    if (isLaidOn(mark)) {
      byReason.set("laid on", mark);
      continue;
    }
    const same = byReason.get(mark.reason);
    byReason.set(
      mark.reason,
      same === undefined
        ? { page: mark.page, reason: mark.reason, font: null, codes: "", count: mark.count }
        : { ...same, count: same.count + mark.count },
    );
  }
  return [...byReason.values()];
}

/** The weaker of two letters, a letter not stated bounding nothing. */
export const weaker = (cap: CapLetter | null, received: CapLetter | null): CapLetter | null =>
  cap !== null && received !== null && received > cap ? received : cap;
