// The contract of `fleet/ocr-worker`: the program beside the main program that reads one page of a captured document
// which is only a picture (a scanned PDF page, a photographed page) and answers its lines, each with its rectangle on
// the page image and the engine's own confidence, or a coded refusal that leaves the page unread. Here are the client
// the main program calls it through, over the service binding it holds, and every answer it can be given. The Worker
// itself is `src/worker.ts`, which only the bundler reads: nothing imported here reaches the engine, its language
// data, or a decoder.

import type { Facts, PixelsCode, PixelsRoute, Sha256Hex } from "@civicsmith/found-images";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import type { Anchor, CapLetter, Confidence } from "@civicsmith/found-text-chain";
import { ocrClient as ocrClientImpl } from "./src/client.ts";

// ---- what is asked ----

/** The namespaces captures are held under in the team's file store: the record's own, and scratch. A capture's bytes
 *  are at `<store>/captures/<sha256>`. */
// canon:zj31fe — Scratch
export type CaptureStore = "bio" | "scratch";

/** One page of one capture: the digest of the captured bytes, the namespace they are held under, and the page's index
 *  from zero. A picture file (JPEG or PNG) is a document of one page, page 0. The digest says where the bytes are: a
 *  page is read by ranges, so the Worker does not hold what it read to the digest, and whoever writes a capture under
 *  its digest answers for it. */
// canon:xn4v9a — The OCR worker reads one page per call and answers in lines, each with its rectangle on the page image
export interface PageRequest {
  readonly sha256: Sha256Hex;
  readonly store: CaptureStore;
  readonly page: number;
}

// ---- who answered ----

/** The engine an OCR worker carries, named by what its fidelity was measured on: the engine and its version (what a
 *  text chain's `ocr` step names), its language data, and the SHA-256 of the engine's compiled core and of that data. */
// canon:e9kdw0 — A chain, never a token
export interface EngineIdentity {
  readonly name: string;
  readonly version: string;
  readonly model: string;
  readonly coreSha256: Sha256Hex;
  readonly modelSha256: Sha256Hex;
}

/** Which program answered: `build`, the version its deployment gave the running Worker (null when it was given none,
 *  never a value compiled in), and the engine that build carries. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface Answerer {
  readonly build: string | null;
  readonly engine: EngineIdentity;
}

/** Why a Worker's engine cannot be used. */
export type EngineFault =
  /** The engine's core did not arrive as a module the platform compiled. */
  | "core-not-compiled"
  /** The language data that arrived is not the data the engine's fidelity was measured with, by its SHA-256. */
  | "model-not-measured";

/** What the Worker says of itself: which build and engine answer, and `fault`, null when the engine is there and its
 *  language data, digested as it was loaded, is `engine.modelSha256`. The core's bytes cannot be read back from a
 *  compiled module, so `engine.coreSha256` is what the build was made from. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface OcrVersion extends Answerer {
  readonly ok: true;
  readonly fault: EngineFault | null;
}

// ---- a page read ----

/** One line the engine read: its text exactly as decoded, with nothing corrected, joined or trimmed; the engine's own
 *  confidence, or the stated `none` where it gave no usable number; and `source`, its rectangle in pixels of the page
 *  image that was read (`space` is `image-px`). */
// canon:xn4v9a — The OCR worker reads one page per call and answers in lines, each with its rectangle on the page image
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export interface OcrLine {
  readonly text: string;
  readonly confidence: Confidence;
  readonly source: Anchor;
}

/** The page image the lines' rectangles are in: its size; how it was made and the page's own `/Rotate` (null for a
 *  picture); how far clockwise it was turned beyond that to be upright (0, 90, 180 or 270); its resolution where the
 *  page states a size; and the SHA-256 of its samples. `found/images` makes the same pixels again: `pagePixels` with
 *  `decodeDct` and `allowTextPage` for a PDF page, `picturePixels` with `maxEdge`, `grey` and `prepare` for a picture,
 *  each turned by `turnedDeg`. `maxEdge` is null for a PDF page. */
export interface PageImage {
  readonly width: number;
  readonly height: number;
  readonly route: PixelsRoute;
  readonly rotateDeg: number | null;
  readonly turnedDeg: number;
  readonly dpi: { readonly x: number; readonly y: number } | null;
  readonly maxEdge: number | null;
  readonly pixelsSha256: Sha256Hex;
}

