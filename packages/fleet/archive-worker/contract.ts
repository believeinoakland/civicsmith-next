// The contract of `fleet/archive-worker`: the archive worker as the main program uses it, a typed client over the
// binding the caller holds. It lists a stored archive and cuts its files as `listPacked` and `cutPacked` of
// `found/formats-container` do, by the same code, in a container with the memory for any window an archive within the
// published limits can need. The caller names the archive by its key, or by the keys of its parts, and its
// digest, and the worker reads it from the file store itself. Importing this contract brings in neither that program nor
// a decoder. Every refusal is a returned code, and nothing here carries a sentence a person reads.

import type {
  OverLimit,
  PackedArchive,
  PackedFormat,
  PackedListing,
  PackedMember,
  PackedRefusal,
  PackedRefusalCode,
  PackedRow,
  SourceUnreadableCode,
} from "@civicsmith/found-formats-container";
import { archiveWorker as archiveWorkerImpl } from "./src/client.ts";
import { workerConfiguration as workerConfigurationImpl } from "./src/configuration.ts";

// ---- the binding ----

/** An answer's body as it arrives: a platform `ReadableStream` of bytes, as far as the client uses one. */
export interface AnswerBody {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(): Promise<void>;
  };
}

/** The main program's service binding to the worker, as the platform gives it; the caller passes it in. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export interface ArchiveWorkerBinding {
  fetch(
    url: string,
    init: { method: string; body?: string },
  ): Promise<{
    readonly status: number;
    readonly headers: { get(name: string): string | null };
    readonly body: AnswerBody | null;
    json(): Promise<unknown>;
  }>;
}

// ---- who answers ----

/** Who answered: the build of the worker, and of the image its container runs, which the platform may replace later than
 *  the worker itself. Each is `null` where it was installed with none stated, and `image` where the container gave no
 *  answer. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export interface AnsweredBy {
  readonly build: string | null;
  readonly image: string | null;
}

/** The worker answers no such method and path: it and the main program are of builds whose requests differ. */
export type RouteUnknown = AnsweredBy & { readonly ok: false; readonly code: "route-unknown" };

/** Why the client has no answer of the worker's to give. The archive waits: asking again may succeed. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export type Unanswered =
  /** This instance has no archive worker: the caller holds no binding to one. */
  | { readonly ok: false; readonly code: "worker-absent" }
  /** No worker answered: the call failed before an answer came back whole (`status` null), or the platform answered in
   *  the worker's place, with that HTTP status. */
  | { readonly ok: false; readonly code: "worker-unreachable"; readonly status: number | null }
  /** What answered is not an answer of this contract: a worker of another build, most likely. Nothing of it is given. */
  | { readonly ok: false; readonly code: "answer-unreadable" };

// ---- the archive ----

/** One part of an archive the file store holds in parts: the key of the file that holds it, as the caller composes it,
 *  and its size in bytes, at least 1. */
export interface ArchivePart {
  readonly key: string;
  readonly size: number;
}

/** A stored archive, named by `key`, its key in the file store, or, where the store holds it in parts, by `parts`, all
 *  of them in the archive's order; the caller composes every key, and the worker knows no layout of the store. `digest`
 *  is the SHA-256 of the whole archive's bytes as 64 lowercase hexadecimal characters, whichever way it is held. */
// canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
export type StoredArchive = { readonly digest: string } & (
  | { readonly key: string; readonly parts?: undefined }
  | { readonly parts: readonly ArchivePart[]; readonly key?: undefined }
);

/** Why an archive was not reached. None but `over-limit` says anything of the archive itself. */
export type NotReached =
  /** The request is not a key or parts, a digest, a format and, for a cut, whether the format holds a TAR and a list of
   *  rows. Nothing was read. */
  | { readonly ok: false; readonly code: "request-malformed" }
  /** The worker was installed without its binding to the file store. */
  | { readonly ok: false; readonly code: "store-not-bound" }
  /** The worker was installed without its container. */
  | { readonly ok: false; readonly code: "reader-not-bound" }
  /** The file store holds no file under that key. It does not say the archive is not held: one held in parts has no file
   *  under the key of its whole, and is asked for by its parts. */
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  | { readonly ok: false; readonly code: "file-not-found" }
  /** The file store holds no file under the key of a part: `part` is the first such part's place among them, from zero.
   *  It does not say that those after it are held. */
  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  | { readonly ok: false; readonly code: "part-not-found"; readonly part: number }
  /** The file store failed while the file was read; the same request may succeed later. */
  | { readonly ok: false; readonly code: "file-unreadable" }
  /** The bytes held under that key, or the parts together, do not have the digest given, or a part is not of the size
   *  given: they are not the capture. Nothing of them was read as an archive. */
  | { readonly ok: false; readonly code: "digest-mismatch" }
  /** The container is reading another archive; it reads one at a time. The same request succeeds later. */
  | { readonly ok: false; readonly code: "reader-busy" }
  /** The container did not start, or stopped before it answered; the same request may succeed later. */
  | { readonly ok: false; readonly code: "reader-unavailable" }
  /** The file is larger than an archive that is opened may be. Nothing was read. */
  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  | OverLimit<"limit.archive.uploaded_bytes">;

