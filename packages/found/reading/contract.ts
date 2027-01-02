// The contract of `found/reading`: the ladder by which a captured document's bytes become its text. It decides which
// reader reads what next: this program's own readers always, the PDF worker for pages they could not decode, the OCR
// worker for pages that are only pictures. It merges their answers page by page, writes how each page was read into the
// document's text chain, gives the text as units, and says how complete the reading is.
//
// It is a machine of steps the caller drives. `nextStep` says what is needed; the caller obtains it (reads a piece of
// the file, calls a worker, stores what was read) and gives the answer to `answerStep`. Between two steps the state is
// plain data the caller may store, so a reading cut short goes on where it stood, in another invocation or another
// build. It holds no document, no worker and no table, and never says when. Pure: no storage, no clock, no words.
//
// It is not here: whether a document may be read yet, which is asked before a reading begins; the calibration of an
// engine, asked for by a step; what a document's text means, which the recognizers read.

import type {
  ActivePart,
  Detection,
  DocumentFormat,
  DocumentHead,
  DocumentLink,
  DocumentRefusal,
  DocumentTotals,
  FormatKey,
  PieceBudget,
  StructureCursor,
  StructureEnd,
  StructurePiece,
  Unit,
  UnitsCursor,
  UnitsPiece,
  Unread,
  UnreadFormat,
} from "@civicsmith/found-formats";
import type { Sha256Hex, Source } from "@civicsmith/found-formats-container";
import type {
  ActiveItem,
  LinesPlaced,
  LinkWhy,
  Marker,
  NotAPdf,
  Note,
  PdfRangeReading,
  PdfUnreadable,
  PicturePlaced,
  Producer,
  UnreadPart,
} from "@civicsmith/found-formats-pdf";
import type { DocumentFacts, Extent, Rect } from "@civicsmith/found-passages";
import type { SuppliedText } from "@civicsmith/found-recognisers";
import type {
  Anchor,
  CapLetter,
  Chain,
  ChainStrengthens,
  Confidence,
  Step,
  StepMisplaced,
  StepRefused,
} from "@civicsmith/found-text-chain";
import { localReader as localReaderImpl } from "./src/local.ts";
import { answerStep as answerStepImpl } from "./src/machine/answer.ts";
import { beginReading as beginReadingImpl } from "./src/machine/begin.ts";
import { readState as readStateImpl, stateJson as stateJsonImpl } from "./src/machine/state.ts";
import { nextStep as nextStepImpl } from "./src/machine/step.ts";
import { composeChain as composeChainImpl } from "./src/rules/chain.ts";
import { completenessOf as completenessOfImpl, unreadStands as unreadStandsImpl } from "./src/rules/completeness.ts";
import { ocrText as ocrTextImpl } from "./src/rules/ocr.ts";
import { readPicture as readPictureImpl } from "./src/rules/picture.ts";
import { compareProvenance as compareProvenanceImpl } from "./src/rules/provenance.ts";
import {
  mergePdfWorker as mergePdfWorkerImpl,
  mergePictures as mergePicturesImpl,
  needsPdfWorker as needsPdfWorkerImpl,
  picturePages as picturePagesImpl,
} from "./src/rules/tiers.ts";
import { pageUnits as pageUnitsImpl } from "./src/rules/units.ts";

// ---- the tiers ----

/** The rung of the ladder a page's text came from: 1, this program's own reader; 2, the PDF worker; 3, the OCR worker;
 *  4, a model's transcription of a page's picture, made only at a member's act. */
// canon:znzh7r — Tier
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export type Tier = 1 | 2 | 3 | 4;

/** Who produced a page's text: the tier (`null` for text on no tier, such as a web page's, which this program read as
 *  text); the program; its build; and, for a picture read, the engine with its version. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
// canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
export interface PageProducer {
  readonly tier: Tier | null;
  readonly program: "main" | "pdf-worker" | "ocr-worker" | "transcriber";
  readonly build: string | null;
  readonly engine: string | null;
  readonly version: string | null;
}

/** Why a page has no text, or why the text held of it is not all it shows: a page number beside a picture unread; the
 *  part a held reading has of a page an engine or a model transcribed; or what tier 1 gave of a page that needed the
 *  PDF worker, which was not given the file (`file-unavailable`) or failed on it (`pdf-worker-failed`). */
export type PageUnread =
  /** It is a picture, no OCR worker is installed, and nothing is claimed of its text. */
  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  | "no-ocr-worker"
  /** It is a picture, or holds one and no text, that the OCR worker has not been asked for. */
  | "not-reached"
  /** The OCR worker could not be reached, failed, or did not answer for it; a later try may read it. */
  | "worker-failed"
  /** The PDF worker was asked for it, for all of its text in an encrypted document and else for what tier 1 left
   *  undecoded, and could not be reached or failed, by the code in the page's `refusal`, or did not answer for the page.
   *  A later try may read it, or better what tier 1 gave of it, which stands meanwhile. No such page is one that alone
   *  ends the worker at every try, one too large for it, or one of a file it refused as larger than it reads
   *  (`over-worker-bound`), as unreadable (`document-unreadable`) or for its password (`password-required`): the same
   *  build would do the same again, so each is settled. What text tier 1 gave of it then stands as the page's, which
   *  counts as read, its undecoded marks kept and the worker's code in its `refusal`; one with no text is
   *  `reader-ended`, `page-over-bound`, or, of a file refused, `undecoded`, or `page-unreadable` in an encrypted one. */
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  | "pdf-worker-failed"
  /** The OCR worker refused it: `refusal` on the page names why. The same worker would refuse it again, and a later one
   *  may read it, so it stays owed. */
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  | "refused"
  /** The OCR worker answered with another engine or version than the reading's first page was read with. */
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  | "engine-differs"
  /** Under a fifth of it was legible. */
  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  | "not-legible"
  /** The engine found no text on it. */
  | "nothing-read"
  /** Everything read on it fell below the confidence floor and was discarded. */
  // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
  | "below-floor"
  /** Text is there that no reader decoded, or may be laid over the page, where no reader looks. It is settled where the
   *  PDF worker did no better, refused the file or was not needed, and owed where it was needed and none is installed
   *  (`noPdfWorker`); where that worker failed, the page says so instead (`pdf-worker-failed`). */
  | "undecoded"
  /** The page could not be reached in the file, or is of an encrypted file that the PDF worker refused. */
  | "page-unreadable"
  /** What keeps the file did not give it, however often it was asked (`StepFailed.unavailable`), which says nothing of
   *  the page: a later try may read it, or better what tier 1 left undecoded on it, whose text stands meanwhile. */
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  | "file-unavailable"
  /** The PDF worker reached it and could not read it: alone, without its pictures, it is more than the worker holds at
   *  once. No other reader gave text of it. */
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  | "page-over-bound"
  /** Its reader, or its worker, was ended by the platform each time it was tried, and the caller gave the page up. No
   *  other reader gave text of it. */
  | "reader-ended"
  /** The document is encrypted. */
  | "encrypted";