/** How legible the page was: the words the engine found on it, and how many of them it rated as read. The engine's
 *  statement about its own reading, not a measure of accuracy. */
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
export interface Legibility {
  readonly words: number;
  readonly read: number;
}

/** What a reader must know of a page's reading beside its text. */
export type ReadingNote =
  /** Under four-fifths of the page's words were rated as read: the rest may be wrong or missing. */
  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  | "partly-legible"
  /** The engine could not tell which way up the page is, or a way up could not be tried; `turnedDeg` says how the
   *  page was read. */
  | "orientation-undetermined";

/** What the page came from: a page of a PDF, or a picture file. */
export type PageKind = "page" | "picture";

/** The boxes the engine drew that are not among the lines: those with no text, and those with text and no usable
 *  rectangle, whose text is not given because nobody could be shown where it came from. */
export interface DroppedBoxes {
  readonly blank: number;
  readonly unanchored: number;
}

/** A page read: which program answered; the page; its lines in reading order, at least one; what was dropped; the
 *  image they were read from; its legibility (null where the engine rated no words); its notes; and `cap`, the
 *  strongest letter this engine's reading supports, with `measuredBy`, the measurement that letter rests on. No
 *  confidence floor is applied: that is the caller's (`applyConfidenceFloor` of `found/text-chain`). The capture is not
 *  named: the answer is about the one its call asked for. */
// canon:qdr5q5 — OCR never raises a capture grade
export interface PageReading extends Answerer {
  readonly ok: true;
  readonly page: number;
  readonly kind: PageKind;
  readonly lines: readonly OcrLine[];
  readonly dropped: DroppedBoxes;
  readonly image: PageImage;
  readonly legibility: Legibility | null;
  readonly notes: readonly ReadingNote[];
  readonly cap: CapLetter;
  readonly measuredBy: string;
}

// ---- a page not read ----

/** The request is not one the Worker answers: `field` names the first part that is malformed (`body` when it is not
 *  the JSON of an object). Nothing was read. */
export interface BadRequest extends Answerer {
  readonly ok: false;
  readonly code: "bad-request";
  readonly field: "body" | "sha256" | "store" | "page";
}

/** The request names no route this build has, as a caller of another build's may. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface NoSuchRoute extends Answerer {
  readonly ok: false;
  readonly code: "no-such-route";
}

/** The Worker was deployed without its binding to the file store. */
export interface NotConfigured extends Answerer {
  readonly ok: false;
  readonly code: "not-configured";
}

/** The Worker's engine cannot be used, so no page can be read; nothing was read of the capture. */
export interface EngineAbsent extends Answerer {
  readonly ok: false;
  readonly code: "engine-absent";
  readonly fault: EngineFault;
}

/** The namespace holds no capture with that digest. */
export interface CaptureNotFound extends Answerer {
  readonly ok: false;
  readonly code: "capture-not-found";
}

/** The page could not be cut out of the file by ranges, or the capture is a picture, and the whole file is over its
 *  kind's published limit: its size, the limit's figure and its code. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export interface CaptureTooLarge extends Answerer {
  readonly ok: false;
  readonly code: "capture-too-large";
  readonly size: number;
  readonly bound: number;
  readonly key: BoundKey;
}

/** The capture is neither a PDF nor a JPEG or PNG picture. */
export interface NotAPageImage extends Answerer {
  readonly ok: false;
  readonly code: "neither-pdf-nor-picture";
}

/** The document has no page at that index; it has `pages`. */
export interface NoSuchPage extends Answerer {
  readonly ok: false;
  readonly code: "no-such-page";
  readonly pages: number;
}

/** The page could not be turned into pixels: `why`, the refusal `found/images` gave, with the codec feature, the
 *  failed check and the facts it stated; and, when an image is too large, the size measured, the ceiling's figure and
 *  its code. */
export interface PageNotRenderable extends Answerer {
  readonly ok: false;
  readonly code: "page-not-renderable";
  readonly why: PixelsCode;
  readonly feature?: string;
  readonly detail?: string;
  readonly facts?: Facts;
  readonly size?: number;
  readonly bound?: number;
  readonly key?: BoundKey;
}