// ---- the list ----

/** An archive listed. `listing` is what `listPacked` answers for the same bytes where memory is no bound. */
export type Listed = AnsweredBy & { readonly ok: true; readonly listing: PackedListing };

/** An archive that `listPacked` refuses, by the same codes. It is never refused for the memory its compression needs:
 *  one that needs more than the container has unpacks to more than the published limit, and is refused for that. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export type ArchiveRefused =
  | { readonly ok: false; readonly code: Exclude<PackedRefusalCode, SourceUnreadableCode> }
  | Extract<PackedRefusal, { readonly code: "archive-ambiguous" | "over-limit" }>;

export type NotListed = (AnsweredBy & (NotReached | ArchiveRefused)) | RouteUnknown | Unanswered;

// ---- the cut ----

/** A cut under way. `members` gives what `cutPacked` gives for the same rows, once. */
export type Cutting = AnsweredBy & { readonly ok: true; readonly members: AsyncIterable<PackedMember> };

export type NotCut = (AnsweredBy & NotReached) | RouteUnknown | Unanswered;

// ---- the version ----

/** What a running worker says of itself: who answers; which of its two bindings it was installed with, the file store
 *  and the container; and the largest archive it takes, in bytes. It does not wake the container to answer, so `image` is
 *  `null` here: a list or a cut names it. */
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export type WorkerVersion = AnsweredBy & {
  readonly ok: true;
  readonly worker: "archive-worker";
  readonly bound: { readonly store: boolean; readonly reader: boolean };
  readonly archiveBytes: number;
};

// ---- the client ----

/** The worker as the main program calls it. No call throws, and nothing in the file store is changed. */
export interface ArchiveWorker {
  /**
   * Lists a stored archive. The caller sends here what `listPacked` refused as `over-inline-bound`; any other archive of
   * these formats is listed too. No bytes come back until the whole archive is unpacked, which for one of the largest
   * takes minutes. The listing is then held whole, as `listPacked`'s is: 10,000 files of the longest names come to over
   * 100 MB of it.
   */
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  list(archive: StoredArchive, format: PackedFormat): Promise<Listed | NotListed>;
  /**
   * Cuts the files of `rows`, from a listing of the same archive made here or in the main program, in the archive's order
   * and in one pass, and streams their bytes as they are cut. Each file's `done` states its digest and is `cutPacked`'s
   * proof or refusal, made in the container; the client holds the bytes that arrived to the size it states, and does not
   * hash them. A cut broken off on the way, as when the container stops, is `source-unreadable` for the file it was in and
   * for each after it: the caller begins again with the rows it still wants. The container is held until every file was
   * taken or the caller stops, so a caller takes them without waiting on anything long, and one that wants none of them
   * still calls `return` on the iterator.
   */
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  cut(archive: StoredArchive, of: PackedArchive, rows: readonly PackedRow[]): Promise<Cutting | NotCut>;
  /** Asks the worker which build answers and what it was installed with. */
  version(): Promise<WorkerVersion | RouteUnknown | Unanswered>;
}

/** The archive worker behind `binding`. An instance without one has no binding: every method then answers
 *  `worker-absent`. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export const archiveWorker: (binding: ArchiveWorkerBinding | null | undefined) => ArchiveWorker = archiveWorkerImpl;

// ---- what an installation gives the worker ----

/** What an installation of the worker sets: the names of its bindings to the file store, which it only reads, and to its
 *  containers' class, and of the setting that holds its version; how that class's containers are run, with the size of
 *  the machine and the most at once; and its limits. `cpuMs` is the CPU limit of one invocation, `null` for the
 *  platform's own; `schedules` are cron lines, of which it has none; and `compatibilityDate` and `compatibilityFlags`,
 *  the platform's behavior it runs under. */
// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
export type WorkerConfiguration = {
  readonly captures: "CAPTURES";
  readonly reader: "READER";
  readonly readerClass: string;
  readonly version: "VERSION";
  readonly containers: {
    readonly schedulingPolicy: "default";
    readonly ssh: false;
    readonly logs: false;
    readonly machine: string;
    readonly most: number;
  };
  readonly cpuMs: number | null;
  readonly schedules: readonly string[];
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};

/** The worker's configuration, for the programs that bundle and install it. It names no copy's resource. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const workerConfiguration: WorkerConfiguration = workerConfigurationImpl;
