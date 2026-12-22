// The contract of `fleet/pdf-worker`: tier 2 of a document's text. The PDF worker is a program beside the main program
// that carries a whole PDF engine, too heavy for the main program, and reads with it the text of pages the main
// program's own reader could not decode. This file is what the main program uses: the request, the answers, the
// refusals, and a typed client over the binding the main program holds. It imports no engine; the worker's own entry
// is `src/worker.ts`, which nothing imports.
//
// The worker reads a captured file from the team's file store by its digest and writes nothing. Every refusal is a
// returned code; none is words for a person. Asking again for the same capture and pages gives the same answer from
// the same build, except where a code says the store or the worker could not be reached.

import { pdfWorker as pdfWorkerImpl } from "./src/client.ts";

// ---- what is asked ----

/** The part of the file store a capture is read from: the team's record, or the scratch space live verification runs
 *  in. Each is the first part of a stored file's name. */
// canon:zj31fe — Scratch
export type Namespace = "bio" | "scratch";

/** Which capture to read, and which of its pages. `capture` is its SHA-256 digest as 64 lower-case hexadecimal
 *  characters. The pages are `count` from `from`, counted from zero; `from` is 0 when absent, and `count` the pages
 *  left when absent or when more than are left. Only the pages asked for are decoded. */
export interface ReadRequest {
  readonly capture: string;
  readonly namespace: Namespace;
  readonly from?: number;
  readonly count?: number;
}

// ---- what is answered ----

/** The version of the worker's build that answered, as it was deployed; null when its deployment states none, never a
 *  version supplied in its place. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type Build = string | null;

/** Why a page of a reading holds no text. */
export type PageUnread =
  /** No character but white space was recovered from the page: it may be a scan, be blank, show text the engine cannot
   *  decode, or have lost its content where the file is damaged or cut. Which one is not judged here. */
  // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
  | "no-text-recovered"
  /** The page could not be reached: it is damaged, or it lies past the place where the file is damaged or cut. */
  | "page-unreadable";

/** One page: its index from zero, its text as the engine decoded it, a line feed at each line's end, and why it holds
 *  none, null when it holds some. Text placed outside the page's own box is left out, since the page does not show it.
 *  An unreadable page's text is empty. */
// canon:8ghvb1 — Undetermined is a first-class answer
export interface PageText {
  readonly page: number;
  readonly text: string;
  readonly unread: PageUnread | null;
}

/** The text of the pages asked for. `pageCount` is the document's pages, those its page tree declares and that cannot be found
 *  included, unless it declares more than a document may have (`limit.document.pages`); `from` is where the reading began; `pages` holds each page of the range once, in order, and is empty when
 *  the range holds none. `cutShort` says the file ends before its closing index and was read as far as it goes. */
export interface PagesRead {
  readonly ok: true;
  readonly build: Build;
  readonly pageCount: number;
  readonly from: number;
  readonly pages: readonly PageText[];
  readonly cutShort: boolean;
}

/** The request is not one this contract describes: `field` names the first part found wrong, in the order listed. */
export interface RequestMalformed {
  readonly ok: false;
  readonly build: Build;
  readonly code: "request-malformed";
  readonly field: "body" | "capture" | "namespace" | "from" | "count";
}

/** The file is larger than this worker opens: its size, the most the worker opens, both in bytes, and that ceiling's
 *  code. Nothing of it was read. It says this worker did not read the file, not that the file is refused. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export interface OverWorkerBound {
  readonly ok: false;
  readonly build: Build;
  readonly code: "over-worker-bound";
  readonly size: number;
  readonly bound: number;
  readonly key: "limit.pdf.worker_bytes";
}

/** Why a well-formed request for a file within bounds was not read. */
export type NotReadCode =
  /** The file store holds no file under this digest in this namespace. It does not say the capture is not held: a
   *  capture held in parts has no file under its whole digest. */
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  | "no-file-at-digest"
  /** The document opens only with a password, which is not held. One encrypted with an empty password is read. */
  | "password-required"
  /** The engine could not open the file: it is not a PDF, or is damaged past repair. */
  | "document-unreadable"
  /** The worker was deployed without its binding to the file store. */
  | "file-store-unbound"
  /** The file store failed to answer or to give the file whole. Asking again may succeed. */
  | "file-store-failed";

/** A well-formed request for a file within bounds, not read. */
export interface NotRead {
  readonly ok: false;
  readonly build: Build;
  readonly code: NotReadCode;
}

/** What the worker answers to a request to read. */
export type ReadAnswer = PagesRead | RequestMalformed | OverWorkerBound | NotRead;

/** Which build of the worker is answering. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface VersionAnswer {
  readonly ok: true;
  readonly worker: "pdf-worker";
  readonly build: Build;
}

/** Why the client has no answer of the worker's to give. */
export type UnansweredCode =
  /** The binding failed before an answer came back whole. Asking again may succeed. */
  | "worker-unreachable"
  /** What came back is not an answer this contract describes: the platform's own error page, or a build that speaks
   *  another contract. */
  | "answer-unrecognized";

/** The worker gave no answer this contract describes. */
export interface Unanswered {
  readonly ok: false;
  readonly code: UnansweredCode;
}

// ---- the client ----

/** The binding to the worker, as far as the client uses it: a Workers service binding is one. */
export interface PdfWorkerBinding {
  fetch(
    url: string,
    init: { readonly method: string; readonly headers?: Record<string, string>; readonly body?: string },
  ): Promise<{ json(): Promise<unknown> }>;
}

/** The PDF worker as the main program calls it. No method throws or rejects. */
export interface PdfWorker {
  /** Asks for the text of a capture's pages. */
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  readText(request: ReadRequest): Promise<ReadAnswer | Unanswered>;
  /** Asks which build is answering. */
  version(): Promise<VersionAnswer | Unanswered>;
}

/** Takes the main program's binding to the worker and returns the worker as typed calls. Every answer is checked
 *  against this contract before it is returned, since the two programs are deployed apart. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export const pdfWorker: (binding: PdfWorkerBinding) => PdfWorker = pdfWorkerImpl;