/** Whether an unread page is owed to a later reading, which may read it, or settled, which would find the same. A page
 *  whose record says `noPdfWorker` is owed whatever this says. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
export const unreadStands: { readonly [W in PageUnread]: "owed" | "settled" } = unreadStandsImpl;

/**
 * One page as the reading holds it, without its text: who produced the text, each producer in chain order where a page
 * number kept beside its transcription has two; its characters and glyphs; a digest of its text (`null` for a page of
 * no text); who this reading asked for it and who answered, in order, whether or not they gave text (`triedBy`, `null`
 * where nobody was reached); what tier 1 or tier 2 could not decode on it; why it is
 * unread, or, of a page that has text, what it shows beside that (`null` for a page read, and for one with nothing on
 * it); the code its reader or worker refused or failed with; the regions of it that are pictures (`null` where they could not be listed), and how many stand unread beside
 * its text, each at its mark's rectangle (none of a page marked `images-undetermined`, of which nothing tells whether
 * it shows one); and the share of its words the OCR engine rated as read, where it rated any. A page under four-fifths is
 * partly legible, and says so. `noPdfWorker` is there, and true, where the page has undecoded text the PDF worker would
 * have been asked for and none is installed: it is owed to a later reading, whether or not it has other text.
 *
 * `triedBy` says nothing of who made the text: it names this program where it read the page in the file; the PDF worker
 * where it answered for the page, whatever tier's text was kept; and the engine or the model asked for its picture, of
 * a refusal of the page as the worker's answer names it. One that failed, was not reached, was not believed, or refused
 * the file whole has answered for no page. A page that a reading of some pages alone read names only who that reading
 * asked.
 */
// canon:7kjcr1 — Reading provenance
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export interface PageRecord {
  readonly page: number;
  readonly producers: readonly PageProducer[];
  readonly chars: number;
  readonly glyphs: number;
  readonly textSha256: Sha256Hex | null;
  readonly triedBy: readonly PageProducer[] | null;
  readonly marks: readonly Marker[];
  readonly unread: PageUnread | null;
  readonly refusal: string | null;
  readonly pictures: readonly Rect[] | null;
  readonly unreadPictures: number;
  readonly legible: number | null;
  readonly partlyLegible: boolean;
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  readonly noPdfWorker?: true;
}

/** A page this reading asked an engine or a model for in vain, whose earlier reading stands: why it gave nothing now, by
 *  the codes a page has, which are said of a model as of the OCR worker; the code of a refusal or a failure; and who was
 *  asked and answered, as `PageRecord` says it. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export interface PageStood {
  readonly page: number;
  readonly unread: PageUnread;
  readonly refusal: string | null;
  readonly triedBy: readonly PageProducer[] | null;
}

// ---- what a reading begins with ----

/** A page of an earlier reading: its record, and the units stored for it with the words they add, which a page's record
 *  does not count. */
export interface HeldPage extends PageRecord {
  readonly units: number;
  readonly words: number;
}

/** The earlier reading of the same capture a reading starts from: its pages, its chain (`null` where it read no text),
 *  for each page asked for again whose own text layer holds only its page number, that text, which the page's reading is
 *  added to; and its provenance (`null` where none was recorded), whose digest stands where this reading gives no text
 *  of its own. */
// canon:33jd38 — A document that never reached a text surface carries no chain
export interface HeldReading {
  readonly pages: readonly HeldPage[];
  readonly chain: Chain | null;
  readonly texts: readonly { readonly page: number; readonly text: string }[];
  readonly provenance: ReadingProvenance | null;
}

/** What a reading is for. */
export type ReadingPurpose =
  /** The document whole, from its bytes. Of `held`, the pages an OCR engine or a model transcribed are kept under the
   *  chain they were read by, and not asked for again, but for one told as unread, of whose text the caller holds only a
   *  part: the OCR worker, where one is installed, is asked for its picture anew, and it stands as held, still unread,
   *  where that gives nothing. `null` for a first reading, or one that keeps nothing. */
  | { readonly read: "whole"; readonly held: HeldReading | null }
  /** Only these pages, by the OCR worker, at a member's request; everything else stands as held. A page an engine or a
   *  model read before is read again and its text replaced, or stands as held where it is not read now. */
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  | { readonly read: "ocr-pages"; readonly pages: readonly number[]; readonly held: HeldReading }
  /** Only these pages, transcribed from their pictures by a model, at a member's request: those no engine or model read,
   *  or that are told as unread though some of their text is held. */
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  | { readonly read: "transcribe-pages"; readonly pages: readonly number[]; readonly held: HeldReading };

/** What a reading is told as it begins. `capture` is the digest of the captured bytes, which binds the state to them;
 *  `size` their length; `declaredType` and `charset` what the source declared; `conversion` the step a conversion made
 *  before the capture stands as at the head of the chain; `build` this program's; `workers` which are installed;
 *  `confidenceFloor` the engine confidence under which a line is discarded (`null` for none); `first` the pages to ask
 *  the OCR worker for before the others, in order. */
export interface ReadingInput {
  readonly capture: Sha256Hex;
  readonly size: number;
  readonly declaredType: string | null;
  readonly charset: string | null;
  readonly conversion: Step | null;
  readonly build: string | null;
  readonly workers: { readonly pdf: boolean; readonly ocr: boolean };
  readonly confidenceFloor: number | null;
  readonly purpose: ReadingPurpose;
  readonly first?: readonly number[];
}

