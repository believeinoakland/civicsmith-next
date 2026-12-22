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
  Detection,
  DocumentFormat,
  DocumentHead,
  DocumentRefusal,
  DocumentStructure,
  DocumentTotals,
  FormatKey,
  PieceBudget,
  Unit,
  UnitsCursor,
  UnitsPiece,
  Unread,
  UnreadFormat,
} from "@civicsmith/found-formats";
import type { Sha256Hex, Source } from "@civicsmith/found-formats-container";
import type { Marker, NotAPdf, Note, PdfRangeReading, PdfUnreadable, Producer } from "@civicsmith/found-formats-pdf";
import type { DocumentFacts, Rect } from "@civicsmith/found-passages";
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

/** Why a page, or part of it, has no text. */
export type PageUnread =
  /** It is a picture, no OCR worker is installed, and nothing is claimed of its text. */
  // canon:6jpmbz — An instance with no OCR worker claims nothing about a scan's text
  | "no-ocr-worker"
  /** It is a picture the OCR worker has not been asked for yet. */
  | "not-reached"
  /** The OCR worker could not be reached or failed; a later try may read it. */
  | "worker-failed"
  /** The OCR worker read it and refused it, finally: `refusal` on the page names why. */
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
  /** Text is there that no reader decoded; no PDF worker is installed, or it did no better. */
  | "undecoded"
  /** The page could not be reached in the file. */
  | "page-unreadable"
  /** Its reader was ended by the platform each time it was tried, and the caller gave the page up. */
  | "reader-ended"
  /** The document is encrypted. */
  | "encrypted";

/** Whether an unread page is owed to a later reading, which may read it, or settled, which would find the same. */
// canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
export declare const unreadStands: { readonly [W in PageUnread]: "owed" | "settled" };

/**
 * One page as the reading holds it, without its text: who produced the text, each producer in chain order where a page
 * number kept beside its transcription has two; its characters and glyphs; a digest of its text (`null` for a page of
 * no text); what tier 1 or tier 2 could not decode on it; why it has no text (`null` for a page with text); the
 * worker's refusal code; the regions of it that are pictures (`null` where they could not be listed), and how many
 * stand unread beside its text; and the share of its words the OCR engine rated as read, where it rated any. A page
 * under four-fifths is partly legible, and says so.
 */
// canon:7kjcr1 — Reading provenance
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export interface PageRecord {
  readonly page: number;
  readonly producers: readonly PageProducer[];
  readonly chars: number;
  readonly glyphs: number;
  readonly textSha256: Sha256Hex | null;
  readonly marks: readonly Marker[];
  readonly unread: PageUnread | null;
  readonly refusal: string | null;
  readonly pictures: readonly Rect[] | null;
  readonly unreadPictures: number;
  readonly legible: number | null;
  readonly partlyLegible: boolean;
}

// ---- what a reading begins with ----

/** The earlier reading of the same capture a reading starts from: its pages, its chain, and, for each page asked for
 *  again whose own text layer holds only its page number, that text, which the page's reading is added to. */
export interface HeldReading {
  readonly pages: readonly PageRecord[];
  readonly chain: Chain;
  readonly texts: readonly { readonly page: number; readonly text: string }[];
}

/** What a reading is for. */
export type ReadingPurpose =
  /** The document whole, from its bytes. Of `held`, the pages an OCR engine or a model transcribed are kept under the
   *  chain they were read by, and not asked for again; `null` for a first reading, or one that keeps nothing. */
  | { readonly read: "whole"; readonly held: HeldReading | null }
  /** Only these pages, by the OCR worker, at a member's request; everything else stands as held. A page the OCR worker
   *  read before is read again and its text replaced. */
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  | { readonly read: "ocr-pages"; readonly pages: readonly number[]; readonly held: HeldReading }
  /** Only these pages, transcribed from their pictures by a model, at a member's request: those no engine read. */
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
 *  page read, and the parts of the chain; of text only what the pending step still needs. Changed by no one but
 *  `answerStep`, which gives a new one. */
export interface ReadingState {
  readonly [stateBrand]: true;
}

/** Why a reading cannot begin. */
export type BeginRefusal =
  /** The conversion is not a step a chain begins with. */
  | { readonly ok: false; readonly code: "conversion-refused"; readonly why: StepRefused }
  /** A page asked for is not one the held reading has. */
  | { readonly ok: false; readonly code: "no-such-page"; readonly page: number }
  /** Pages were asked of the OCR worker and none is installed. */
  // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
  | { readonly ok: false; readonly code: "no-ocr-worker" };

