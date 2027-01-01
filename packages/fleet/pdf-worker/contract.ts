// The contract of `fleet/pdf-worker`: tier 2 of a document's text. The PDF worker is a program beside the main program
// that carries a whole PDF engine, too heavy for the main program, and reads with it the text of pages the main
// program's own reader could not decode. This file is what the main program uses: the request, the answers, the
// refusals, and a typed client over the binding the main program holds. It imports no engine; the worker's own entry
// is `src/worker.ts`, which nothing imports.
//
// The worker reads a captured file from the team's file store under the key it is given, or the keys of the parts it
// is held in, checks its bytes against the digest given beside them, and writes nothing. A file too large to hold is read
// without its pictures, and one still too large without them is read a page at a time. Every refusal is a returned code;
// none is words for a person. Asking again for the same file and pages gives the same answer from the same build, except
// where a code says the store or the worker could not be reached.

import { pdfWorker as pdfWorkerImpl } from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";

// ---- what is asked ----

/** One part of a capture the file store holds in parts: the key of the file that holds it, as the caller composes it,
 *  and its size in bytes, at least 1. */
export interface FilePart {
  readonly key: string;
  readonly size: number;
}

/** Which of the file's pages to read: `count` from `from`, counted from zero; `from` is 0 when absent, and `count` the
 *  pages left when absent or when more than are left. Only the pages asked for are decoded. */
export interface PagesAsked {
  readonly from?: number;
  readonly count?: number;
}

/** Which file to read, and which of its pages. The file is named by `key`, its key in the file store, or, where the
 *  store holds it in parts, by `parts`, all of them in the file's order; the caller composes every key, and the worker
 *  knows no layout of the store. `digest` is the SHA-256 of the whole file as 64 lower-case hexadecimal characters:
 *  whichever way the file is held, no text of it is given unless its bytes, whole and in order, have that digest. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
export type ReadRequest = PagesAsked & { readonly digest: string } & (
    | { readonly key: string; readonly parts?: undefined }
    | { readonly parts: readonly FilePart[]; readonly key?: undefined }
  );

// ---- what is answered ----

/** The version of the worker's build that answered, as it was deployed; null when its deployment states none, never a
 *  version supplied in its place. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type Build = string | null;

/** Why a page of a reading holds no text. */
export type PageUnread =
  /** No character but white space was recovered from the page: it may be a scan, be blank, show text the engine cannot
   *  decode, or have lost its content, or what says that it is encrypted, where the file is damaged or cut. Which one
   *  is not judged here. */
  // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
  | "no-text-recovered"
  /** The page could not be reached: it is damaged, or it lies past the place where the file is damaged or cut. */
  | "page-unreadable"
  /** The page alone, without its pictures, is more than the worker holds of a file at once
   *  (`limit.pdf.worker_bytes`). */
  | "page-over-bound";

/** One page: its index from zero, its text as the engine decoded it, a line feed between one line and the next, and why
 *  it holds none, null when it holds some. The text is empty exactly when `unread` says why. Text placed outside the
 *  page's own box is left out, since the page does not show it.
 *
 *  `undetermined` counts the characters the page's content shows whose code nothing in the file, nor the engine, gives a
 *  character for, wherever they are placed. They are left out of the text and never given as the glyph's number. It is
 *  null when it cannot be told: the page was not reached, or some of its text is in a font the engine could not open.
 *  What a page lost where its content is damaged is not counted.
 *
 *  `lines` says where the lines of the text stand, as `LinesPlaced` of `found/formats-pdf` does: for each, as its line
 *  feeds part it, the rectangle in the page's own space, left, bottom, right and top, from a quarter of the letters' size
 *  under the baseline to three quarters above it and from the first letter to the last; `null` for a line of white space.
 *  It is left out where that of any line cannot be told, or there are over 2,000, and by a worker of an earlier build. */
// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:8ghvb1 — Undetermined is a first-class answer
export interface PageText {
  readonly page: number;
  readonly text: string;
  readonly lines?: readonly (readonly [number, number, number, number] | null)[];
  readonly unread: PageUnread | null;
  readonly undetermined: number | null;
}

/** The text of the pages asked for. `pageCount` is the document's pages, those its page tree declares and that cannot be
 *  found included, unless it declares more than a document may have (`limit.document.pages`); a file that has to be
 *  read a page at a time is counted by its page tree's word alone; `from` is where the
 *  reading began; `pages` holds each page of the range once, in order, and is empty when the range holds none.
 *  `cutShort` says the file ends before its closing index: it was read as far as it goes, or, when cut inside a later
 *  revision, as the last revision whole in it stands. */
export interface PagesRead {
  readonly ok: true;
  readonly build: Build;
  readonly pageCount: number;
  readonly from: number;
  readonly pages: readonly PageText[];
  readonly cutShort: boolean;
}

/** The request is not one this contract describes: `field` names the first part found wrong, in the order listed;
 *  a request that names both a key and parts is wrong at its key. */