// ---- the state ----

declare const stateBrand: unique symbol;
/** A reading in progress. It holds where the reading stands, the running counts, a digest and the producers of each
 *  page read, and the parts of the chain; of text only what the pending step still needs, the page number beside
 *  each picture still to be read, and what a PDF says of itself (`DocumentProperties`). Changed by no one but
 *  `answerStep`, which gives a new one. */
export interface ReadingState {
  readonly [stateBrand]: true;
}

/** Why a reading cannot begin. */
export type BeginRefusal =
  /** The conversion is not a step a chain begins with, or the held chain cannot stand behind it. */
  | {
      readonly ok: false;
      readonly code: "conversion-refused";
      readonly why: StepRefused | StepMisplaced | ChainStrengthens;
    }
  /** A figure told is none: a size that is no whole number from 0, or a confidence floor that is not from 0 to 1. */
  | { readonly ok: false; readonly code: "figure-refused"; readonly figure: "size" | "confidence-floor" }
  /** A reading of some pages alone names none. */
  | { readonly ok: false; readonly code: "no-page-asked" }
  /** A page asked for is not one the held reading has. */
  | { readonly ok: false; readonly code: "no-such-page"; readonly page: number }
  /** A page asked for is no picture to be read: its text is its own, or is there and undecoded; or, asked of a model,
   *  it has been read already and is not told as unread. */
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  | { readonly ok: false; readonly code: "page-not-a-picture"; readonly page: number }
  /** A page asked for holds a page number of its own, and the held reading does not give its text, which would be lost. */
  | { readonly ok: false; readonly code: "page-number-not-given"; readonly page: number }
  /** Pages were asked of the OCR worker and none is installed. */
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  | { readonly ok: false; readonly code: "no-ocr-worker" };

/** Begins a reading. */
// canon:dr9exe — From capture to reading
export const beginReading: (input: ReadingInput) => { readonly ok: true; readonly state: ReadingState } | BeginRefusal =
  beginReadingImpl;

/** The state as plain data, to be stored between steps and read back with `readState`. It grows with
 *  the pages read, by a digest and a few numbers each, and never with their text: the text in it is at most one
 *  piece's, what stands beside the text in that piece included, and, once a piece is landed, only the page numbers
 *  beside pictures still to be read and what a PDF says of itself. A piece's text and a
 *  long document's pages together may pass what one value of a database holds, so a caller stores it in parts. */
export const stateJson: (state: ReadingState) => unknown = stateJsonImpl;

/** Why stored data is not a state to go on from; each means the reading begins again. */
export type StateRefused =
  /** Not a state this package wrote, or one an earlier form of it wrote. */
  | "state-unreadable"
  /** The state of another capture's reading. */
  | "state-of-another-capture";

/** Reads a state back, checked as data from outside, for the capture it is about. */
export const readState: (
  value: unknown,
  capture: Sha256Hex,
) => { readonly ok: true; readonly state: ReadingState } | { readonly ok: false; readonly code: StateRefused } =
  readStateImpl;

// ---- the steps ----

/** What of the file a step reads, so the caller can judge the memory it needs: ranges its reader asks the source for
 *  as it goes; a window of so many bytes at an offset; or the file whole, which a PDF is read from. */
export type BytesNeeded =
  | { readonly bytes: "ranges" }
  | { readonly bytes: "window"; readonly offset: number; readonly length: number }
  | { readonly bytes: "whole" };

/** Tell what the file is (`detectFormat`). */
export interface FormatStep {
  readonly ask: "format";
  readonly needs: BytesNeeded;
  readonly declaredType: string | null;
}

/** Read the next piece of a document `found/formats` reads; with the first, how it opens and the first piece of what it
 *  holds beside its text. */
export interface PieceStep {
  readonly ask: "piece";
  readonly needs: BytesNeeded;
  readonly format: DocumentFormat;
  readonly charset: string | null;
  readonly cursor: UnitsCursor | null;
  readonly budget: PieceBudget;
}

/** Read the next piece of what a document holds beside its text, where the first did not hold it all. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export interface StructureStep {
  readonly ask: "structure";
  readonly needs: BytesNeeded;
  readonly format: DocumentFormat;
  readonly charset: string | null;
  readonly cursor: StructureCursor;
  readonly budget: PieceBudget;
}

/** Read a range of a PDF's pages (`found/formats-pdf`). */
export interface PagesStep {
  readonly ask: "pages";
  readonly needs: BytesNeeded;
  readonly from: number;
  readonly count: number;
  readonly maxBytes: number;
}

/** Ask the PDF worker for the text of a range of pages: those of the piece in hand, never the whole document. */
export interface PdfWorkerStep {
  readonly ask: "pdf-worker";
  readonly from: number;
  readonly count: number;
}

/** Ask the OCR worker for one page. A picture file is a document of one page, page 0. */
// canon:xn4v9a — The OCR worker reads one page, or one picture a member asked for, per call and answers in lines, each with its rectangle
export interface OcrWorkerStep {
  readonly ask: "ocr-worker";
  readonly page: number;
}

/** Ask a model for the text of these pages' pictures, on the account and within the limits the caller holds: at most
 *  `limit.reading.ocr_pages` at once, so that what it read is landed as it goes. */
export interface TranscriberStep {
  readonly ask: "transcriber";
  readonly pages: readonly number[];
}

/** Ask for the live calibration of the engine or the model that answered, `engine`, by the name and version it gave: once
 *  for each in a reading. A model that names itself another way between two answers is another version, asked about by
 *  itself. */
export interface CalibrationStep {
  readonly ask: "calibration";
  readonly engine: string;
  readonly version: string;
}

/** Store what was read. The same piece may be given again after a cut, and is then the same one, by its number. */
export interface LandStep {
  readonly ask: "land";
  readonly piece: ReadingPiece;
}

/** Nothing: the reading is finished. */
export interface FinishedStep {
  readonly ask: "nothing";
  readonly finished: FinishedReading;
}