/** Begins a reading. */
// canon:dr9exe — From capture to reading
export declare const beginReading: (
  input: ReadingInput,
) => { readonly ok: true; readonly state: ReadingState } | BeginRefusal;

/** The state as plain data, to be stored between steps and read back with `readState`. It grows with
 *  the pages read, by a digest and a few numbers each, and never with their text: the text in it is at most one
 *  piece's, and none once a piece is landed. */
export declare const stateJson: (state: ReadingState) => unknown;

/** Why stored data is not a state to go on from; each means the reading begins again. */
export type StateRefused =
  /** Not a state this package wrote, or one an earlier form of it wrote. */
  | "state-unreadable"
  /** The state of another capture's reading. */
  | "state-of-another-capture";

/** Reads a state back, checked as data from outside, for the capture it is about. */
export declare const readState: (
  value: unknown,
  capture: Sha256Hex,
) => { readonly ok: true; readonly state: ReadingState } | { readonly ok: false; readonly code: StateRefused };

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

/** Read the next piece of a document `found/formats` reads; with the first, how it opens and what it holds beside its
 *  text. */
export interface PieceStep {
  readonly ask: "piece";
  readonly needs: BytesNeeded;
  readonly format: DocumentFormat;
  readonly charset: string | null;
  readonly cursor: UnitsCursor | null;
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
// canon:xn4v9a — The OCR worker reads one page per call and answers in lines, each with its rectangle on the page image
export interface OcrWorkerStep {
  readonly ask: "ocr-worker";
  readonly page: number;
}

/** Ask a model for the text of these pages' pictures, on the account and within the limits the caller holds. */
export interface TranscriberStep {
  readonly ask: "transcriber";
  readonly pages: readonly number[];
}

/** Ask for the live calibration of an engine, by the name and version its first page was read with: once a reading. */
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
  | PagesStep
  | PdfWorkerStep
  | OcrWorkerStep
  | TranscriberStep
  | CalibrationStep
  | LandStep
  | FinishedStep;

/** The step a reading needs next. Asked again before it is answered, it is the same step. The order: the format; the
 *  document's pieces, or a PDF's pages with the PDF worker's reading of those that need it, each landed before the next
 *  is read, so a document is searchable as it is read; then the pages that are pictures, one at a time, those asked for
 *  first before the rest, each landed. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export declare const nextStep: (state: ReadingState) => ReadingStep;

// ---- the answers ----

/** A step that could not be done: the code its reader, worker or the caller gave, and whether trying again may succeed.
 *  `ended` says the platform ended the program that did it. */
export interface StepFailed {
  readonly ok: false;
  readonly code: string;
  readonly again: boolean;
  readonly ended: boolean;
}

/** The first piece of a document, or a later one. `head` and `structure` come with the first, `null` after it; a
 *  structure that could not be read does not lose the text. */
export interface PieceAnswer {
  readonly ok: true;
  readonly head: DocumentHead | null;
  readonly structure: DocumentStructure | DocumentRefusal | null;
  readonly piece: UnitsPiece;
}

/** A range of a PDF's pages as `readPdfRange` or an opened PDF's `range` gives it, with who made the text layer, `null`
 *  where the caller cannot say. */
export interface PagesAnswer {
  readonly ok: true;
  readonly range: PdfRangeReading;
  readonly producer: Producer | null;
}

/** The PDF worker's answer, in the shape its contract gives: its build, and each page's text or why it has none. */
export interface PdfWorkerAnswer {
  readonly ok: true;
  readonly build: string | null;
  readonly pages: readonly {
    readonly page: number;
    readonly text: string;
    readonly unread: "no-text-recovered" | "page-unreadable" | "page-over-bound" | null;
  }[];
}

/** One line an OCR engine read: its text, its confidence, and the rectangle of the image it was read from. */
export interface OcrLine {
  readonly text: string;
  readonly confidence: Confidence;
  readonly source: Anchor;
}

/** The OCR worker's reading of a page, in the shape its contract gives: its build and engine, the page's lines, the
 *  words it found and rated as read, and the strongest letter its reading supports with where that was measured. */
export interface OcrWorkerAnswer {
  readonly ok: true;
  readonly build: string | null;
  readonly engine: { readonly name: string; readonly version: string };
  readonly page: number;
  readonly lines: readonly OcrLine[];
  readonly legibility: { readonly words: number; readonly read: number } | null;
  readonly cap: CapLetter;
  readonly measuredBy: string;
}

/** The OCR worker read a page and gave no text, finally. */
export interface OcrWorkerRefused {
  readonly ok: false;
  readonly refused: "not-legible" | "nothing-read" | "page-refused";
  readonly code: string;
  readonly legibility: { readonly words: number; readonly read: number } | null;
}

/** A model's transcription: its name and version, and the text of each page it read. */
export interface TranscriberAnswer {
  readonly ok: true;
  readonly model: string;
  readonly version: string | null;
  readonly pages: readonly { readonly page: number; readonly text: string }[];
}

/** A live calibration of the engine asked about: its id and its letter, which stands in place of the one the worker
 *  states; or `null` for none. */
// canon:8yraw6 — Calibration
export type CalibrationAnswer = {
  readonly ok: true;
  readonly calibration: { readonly id: string; readonly letter: CapLetter | null; readonly measuredBy: string } | null;
};

/** The answer to a step, naming the step it answers. */
export type ReadingAnswer =
  | { readonly to: "format"; readonly answer: Detection | StepFailed }
  | { readonly to: "piece"; readonly answer: PieceAnswer | DocumentRefusal | StepFailed }
  | { readonly to: "pages"; readonly answer: PagesAnswer | NotAPdf | PdfUnreadable | StepFailed }
  | { readonly to: "pdf-worker"; readonly answer: PdfWorkerAnswer | StepFailed }
  | { readonly to: "ocr-worker"; readonly answer: OcrWorkerAnswer | OcrWorkerRefused | StepFailed }
  | { readonly to: "transcriber"; readonly answer: TranscriberAnswer | StepFailed }
  | { readonly to: "calibration"; readonly answer: CalibrationAnswer | StepFailed }
  /** The piece of this number is stored, whole. */
  | { readonly to: "land"; readonly n: number };

/** The answer is not to the step the reading is at. */
export type AnswerMismatch = "answer-mismatch";

/**
 * Takes the answer to the pending step and gives the state after it, the given state unchanged.
 *
 * A failure that may pass leaves the same step pending, and the caller tries again when it chooses. One that will not,
 * or a program the platform ended and the caller gave up on, costs what it was about and no more: a range of pages is
 * asked for again in halves until one page alone is stated unread; a page the OCR worker cannot read is stated; the PDF
 * worker's failure leaves tier 1's text standing; a calibration not read is none. Only a document that cannot be opened
 * ends its reading. A page is never read into another's place: an answer about pages not asked for is dropped and its
 * pages stay owed.
 */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export declare const answerStep: (
  state: ReadingState,
  answer: ReadingAnswer,
) => Promise<
  { readonly ok: true; readonly state: ReadingState } | { readonly ok: false; readonly code: AnswerMismatch }
>;

/** The steps answered from the file alone. */
export type LocalStep = FormatStep | PieceStep | PagesStep;

/** A file read for a reading's own steps. It keeps the one document it has open for the next step, since opening a PDF
 *  costs more than reading a range of it; `release` lets it go, and it opens again when next asked. */
export interface LocalReader {
  /** Does the step with this program's readers. Never rejects. */
  answer(step: LocalStep): Promise<ReadingAnswer>;
  release(): void;
}

/** Makes the reader of a file's local steps over its source, which it reads through and never beyond what a step needs.
 *  `yieldNow` is awaited between slices of long work; no answer depends on it. */
export declare const localReader: (source: Source, options?: { readonly yieldNow?: () => unknown }) => LocalReader;

// ---- what is read ----

/** The counts completeness rests on: units given; pieces and pages stated unread for good (`skipped`); pages and
 *  pictures a later reading may read (`owed`); and parts whose reading failed (`failed`). */
export interface Counters {
  readonly written: number;
  readonly skipped: number;
  readonly owed: number;
  readonly failed: number;
}

/** What a recognizer is given to say what the document is, and what of the document it is: `null` for all of it, else
 *  the pages (from, and up to but not including) or the units a long document's first piece held. */
export interface Classifiable {
  readonly text: SuppliedText;
  readonly scope: { readonly of: "pages" | "units"; readonly from: number; readonly to: number } | null;
}

/** What the first piece says of the document whole: its format and variant, how it was told, its title, how it opened
 *  (`null` for a PDF or a picture), what it holds beside its text (`null` where it could not be read), its pages where
 *  it has them, what of it a recognizer reads, and the recoveries a PDF's reader made. */
export interface FirstFacts {
  readonly detection: Extract<Detection, { readonly ok: true }>;
  readonly title: string | null;
  readonly head: DocumentHead | null;
  readonly structure: DocumentStructure | null;
  readonly pageCount: number | null;
  readonly classify: Classifiable;
  readonly notes: readonly Note[];
}

/**
 * One piece to store: its number, from zero, which makes storing it twice one storing; its units; the pages it speaks
 * for (none for a document without pages), whose earlier units it takes the place of; `kept`, the pages of the held
 * reading whose stored units stand; the lines an OCR engine read on those pages, each with the rectangle of the image
 * it came from; the document's chain through this piece; what its readers could not read; the counts and progress so
 * far, `read` of `total` in pages or bytes; and, with the first piece, the document's facts.
 *
 * The chain grows as pages are read, and is the document's own only with the last piece.
 */
// canon:bjba2f — The index holds the text of the capture's current chain only
export interface ReadingPiece {
  readonly n: number;
  readonly units: readonly Unit[];
  readonly pages: readonly PageRecord[];
  readonly kept: readonly number[];
  readonly lines: readonly OcrLine[];
  readonly chain: Chain | null;
  readonly unread: readonly Unread[];
  readonly counters: Counters;
  readonly progress: { readonly of: "pages" | "bytes"; readonly read: number; readonly total: number };
  readonly first: FirstFacts | null;
}

/** How complete a reading is: `whole`, nothing left out, owed or failed; `partial`, some of it; `stated`, a document
 *  whose reading was refused, with why; `none`, a document read to its end that holds no text. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export type Completeness = "whole" | "partial" | "stated" | "none";

/** Takes a reading's counts, whether more of it is to come and whether it was refused whole, and returns how complete
 *  it is: from these and nothing else, so no rule reads completeness from a tier, a chain or a length. */
export declare const completenessOf: (
  counters: Counters,
  at: { readonly more: boolean; readonly refused: boolean },
) => Completeness;

/** Why a document's reading was refused whole. */
export type StatedWhy =
  /** Its type is recognized and has no reader. */
  // canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
  | { readonly why: "no-reader"; readonly format: UnreadFormat }
  /** It is an archive: its files are read as documents of their own. */
  | { readonly why: "archive" }
  /** What it is could not be told. */
  | { readonly why: "format-undetermined"; readonly detail: string }
  /** It opens only with a password; or it is encrypted, and no PDF worker is installed that could open it. */
  | { readonly why: "encrypted" }
  /** Its reader refused it: a limit it is over, with its size and the limit, or damage. */
  // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
  | { readonly why: "refused"; readonly refusal: DocumentRefusal | NotAPdf | PdfUnreadable }
  /** Its reader was ended by the platform each time it was tried, before anything was read. */
  | { readonly why: "reader-ended" };

/**
 * A finished reading: how complete it is and, where it was refused whole, why; its chain, `null` where no text was
 * read; the highest tier that contributed, a floor that says nothing of any one page; its provenance; the document's
 * facts a citation's place is judged against, the pictures on a PDF's pages being on their page records; its counts;
 * its words, `read` of `total` (`null` where unread text cannot be counted); the document's totals where its format
 * counts them; and the pages owed to a later reading.
 */
// canon:33jd38 — A document that never reached a text surface carries no chain
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export interface FinishedReading {
  readonly completeness: Completeness;
  readonly stated: StatedWhy | null;
  readonly chain: Chain | null;
  readonly tier: Tier | null;
  readonly provenance: ReadingProvenance;
  readonly facts: Omit<DocumentFacts, "pageImages">;
  readonly counters: Counters;
  readonly words: { readonly read: number; readonly total: number | null };
  readonly totals: DocumentTotals | null;
  readonly owed: readonly { readonly page: number; readonly why: PageUnread }[];
}

// ---- the rules, each on its own ----

/** A page in hand: its text, and what its reader could not decode. */
export interface LadderPage {
  readonly page: number;
  readonly text: string;
  readonly undetermined: readonly Marker[];
}

/** Whether tier 2 is asked for these pages: their undecoded markers outnumber the glyphs of their text, an unread
 *  picture being no undecoded character, and not every marker is a picture's, since tier 2 reads no picture. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export declare const needsPdfWorker: (pages: readonly LadderPage[]) => boolean;

/** The pages tier 3 is asked for, ascending: those with no text layer, and those a picture fills whose text is at most
 *  a page number. None of an encrypted document. A page with a picture among its text is not one of them: nothing
 *  measured tells a chart from a photographed page, so its picture is counted unread and the page's text stands. */
// canon:vv43kp — A page has a text layer when something on it shows text
export declare const picturePages: (pages: readonly LadderPage[]) => readonly number[];

/** Tier 2's text set beside tier 1's: every page once, and the pages each tier gave text on, a page of no glyph being
 *  neither's. */
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
export interface MergedPages {
  readonly pages: readonly LadderPage[];
  readonly tier1: readonly number[];
  readonly tier2: readonly number[];
}

/**
 * Merges tier 2's pages into tier 1's. Tier 2 wins a page only when it has fewer undetermined characters, counted in
 * its text as those a decode failed on, than tier 1 marked, and more glyphs; a tie keeps tier 1. A page tier 1 read
 * nothing of, and marked with no count, has failed on every character found there. A page won keeps what tier 1 said of
 * its pictures, which tier 2 does not read, and what tier 2 failed on is marked. No page of tier 1's is dropped, and a
 * page tier 1 lacks is taken.
 */
// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:0mw9ck — A character count never promotes a page; it may only prevent a worse reading replacing it
// canon:e9yzxn — Why a character count never promotes a page
export declare const mergePdfWorker: (
  pages: readonly LadderPage[],
  answer: readonly { readonly page: number; readonly text: string }[],
) => MergedPages;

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
export declare const mergePictures: (
  pages: readonly LadderPage[],
  read: readonly { readonly page: number; readonly text: string }[],
  asked: readonly number[],
) => MergedPictures;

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
export declare const ocrText: (lines: readonly OcrLine[], floor: number | null) => OcrText;

/** The pages one way of reading produced: the text layer as a tier decoded it, with who made the layer; an engine's
 *  reading of pictures, with its letter and calibration; a model's; or a held reading's pages under the chain they were
 *  read by. */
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
  | { readonly by: "model"; readonly model: string; readonly version: string | null; readonly pages: readonly number[] }
  | { readonly by: "held"; readonly chain: Chain; readonly pages: readonly number[] };

/**
 * Composes a document's chain from the parts of its reading, in the order given: each part's own steps, stamped with
 * its pages where there is more than one part, the conversion before them all. A text layer's letter is undetermined,
 * since a layer is itself a transcription nobody measured; one whose maker names an OCR product adds that engine's
 * step, unmeasured. A picture's reading is its pixels and then its engine; a model's carries no letter. A part of no
 * page is left out; a document with no text has no chain, `null`. A document without pages is one `layer` part with no
 * page listed, and is not left out. A held chain's check stands over the pages it was made on whose text is unchanged.
 * One conversion heads a chain: a held chain that names another is refused as misplaced.
 */
// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
export declare const composeChain: (
  parts: readonly ReadPart[],
  conversion: Step | null,
) =>
  | { readonly ok: true; readonly chain: Chain | null }
  | { readonly ok: false; readonly why: StepRefused | StepMisplaced | ChainStrengthens };

/** The units of pages read, one a page, a long page in runs, a page of no glyph none. Their `seq` is the page. */
export declare const pageUnits: (pages: readonly LadderPage[]) => readonly Unit[];

// ---- the provenance of a reading ----

/** Why a reading carries no digest of its text. */
export type NoDigest =
  /** Nothing gave any text. */
  | "no-text-read"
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
  /** The same text was read. */
  | { readonly compared: "agrees" }
  /** Another text was, attributed: the pages that changed, by who produced them. None is listed where the readings
   *  carry no pages, or where every page's text is the same and only what joins them differs. */
  | { readonly compared: "differs"; readonly changed: readonly PagesChanged[] }
  /** Neither reading had any text. */
  | { readonly compared: "no-text" }
  /** One of them carries no provenance; or they digest different stretches of the document; or they agree on the first
   *  stretch of a document without pages, whose rest has no digest: so whether the text changed is not known. It is
   *  never inferred from a tier or a chain. */
  | {
      readonly compared: "undetermined";
      readonly why: "earlier-unrecorded" | "this-unrecorded" | "scopes-differ" | "rest-not-compared";
    };

/** Compares a reading's provenance with the earlier one's, each `null` where it was never recorded. */
// canon:7kjcr1 — Reading provenance
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
export declare const compareProvenance: (
  earlier: ReadingProvenance | null,
  now: ReadingProvenance | null,
) => ProvenanceCompared;
