// The contract of `intake/captured-files`: the bytes of what is captured. It keeps each file under its digest, whole or
// as its parts come; says what a file is and holds it to its kind's limit; keeps the one index of who names a file, by
// which one is kept, cleared or found again; and gives every file taken in to be judged for safety.
//
// It alone holds the captured files, and knows a document by its id and nothing of it. Their bytes leave it by two ways
// only: `rawFiles`, given to `intake/file-safety`, which says whether a file may be used; and `keptFiles`, given to the
// packages that bring files in and work on them. It lives in the corpus.
//
// **The keeping rule.** An item that takes `FileHold` is for `intake/capture`, `intake/gathering`, `intake/review` and
// `intake/withholding` alone, which are given it and no other package is. It is internal: it applies no sight, and what
// it answers is told to nobody by itself. One that takes a transaction joins the caller's, open in the corpus, with
// this package's own store handle, awaits nothing, and what it wrote goes with that transaction where it is undone.
// Once such a transaction has committed the caller has the alarm armed, by `armCapture` of `intake/capture`.

import type { FormatKey } from "@civicsmith/found-formats";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { UseReader, UseReaderRegistered, UsesUnreadable } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  FileStore,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  RangeMalformed,
  Transaction,
} from "@civicsmith/kernel-store";
import { CAPTURED_FILES_PACKAGE as CAPTURED_FILES_PACKAGEImpl } from "./src/declare.ts";
import { filesTaken as filesTakenImpl } from "./src/feed.ts";
import { keptFiles as keptFilesImpl, rawFiles as rawFilesImpl } from "./src/keep.ts";
import { CAPTURE_LIMITS as CAPTURE_LIMITSImpl } from "./src/kinds.ts";
import {
  filesNamed as filesNamedImpl,
  letFilesGo as letFilesGoImpl,
  nameFile as nameFileImpl,
  namingOf as namingOfImpl,
  partsNamed as partsNamedImpl,
  waitsOutside as waitsOutsideImpl,
  whyOutOfUse as whyOutOfUseImpl,
} from "./src/naming.ts";
import {
  CAPTURED_FILES_READINGS as CAPTURED_FILES_READINGSImpl,
  capturedFilesRebuild as capturedFilesRebuildImpl,
} from "./src/readings.ts";
import {
  armFiles as armFilesImpl,
  fileHold as fileHoldImpl,
  registerFileUse as registerFileUseImpl,
  startCapturedFiles as startCapturedFilesImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to the scheduler: its name, the corpus, its tables, no id kind, and its
 *  dependencies. Which document names which file is exported in either kind of a team's copy. What this installation
 *  alone needs to know of its files (when one was kept, its parts, what waits outside the record, what a piece of work
 *  still needs) travels as never exported, with no rows; and the last position given in `filesArrived` of
 *  `intake/capture` is exported for administrators only. Nothing here says who a source is. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURED_FILES_PACKAGE: PackageDeclaration<CorpusScope> = CAPTURED_FILES_PACKAGEImpl;

/** What this package's exported rows name, for an export: each file a document names, as a captured file. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURED_FILES_READINGS: OwnerReadings = CAPTURED_FILES_READINGSImpl;

/** This package's handle, given by the composition root to `intake/file-safety`; the four packages of the keeping rule
 *  are given the hold in its place (`fileHold`). */
export type FileKeeping = Branded<object, "FileKeeping">;
/** The hold on the captured files, by which the items of the keeping rule (in the head) are called. */
export type FileHold = Branded<object, "FileHold">;
/** Takes the handle, and returns the hold. The composition root gives it to `intake/capture`, `intake/gathering`,
 *  `intake/review` and `intake/withholding`, and to no other: whoever has it can read a file that is out of use, and
 *  says by it which files are kept. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const fileHold: (keeping: FileKeeping) => FileHold = fileHoldImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back. Every file
 *  a document names is told of again (`filesArrived` of `intake/capture`), as it was before; one whose bytes had not
 *  been read back when the copy was taken is read back first. The rebuild judges no file: what was found of one in the
 *  earlier copy stands until it is scanned in this one, since its bytes are put back under the digest that was scanned,
 *  so a document whose verdict travelled is in use at once, and one without waits. It arms no alarm. The composition
 *  root registers it with the package that puts a copy back, before that of `intake/capture`. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const capturedFilesRebuild: (keeping: FileKeeping) => OwnerRebuild = capturedFilesRebuildImpl;

/** What this package is given at startup: its store handle; the captured files, which no other package is given; its
 *  hold on the scheduler; and the clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:ddhejm — Three storage roles: the record, blobs and bulk
export type CapturedFilesStart = {
  readonly store: PackageStore;
  readonly files: FileStore;
  readonly scheduler: SchedulerHold;
  readonly clock: Clock;
};

/** This package's consumers could not be registered, or it was given other files than the captured ones (`fileKindOf`
 *  of `kernel/store`). */
export type FilesUnstartable = "files_unstartable";
/** Takes what this package is given; registers the consumers `capture-read-back` and `capture-clear`; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, before `startCapture` of `intake/capture`.
 *
 *  `capture-read-back` reads a file put in the store in parts back whole from there and holds it to its digest before
 *  anything names it as held (`filesArrived` of `intake/capture`), and one that is not its digest's bytes is put again
 *  from the parts it came in, which are kept until it is: whoever reads one page of it later has no such check to make.
 *  Where the parts no longer make that digest either, the file is given as not sound (`FileArrived.sound`), so that its
 *  document says what is wrong with it and not that it waits. So is a file held read back, where it may be altered
 *  (`registerFileUse`), once its bytes come again in parts. `capture-clear` removes the files that nothing names any
 *  longer: at its next run one whose last name was let go, as by an expunging, a purge or an abandoned upload; but a
 *  day after it was last kept one that nothing ever named, or that was kept again since it was last named, for whoever
 *  kept it may be about to name it. One that a locked copy names (`isLocked` of `kernel/store`) stays until that goes.
 *
 *  Each takes a claim, which expires by itself, before it creates anything, writes what completes a piece of work last,
 *  and leaves nothing that a second run would double. Where more is due than a batch, what has waited longest goes
 *  first: this package cannot see what objective a capture serves. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startCapturedFiles: (
  start: CapturedFilesStart,
) => Outcome<FileKeeping, FilesUnstartable, { readonly schedulerCode?: string }> = startCapturedFilesImpl;

/** Takes the hold, and leaves the alarm armed at what this package's consumers want, and at once where a file was taken
 *  in since the last firing, so that whoever judges files finds it. It is a part of `armCapture` of `intake/capture`,
 *  which alone calls it. By the keeping rule. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armFiles: (hold: FileHold) => Promise<void> = armFilesImpl;

// ---- what a file is ----

/** Why a document or a file is out of use now: the code `intake/file-safety` gives, or that it cannot be read. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type HeldFrom = ForeignCode | UsesUnreadable;

/** The kinds a file is held to a size by. */
export type SizedKind = "pdf" | "text" | "sheet" | "image" | "archive" | "other";

/** The bytes are more than the largest file of their kind that is read whole: the code names the kind the file was held
 *  to, so its limit is `CAPTURE_LIMITS`' for that kind; the size is the one the caller stated. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export type OverLimit = `over_limit_${SizedKind}`;

/** The team's files could not be reached, or the same bytes were just being cleared or put again. Nothing was kept, and
 *  the act may be made again. */
export type FilesUnavailable = "files_unavailable";

/** The largest file of each kind that is taken in, in bytes, from `found/runtime-limits`: a file is judged by the
 *  kind its bytes show, whatever its name says, and one of any other kind by `other`. An archive is held besides to
 *  what it unpacks to, how many files it holds and how deep. `documentPages` and `sheetRows` are the most pages of a
 *  document and rows of a spreadsheet read whole. They are stated here with the sizes and not judged here: a file shows
 *  how many it has only when it is read, which waits for its safety verdict, and the package that reads it says so. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type CaptureLimits = Readonly<Record<SizedKind, number>> & {
  readonly documentPages: number;
  readonly sheetRows: number;
  readonly archiveUnpacked: number;
  readonly archiveFiles: number;
  readonly archiveDepth: number;
};

/** The limits, frozen, for the screen that states them before a file is added. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const CAPTURE_LIMITS: CaptureLimits = CAPTURE_LIMITSImpl;

/** A position in a feed of this package's, or of one of the four that name files here, read back only by the feed that
 *  gave it. Positions only increase. */
export type CaptureFeedPosition = Branded<number, "CaptureFeedPosition">;

/** The parts together are not the digest's bytes; the upload is dropped. */
export type DigestMismatch = "digest_mismatch";

// ---- a file's use, and the files taken in ----

/** Takes the handle and the reader `intake/file-safety` offers of whether files are released (its `useReader`), and
 *  registers it; there is one. The record asks it only of a document's own capture; the four packages of the keeping
 *  rule ask it (`whyOutOfUse`), at each use, of a page's parts and of a redacted copy that waits (`PagePart.heldFrom`
 *  of `intake/gathering`, `Redaction.heldFrom` of `intake/withholding`, `companionOf` of `intake/review`,
 *  `approveRedaction` of `intake/withholding`); and this package asks it, as the same bytes come again, whether they
 *  are held as altered, by its code `file_altered` (`KeptFiles`). Until it is registered, and where it throws, each of
 *  those is out of use (`uses_unreadable`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const registerFileUse: (keeping: FileKeeping, reader: UseReader) => Outcome<true, UseReaderRegistered> =
  registerFileUseImpl;

/** One file the record took in: the position; when, from which it is said to be waiting; its digest and size; what it
 *  is: a document's capture, a part of a page, or a redacted copy that waits; the document it belongs to; the name and
 *  media type it came with; whether the system fetched it; and whether what is held is that digest's bytes, which is
 *  false only where they were found not to be and no parts make them (`startCapturedFiles`): `intake/file-safety` then
 *  holds it as altered, and never as waiting, until it is given again as sound. A file cut from an archive is a
 *  document's capture. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export type FileArrived = {
  readonly position: CaptureFeedPosition;
  readonly at: Instant;
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly is: "document" | "part" | "waiting_copy";
  readonly document: Id<"INFO">;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly fetched: boolean;
  readonly sound: boolean;
};

/** Takes the hold, a position to read after (`null` for the start) and a limit, and returns the files taken in since,
 *  in order, each once its whole is held under its digest and, where it was put in parts, was read back and found to be
 *  that digest's bytes, or to be so no longer (`FileArrived.sound`), with the position to read on from. One given as
 *  not sound, or altered since and held so (`registerFileUse`), is put again from the next arrival of the same bytes,
 *  and is then given again, to be judged anew. In a team's copy put back every file held is given again. No position is
 *  given twice, there either. By the keeping rule: it is what `filesArrived` of `intake/capture` answers whoever judges
 *  files or waits for them. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const filesTaken: (
  hold: FileHold,
  after: CaptureFeedPosition | null,
  limit: number,
) => { readonly files: readonly FileArrived[]; readonly next: CaptureFeedPosition | null } = filesTakenImpl;

/** The captured files as they are, whether or not they may be used. It is the one way their bytes leave these packages
 *  (`keptFiles`). `size` answers a file's size, and `read` a range of its bytes, of any file the record took in and of
 *  one that waits. A range that goes past the end is cut there, and one that doesn't begin at a byte of the file is
 *  `range_malformed`, however the file is held. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export type RawFiles = {
  readonly size: (capture: Sha256Hex) => Promise<Outcome<number, FileAbsent | FilesUnavailable>>;
  readonly read: (
    capture: Sha256Hex,
    offset: number,
    length: number,
  ) => Promise<Outcome<Uint8Array, FileAbsent | RangeMalformed | FilesUnavailable>>;
};

/** No such file is held. */
export type FileAbsent = "file_absent";

/** Takes the handle, and returns the raw files. The composition root gives them to `intake/file-safety` and to no
 *  other. The four packages of the keeping rule have the bytes by `keptFiles`, and keep the rule of a file's use
 *  themselves; every other package reads captured bytes through that one, which answers only for a file it has
 *  released. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
export const rawFiles: (keeping: FileKeeping) => RawFiles = rawFilesImpl;

// ---- keeping a file, and what names it ----

/** A file kept under its digest: its size, the kind it is held to a size by and its format, each by its bytes, whatever
 *  its name says; `null` for a format that can't be told. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export type FileKept = {
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly kind: SizedKind;
  readonly format: FormatKey | null;
};
/** A file that is being kept part by part, as text its caller may store. */
export type FileBegun = Branded<string, "FileBegun">;
/** The captured files as the four packages of the keeping rule reach them. Whoever reads bytes by it keeps the rule
 *  that `rawFiles` keeps by its one user: it gives out no content of a file before the record says that its document is
 *  in use, nor to anybody who may not see that document.
 *
 *  Keeping a file is no filing: until something names it (`nameFile`) it is no document's and is cleared a day after it
 *  was last kept, so one that is to wait longer is named. The same bytes kept again are kept once, and have that day
 *  anew, though whatever named them lets them go meanwhile; but a file held as altered is put again from them
 *  (`filesTaken`). Until it is, a read answers the old bytes, or that the files are unavailable. That holds of each read
 *  by itself: it may be put again between two of them, so what is put together of several is held to the digest. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:57kkxv — An upload is one capture under the digest of the whole file
export type KeptFiles = RawFiles & {
  /** Keeps a file as its bytes arrive, under the digest given, or `null` for the one they make. One over its kind's
   *  limit is stopped there, the detail saying how many bytes had come. */
  readonly keep: (
    file: AsyncIterable<Uint8Array>,
    is: Sha256Hex | null,
  ) => Promise<Outcome<FileKept, OverLimit | DigestMismatch | FilesUnavailable, { readonly bytes?: number }>>;
  /** Keeps bytes at hand that are to wait outside the record, and names them so (`FileNaming`), whatever their size:
   *  they are held to their kind's limit as they are pulled (`admitPulled` of `intake/gathering`). */
  readonly keepOutside: (
    bytes: Uint8Array,
    is: Sha256Hex,
  ) => Promise<Outcome<FileKept, DigestMismatch | FilesUnavailable>>;
  /** Begins a file that comes in parts, over any number of calls: its digest and its size, each `null` where not known
   *  yet. */
  readonly begin: (is: Sha256Hex | null, bytes: number | null) => Promise<FileBegun>;
  /** Adds the part at a place from 0, each but the last of 5 MiB or more (`FILE_PART_MIN` of `kernel/store`), and
   *  answers how many parts are held and their bytes together. The part last held may be given again and changes
   *  nothing; any other but the next is not kept, and `null` is answered. Refused as over a limit, the file is
   *  dropped. */
  readonly part: (
    begun: FileBegun,
    index: number,
    bytes: Uint8Array,
  ) => Promise<Outcome<{ readonly parts: number; readonly bytes: number } | null, OverLimit | FilesUnavailable>>;
  /** How many parts are held, and their bytes together; `null` for one dropped. */
  readonly held: (begun: FileBegun) => { readonly parts: number; readonly bytes: number } | null;
  /** Makes the whole of the parts, and answers it; or `null` where one call's time doesn't do, which only a file begun
   *  without its digest may need: it is then asked again. The whole is read back afterward (`startCapturedFiles`).
   *  Refused, the file is dropped, but where the files could not be reached. It is `file_absent` where the file begun was
   *  dropped before, or its whole was cleared since it was finished. */
  readonly finish: (
    begun: FileBegun,
  ) => Promise<Outcome<FileKept | null, FileAbsent | OverLimit | DigestMismatch | FilesUnavailable>>;
  /** Drops the parts of a file not finished, and wakes the alarm for them. One that nobody drops goes eight days after
   *  its last part. */
  readonly drop: (begun: FileBegun) => Promise<void>;
  /** What a file held is, `null` for one that is not. */
  readonly known: (capture: Sha256Hex) => FileKept | null;
};
/** Takes the hold, and returns the files, by the keeping rule. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const keptFiles: (hold: FileHold) => KeptFiles = keptFilesImpl;

/** What names a file: a document whose capture it is, or that holds it as an entry of its archive, as a part of its
 *  page, or as a redacted copy of it that waits, each but an entry with the name and the media type it came with, and
 *  whether the system fetched it, and a waiting copy with which of the document's it is, by the id its package gave it;
 *  or a piece of work of the calling package that still needs it, by that package's own id for it, which is no
 *  document's; or that it waits outside the record, for the inbox (`waitingFiles` of `intake/capture`). */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export type FileNaming =
  | { readonly as: "entry"; readonly document: Id<string> }
  | {
      readonly as: "document" | "part";
      readonly document: Id<string>;
      readonly name: string | null;
      readonly mediaType: string | null;
      readonly fetched: boolean;
    }
  | {
      readonly as: "waiting_copy";
      readonly document: Id<string>;
      readonly copy: string;
      readonly name: string | null;
      readonly mediaType: string | null;
      readonly fetched: boolean;
    }
  | { readonly as: "work"; readonly work: string }
  | { readonly as: "outside" };