/** What a reading needs next. */
export type ReadingStep =
  | FormatStep
  | PieceStep
  | StructureStep
  | PagesStep
  | PdfWorkerStep
  | OcrWorkerStep
  | TranscriberStep
  | CalibrationStep
  | LandStep
  | FinishedStep;

/** The step a reading needs next. Asked again before it is answered, it is the same step. The order: the format; the
 *  document's pieces, or a PDF's pages with the PDF worker's reading of those that need it, each landed before the next
 *  is read, so a document is searchable as it is read; then the rest of what a document holds beside its text, in
 *  pieces landed the same way; then the pages that are pictures, one at a time, those asked for
 *  first before the rest, each landed. A reading of some pages alone begins with those pages. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export const nextStep: (state: ReadingState) => ReadingStep = nextStepImpl;

// ---- the answers ----

/** A step that could not be done: the code its reader, worker or the caller gave, and whether trying again may succeed.
 *  `ended` says the platform ended the program that did it on what was asked, so that what was asked is given up: it is
 *  said of a worker only where the worker still answers for its version, since one that answers nothing could not be
 *  reached, which says nothing of a page. `unavailable` is there, and true, where what keeps the file did not give
 *  it, which says nothing of the file: each page then left unread for it, or with characters the PDF worker
 *  was asked for still undecoded, is `file-unavailable` and stays owed, and what text it has stands. Where the PDF worker
 *  fails otherwise, each such page is `pdf-worker-failed`, and is likewise owed, but where it was ended or refused the
 *  file, as `PageUnread` says. A document
 *  refused or cut short for it says so by this `code` alone (`StatedWhy`). */
export interface StepFailed {
  readonly ok: false;
  readonly code: string;
  readonly again: boolean;
  readonly ended: boolean;
  readonly unavailable?: true;
}

/** The first piece of a document, or a later one. `head` and the first piece of the structure come with the first,
 *  `null` after it; a structure that could not be read does not lose the text, and one refused because the source could
 *  not be read just then leaves the step pending. */
export interface PieceAnswer {
  readonly ok: true;
  readonly head: DocumentHead | null;
  readonly structure: StructurePiece | DocumentRefusal | null;
  readonly piece: UnitsPiece;
}

/** A range of a PDF's pages as `readPdfRange` or an opened PDF's `range` gives it. A caller that reads a page from a
 *  file of its own (`pageSource` of `found/formats-pdf`) gives `active` as `null` and no link that no page holds, since
 *  such a file tells nothing of the document whole. Pages whose text is landed are asked for again where they, or the
 *  document whole, hold more links and active parts than one piece gives, and only the rest of those is taken. */
export interface PagesAnswer {
  readonly ok: true;
  readonly range: PdfRangeReading;
}

/** The PDF worker's answer, in the shape its contract gives: its build, and each page's text or why it has none, with
 *  the characters it could not decode, which it leaves out of the text (`null` where it cannot tell). */
export interface PdfWorkerAnswer {
  readonly ok: true;
  readonly build: string | null;
  readonly pages: readonly {
    readonly page: number;
    readonly text: string;
    readonly unread: "no-text-recovered" | "page-unreadable" | "page-over-bound" | null;
    /** Where the text's lines stand, as `LadderPage` has it; left out where it can't tell. */
    readonly lines?: LinesPlaced;
    // canon:8ghvb1 — Undetermined is a first-class answer
    readonly undetermined: number | null;
  }[];
}

/** One line of a page or a picture: its text, its confidence, and its rectangle. One that an OCR engine read has the
 *  rectangle of the image it was read from, and once it has landed that which it stands in on a PDF's page (`space` is
 *  `user`), where this can be told of each line of the page; one of a PDF page's own text that which it stands in, and no
 *  confidence. */
export interface OcrLine {
  readonly text: string;
  readonly confidence: Confidence;
  readonly source: Anchor;
}

/** The OCR worker's reading of a page, in the shape its contract gives: its build and engine, the page's lines, the
 *  words it found and rated as read, and the strongest letter its reading supports with where that was measured; and the
 *  image the lines' rectangles are in, its size and how far clockwise it was turned by the page's `/Rotate` (`null` for a
 *  picture) and beyond that. Without the image, no line's place on the page is known. */
export interface OcrWorkerAnswer {
  readonly ok: true;
  readonly build: string | null;
  readonly engine: { readonly name: string; readonly version: string };
  readonly page: number;
  readonly lines: readonly OcrLine[];
  readonly image?: {
    readonly width: number;
    readonly height: number;
    readonly rotateDeg: number | null;
    readonly turnedDeg: number;
  };
  readonly legibility: { readonly words: number; readonly read: number } | null;
  readonly cap: CapLetter;
  readonly measuredBy: string;
}

/** The OCR worker answered for a page and gave no text: asked again, it would answer the same. `build` and `engine` as its
 *  answer names them, `engine` `null` where it names none. */
export interface OcrWorkerRefused {
  readonly ok: false;
  readonly refused: "not-legible" | "nothing-read" | "page-refused";
  readonly code: string;
  readonly build: string | null;
  readonly engine: { readonly name: string; readonly version: string } | null;
  readonly legibility: { readonly words: number; readonly read: number } | null;
}

/** A model's transcription: the name and version of the one model that read all these pages, and the text of each page
 *  it read. It states no letter: a model has one only by a calibration (`CalibrationStep`). */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export interface TranscriberAnswer {
  readonly ok: true;
  readonly model: string;
  readonly version: string;
  readonly pages: readonly { readonly page: number; readonly text: string }[];
}

/** A live calibration of the engine or model asked about: its id, who measured it, and its letter, which stands in place
 *  of the one the OCR worker states; or `null` for none, by which a model's text has no letter. */
// canon:8yraw6 — Calibration
export type CalibrationAnswer = {
  readonly ok: true;
  readonly calibration: { readonly id: string; readonly letter: CapLetter | null; readonly measuredBy: string } | null;
};