export interface RequestMalformed {
  readonly ok: false;
  readonly build: Build;
  readonly code: "request-malformed";
  readonly field: "body" | "key" | "parts" | "digest" | "from" | "count";
}

/** The file is larger than this worker reads: its size, the bound it is over, both in bytes, and that bound's code. Over
 *  `limit.pdf.bytes`, the largest PDF read, nothing of it was read. Over `limit.pdf.worker_bytes`, the most the worker
 *  holds of a file at once, it was still over that bound without its pictures and attached files, and its pages could
 *  not be read one by one either, since the file is encrypted, its index does not lead to its number of pages, or it
 *  declares more pages than a document may have. Neither says that the file is refused, only that this worker did not read it. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export interface OverWorkerBound {
  readonly ok: false;
  readonly build: Build;
  readonly code: "over-worker-bound";
  readonly size: number;
  readonly bound: number;
  readonly key: "limit.pdf.bytes" | "limit.pdf.worker_bytes";
}

/** The file store holds no file under the key of a part: `part` is the first such part's place in the request, from
 *  zero. It does not say that the others are held. */
// canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
export interface PartNotFound {
  readonly ok: false;
  readonly build: Build;
  readonly code: "part-not-found";
  readonly part: number;
}

/** Why a well-formed request for a file within bounds was not read. */
export type NotReadCode =
  /** The file store holds no file under this key. It does not say the capture is not held: one held in parts has
   *  no file under the key of its whole, and is asked for by its parts. */
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  | "file-not-found"
  /** The document opens only with a password, which is not held. One encrypted with an empty password is read. */
  | "password-required"
  /** The engine could not open the file: it is not a PDF, or is damaged past repair, as an encrypted one is that has lost
   *  what its key is made from. */
  | "document-unreadable"
  /** The file under this key, or the parts together, have another digest than the one given, or a part another size than
   *  its own: the bytes are not the capture's, and no text of them is given. */
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  | "digest-mismatch"
  /** The worker was deployed without its binding to the file store. */
  | "store-not-bound"
  /** The file store failed to answer or to give the file whole. Asking again may succeed. */
  | "file-unreadable";

/** A well-formed request for a file within bounds, not read. */
export interface NotRead {
  readonly ok: false;
  readonly build: Build;
  readonly code: NotReadCode;
}

/** The worker reached answers no such method and path: it and the main program are of builds whose requests differ.
 *  `build` is the one reached. */
export interface RouteUnknown {
  readonly ok: false;
  readonly build: Build;
  readonly code: "route-unknown";
}

/** What the worker answers to a request to read. */
export type ReadAnswer = PagesRead | RequestMalformed | RouteUnknown | OverWorkerBound | PartNotFound | NotRead;

/** Which build of the worker is answering. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface VersionAnswer {
  readonly ok: true;
  readonly worker: "pdf-worker";
  readonly build: Build;
}

/** Why the client has no answer of the worker's to give. */
export type Unanswered =
  /** No worker answered: the call failed before an answer came back whole (`status` null), or the platform answered in
   *  the worker's place, with that HTTP status, as when it ended the worker for its memory or its time. Asking again
   *  may succeed. */
  | { readonly ok: false; readonly code: "worker-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract, or not one to this request: a worker of another build, most
   *  likely. Nothing of it is given. */
  | { readonly ok: false; readonly code: "answer-unreadable" };

// ---- the client ----

/** The binding to the worker, as far as the client uses it: a Workers service binding is one. */
export interface PdfWorkerBinding {
  fetch(
    url: string,
    init: { readonly method: string; readonly headers?: Record<string, string>; readonly body?: string },
  ): Promise<{ readonly status: number; json(): Promise<unknown> }>;
}

/** The PDF worker as the main program calls it. No method throws or rejects. */
export interface PdfWorker {
  /** Asks for the text of a capture's pages. */
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  readText(request: ReadRequest): Promise<ReadAnswer | Unanswered>;
  /** Asks which build is answering. */
  version(): Promise<VersionAnswer | RouteUnknown | Unanswered>;
}

/** Takes the main program's binding to the worker and returns the worker as typed calls. Every answer is checked against
 *  this contract and against what was asked before it is returned, since the two programs are deployed apart. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export const pdfWorker: (binding: PdfWorkerBinding) => PdfWorker = pdfWorkerImpl;

// ---- what an installation gives the worker ----

/** What an installation of the worker sets: the names of its one binding, to the file store, which it only reads, and of
 *  the setting that holds its version; and its limits. `cpuMs` is the CPU limit of one invocation, `null` for the
 *  platform's own; `schedules` are cron lines, of which it has none; and `compatibilityDate` and `compatibilityFlags`,
 *  the platform's behavior it runs under. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
export type WorkerConfiguration = {
  readonly captures: "CAPTURES";
  readonly version: "VERSION";
  readonly cpuMs: number | null;
  readonly schedules: readonly string[];
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};

/** The worker's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