/** Takes the hold, the open transaction, a file kept and what names it from now on, and records it, by the keeping
 *  rule. This is the one index of who names a file: by it a file is cleared or kept, a holder of the bytes is told of
 *  (`holdersOf` of `intake/capture`), and what a document names as anything but an entry is given to be judged for
 *  safety (`filesArrived` of `intake/capture`). An archive's file is so by the document it becomes. No package keeps a
 *  list of its own of who holds a file.
 *
 *  Two copies of one document that wait and are the same bytes are two names, and the file stays until both are let go;
 *  it is given to be judged once. A name given again changes nothing but that the file has no longer the day of one
 *  kept again (`KeptFiles`). It throws where the file is held no more, having been cleared since it was kept: so
 *  nothing is ever filed without its bytes, and the act, undone whole, may be made again. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const nameFile: (hold: FileHold, tx: Transaction, capture: Sha256Hex, named: FileNaming) => void = nameFileImpl;
/** Takes the hold, the open transaction, what names files, and the files, `null` for every one it names so, and lets
 *  them go, by the keeping rule: one that nothing names any longer is cleared as `startCapturedFiles` says. Of waiting
 *  copies the one named is let go, or with `null` every one of the document. To let go what is not named so changes
 *  nothing. */
export const letFilesGo: (
  hold: FileHold,
  tx: Transaction,
  named:
    | { readonly document: Id<string>; readonly as: "document" | "entry" | "part" }
    | { readonly document: Id<string>; readonly as: "waiting_copy"; readonly copy: string | null }
    | { readonly work: string }
    | "outside",
  captures: readonly Sha256Hex[] | null,
) => void = letFilesGoImpl;
/** Takes the hold, a document and a page's part or a waiting copy that it names, and answers why that file is out of
 *  use, `null` where it is in use, as `registerFileUse`'s reader says at this very moment. Of a document's own capture
 *  the record says it. By the keeping rule. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const whyOutOfUse: (hold: FileHold, document: Id<string>, capture: Sha256Hex) => HeldFrom | null =
  whyOutOfUseImpl;
/** Takes the hold and a digest, and returns every document that names that file and as what, each once. By the
 *  keeping rule: who may be told of one is `holdersOf` of `intake/capture`. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const namingOf: (
  hold: FileHold,
  capture: Sha256Hex,
) => readonly { readonly document: Id<string>; readonly as: Exclude<FileNaming["as"], "work" | "outside"> }[] =
  namingOfImpl;
/** Takes the hold and documents, and returns each `document` whose own file another, a page or an archive, names as its
 *  part or its entry, with that one, its `source`, once for the two, wherever either is among those asked. By the
 *  keeping rule. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const partsNamed: (
  hold: FileHold,
  documents: readonly Id<string>[],
) => readonly { readonly document: Id<string>; readonly source: Id<string> }[] = partsNamedImpl;
/** Takes the hold and a page or an archive, and returns the digest of each file it names as its part or its entry,
 *  whether or not a document is that file. By the keeping rule. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const filesNamed: (hold: FileHold, document: Id<string>) => readonly Sha256Hex[] = filesNamedImpl;
/** Takes the hold and a digest, and answers whether a file of those bytes waits outside the record (`waitingFiles` of
 *  `intake/capture`). By the keeping rule. */
export const waitsOutside: (hold: FileHold, capture: Sha256Hex) => boolean = waitsOutsideImpl;