/** The answer to a step, naming the step it answers. */
export type ReadingAnswer =
  | { readonly to: "format"; readonly answer: Detection | StepFailed }
  | { readonly to: "piece"; readonly answer: PieceAnswer | DocumentRefusal | StepFailed }
  | { readonly to: "structure"; readonly answer: StructurePiece | DocumentRefusal | StepFailed }
  | { readonly to: "pages"; readonly answer: PagesAnswer | NotAPdf | PdfUnreadable | StepFailed }
  | { readonly to: "pdf-worker"; readonly answer: PdfWorkerAnswer | StepFailed }
  | { readonly to: "ocr-worker"; readonly answer: OcrWorkerAnswer | OcrWorkerRefused | StepFailed }
  | { readonly to: "transcriber"; readonly answer: TranscriberAnswer | StepFailed }
  | { readonly to: "calibration"; readonly answer: CalibrationAnswer | StepFailed }
  /** The piece of this number is stored, whole. */
  | { readonly to: "land"; readonly n: number };

/** The answer is not to the step the reading is at: to another kind of step, of a piece of another number, a range of
 *  pages that begins elsewhere, or another piece of a document than the one asked for: a first piece where a later one
 *  is due or the reverse, as `head` tells them apart, or one whose `next` is the cursor asked with, as for a piece of
 *  its structure. */
export type AnswerMismatch = "answer-mismatch";

/**
 * Takes the answer to the pending step and gives the state after it, the given state unchanged.
 *
 * A failure that may pass leaves the same step pending, and the caller tries again when it chooses. One that will not,
 * or a program the platform ended and the caller gave up on, costs what it was about and no more: a range of pages is
 * asked for again in halves until one page alone is stated unread; a page the OCR worker cannot read is stated; the PDF
 * worker's failure leaves tier 1's text standing and the pages it was needed for owed, those of an encrypted document,
 * which it alone reads, included; but where it was ended on a range, it is asked for each half of it
 * that still needs it, a page that alone ends it is settled, and so are the pages of a file it refuses; a
 * calibration not read is none; a document's piece after the first
 * leaves what follows it unread, since only a piece says where the next begins; a piece of its structure leaves the rest
 * of the structure unread, stated in its place, and the text whole. Only a document that cannot be opened,
 * as it is not where neither its first page nor its second can be read alone before any other (its reader fails on
 * both, or the PDF worker is ended on both), or whose reader refuses it, ends its reading. An engine or a model that does not name itself and its version is not
 * believed: its answer is a failure. A page is never read into another's place: an answer about pages not asked for is dropped and its
 * pages stay owed.
 */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const answerStep: (
  state: ReadingState,
  answer: ReadingAnswer,
) => Promise<
  { readonly ok: true; readonly state: ReadingState } | { readonly ok: false; readonly code: AnswerMismatch }
> = answerStepImpl;

/** The steps answered from the file alone. */
export type LocalStep = FormatStep | PieceStep | StructureStep | PagesStep;

/** A file read for a reading's own steps. It keeps the one document it has open for the next step, since opening a PDF
 *  costs more than reading a range of it; `release` lets it go, and it opens again when next asked. */
export interface LocalReader {
  /** Does the step with this program's readers. Never rejects. */
  answer(step: LocalStep): Promise<ReadingAnswer>;
  release(): void;
}

/** Makes the reader of a file's local steps over its source, which it reads through and never beyond what a step needs.
 *  `yieldNow` is awaited between slices of long work; no answer depends on it. */
export const localReader: (source: Source, options?: { readonly yieldNow?: () => unknown }) => LocalReader =
  localReaderImpl;

// ---- what is read ----

/** The counts completeness rests on: units given, those of pages kept or standing as held included; what a document's
 *  reader stated by which text may be missing (`textLost`), a PDF's in its notes, each once and pages it did not find
 *  by their number, pages unread for good, and pages read whose pictures could not be listed, which no later reading
 *  would list either (`skipped`); pages, and pictures of any document, those beside a page's text included,
 *  that a later reading may read (`owed`); and the rest of a document whose reading failed part way (`failed`). A page
 *  some of whose text was not decoded, or was not legible, is in none of them for that: its marks and the words say
 *  so. */
export interface Counters {
  readonly written: number;
  readonly skipped: number;
  readonly owed: number;
  readonly failed: number;
}

/** What a recognizer is given to say what the document is, the document's own words and not its envelope's, and what of
 *  the document it is: `null` for all of it, else the units, counted from zero, or the pages (from, and up to but not
 *  including) from the first to the last whose text it is, in the first piece with text. A page between them that is
 *  unread or kept gave none of the text, and its record says so, but for a page `file-unavailable` or
 *  `pdf-worker-failed` that is no picture: its own text is there. */
export interface Classifiable {
  readonly text: SuppliedText;
  readonly scope: { readonly of: "pages" | "units"; readonly from: number; readonly to: number } | null;
}

/** What the first piece says of the document whole: its format and variant, how it was told, its title, how it opened
 *  (`null` for a PDF or a picture), its pages where it has them and they are known by then, and the recoveries a PDF's
 *  reader made. */
export interface FirstFacts {
  readonly detection: Extract<Detection, { readonly ok: true }>;
  readonly title: string | null;
  readonly head: DocumentHead | null;
  readonly pageCount: number | null;
  readonly notes: readonly Note[];
}

/** A link a document makes, never followed, as `found/formats` gives it. A PDF's is made from the rectangle of its page,
 *  a file attached to the whole document from no place (`null`). Its `anchor` is named as the document names the place,
 *  or, of a place with no name, by the page as an address writes it (`page=3`); its `intra` by the file's name there,
 *  `part` too, empty where it has none; and one that cannot be resolved says why in the PDF reader's own code, `target`
 *  being the place, the file or the action it names, where it names one. */
// canon:2c79mb — Every link is put in one of four partitions
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export type ReadLink =
  | DocumentLink
  | {
      readonly from: Extent | null;
      readonly partition: "undetermined";
      readonly why: LinkWhy;
      readonly target: string | null;
    };