/** A PDF page's image is larger than the largest measured to be read, alone in the Worker, without the platform ending
 *  it: its size in pixels, the bytes the engine would need for it, the ceiling's figure and its code. A picture is
 *  never refused so: it is made as small as the ceiling asks. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export interface FrameTooLarge extends Answerer {
  readonly ok: false;
  readonly code: "frame-too-large";
  readonly width: number;
  readonly height: number;
  readonly size: number;
  readonly bound: number;
  readonly key: BoundKey;
}

/** A PDF page's image has an edge longer than the engine takes: its size in pixels, and the longest edge, a figure of the
 *  engine's own. */
export interface FrameTooLong extends Answerer {
  readonly ok: false;
  readonly code: "frame-too-long";
  readonly width: number;
  readonly height: number;
  readonly bound: number;
}

/** The engine ran and gave nothing that could be shown to come from anywhere on the page: a blank page, noise, or a
 *  picture in which no line of text was found (then the engine did not run and nothing was dropped). A finding about
 *  the page, not a failure. */
export interface NothingRead extends Answerer {
  readonly ok: false;
  readonly code: "nothing-read";
  readonly kind: PageKind;
  readonly dropped: DroppedBoxes;
  readonly notes: readonly ReadingNote[];
}

/** Under a fifth of the page's words were rated as read, at every way up that could be tried: no text is given. */
// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
export interface NotLegible extends Answerer {
  readonly ok: false;
  readonly code: "not-legible";
  readonly kind: PageKind;
  readonly legibility: Legibility;
  readonly notes: readonly ReadingNote[];
}

/** The step a reading failed in: the read of the file store, the making of the page image, the engine's reading. */
export type FailedStage = "capture" | "image" | "engine";

/** Something failed that the Worker did not foresee: the step, the error's name, and its message cut to 200
 *  characters, a diagnostic for the operator and never shown to a member. The page is unread; a later call may read
 *  it. */
export interface ReadingFailed extends Answerer {
  readonly ok: false;
  readonly code: "reading-failed";
  readonly stage: FailedStage;
  readonly error: string;
  readonly detail: string;
}

/** What the Worker answers when it does not read a page. */
export type PageRefusal =
  | BadRequest
  | NoSuchRoute
  | NotConfigured
  | EngineAbsent
  | CaptureNotFound
  | CaptureTooLarge
  | NotAPageImage
  | NoSuchPage
  | PageNotRenderable
  | FrameTooLarge
  | FrameTooLong
  | NothingRead
  | NotLegible
  | ReadingFailed;

/** The Worker gave no answer of its own: the call threw (`status` null), or the platform answered in its place, with
 *  that status, as when it ended the Worker for its memory or its time. */
export interface Unreachable {
  readonly ok: false;
  readonly code: "unreachable";
  readonly status: number | null;
}

/** What answered is not an answer of this contract, whatever its status, or is about another page than the one asked
 *  for: a Worker of another build, most likely. Nothing of it is given. */
export interface AnswerUnreadable {
  readonly ok: false;
  readonly code: "answer-unreadable";
}

// ---- the client ----

/** The service binding to the OCR worker, as far as the client uses one. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export interface OcrBinding {
  fetch(
    url: string,
    init: { readonly method: string; readonly headers?: Record<string, string>; readonly body?: string },
  ): Promise<{ readonly status: number; json(): Promise<unknown> }>;
}

/** The OCR worker as the main program calls it. */
export interface OcrClient {
  /** Reads one page: one call of the Worker. What a page not read means for the record is the caller's. */
  // canon:xn4v9a — The OCR worker reads one page per call and answers in lines, each with its rectangle on the page image
  readPage(request: PageRequest): Promise<PageReading | PageRefusal | Unreachable | AnswerUnreadable>;
  /** Asks the Worker which build it is and whether its engine is there. */
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  version(): Promise<OcrVersion | NoSuchRoute | Unreachable | AnswerUnreadable>;
}

/** Takes the main program's service binding to the OCR worker and returns the client over it. Every answer is checked
 *  against this contract where it arrives, since the Worker may be of another build than the caller; no call throws,
 *  and none is made again. A caller with no binding has no client: that absence is the caller's to state. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export const ocrClient: (binding: OcrBinding) => OcrClient = ocrClientImpl;