/** A place a document can act from when opened, found and never run, as `found/formats` gives it. A PDF's is told by the
 *  PDF reader's own kinds; `part` is the number of the object that holds it and the key it stands at (`12/OpenAction`),
 *  and empty for what was not examined. That a file is encrypted is no such place: what that kept from being examined is
 *  told as `unread`. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export type ReadActive =
  | ActivePart
  | {
      readonly kind: Exclude<ActiveItem["kind"], "embedded-file" | "encryption" | "unread">;
      readonly part: string;
    }
  | { readonly kind: "unread"; readonly part: string; readonly code: UnreadPart };

/** A piece of what a document holds beside its text, in the lists of `found/formats`: their next items, and, with the
 *  last, its `end`: its facts and properties, and in `unestablished` the lists that say nothing of the document whole.
 *
 *  Of a PDF, the pieces give its links, the files attached to it among them, and its active parts, each once and
 *  however many they are; what is left of those of some pages when these can't be read again is in `unread`, for its
 *  `misses`. Its properties are what it says of itself, `creator` being its author.
 *  Always in `unestablished` are its tables, named places and envelope, which nobody looks for, and its images, which
 *  stand on its pages' records; `links` too, though those of other pages are given, where a page was not opened by this
 *  program, as every page of an encrypted file, where the PDF reader notes that some may be missing (`links-unread`, or
 *  a note by which text may be), or where nobody looked for files attached to the whole; and `active` where nobody
 *  looked through the whole for those, or not to its end. Nobody does where the first page could not be read, or was read from
 *  a file of its own. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:8ghvb1 — Undetermined is a first-class answer
export interface StructureRead {
  readonly ok: true;
  readonly lists: Omit<StructurePiece["lists"], "links" | "active"> & {
    readonly links: readonly ReadLink[];
    readonly active: readonly ReadActive[];
  };
  readonly end:
    | (Omit<StructureEnd, "unestablished"> & {
        readonly unestablished: readonly (StructureEnd["unestablished"][number] | "named" | "envelope")[];
      })
    | null;
}

/**
 * One piece to store: its number, from zero, which makes storing it twice one storing; its units; the pages it speaks
 * for (none for a document without pages), whose earlier units it takes the place of; `kept`, the pages of the held
 * reading whose stored units stand, a reading of some pages alone naming the pages it leaves with its first piece;
 * `stood`, those of them asked for now in vain; the lines read on those pages, each with its rectangle: those an OCR
 * engine read, and, of a PDF's page, those of its own text that have a letter, all of them in the text's order, or none
 * where the place of any isn't known or the page is of several units; the document's chain through this piece; what its readers could not read; what a PDF's reader noted in
 * a range after the first, whose notes are among the document's facts (one about the document whole is noted again with
 * each range); a piece of what the document holds beside its text, or its reader's refusal of the rest of it, `null`
 * where this piece has none: they come in order, the last with its `end`, a PDF's with the pages they are read with and
 * its `end` once every page was reached, before any picture is read; a document's reading that ends with neither an
 * `end` nor a refusal was cut short (`cut`), but for a picture file's and one of some pages alone, which have neither;
 * the counts and progress so
 * far, `read` of `total` in pages or bytes; with the first piece, the document's facts, save in a reading of some pages
 * alone, whose document's facts stand; and, with the first piece that holds text, what a recognizer reads, since a
 * scan's first text comes only with its first page read.
 *
 * The chain grows as pages are read, and is the document's own only with the last piece.
 */
// canon:bjba2f — The index holds the text of the capture's current chain only
export interface ReadingPiece {
  readonly n: number;
  readonly units: readonly Unit[];
  readonly pages: readonly PageRecord[];
  readonly kept: readonly number[];
  readonly stood: readonly PageStood[];
  readonly lines: readonly OcrLine[];
  readonly chain: Chain | null;
  readonly unread: readonly Unread[];
  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  readonly notes: readonly Note[];
  // canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
  readonly structure: StructureRead | DocumentRefusal | null;
  readonly counters: Counters;
  readonly progress: { readonly of: "pages" | "bytes"; readonly read: number; readonly total: number };
  readonly first: FirstFacts | null;
  readonly classify: Classifiable | null;
}

/** How complete a reading is: `whole`, nothing left out, owed or failed; `partial`, some of it, as in a document that
 *  shows a picture whose words were not read, or of whose pictures nothing is known; `stated`, a document whose reading
 *  was refused, with why; `none`, a document read to its end that holds no text. Where a picture is unread, its page's
 *  record or the piece's `unread` says. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type Completeness = "whole" | "partial" | "stated" | "none";

/** Takes a reading's counts, whether more of it is to come and whether it was refused whole, and returns how complete
 *  it is: from these and nothing else, so no rule reads completeness from a tier, a chain or a length. */
export const completenessOf: (
  counters: Counters,
  at: { readonly more: boolean; readonly refused: boolean },
) => Completeness = completenessOfImpl;

/** Why a document's reading was refused whole. */
export type StatedWhy =
  /** Its type is recognized and has no reader. */
  // canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
  | { readonly why: "no-reader"; readonly format: UnreadFormat }
  /** It is an archive: its files are read as documents of their own. */
  | { readonly why: "archive" }
  /** What it is could not be told. */
  | { readonly why: "format-undetermined"; readonly detail: string }
  /** It opens only with a password, as the PDF worker's code `password-required` says; or it is encrypted, and no PDF
   *  worker is installed that could open it. */
  | { readonly why: "encrypted" }
  /** Its reader refused it: a limit it is over, with its size and the limit, or damage. */
  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  | { readonly why: "refused"; readonly refusal: DocumentRefusal | NotAPdf | PdfUnreadable }
  /** Its reader was ended by the platform each time it was tried, before anything was read. */
  | { readonly why: "reader-ended" }
  /** Its reader failed, before anything was read, with this code, and trying again would not help, but where the code is
   *  that of a file not given (`StepFailed.unavailable`). */
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  | { readonly why: "reader-failed"; readonly code: string };

/**
 * A finished reading: how complete it is and, where it was refused whole, why; its chain, `null` where no text was
 * read; the highest tier that contributed, a floor that says nothing of any one page; its provenance; the document's
 * facts a citation's place is judged against, the pictures on a PDF's pages being on their page records (`null` for a
 * reading of some pages alone, whose document's facts stand); its counts;
 * its words, `read` of `total` (`null` where unread text cannot be counted); the document's totals where its format
 * counts them; the pages owed to a later reading, with why; and, where a document's reader failed after its first
 * piece, why the rest of it is unread (`cut`).
 */
// canon:33jd38 — A document that never reached a text surface carries no chain
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export interface FinishedReading {
  readonly completeness: Completeness;
  readonly stated: StatedWhy | null;
  readonly chain: Chain | null;
  readonly tier: Tier | null;
  readonly provenance: ReadingProvenance;
  readonly facts: Omit<DocumentFacts, "pageImages"> | null;
  readonly counters: Counters;
  readonly words: { readonly read: number; readonly total: number | null };
  readonly totals: DocumentTotals | null;
  readonly owed: readonly { readonly page: number; readonly why: PageUnread | "no-pdf-worker" }[];
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  readonly cut: Extract<StatedWhy, { readonly why: "reader-ended" | "reader-failed" }> | null;
}

// ---- the rules, each on its own ----

/** A page in hand: its text, where its lines stand, as the PDF reader gives it (`LinesPlaced`), where its one picture
 *  does, and what its reader could not decode. */
export interface LadderPage {
  readonly page: number;
  readonly text: string;
  readonly lines?: LinesPlaced;
  readonly picture?: PicturePlaced;
  readonly undetermined: readonly Marker[];
}

/** Whether tier 2 is asked for these pages: where its text could take the place of any one's, however much of the rest was
 *  decoded. So it is where tier 1 counted characters of a page that it couldn't decode, or read nothing of it for a reason
 *  that counts none; text beside a part of unknown size stands, and asks nothing. A picture is no undecoded character,
 *  nor is what is laid over a page (`form-text-unread` with a `rect`), which tier 2 doesn't read either. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export const needsPdfWorker: (pages: readonly LadderPage[]) => boolean = needsPdfWorkerImpl;

/** The pages tier 3 is asked for, ascending: those with no text layer, those that show a picture and no glyph, a layer of
 *  white space being none, and those a picture fills whose text is at most a page number. None of an encrypted document. A page with a picture among its text is not one of them: nothing
 *  measured tells a chart from a photographed page, so its picture is counted unread and the page's text stands. */
// canon:vv43kp — A page has a text layer when something on it shows text
export const picturePages: (pages: readonly LadderPage[]) => readonly number[] = picturePagesImpl;

/** Tier 2's text set beside tier 1's: every page once, and the pages each tier gave text on, a page of no glyph being
 *  neither's. */
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export interface MergedPages {
  readonly pages: readonly LadderPage[];
  readonly tier1: readonly number[];
  readonly tier2: readonly number[];
}

/**
 * Merges tier 2's pages into tier 1's. Tier 2 wins a page only when it has fewer undetermined characters, those its
 * text marks and those it left out (`undetermined`), than tier 1 marked, and more glyphs; a tie keeps tier 1, and so does
 * a count tier 2 cannot tell (`null`). A page tier 1 read nothing of, and marked with no count, has failed on every
 * character found there, so any glyph of tier 2's wins it. A page won keeps what tier 1 said of
 * its pictures, which tier 2 does not read, has its lines where tier 2 says, and what its text says tier 2 failed on is marked, the caller marking
 * what tier 2 left out. No page of tier 1's is dropped, and a
 * page tier 1 lacks is taken.
 */
// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:0mw9ck — A character count never promotes a page; it may only prevent a worse reading replacing it
// canon:e9yzxn — Why a character count never promotes a page
export const mergePdfWorker: (
  pages: readonly LadderPage[],
  answer: readonly Pick<PdfWorkerAnswer["pages"][number], "page" | "text" | "lines" | "undetermined">[],
) => MergedPages = mergePdfWorkerImpl;

/** Why a page read from its picture was not merged. */
export type PictureNotMerged =
  /** The document has no such page. */
  | "no-such-page"
  /** It was not asked for. */
  | "not-asked"
  /** It holds text of its own, more than a page number, which a picture's reading never replaces. */
  | "holds-text";

/** Pages read from their pictures set into the document's: every page; those filled; of them those that kept their own
 *  page number with the transcription after it; and those not merged, with why. */
export interface MergedPictures {
  readonly pages: readonly LadderPage[];
  readonly filled: readonly number[];
  readonly appended: readonly number[];
  readonly refused: readonly { readonly page: number; readonly why: PictureNotMerged }[];
}

/** Merges text read from pages' pictures, by an engine or a model, into the pages `asked` for: it fills a page of no
 *  glyph, and is added after a page number, once. It never replaces text a page holds. A page filled is no longer
 *  marked as a picture. */
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export const mergePictures: (
  pages: readonly LadderPage[],
  read: readonly { readonly page: number; readonly text: string }[],
  asked: readonly number[],
) => MergedPictures = mergePicturesImpl;

/** An OCR page as text: its lines at or above the floor, and their text, each on a line; the words of those discarded,
 *  which are counted and not kept; the lines with no usable rectangle, which are dropped and counted; and whether any
 *  text is left. */
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export interface OcrText {
  readonly lines: readonly OcrLine[];
  readonly text: string;
  readonly unreadWords: number;
  readonly unanchored: number;
  readonly empty: boolean;
}

/** Takes the OCR worker's lines and the confidence floor and returns the page's text. */
export const ocrText: (lines: readonly OcrLine[], floor: number | null) => OcrText = ocrTextImpl;

/** What the OCR worker gave of one picture that stands beside a document's text, and what it is read by: the answer,
 *  with no letter, since the engine is measured on pages; the engine the first picture of the same request was read
 *  with, `null` for the first; the confidence floor; and the conversion that heads the document's chain, or `null`. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export interface PictureGiven {
  readonly answer: Omit<OcrWorkerAnswer, "cap" | "measuredBy"> | OcrWorkerRefused | StepFailed;
  readonly engine: { readonly name: string; readonly version: string } | null;
  readonly confidenceFloor: number | null;
  readonly conversion: Step | null;
}

/** One such picture read: its words and the lines they stand in, a chain of its own, whose cap is undetermined, who
 *  read it, and whether under four-fifths of its words were legible; or why it gave none, by the codes a page has, with
 *  the worker's own code for a refusal or a failure, and who read it, for a refusal as the worker's answer names itself:
 *  `null` for a failure, by which nobody answered. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export type PictureRead =
  | {
      readonly ok: true;
      readonly text: string;
      readonly lines: readonly OcrLine[];
      readonly chain: Chain;
      readonly producer: PageProducer;
      readonly partlyLegible: boolean;
    }
  | {
      readonly ok: false;
      readonly unread: Extract<
        PageUnread,
        | "worker-failed"
        | "file-unavailable"
        | "refused"
        | "engine-differs"
        | "not-legible"
        | "nothing-read"
        | "below-floor"
      >;
      readonly refusal: string | null;
      readonly producer: PageProducer | null;
    };

/** Reads one picture beside a document's text from the OCR worker's answer. It is one call and one judgment, so it is
 *  no reading of the machine's: the document's reading, its chain and its counts are none of its business, and the
 *  caller tries again a failure that may pass, before it asks this. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const readPicture: (answer: PictureGiven["answer"], given: Omit<PictureGiven, "answer">) => PictureRead =
  readPictureImpl;

/** The pages one way of reading produced: the text layer as a tier decoded it, with who made the layer; an engine's
 *  reading of pictures, with its letter, who measured it, and its calibration; a model's, with the same, each `null`
 *  where it has no calibration; or a held reading's pages under the chain they were read by. */
export type ReadPart =
  | {
      readonly by: "layer";
      readonly tier: 1 | 2 | null;
      readonly container: FormatKey;
      readonly producer: Producer | null;
      readonly pages: readonly number[];
    }
  | {
      readonly by: "ocr";
      readonly engine: string;
      readonly version: string;
      readonly cap: CapLetter | null;
      readonly measuredBy: string;
      readonly calibration: string | null;
      readonly pages: readonly number[];
    }
  // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
  | {
      readonly by: "model";
      readonly model: string;
      readonly version: string;
      readonly cap: CapLetter | null;
      readonly measuredBy: string | null;
      readonly calibration: string | null;
      readonly pages: readonly number[];
    }
  | { readonly by: "held"; readonly chain: Chain; readonly pages: readonly number[] };

/**
 * Composes a document's chain from the parts of its reading, in the order given: each part's own steps, stamped with
 * its pages where there is more than one part, the conversion before them all. Parts read by the same steps are one part. A text layer's letter is undetermined,
 * since a layer is itself a transcription nobody measured; one whose maker names an OCR product adds that engine's
 * step, unmeasured. A picture's reading is its pixels and then its engine or its model; a model's letter is refused with
 * no calibration beside it, and undetermined where it has none. A part of no
 * page is left out; a document with no text has no chain, `null`. A document without pages is one `layer` part with no
 * page listed, and is not left out. A held chain's check stands over the pages it was made on whose text is unchanged.
 * One conversion heads a chain: a held chain that names another is refused as misplaced.
 */
// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
export const composeChain: (
  parts: readonly ReadPart[],
  conversion: Step | null,
) =>
  | { readonly ok: true; readonly chain: Chain | null }
  | { readonly ok: false; readonly why: StepRefused | StepMisplaced | ChainStrengthens } = composeChainImpl;

/** The units of pages read, one a page, a long page in runs, a page of no glyph none. Their `seq` is the page. */
export const pageUnits: (pages: readonly LadderPage[]) => readonly Unit[] = pageUnitsImpl;

// ---- the provenance of a reading ----

/** Why a reading carries no digest of its text. */
export type NoDigest =
  /** Nothing gave any text. */
  | "no-text-read"
  /** The only text is what an earlier reading gave, and that reading recorded no digest that stands. */
  | "text-kept"
  /** The text is empty; two empty texts agree on nothing. */
  // canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
  | "text-empty";

/** Who read what: the form of this record; a digest and the length of the exact text a recognizer was given, and what
 *  of the document that was; every producer with the pages it produced (`null` for a document without pages); and each
 *  page (`null` for a document without pages, which is then one producer's whole). */
// canon:7kjcr1 — Reading provenance
export interface ReadingProvenance {
  readonly scheme: "reading-provenance/1";
  readonly textSha256: Sha256Hex | null;
  readonly noDigest: NoDigest | null;
  readonly chars: number;
  readonly scope: Classifiable["scope"];
  readonly producers: readonly { readonly producer: PageProducer; readonly pages: readonly number[] | null }[];
  readonly pages: readonly Pick<PageRecord, "page" | "producers" | "chars" | "textSha256">[] | null;
}

/** Pages whose text changed between two readings, with who produced them before and now (`null` for a page one of them
 *  does not have). */
export interface PagesChanged {
  readonly pages: readonly number[];
  readonly before: readonly PageProducer[] | null;
  readonly now: readonly PageProducer[] | null;
}

/** How a reading compares with the one before it. */
export type ProvenanceCompared =
  /** The same text was read: by the digest of what a recognizer was given, or, where the two were given different
   *  stretches of a document of pages, by every page's own. */
  | { readonly compared: "agrees" }
  /** Another text was, attributed: the pages that changed, by who produced them. None is listed where the readings
   *  carry no pages, or where every page's text is the same and only what joins them differs. */
  | { readonly compared: "differs"; readonly changed: readonly PagesChanged[] }
  /** Neither reading had any text. */
  | { readonly compared: "no-text" }
  /** One of them carries no provenance; or they digest different stretches and not both have pages; or they agree on the
   *  first stretch of a document without pages, whose rest has no digest: so whether the text changed is not known. It is
   *  never inferred from a tier or a chain. */
  | {
      readonly compared: "undetermined";
      readonly why: "earlier-unrecorded" | "this-unrecorded" | "scopes-differ" | "rest-not-compared";
    };

/** Compares a reading's provenance with the earlier one's, each `null` where it was never recorded. */
// canon:7kjcr1 — Reading provenance
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
export const compareProvenance: (
  earlier: ReadingProvenance | null,
  now: ReadingProvenance | null,
) => ProvenanceCompared = compareProvenanceImpl;
