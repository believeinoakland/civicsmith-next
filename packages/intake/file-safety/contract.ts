// The contract of `intake/file-safety`: whether a captured file may be used. It scans every file the record takes in,
// keeps each verdict as a note beside it, and alone says that a file is released for use: from its notes and holds,
// each time it is asked, and never as something stored, since a later scan may withdraw it. It holds a file in which a
// threat was found, or of which an engine warned, until two members, or a second engine, release it; grades how risky
// a file is to open; shows a file as an inert view, one that waits in the inbox too, and as a copy rebuilt without its
// active parts; says when the original opens; and keeps the outside tools a team chose. It keeps no record of who
// opened, looked at or asked about which file. It is given the captured files as they are (`rawFiles` of
// `intake/captured-files`), and every other package reads captured bytes here, only once they are released. It changes nothing of a
// capture. It lives in the corpus.
//
// Everything is kept for a file of a document, never for bytes alone: two documents of the same bytes are judged apart,
// and no answer about the one tells that the other is held, but to a reader who may see both (`verdictNotes`). A
// document the call may not see answers exactly as one that is not held, in every item that takes a context.
//
// A call made for a member who is away may ask whether a file is in use and read one that is, and no more: what keeps
// or sends anything here, or hands a file to a member, asks for a member's own session, which such a call has not. What
// a reading of the stored bytes finds is no act of a member's, and is kept whoever's call met it (`judgeBytes`).

import type {
  AddressCode as AddressCheckCode,
  CallCode,
  CredentialName,
  FileScanner,
  Handling,
  HeldToolId,
  LicenseCode,
  MirrorState,
  NotRenderableCause,
  OfferedToolId,
  RefusedToolId,
  RefusedToolReason,
  RenderFailedCause,
  SafeViewRefused,
  ScannerLimits,
  Setting,
  SettingName,
  StoredObject,
  TestFailed,
  TestPassed,
  ToolKind,
  VerdictTool,
} from "@civicsmith/fleet-file-scanner";
import type { Capturing, DocumentNotInUse, FileAbsent, RawFiles } from "@civicsmith/intake-capture";
import type { FileKeeping } from "@civicsmith/intake-captured-files";
import type { ActiveMemberReader } from "@civicsmith/intake-fetch";
import type { MayOpen, NotTheReceiver, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotAnAdministrator,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { SecretPurpose, SecretsHold } from "@civicsmith/kernel-credentials";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold, UseReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  CapturedFiles,
  Clock,
  CorpusScope,
  DerivedFiles,
  FileStore,
  FilesUnavailable,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  RangeMalformed,
  Transaction,
} from "@civicsmith/kernel-store";
import { judgeBytes as judgeBytesImpl, soundSince as soundSinceImpl } from "./src/bytes.ts";
import {
  addSecurityTool as addSecurityToolImpl,
  askDeeperCheck as askDeeperCheckImpl,
  askSafeCopy as askSafeCopyImpl,
  askSafeView as askSafeViewImpl,
  askWaitingView as askWaitingViewImpl,
  FILE_SAFETY_PACKAGE as FILE_SAFETY_PACKAGEImpl,
  fetchSignatures as fetchSignaturesImpl,
  fileSafetyOf as fileSafetyOfImpl,
  releaseHold as releaseHoldImpl,
  removeSecurityTool as removeSecurityToolImpl,
  safeCopyOf as safeCopyOfImpl,
  safeView as safeViewImpl,
  scannerState as scannerStateImpl,
  securityTools as securityToolsImpl,
  standingHolds as standingHoldsImpl,
  takeBackRelease as takeBackReleaseImpl,
  testSecurityTool as testSecurityToolImpl,
  toolCatalog as toolCatalogImpl,
  verdictNotes as verdictNotesImpl,
  waitingView as waitingViewImpl,
} from "./src/declare.ts";
import { explainFinding as explainFindingImpl } from "./src/findings.ts";
import { forgetDocument as forgetDocumentImpl, forgetWaiting as forgetWaitingImpl } from "./src/forget.ts";
import { FILE_SAFETY_ITEMS as FILE_SAFETY_ITEMSImpl } from "./src/items.ts";
import { HELD_WHYS as HELD_WHYSImpl, useReader as useReaderImpl } from "./src/judge.ts";
import { TOOL_KEY as TOOL_KEYImpl } from "./src/keys.ts";
import {
  captureReader as captureReaderImpl,
  objectForUse as objectForUseImpl,
  readForUse as readForUseImpl,
  useChangesAfter as useChangesAfterImpl,
  useOf as useOfImpl,
} from "./src/reading.ts";
import { FILE_SAFETY_READINGS as FILE_SAFETY_READINGSImpl } from "./src/readings.ts";
import {
  openOriginal as openOriginalImpl,
  registerWaitingFiles as registerWaitingFilesImpl,
  safeCopyBytes as safeCopyBytesImpl,
  safeViewBytes as safeViewBytesImpl,
  startFileSafety as startFileSafetyImpl,
  waitingViewBytes as waitingViewBytesImpl,
} from "./src/start.ts";
import {
  MONTHLY_BUDGET as MONTHLY_BUDGETImpl,
  SAFETY_PAGE_MAX as SAFETY_PAGE_MAXImpl,
  VIEW_LIMITS as VIEW_LIMITSImpl,
  WORDS_MAX as WORDS_MAXImpl,
} from "./src/values.ts";

// ---- binding ----

/** What file safety declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its tables
 *  and its dependencies. Every row about a file names its document, so a purge of the document takes it; one about a
 *  file that waits names its inbox item, and goes with it (`forgetWaiting`). Notes, holds and their releases are
 *  exported, and since when a file's bytes were altered or sound again; what is waiting, the views and copies, the
 *  tools, their use and the hourly counts never are. No table holds a member beside a file, but for the members who
 *  released a hold or took that back. The use of a tool is kept by document, so that its count is taken through a
 *  reader's sight. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:m3nb22 — A count is a disclosure
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const FILE_SAFETY_PACKAGE: PackageDeclaration<CorpusScope> = FILE_SAFETY_PACKAGEImpl;

/** What file safety's exported rows name, for an export: nothing a check follows, since each is of a file that
 *  capture's own rows name. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILE_SAFETY_READINGS: OwnerReadings = FILE_SAFETY_READINGSImpl;

/** What the keys of outside tools are sealed for: they open in an administrator's own call, for a tool's test; in a
 *  member's, for what they ask of a tool; and in the scheduler's, for work that goes on by itself. */
// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
export const TOOL_KEY: SecretPurpose = TOOL_KEYImpl;

/** File safety's handle, given by the composition root to the packages that read files or whether they are in use. */
export type FileSafety = Branded<object, "FileSafety">;

/** The kinds of figure this package does not count itself, by the names a log tool is sent them under. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export type OtherFigure = "signin" | "credential" | "rate" | "handover" | "through";
/** Answers those figures from one instant to another, leaving out each it cannot read, or `null` when it can read
 *  none. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export type OtherFiguresReader = (
  from: Instant,
  to: Instant,
) => Promise<{ readonly [Figure in OtherFigure]?: number } | null>;

/** Answers the key a file is held under in the team's bucket, by its digest, for a worker that is given a file to
 *  read: a captured one, one that waits in the inbox, or one this package derived. The shape of `kernel/store`'s
 *  `fileKey` with the team's store given and, for a derived file, this package as its keeper. */
export type FileKeyReader = (files: CapturedFiles | DerivedFiles, digest: Sha256Hex) => string;

/** What file safety is given at startup: its store handle; the captured files' own handle, and the files as they are,
 *  which no other package is given; capture's handle; the handle of withholding, by which it learns who may open a
 *  limited document, and forgets one expunged; its own space of the files the system derives (`kernel/store`'s `derived`), where views and
 *  copies are kept; the key of a file; the scanner's client, which answers `scanner-absent` where the team has none;
 *  its holds on ops, the record, the scheduler, the sealed secrets and the catalog of what is put before members, bound
 *  with `FILE_SAFETY_ITEMS`; provenance's handle; the readers of the contribute capability, of active members and of
 *  the figures other packages count (`null` for none); the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type FileSafetyStart = {
  readonly store: PackageStore;
  readonly keeping: FileKeeping;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly raw: RawFiles;
  readonly derived: FileStore;
  readonly keyOf: FileKeyReader;
  readonly scanner: FileScanner;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly secrets: SecretsHold;
  readonly items: ItemHold;
  readonly provenance: Provenance;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly figures: OtherFiguresReader | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what file safety is given; registers with `intake/captured-files` `useReader`, for what the record does not ask
 *  about (`registerFileUse`), and `forgetDocument` (`registerDocumentForgetter`); registers its consumers and the producers
 *  of `FILE_SAFETY_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, which then gives `useReader` to `kernel/record`, `captureReader` to `substrate/datasets` and
 *  `substrate/analysis` and `forgetWaiting` to `intake/sources`, and fills `registerWaitingFiles`.
 *
 *  `file-scan` takes up every file capture took in (`filesArrived`) at the firing its arrival wakes, scans it, unless
 *  capture gives it as not sound, when it reads `file_altered` unscanned, looks its addresses up with each tool of web
 *  reputation, and does both again each week, a safe copy's scan too. A tool set to work on every file is given each
 *  file so, but where it is an outside company's (`ToolsAsked`) it is passed over for a file, and its safe copy, of a
 *  document limited to projects as the file would be sent: nobody asked, and only its receiver may. It is given the
 *  file at the next week's scan once the document is open. One found altered after it was captured it reads whole
 *  each day, looking its addresses up, and scans once it is the captured one again. `file-view` makes the safe views and
 *  safe copies asked for. `file-deeper` runs deeper checks and asks sandboxes for their results. `file-lists` keeps the
 *  web-reputation lists current and, where no signatures are mirrored, asks for them. `file-forward` sends the team's
 *  log tools the figures of each whole hour, by the names of the scanner's `CountKind`: this package's own, a view or a
 *  copy counted when it is made and never when it is looked at, and those of `OtherFiguresReader`; one that cannot be
 *  read is left out, never zero. No screen is given them. `file-clear` removes views and copies no row names, a waiting
 *  file's among them. Each takes a claim, which expires by itself, before it asks a tool for anything, writes what
 *  completes a piece of work last, waits for no answer past a bound, so that one large file holds up no other work, and
 *  asks nothing twice while an answer is owed. Where more is due than a batch, a file never scanned goes before one
 *  scanned again, and among each what has waited longest goes first; but once a weekly scan is four weeks late it has a
 *  share of each batch, up to a quarter of its files, so that however many files arrive the weekly scans go on. One
 *  with nothing to do wants no wake.
 *
 *  A failure here fails no capture, and no capture waits for it. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:nnpd3w — Web reputation is looked up without the address leaving the team
// canon:b9ywkf — An address check never sends the full address to anyone new
// canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
// canon:93fa8b — No file safety act changes a capture, and no scan delays, changes or refuses one
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startFileSafety: (
  start: FileSafetyStart,
) => Outcome<
  FileSafety,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFileSafetyImpl;

/** A value of another package's as an op answers it: the same fields, as plain data. */
export type AsData<T> = T extends readonly (infer Item)[]
  ? readonly AsData<Item>[]
  : T extends object
    ? { readonly [Key in keyof T]: AsData<T[Key]> }
    : T;

// ---- which file ----

/** Which file is asked about: a document, and `null` for its own capture, or the digest of another file held with it,
 *  as a part of a captured page or a redacted copy that waits to be approved. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export type FileAsked = { readonly document: string; readonly file: string | null };

/** The document is not held, or the call may not see it; the two answer alike. */
export type DocumentUnknown = "document_unknown";
/** The document holds no such file, or holds none at all, as a source that was cited and not captured. */
export type FileUnknown = "file_unknown";

/** The longest reason a member writes here, in characters. */
export const WORDS_MAX: 2000 = WORDS_MAXImpl;
/** A reason is blank or longer than `WORDS_MAX`. */
export type WordsMalformed = "words_malformed";

/** The position given is not one this read made. */
export type PositionMalformed = "position_malformed";
/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const SAFETY_PAGE_MAX: 200 = SAFETY_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type SafetyPage<T> = { readonly items: readonly T[]; readonly next: string | null };

// ---- whether a file may be used ----

/** Why a file is held out of use. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
export type HeldWhy =
  /** It has not been scanned yet. */
  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  | "awaiting_scan"
  /** The team has no file scanner. */
  | "scanner_absent"
  /** The scanner did not answer; it is asked again. */
  | "scanner_unreachable"
  /** The scanner has no signatures. */
  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  | "signatures_absent"
  /** The scanner's signatures are too old. */
  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  | "signatures_stale"
  /** The scanner ran and could not decide; it is asked again. */
  | "scan_undecided"
  /** The scanner could not read the file from the team's own storage; it is asked again. */
  | "file_unreadable"
  /** What the storage holds is no longer the bytes that were captured, as the last to read it whole found. No verdict
   *  or release is about the bytes it holds now, so it is withdrawn whatever they were. So too of a file that came in
   *  parts which no longer make the bytes captured (`intake/capture`'s `FileArrived.sound`), until they come again. */
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  | "file_altered"
  /** A scan hold stands on it, for a threat found or for a warning. */
  // canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
  | "scan_hold"
  /** It, or a file inside it, needs a password. A document that opens without one is not encrypted here, whatever it
   *  forbids its reader. */
  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  | "encrypted"
  /** No scanner that looked could look at all of it: a limit was reached, or it is of a kind the engine cannot open. */
  | "unscannable"
  /** It is over the most bytes a scanner takes. */
  | "too_large";

/** Every `HeldWhy`, in the order in which one is given where several hold: altered bytes, a hold, encryption, then the
 *  cause of the latest scan. */
export const HELD_WHYS: readonly HeldWhy[] = HELD_WHYSImpl;

/** The causes for which a held file has no verdict. The other is of a file that was looked at and flagged. */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type UncheckedWhy = Exclude<HeldWhy, "scan_hold">;

/** What could be done next about a held file: wait; ask for a deeper check, where another scanner is on, or where the
 *  tool of an engine whose warning alone holds the file is, which is then asked again, the caller or, where it is not
 *  theirs to ask, whoever `ToolsAsked` names; release the hold; ask for a copy
 *  without its password; ask the source for a readable copy; or tell an administrator, who can mend the scanner or add
 *  another. */
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
export type NextTry =
  "wait" | "deeper_check" | "release_hold" | "copy_without_password" | "readable_copy" | "tell_administrator";

/** Whether a file is released for use. `released`: since when, and by what: a scanner's clear verdict, or the release
 *  of its holds, whose releases are then given and are to be shown wherever the file is used. `held`: why; since when,
 *  which for one never scanned is when it arrived; the limit reached or the kind that could not be opened, as the
 *  engine names it, `null` for neither; and what could be done next, the lightest first. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export type FileUse =
  | {
      readonly use: "released";
      readonly since: Instant;
      readonly by: "clear_verdict" | "hold_released";
      readonly releases: readonly HoldRelease[];
    }
  | {
      readonly use: "held";
      readonly why: HeldWhy;
      readonly since: Instant;
      readonly limit: string | null;
      readonly next: readonly NextTry[];
    };

/** Takes the handle, the call's context, a document and one of its files (`null` for its capture), and returns whether
 *  the file is released for use now; or refuses. It is worked out from the notes and the holds each time, so a caller
 *  asks at each use and keeps no answer.
 *
 *  A file is released when a scanner cleared it and nothing stands against it. A scanner cleared it when it looked at
 *  all of it and named nothing, or when it found, or warned of, only what releases now cover. These stand against it:
 *  bytes that are altered; a hold, for a finding or a warning; and encryption, whoever found it and whatever any
 *  engine says of the rest. So releasing a hold lifts its findings and its warnings and no more: a file that no
 *  scanner has looked at, or that none could look at whole, and in which a sandbox found a threat, is held for that
 *  cause still. A sandbox's word can hold a file, and can release a hold as a second engine's, and clears no file that
 *  no scanner cleared. No act of members clears one either: they release holds. A released file stays released while a
 *  later scan is late, cannot be made or cannot decide: only a finding, a warning, encryption or altered bytes
 *  withdraws it, or a release taken back. */
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
// canon:57ccjg — No member's act releases a file that no scanner can clear
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
export const useOf: (
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
) => Outcome<FileUse, DocumentUnknown | FileUnknown> = useOfImpl;

/** Takes the handle, and returns the reader `kernel/record` asks whether a document's files are released
 *  (`registerUseReader`): released when every file asked about is, as `useOf` says; and else held, with the first
 *  `HeldWhy` in the order of `HELD_WHYS`. A file it holds nothing of is `awaiting_scan`, and so is an empty list. It
 *  takes no context, applies no sight, reads this package's own tables alone, and answers likewise for a part of a page
 *  and for a copy that waits. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const useReader: (safety: FileSafety) => UseReader = useReaderImpl;

/** A position in a feed of this package's, read back only by the feed that gave it. Positions only increase. */
export type SafetyFeedPosition = Branded<number, "SafetyFeedPosition">;

/** One change in whether a file is in use: the position; its document; the file, and whether it is the document's own
 *  capture; and that it came into use, or went out of it and why. */
export type UseChange = {
  readonly position: SafetyFeedPosition;
  readonly document: Id<string>;
  readonly file: Sha256Hex;
  readonly own: boolean;
  readonly at: Instant;
} & ({ readonly use: "released" } | { readonly use: "withdrawn"; readonly why: HeldWhy });

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the changes since, in
 *  order, with the position to read on from: for the packages that read a document once it is released, and that take
 *  what they derived of it out of search and answers once it is withdrawn. A withdrawal also flags everything that
 *  cites the document to be looked at again, in the commit that withdraws it, and capture is told of either
 *  (`useJudged`). Internal: it applies no sight, and what it says holds only until the next change, so a reader asks
 *  `useOf` before it acts. */
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
// canon:tnxf4b — The removal of cited material is never silent
// canon:rmtktn — The consequences of a change are written before the record of the change
export const useChangesAfter: (
  safety: FileSafety,
  after: SafetyFeedPosition | null,
  limit: number,
) => { readonly changes: readonly UseChange[]; readonly next: SafetyFeedPosition | null } = useChangesAfterImpl;

// ---- whether stored bytes are still those captured ----

/** Whether a file's stored bytes are those captured, as reading all of them says: they are; they are not; or they are
 *  still being read. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type BytesJudged = "captured" | "altered" | "under_way";
/** Takes the handle, the call's context, a document, one of its files (`null` for its capture) that a worker said is
 *  not the bytes captured, and when it said so, and judges that by reading the stored file whole; or refuses.
 *  `altered`: the file is held for `file_altered` now, by this reading or another, in a commit that does all a
 *  withdrawal does (`useChangesAfter`). `captured`: one begun at that instant or later found it whole. `under_way`: it
 *  is too large for this call, another call reads it, or that instant is still to come; `file-scan` ends it, and
 *  whoever waits asks again with the same instant. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:tnxf4b — The removal of cited material is never silent
export const judgeBytes: (
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
  since: Instant,
) => Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>> = judgeBytesImpl;
/** Takes the handle, a document and one of its files, and returns the instant at which its bytes were last found to be
 *  those captured after they had been found altered, `null` where they never were. What was read of the file before then
 *  may be of other bytes, and whoever keeps it gives it no more. Internal: it applies no sight. */
export const soundSince: (safety: FileSafety, document: Id<string>, file: Sha256Hex | null) => Instant | null =
  soundSinceImpl;

// ---- reading a file ----

/** The file is held out of use; the detail says why. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type FileNotInUse = "file_not_in_use";

/** Takes the handle, the call's context, a document, one of its files (`null` for its capture) and a range, and returns
 *  those bytes with the whole file's size, a range past the end cut there; or refuses. It asks at every range whether
 *  the file is still released. Captured bytes reach other packages by this contract alone: for use, here, by
 *  `objectForUse` and by `captureReader`; and for a member to look at, by `openOriginal` and `safeView`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
export const readForUse: (
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
  range: { readonly offset: number; readonly length: number },
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly size: number },
    DocumentUnknown | FileUnknown | FileNotInUse | RangeMalformed | FileAbsent | FilesUnavailable,
    { readonly why?: HeldWhy }
  >
> = readForUseImpl;

/** Takes the handle, the call's context, a document and one of its files, and returns the file as a worker of the fleet
 *  is told of one: its key, size and digest; or refuses. It is for one call to a worker, made at once. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:sppjdb — The nine fleet members: what each does, what it reads, and how it runs
export const objectForUse: (
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
) => Promise<
  Outcome<
    StoredObject,
    DocumentUnknown | FileUnknown | FileNotInUse | FileAbsent | FilesUnavailable,
    { readonly why?: HeldWhy }
  >
> = objectForUseImpl;

/** No document the call may see holds that capture. */
export type CaptureUnknown = "capture_unknown";
/** The capture holds more bytes than were asked for at most; the detail carries how many. */
export type CaptureOver = "capture_over";
/** Takes the handle, and returns the reader `substrate/datasets` and `substrate/analysis` are given: it takes the
 *  call's context, a capture's digest and the most bytes to read, and answers the bytes, the document whose sight
 *  applies and the capture's grade, or refuses. Where several documents the call may see hold those bytes, it is the
 *  earliest of those in which they are released; and where they are released in none, the refusal names the earliest.
 *  Asked for no bytes (0), it says only whether the capture may be read, answering none and never `CaptureOver`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const captureReader: (
  safety: FileSafety,
) => (
  ctx: CallContext,
  capture: Sha256Hex,
  maxBytes: number,
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly document: Id<string>; readonly grade: Grade },
    CaptureUnknown | DocumentNotInUse | CaptureOver | ForeignCode,
    OffendingItems & { readonly size?: number }
  >
> = captureReaderImpl;

// ---- verdict notes ----

/** A note's id. */
export type NoteId = Branded<string, "NoteId">;

/** What a note says was found: `clean`, the engine looked at all of it and named nothing; `found`, it named a threat;
 *  `suspicious`, it warned; `unknown`, it could not decide; `encrypted`; `unscannable`, a limit or the file's kind kept
 *  it from looking at all of it; `not_scanned`; for a web address, `listed` or `not_listed`; and, for the structure
 *  check, `flagged` or `not_flagged`. Only `clean` is clean. */
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
export type NoteResult =
  | "clean"
  | "found"
  | "suspicious"
  | "unknown"
  | "encrypted"
  | "unscannable"
  | "not_scanned"
  | "listed"
  | "not_listed"
  | "flagged"
  | "not_flagged";

/** Something in a file that could act when it is opened, found and never run: macros; a script; an action on opening; a
 *  form's own actions; a program or another file it starts; a control; an object of another program; a file embedded in
 *  it, or sent with it as a mail message carries its attachments; media that runs; or something it fetches from outside
 *  itself. */
export type ActivePart =
  | "macros"
  | "script"
  | "open_action"
  | "form_action"
  | "launch"
  | "control"
  | "embedded_object"
  | "embedded_file"
  | "rich_media"
  | "outside_reference";

/** One verdict note: what looked at the file, being a scan, a sandbox, a look at its web address, a scan of its safe
 *  copy, or this package's own check of its structure, which gives out nothing of the file; the tool, `structure` for
 *  that check; the engine and its version as it stated them; when the signatures or definitions it used were
 *  published, `null` where it said nothing; when; the result; what was found or warned of, by the engine's own names;
 *  why it was not scanned or not decided, or the limit or kind that kept the engine out; what the structure check
 *  found that could act; the deeper check of this document it was made for, `null` for none; and, for a finding or a
 *  warning carried here from another document of the same bytes, which one, `null` for its own. */
// canon:vnqq4n — Verdict note
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export type VerdictNote = {
  readonly note: NoteId;
  readonly looked: "scan" | "sandbox" | "address" | "copy" | "structure";
  readonly tool: VerdictTool | "structure";
  readonly engine: string;
  readonly version: string | null;
  readonly signaturesAt: Instant | null;
  readonly at: Instant;
  readonly result: NoteResult;
  readonly findings: readonly string[];
  readonly why: HeldWhy | CallCode | AddressCheckCode | null;
  readonly limit: string | null;
  readonly active: readonly ActivePart[];
  readonly deeperCheck: DeeperCheckId | null;
  readonly carriedFrom: Id<string> | null;
};

/** Takes a file, a position (or `null`) and a limit, and answers its notes, newest first. None is ever changed or
 *  removed while its document is held; a scan again adds one, except that a file not scanned again for the same reason,
 *  by the same tool, adds none.
 *
 *  A verdict is noted on the document it was made for. A finding or a warning alone is carried, with its hold, to
 *  another document of the same bytes, and only where every reader of that other may see the one it was made for: the
 *  one is open to the team, or is limited to at least every project the other is. It is judged as the two stand now,
 *  and anew when either is opened to the team or limited, or another arrives, so one that arrives after a finding is
 *  told of it at the next firing or request, and may be in use until then. Each hold is then released, or ends, by
 *  itself. Where it is not so, nothing is carried and nothing tells: the other is judged by its own scans. What was
 *  carried stays with its hold when the document it came from is limited afterward; `carriedFrom` then names that one
 *  only to a call that may see it, and to any other the note reads as the document's own.
 *
 *  None says who asked. One may show a scan made off its week, as one before an opening is, and never says why.
 *  Admitted to a member's session and to the assistant. */
// canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
// canon:vnqq4n — Verdict note
// canon:m3nb22 — A count is a disclosure
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const verdictNotes: Op<
  FileAsked & { readonly after: string | null; readonly limit: number },
  SafetyPage<VerdictNote>,
  ArgumentsMalformed | DocumentUnknown | FileUnknown | PositionMalformed,
  "look"
> = verdictNotesImpl;

/** What kind of threat an engine's name for a finding speaks of. */
export type FindingKind =
  | "downloader"
  | "dropper"
  | "trojan"
  | "macro"
  | "exploit"
  | "phishing"
  | "potentially_unwanted"
  | "heuristic"
  | "worm"
  | "ransomware"
  | "backdoor"
  | "virus"
  | "spyware"
  | "test_file";

/** Takes an engine's name for a finding, and returns the parts its naming gives: the kind of threat, the platform or
 *  kind of file, and the engine's own label, each `null` where the name does not give it. It rests on the name alone,
 *  says only what the engine calls it, and never throws. */
export const explainFinding: (name: string) => {
  readonly kind: FindingKind | null;
  readonly platform: string | null;
  readonly label: string | null;
} = explainFindingImpl;

// ---- the threat grade ----

/** Why a file is high risk to open. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export type ThreatReason =
  /** The team's Civicsmith did not fetch it: it was uploaded, pulled from the inbox, fetched in a member's own browser,
   *  made in person, or is a redacted copy. */
  // canon:z09fy7 — An upload, or a knock a member pulled, is never low
  | "not_fetched"
  /** Every address it was fetched from is listed, each by some tool of web reputation. */
  // canon:zwx918 — A document from a site known to be bad is still captured, as high risk, and opens first in the safe view
  | "address_listed"
  /** No address it was fetched from is known to be unlisted, and one waits to be looked up by a tool that is on. */
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  | "address_waiting"
  /** No address it was fetched from is known to be unlisted, and one could not be looked up by a tool that is on: its
   *  list is absent or stale, it did not answer, or its budget for the month is spent. */
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  | "address_unchecked"
  /** Its kind is one whose structure is not checked, or is not known. */
  // canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
  | "format_unchecked"
  /** Its structure has not been looked at yet. */
  | "structure_waiting"
  /** Its structure could not be read, or not all of it. */
  | "structure_unread"
  /** It holds something that could act; the parts are given beside it. It is no reason for a web page that the team's
   *  Civicsmith fetched, which is judged by its source alone. */
  | "active_content"
  | "encrypted"
  | "scan_hold"
  /** An archive that did not open whole, whose files are still being cut, or one of whose files is held no longer. */
  // canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
  | "archive_not_open"
  /** An archive that holds a symbolic link. */
  // canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
  | "archive_link"
  /** An archive one of whose files is high. A file cut from an archive is seen by all who see the archive, so the
   *  reason never speaks of one the call may not see. */
  // canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
  | "archive_file_high";

/** How risky a file is to open; and, for one that is high, everything found in it that could act, whether or not that is
 *  among the reasons. It is no capture grade, and says nothing of what the file is worth as evidence. */
// canon:h8jx35 — Threat grade
// canon:ecs5mn — The threat grade is computed at the time of asking, never stored as a fact of the capture
export type ThreatGrade =
  | { readonly threat: "low" }
  | {
      readonly threat: "high";
      readonly reasons: readonly ThreatReason[];
      readonly active: readonly ActivePart[];
    };

// ---- scan holds ----

/** A hold's id. */
export type HoldId = Branded<string, "HoldId">;

/** One finding a hold covers: the engine, the tool it answered through, whether it named a threat (`found`) or only
 *  warned, short of a finding (`warned`), and its own name for that. */
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
export type HoldFinding = {
  readonly engine: string;
  readonly tool: VerdictTool;
  readonly is: "found" | "warned";
  readonly name: string;
};

/** One member's part in releasing a hold, with their reason. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
// canon:xx89t3 — Every authored act is attributed
export type ReleaseWord = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** How a hold was released: by two members, or by a second engine that found the file clean, with its note. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
export type HoldRelease = { readonly hold: HoldId; readonly at: Instant; readonly findings: readonly HoldFinding[] } & (
  | { readonly how: "members"; readonly words: readonly [ReleaseWord, ReleaseWord] }
  | { readonly how: "second_engine"; readonly tool: VerdictTool; readonly engine: string; readonly note: NoteId }
);

/** How a hold that rests on warnings alone ended: each engine that warned looked at the whole file again and found it
 *  clean, with each one's note. Nothing was released, so nothing of it is shown where the file is used; a later warning
 *  places a new hold. */
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
export type WarningEnded = {
  readonly at: Instant;
  readonly looks: readonly { readonly tool: VerdictTool; readonly engine: string; readonly note: NoteId }[];
};

/** A scan hold: the file it is on; the findings it names, which never change; whether it rests on warnings alone, and
 *  is then shown as a warning; when it was placed; whether it stands; the one member's word already given for its
 *  release, `null` for none; how it was released, `null` while it stands or where it ended; how it ended without a
 *  release, `null` where it did not; every release taken back, with who did and why; and whether a second engine could
 *  release it, which one could only where every finding, and every warning, is the built-in scanner's. */
// canon:hk24kp — Scan hold
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
// canon:a7gg5j — A hold is released by two different members, each with a reason
export type ScanHold = {
  readonly hold: HoldId;
  readonly document: Id<string>;
  readonly file: Sha256Hex;
  readonly findings: readonly HoldFinding[];
  readonly warning: boolean;
  readonly placed: Instant;
  readonly stands: boolean;
  readonly word: ReleaseWord | null;
  readonly released: HoldRelease | null;
  readonly ended: WarningEnded | null;
  readonly takenBack: readonly (ReleaseWord & { readonly release: HoldRelease })[];
  readonly secondEngineMay: boolean;
};

/** Takes a position (or `null`) and a limit, and answers the holds that stand on files the caller may see, the longest
 *  placed first. Admitted to a member's session. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
export const standingHolds: Op<
  { readonly after: string | null; readonly limit: number },
  SafetyPage<ScanHold>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = standingHoldsImpl;

/** No hold of that id is on a file the caller may see. */
export type HoldUnknown = "hold_unknown";
/** The hold was released already, or has ended (`WarningEnded`). */
export type HoldReleased = "hold_released";
/** The caller gave the first word already: another member gives the second. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
export type SameMember = "same_member";

/** Takes a hold and a reason, and gives the caller's word for its release, answering the hold: the first word waits for
 *  a second, and the second, by another member, releases it. A first word lapses once its member has left the team, or
 *  while it cannot be told whether they have, and the next is then the first. A release covers this hold's findings and
 *  warnings alone, each as this engine's: another name, or the same from another engine, or a threat named where the
 *  engine had only warned, places a new hold, and a later scan that finds or warns of only what was released places
 *  none. The file returns to use when no hold stands and nothing else holds it
 *  (`useOf`).
 *
 *  Two things end a hold with no member's act, each by a look at the whole file made after the hold last began to
 *  stand, being when it was placed or when a release of it was last taken back; a look made before that ends nothing.
 *  A hold whose every finding and warning is the built-in scanner's is released once a different engine finds the file
 *  clean. One that rests on warnings alone ends once each engine that warned has found it clean (`WarningEnded`), and
 *  no other answer of theirs ends it. Admitted to a session of a member who holds contribute, at the reasoned rung: no
 *  machine gives a word. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
// canon:psrxfs — A release covers only the findings its hold named; a new finding places a new hold
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
// canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
export const releaseHold: Op<
  { readonly hold: string; readonly reason: string },
  ScanHold,
  ArgumentsMalformed | NotASession | CapabilityMissing | HoldUnknown | HoldReleased | SameMember | WordsMalformed,
  "authored"
> = releaseHoldImpl;

/** The caller gave no word for the hold's release. */
export type NotYourWord = "not_your_word";

/** Takes a hold and a reason, and takes back the caller's own word for its release. Before the second word it only
 *  leaves the hold standing. After it, the release is undone: the hold stands again, the file goes out of use, what
 *  cites it is flagged, and two new words release it, or an engine's look made after this (`releaseHold`), never one
 *  made before. What was done stays readable. Only the two whose words released a hold take that back; a second
 *  engine's release ends only with a new finding. Admitted to a member's session, at the reasoned rung. */
// canon:a7gg5j — A hold is released by two different members, each with a reason
// canon:tnxf4b — The removal of cited material is never silent
export const takeBackRelease: Op<
  { readonly hold: string; readonly reason: string },
  ScanHold,
  ArgumentsMalformed | NotASession | HoldUnknown | NotYourWord | WordsMalformed,
  "authored"
> = takeBackReleaseImpl;

// ---- a file's safety, whole ----

/** How the original would open for a member now. */
// canon:a6888d — When the original of a file opens
export type OriginalOpens =
  /** In one step: a low file, or a high one whose deeper check ended clean within the last day. `scanFirst` says that
   *  no scan of the last week stands, so one is run as it opens. */
  | { readonly opens: "in_one_step"; readonly after: "low" | "deeper_check"; readonly scanFirst: boolean }
  /** Once the member has read why it is high risk and confirmed each warning. One from a listed address is no
   *  exception. */
  // canon:zwx918 — A document from a site known to be bad is still captured, as high risk, and opens first in the safe view
  | { readonly opens: "after_warnings"; readonly confirm: readonly OpeningWarning[]; readonly scanFirst: boolean }
  /** Not now, and why. */
  | { readonly opens: "not_now"; readonly why: OriginalWithheld };

/** What a member confirms before a high-risk original opens without a deeper check: that it opens on their own device,
 *  and that they keep macros off. */
// canon:a6888d — When the original of a file opens
export type OpeningWarning = "own_device" | "macros_off";

/** No clean scan of the last week stands, and none could be made now. */
// canon:a6888d — When the original of a file opens
export type ScanNotFresh = "scan_not_fresh";

/** Why an original does not open. */
// canon:a6888d — When the original of a file opens
export type OriginalWithheld =
  /** The file is held out of use, for the `HeldWhy` its use gives, a scan hold and encryption included. */
  // canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  FileNotInUse | ScanNotFresh;

/** Everything said of one file's safety: the document and file; whether it is in use; how risky it is to open; its
 *  holds, newest first, released ones included; its latest scan by the built-in scanner; its latest deeper check; how
 *  its original opens; and what a deeper check and a safe copy the caller asked for would send where now, or whom to
 *  ask (`ToolsAsked`), the assistant being told what a member who may not ask is. */
// canon:6ee1tw — Opening a file
export type FileSafetyShown = {
  readonly document: Id<string>;
  readonly file: Sha256Hex;
  readonly use: FileUse;
  readonly threat: ThreatGrade;
  readonly holds: readonly ScanHold[];
  readonly latestScan: VerdictNote | null;
  readonly deeperCheck: DeeperCheck | null;
  readonly original: OriginalOpens;
  readonly deeperTools: ToolsAsked;
  readonly copyTools: ToolsAsked;
};

/** Takes a file, and answers its safety, worked out now. The threat grade is taken from the receipts the call may see,
 *  the most favorable of them, so one fetch by the team's Civicsmith from an address known to be unlisted suffices for
 *  its source. An address is known to be unlisted when every tool of web reputation that is on looked it up and none
 *  lists it, by the latest answer of each; where none is on, no address is listed. The grade takes the kind from the
 *  file's structure, whatever its size and name. An archive's rests on its files. Nothing records that it was asked.
 *  Admitted to a member's session and to the assistant. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:z09fy7 — An upload, or a knock a member pulled, is never low
// canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:ecs5mn — The threat grade is computed at the time of asking, never stored as a fact of the capture
// canon:6ee1tw — Opening a file
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const fileSafetyOf: Op<FileAsked, FileSafetyShown, ArgumentsMalformed | DocumentUnknown | FileUnknown, "look"> =
  fileSafetyOfImpl;

// ---- opening the original ----

/** The member has not confirmed every warning the file asks for. */
// canon:a6888d — When the original of a file opens
export type WarningsUnconfirmed = "warnings_unconfirmed";
/** The scan made before opening has not ended yet; ask again in a moment. */
export type ScanPending = "scan_pending";

/** An original as it is handed to a member: its bytes, which end in an error and never short; its size and digest; and
 *  the name and media type it came with, each somebody's statement. The edge gives it as a file to save, never shown in
 *  the page. */
export type OriginalOpened = {
  readonly bytes: AsyncIterable<Uint8Array>;
  readonly size: number;
  readonly digest: Sha256Hex;
  readonly name: string | null;
  readonly mediaType: string | null;
};

/** Takes the handle, the context of a member's call, a file and the warnings the member confirmed, and opens the
 *  original, or refuses, as `FileSafetyShown.original` says. Where no clean scan of the last week stands, the file is
 *  scanned first, by the built-in scanner alone, and opens only if that is clean; what it finds is noted and holds the
 *  file as any scan's would. A scan that names only what a release covers counts as clean here.
 *
 *  Nothing records who opened it, that it was opened, or what was confirmed: not a row, a count or a log line. The note
 *  of a scan made first is all that is left, and it says neither why the scan was made nor that anyone opened it. It is
 *  no op, since an op answers no stream. Only a member's session opens one. */
// canon:a6888d — When the original of a file opens
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
export const openOriginal: (
  safety: FileSafety,
  ctx: CallContext,
  asked: FileAsked,
  confirmed: readonly OpeningWarning[],
) => Promise<
  Outcome<
    OriginalOpened,
    | ArgumentsMalformed
    | NotASession
    | DocumentUnknown
    | FileUnknown
    | OriginalWithheld
    | WarningsUnconfirmed
    | ScanPending
    | FileAbsent
    | FilesUnavailable,
    { readonly why?: HeldWhy }
  >
> = openOriginalImpl;

// ---- the safe view ----

/** The most a safe view shows at once: pages of a document, characters of a text, sheets of a workbook, and cells of
 *  them together. */
// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
export type ViewLimits = {
  readonly pages: 500;
  readonly textCharacters: number;
  readonly sheets: number;
  readonly cells: number;
};
/** The limits, frozen, for the screen that states them. */
export const VIEW_LIMITS: ViewLimits = VIEW_LIMITSImpl;

/** Why a file has no safe view. */
export type NoView =
  /** Its kind has none: an archive, a recording, or a kind Civicsmith cannot read. */
  | "kind_not_shown"
  /** It needs a password. */
  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  | "encrypted"
  /** It is over what a view is made from, or its view would be over the most a view holds. */
  | "too_large"
  /** What the storage holds is no longer the bytes that were captured. */
  | "file_altered"
  /** The team has no file scanner, which makes the pages of documents. */
  | "scanner_absent"
  /** It cannot be drawn, for the cause beside it. */
  | "not_drawable"
  /** Drawing it was tried as often as it is by itself and failed, last for the cause beside it, though the file may be
   *  sound: `askSafeView` tries again. */
  | "not_drawn";

/** Why drawing a view failed on a file that may be sound, by the scanner's own codes: a failure of drawing, or any
 *  refusal that `NoView` has no code of its own for. */
export type DrawingFailed =
  | Exclude<RenderFailedCause, "first-page-over-limit" | "view-over-limit">
  | Exclude<
      SafeViewRefused["code"],
      "scanner-absent" | "encrypted" | "too-large" | "digest-mismatch" | "not-renderable" | "render-failed"
    >;

/** One sheet in a view of a workbook, or the one of a delimited file: its name; its rows from the first shown, each
 *  cell as the file last kept its value, no formula worked out and no link followed; the row to read on from, `null`
 *  after the last; and whether it could not be read. */
// canon:mmht2j — Safe view
export type SheetSeen = {
  readonly name: string;
  readonly cells: readonly { readonly row: number; readonly column: number; readonly text: string }[];
  readonly nextRow: number | null;
  readonly unread: boolean;
};

/** What a safe view shows, or how it stands. Each shows the file and could not act. None says when it was made, which
 *  would tell when somebody looked. `pages`: a PDF whose every page is one picture, with how many it shows of how many
 *  there are, `more` where the document has pages it does not show; `picture`: an image drawn again from its own
 *  pixels; both are read by `safeViewBytes`, or `waitingViewBytes`. `cells`: a spreadsheet's values. `text`: the
 *  file's own characters, as they are, for a plain text, a web page's or a message's source. `not_begun`: nobody has
 *  asked for it (`askSafeView`, `askWaitingView`). `waiting`: it is being made, or will be tried again, with why the
 *  last try failed, `null` for none. `none`: it has none, and why; the cause is given for `not_drawable` and
 *  `not_drawn`. */
// canon:mmht2j — Safe view
// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
export type ViewShown =
  | {
      readonly view: "pages";
      readonly digest: Sha256Hex;
      readonly pages: number;
      readonly sourcePages: number;
      readonly sourcePagesExact: boolean;
      readonly more: boolean;
    }
  | {
      readonly view: "picture";
      readonly digest: Sha256Hex;
      readonly width: number;
      readonly height: number;
    }
  | { readonly view: "cells"; readonly sheets: readonly SheetSeen[]; readonly sheetsInAll: number }
  | { readonly view: "text"; readonly text: string; readonly more: boolean }
  | { readonly view: "not_begun" }
  | { readonly view: "waiting"; readonly failed: DrawingFailed | null }
  | { readonly view: "none"; readonly why: Exclude<NoView, "not_drawable" | "not_drawn"> }
  | { readonly view: "none"; readonly why: "not_drawable"; readonly cause: NotRenderableCause }
  | { readonly view: "none"; readonly why: "not_drawn"; readonly cause: DrawingFailed };

/** A file's safe view, with whether the file is in use and, where it is held, why, so that one held for an
 *  `UncheckedWhy` is marked as not yet checked, and one held for what was found or warned of is marked as that. */
// canon:mmht2j — Safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type SafeView = { readonly of: Sha256Hex; readonly use: FileUse } & ViewShown;

/** Takes a file, and where in a spreadsheet to begin (`null` for its start), and answers its safe view, or that it is
 *  not begun; it begins none. A file has one whether or not it is in use, under a scan hold too, for whoever may see
 *  the document. It is derived: never a capture, never registered or graded, and nothing can cite it. Admitted to a
 *  member's session alone: before its verdict no machine reads a file. */
// canon:2ssvay — A held file still has its safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const safeView: Op<
  FileAsked & { readonly from: { readonly sheet: string; readonly row: number } | null },
  SafeView,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | FilesUnavailable,
  "look"
> = safeViewImpl;

/** Takes a file, and has its view of pages or its picture made, answering how the view stands: one that needs no
 *  making, is made or is being made is answered as it is, and one that was `not_drawn` is tried again. Who asked is not
 *  kept, nor when. It carries no rung, on the ground of machinery: it changes nothing of the record. Admitted to a
 *  member's session alone. */
// canon:2ssvay — A held file still has its safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const askSafeView: Op<
  FileAsked,
  SafeView,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | FilesUnavailable,
  "authored"
> = askSafeViewImpl;

/** There is no such view or copy to read: it is not made, or is not one that is read as bytes. */
export type NotMade = "not_made";
/** A view or a copy as it is handed to a member. */
export type DerivedOpened = {
  readonly bytes: AsyncIterable<Uint8Array>;
  readonly size: number;
  readonly digest: Sha256Hex;
  readonly mediaType: string;
};

/** Takes the handle, the context of a member's call and a file, and hands over its view of pages or its picture, or
 *  refuses. Nothing records it. */
// canon:mmht2j — Safe view
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const safeViewBytes: (
  safety: FileSafety,
  ctx: CallContext,
  asked: FileAsked,
) => Promise<
  Outcome<DerivedOpened, ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | NotMade | FilesUnavailable>
> = safeViewBytesImpl;

// ---- the safe view of a file that waits in the inbox ----

/** No inbox item of that id is held, or the call may not see it; the two answer alike. */
export type ItemUnknown = "item_unknown";
/** The item holds no file that waits: it had none, it was pulled, or what it held was removed. */
export type NothingWaits = "item_standing";

/** Answers the file that waits with an inbox item, with the name and media type its sender gave, to a member's own
 *  session that may see the item; or refuses. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type WaitingFileReader = (
  ctx: CallContext,
  item: Id<string>,
) => Outcome<
  {
    readonly capture: Sha256Hex;
    readonly bytes: number;
    readonly name: string | null;
    readonly mediaType: string | null;
  },
  ItemUnknown | NothingWaits
>;
/** A reader of waiting files is already registered. */
export type WaitingFilesRegistered = "waiting_files_registered";
/** Takes the handle and the reader `intake/sources` offers (its `waitingFile`), and registers it; there is one. Until
 *  it is, every item is unknown here. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export const registerWaitingFiles: (
  safety: FileSafety,
  reader: WaitingFileReader,
) => Outcome<true, WaitingFilesRegistered> = registerWaitingFilesImpl;

/** The safe view of a file that waits in the inbox: the item, the file, and what the view shows. Nobody has judged the
 *  file, and it is marked as not yet checked. */
// canon:mmht2j — Safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type WaitingView = { readonly item: Id<string>; readonly of: Sha256Hex } & ViewShown;

/** Takes an inbox item, and where in a spreadsheet to begin (`null` for its start), and answers the safe view of the
 *  file that waits with it, or that it is not begun; it begins none. Nothing here scans the file, or says whether the
 *  record holds the same bytes, which pulling it does. It is derived, as any safe view is, and nothing can cite it.
 *  Admitted to a member's session alone. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const waitingView: Op<
  { readonly item: string; readonly from: { readonly sheet: string; readonly row: number } | null },
  WaitingView,
  ArgumentsMalformed | NotASession | ItemUnknown | NothingWaits | FilesUnavailable,
  "look"
> = waitingViewImpl;

/** Takes an inbox item, and has the view of the file that waits with it made, as `askSafeView` does for a document's.
 *  It is drawn by the team's own scanner alone, or here, and the file is sent to no outside tool, whichever are on: its
 *  sender could be exposed by it before anyone took it in. A view is made anew for each item, so none tells by being
 *  there that the same file came before. Who asked is not kept, nor when. It carries no rung, on the ground of
 *  machinery. Admitted to a member's session alone. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:m3nb22 — A count is a disclosure
export const askWaitingView: Op<
  { readonly item: string },
  WaitingView,
  ArgumentsMalformed | NotASession | ItemUnknown | NothingWaits | FilesUnavailable,
  "authored"
> = askWaitingViewImpl;

/** Takes the handle, the context of a member's call and an inbox item, and hands over the view of pages or the picture
 *  made of the file that waits with it, or refuses. Nothing records it. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const waitingViewBytes: (
  safety: FileSafety,
  ctx: CallContext,
  item: Id<string>,
) => Promise<Outcome<DerivedOpened, NotASession | ItemUnknown | NothingWaits | NotMade | FilesUnavailable>> =
  waitingViewBytesImpl;

/** Takes the handle, the open transaction of the package that keeps the inbox, which it joins, and an item whose file
 *  waits no longer, being pulled, cleared or removed, and removes the view made of it, whose bytes are gone at the next
 *  run. Given to `intake/sources` by the composition root. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetWaiting: (safety: FileSafety, tx: Transaction, item: Id<string>) => void = forgetWaitingImpl;

// ---- asking an outside tool ----

/** A team's own id for a tool it added. */
export type ToolId = Branded<string, "ToolId">;

/** An outside tool that would be sent a file, as a member is shown it before they ask: which tool, what it does with
 *  what it is sent, and whether it is the team's own server. */
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export type ToolAsked = {
  readonly tool: ToolId;
  readonly offered: OfferedToolId;
  readonly handling: AsData<Handling>;
};

/** Whom to ask for what is not the caller's to ask for, as `intake/withholding`'s `whoMayOpen` answers it: the member
 *  who holds the material now, since they brought it in or it was handed to them; or `nobody`, once that member has
 *  left the team without handing it on, or where it is a file that the caller may not see. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type AskOf = MayOpen["ask"];

/** The tools an ask of the caller's would send a file to now; or why none would: none of the kind is on, each has spent
 *  its budget for the month, or none takes a file of this size; or every one that would take it is an outside
 *  company's, and the material is limited to projects by somebody else (`not_the_receiver`).
 *
 *  A file of a document limited to projects is sent to an outside company only as its receiver asks: the member who
 *  could open the document to the whole team now (`intake/withholding`'s `openToTeam`). The same is so of a tool that
 *  works on every file, which nobody asks: the weekly scan sends it no such file.
 *
 *  A tool is an outside company's unless its `Handling` shows that it is none, by three things together: `ownServers`;
 *  a `recipient` given by the catalog's code whose `company` is `null`; and `subProcessors` that name none,
 *  `not-stated` being no name. So one that runs in the organization's own account with a company is that company's;
 *  and so is every generic tool, whose recipient is an administrator's own words (`said`), which nothing here can
 *  judge, whatever they say. To anyone else who sees the document such a tool is left out here, and `askInstead` says
 *  whom to ask; it is `null` where nothing was left out for that. The team's own scanner, and a tool that is no
 *  outside company's, check the file as any other, whoever asks. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export type ToolsAsked = (
  | { readonly tools: readonly [ToolAsked, ...ToolAsked[]] }
  | { readonly tools: null; readonly why: NoTool | NotTheReceiver }
) & { readonly askInstead: AskOf | null };
/** No outside tool would take the file: none of the kind is on; or every one that is has spent its budget for the
 *  month; or the file is over what they take. A tool's budget is one for the whole team, so that it is spent is told
 *  whoever spent it; nothing says on what. */
// canon:m3nb22 — A count is a disclosure
export type NoTool = "no_tool_on" | "budget_spent" | "over_tools_size";
/** The tools the ask would use are not those the member was shown, so nothing was sent. A file goes only to tools its
 *  asker gave, and to each only while it is still on when the file is sent: one enabled after the ask gets nothing. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
export type ToolsChanged = "tools_changed";

/** A deeper check's id. */
export type DeeperCheckId = Branded<string, "DeeperCheckId">;

/** A deeper check: when it was asked for, and never by whom; whether it waits, runs or has ended, and when; how it
 *  ended; what each part said, `null` while it is awaited; and the tools that were on when it was asked for and were
 *  passed over, with why, `no_longer_on` for one off by the time the file would have been sent to it, and
 *  `limited_since` for an outside company's where the document was open when the check was asked for and was limited to
 *  projects before the file was sent, when its receiver may ask anew. `clean`:
 *  everything that ran is clean, and an engine different from the built-in one agreed. `flagged`: a part found, warned
 *  or was flagged by the structure check. `incomplete`: neither, as when a part could not run. */
// canon:7e07pa — A deeper check
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export type DeeperCheck = {
  readonly check: DeeperCheckId;
  readonly asked: Instant;
  readonly state: "waiting" | "running" | "ended";
  readonly ended: { readonly at: Instant; readonly result: "clean" | "flagged" | "incomplete" } | null;
  readonly parts: readonly {
    readonly tool: VerdictTool | "structure";
    readonly engine: string | null;
    readonly result: NoteResult | null;
  }[];
  readonly passedOver: readonly {
    readonly tool: OfferedToolId;
    readonly why: Exclude<NoTool, "no_tool_on"> | "no_longer_on" | "limited_since";
  }[];
};

/** Takes a file and the tools the member was shown it would be sent to, and asks for a deeper check, answering it, or
 *  the one already waiting or running, once the tools given are found to be those `ToolsAsked` gives this caller now,
 *  for either. Where one of them is an outside company's and the document is limited to projects, only its receiver may
 *  ask (`not_the_receiver`, judged first), and nothing is sent; whom to ask is in `ToolsAsked`. It runs the
 *  structure check, the built-in scanner, and every outside scanner and sandbox its asker gave that is still on and has
 *  budget left. The structure check flags a structure that cannot be read, encryption, and what acts outside the
 *  document, and not a form's scripts or automatic actions alone. Only the bytes are sent. What a part finds holds the
 *  file at once; a scanner in it that finds the file clean clears it as any scanner does. Who asked is not kept.
 *  Admitted to a member's session; what was sent cannot be taken back. */
// canon:7e07pa — A deeper check
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const askDeeperCheck: Op<
  FileAsked & { readonly tools: readonly string[] },
  DeeperCheck,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | NotTheReceiver | NoTool | ToolsChanged,
  "authored"
> = askDeeperCheckImpl;

// ---- the safe copy ----

/** Where a file's safe copy stands: it is being made; it is made, by which tool, with its digest, size, kind and what
 *  the tool names as removed (`removedInAll` how many); it was made and is kept back, since the first scan of it was
 *  not clean or could not be made, or a later one found, warned or met encryption; or it could not be made, and why,
 *  `limited_since` being as a deeper check's. A copy is scanned again each week, as an original is. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
export type SafeCopy = { readonly of: Sha256Hex } & (
  | { readonly copy: "waiting"; readonly since: Instant }
  | {
      readonly copy: "made";
      readonly tool: OfferedToolId;
      readonly digest: Sha256Hex;
      readonly size: number;
      readonly mediaType: string;
      readonly removed: readonly string[];
      readonly removedInAll: number;
      readonly made: Instant;
    }
  | { readonly copy: "kept_back"; readonly note: VerdictNote }
  | {
      readonly copy: "not_made";
      readonly why: CallCode | "kind_not_rebuilt" | "file_unreadable" | "too_large" | "no_longer_on" | "limited_since";
    }
);

/** The file has no verdict: it is held for an `UncheckedWhy`, and only its safe view is looked at for as long as that
 *  lasts, which for one that is encrypted, unscannable or too large may be for good. One under a scan hold has been
 *  looked at and is not refused by this. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:h5ts2y — A file no scan can clear stays held: encrypted, unscannable and too large to scan are lasting states, never a clear verdict
export type NoVerdict = "no_verdict";

/** Takes a file and the tools the member was shown it would be sent to, and asks for a copy rebuilt without the parts
 *  that act, answering how it stands. One made is answered as it is. For any other the caller must be one who may ask
 *  it of those tools, as for a deeper check (`not_the_receiver`), and the tools given must be those `ToolsAsked` gives
 *  them now: one being made is then answered as it is, and one that was not made or was kept back is tried again. The
 *  file is sent only to tools its asker gave that are still on. Who asked is not kept. Admitted to a member's session;
 *  what was sent cannot be taken back. */
// canon:a6888d — When the original of a file opens
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const askSafeCopy: Op<
  FileAsked & { readonly tools: readonly string[] },
  SafeCopy,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | NoVerdict | NotTheReceiver | NoTool | ToolsChanged,
  "authored"
> = askSafeCopyImpl;

/** Takes a file, and answers how its safe copy stands, `null` where none was asked for. Admitted to a member's
 *  session. */
export const safeCopyOf: Op<
  FileAsked,
  SafeCopy | null,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown,
  "look"
> = safeCopyOfImpl;

/** Takes the handle, the context of a member's call and a file, and hands over its safe copy, or refuses. It opens for
 *  a high-risk file with no deeper check and under a scan hold too, where the built-in scanner has found the copy
 *  itself clean within the last week; where no such scan stands, one is made first, and it opens only if that is clean.
 *  It is derived, as a safe view is. Nothing records it. */
// canon:a6888d — When the original of a file opens
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const safeCopyBytes: (
  safety: FileSafety,
  ctx: CallContext,
  asked: FileAsked,
) => Promise<
  Outcome<
    DerivedOpened,
    | ArgumentsMalformed
    | NotASession
    | DocumentUnknown
    | FileUnknown
    | NoVerdict
    | NotMade
    | ScanPending
    | ScanNotFresh
    | FilesUnavailable
  >
> = safeCopyBytesImpl;

// ---- the team's tools ----

/** The scanner did not answer. */
export type ScannerUnreachable = "scanner_unreachable";
/** The team has no file scanner, through which every tool is reached. */
export type ScannerAbsent = "scanner_absent";

/** That an administrator was shown a tool's handling statement, as an opaque value to give back as they add it. It is
 *  of that statement alone. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
export type HandlingSeen = Branded<string, "HandlingSeen">;

/** One tool of the catalog that may be added: its maker and product, `null` for a generic one; what kinds of thing it
 *  does; what it is asked with, and the credentials it takes, by name; the regions it has; the most bytes it takes; how
 *  it handles what it is sent, every part its maker does not state as `not-stated`; the license a team needs; where its
 *  maker says all this; and the value to give back. */
// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
export type ToolOffered = {
  readonly offered: OfferedToolId;
  readonly company: string | null;
  readonly product: string | null;
  readonly generic: boolean;
  readonly kinds: readonly ToolKind[];
  readonly settings: readonly AsData<Setting>[];
  readonly credentials: readonly CredentialName[];
  readonly regions: readonly string[];
  readonly maxBytes: number | null;
  readonly handling: AsData<Handling>;
  readonly license: LicenseCode;
  readonly sources: readonly string[];
  readonly seen: HandlingSeen;
};

/** The catalog, as the team's scanner holds it: the day its makers' statements were read; the tools offered; those
 *  refused, with why; and those held back until their makers say whether they share samples. A log tool is sent counts
 *  and no sample, so none is held back, and how its maker treats what it receives is shown as any tool's is. */
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
export type ToolCatalogShown = {
  readonly readOn: string;
  readonly offered: readonly ToolOffered[];
  readonly refused: readonly { readonly tool: RefusedToolId; readonly why: RefusedToolReason }[];
  readonly heldBack: readonly (HeldToolId | OfferedToolId)[];
};

/** Takes nothing, and answers the catalog. Admitted to an administrator's session. */
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
// canon:51abrn — A team chooses its file safety tools from a catalog; the built-in scanner is the default
// canon:pe24m0 — Security
export const toolCatalog: Op<
  Record<never, never>,
  ToolCatalogShown,
  ArgumentsMalformed | NotASession | NotAnAdministrator | ScannerAbsent | ScannerUnreachable,
  "look"
> = toolCatalogImpl;

/** A tool the team added, never with a secret: its id; which tool; its region and server; how it handles what it is
 *  sent, as its maker or, for a generic one, the administrator states; whether it works on every file by itself, those
 *  of documents limited to projects left out where it is an outside company's (`ToolsAsked`); its budget of calls a
 *  calendar month; how many of them were made in this one for files the caller may see; whether the budget is spent,
 *  by whatever calls, so that it is used for nothing until the next; who added it and when; its last test; and whether
 *  it is used: `on`, only after a test it passed; `untested`; `test_failed`; `switched_off`, since it answered in
 *  another mode than the private one it requires; `handling_changed`, since the catalog's statement is no longer the
 *  one its administrator was shown; or `not_offered`, since the catalog now refuses it or holds it back. The last two
 *  are judged by the catalog of the scanner that answers, before anything is sent; a tool in either is sent nothing,
 *  and one whose statement changed is used again once it is removed and added under the new one. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:m3nb22 — A count is a disclosure
export type SecurityTool = {
  readonly tool: ToolId;
  readonly offered: OfferedToolId;
  readonly kinds: readonly ToolKind[];
  readonly region: string | null;
  readonly host: string | null;
  readonly handling: AsData<Handling>;
  readonly everyFile: boolean;
  readonly monthlyBudget: number;
  readonly usedThisMonth: number;
  readonly budgetSpent: boolean;
  readonly addedBy: Actor;
  readonly added: Instant;
  readonly tested: {
    readonly at: Instant;
    readonly outcome: TestPassed | TestFailed | ScannerAbsent | ScannerUnreachable;
    readonly status: number | null;
  } | null;
  readonly state: "untested" | "on" | "test_failed" | "switched_off" | "handling_changed" | "not_offered";
};

/** Takes nothing, and answers the team's tools, in the order they were added. Admitted to an administrator's
 *  session. */
// canon:pe24m0 — Security
export const securityTools: Op<
  Record<never, never>,
  readonly SecurityTool[],
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "look"
> = securityToolsImpl;

/** A tool's budget where none is chosen, and the least and most that may be: calls a calendar month. One that works on
 *  every file makes a call for each file each week, so its budget is to be chosen by how many the team holds. Only calls
 *  about a file or an address are counted. A tool's tests, the lists it is asked for and the hourly figures it is sent
 *  are not, so a budget set at the limit of a paid plan can overrun that plan: the screen that asks for the budget says
 *  so. */
export const MONTHLY_BUDGET: { readonly usual: 900; readonly least: 1; readonly most: 100_000 } = MONTHLY_BUDGETImpl;

/** Why a tool was not added. A code that ends in a name says which setting, credential or part of the statement it is
 *  about. */
export type ToolNotAdded =
  /** The catalog has no such tool. */
  | "tool_unlisted"
  /** The tool is refused by name, for the reason the catalog gives. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "tool_refused"
  /** The tool is held back. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "tool_held_back"
  /** The value given back is not of the statement the tool has now. */
  // canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
  | "handling_not_shown"
  /** The maker keeps the files it judges malicious, and that was not confirmed. */
  // canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
  | "keeping_not_confirmed"
  /** The administrator states that the generic tool shares samples. A log tool is not asked. */
  // canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
  | "shares_samples"
  /** The tool was to work on every file and is not on the organization's own servers. */
  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  | "not_own_servers"
  | "region_unknown"
  | "host_missing"
  /** The address is no host, carries a user name or a password, is of a private network a public tool cannot be on, or
   *  names a port that cannot be called. */
  | "host_refused"
  | "budget_malformed"
  | "setting_unknown"
  | `setting_missing_${SettingName}`
  | `setting_malformed_${SettingName}`
  | `credential_missing_${CredentialName}`
  | `handling_missing_${"recipient" | "region" | "file_retention" | "result_retention" | "own_servers" | "sharing"}`;
/** No key is set to seal secrets under, so no credential is kept and no tool is added. */
export type SecretsUnready = "secrets_unready";

/** Takes a tool of the catalog, its region and server, its settings and credentials by the names the catalog gives, the
 *  value that says its handling was shown, whether its maker's keeping of malicious files is confirmed, whether it
 *  works on every file by itself, and its monthly budget, and adds it, answering it: it is used for nothing until it
 *  passes a test. A credential is sealed, is sent to that tool alone, and is never shown again. A generic tool's own
 *  handling is stated in its settings. Admitted to an administrator's session. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:h9bgvs — A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed
// canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const addSecurityTool: Op<
  {
    readonly offered: string;
    readonly region: string | null;
    readonly host: string | null;
    readonly settings: Readonly<Record<string, JsonValue>>;
    readonly credentials: Readonly<Record<string, string>>;
    readonly seen: string;
    readonly keepingConfirmed: boolean;
    readonly everyFile: boolean;
    readonly monthlyBudget: number;
  },
  SecurityTool,
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | ScannerAbsent
  | ScannerUnreachable
  | ToolNotAdded
  | SecretsUnready,
  "authored"
> = addSecurityToolImpl;

/** The team has no tool of that id. */
export type ToolUnknown = "tool_unknown";

/** Takes a tool, and tests it with its maker's own test, sending no file of the team's, answering the tool: one that
 *  passes is on, one that fails is not used. It is how a tool switched off is turned on again. One that is
 *  `handling_changed` or `not_offered` stays so, untested. Admitted to an administrator's session. */
// canon:4w69tv — Enabling a tool is an administrator's act after its handling statement is shown, and a tool is used only after a test
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
export const testSecurityTool: Op<
  { readonly tool: string },
  SecurityTool,
  ArgumentsMalformed | NotASession | NotAnAdministrator | ToolUnknown,
  "authored"
> = testSecurityToolImpl;

/** Takes a tool, and removes it with its credentials: it is never called again. Its notes stay, and what it cleared
 *  stays cleared. A hold for what it found or warned of stands and ends as any other does (`releaseHold`): one that
 *  rests on warnings alone, by members or once the engine that warned finds the file clean, which it can only when the
 *  tool is added again. A setting is changed by removing the tool and adding it again. Admitted to an administrator's
 *  session. */
// canon:jde5sn — A "found" verdict from any engine places a scan hold naming the findings and engines it covers
// canon:pe24m0 — Security
// canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
export const removeSecurityTool: Op<
  { readonly tool: string },
  { readonly removed: ToolId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | ToolUnknown,
  "authored"
> = removeSecurityToolImpl;

// ---- the scanner, for administrators ----

/** The scanner as it stands: its build, the engine's version, its signatures with the run under way and the last error,
 *  and its limits, or that there is none or it did not answer; and, of the files the caller may see, how many wait for
 *  a first scan, how many have waited more than a day, since when the longest has, and how many are held for each other
 *  cause. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
// canon:m3nb22 — A count is a disclosure
export type ScannerShown = {
  readonly scanner:
    | {
        readonly answers: true;
        readonly build: string | null;
        readonly engine: string;
        readonly signatures: AsData<MirrorState>;
        readonly limits: AsData<ScannerLimits>;
      }
    | { readonly answers: false; readonly why: ScannerAbsent | ScannerUnreachable };
  readonly waiting: number;
  readonly overdue: number;
  readonly waitingSince: Instant | null;
  readonly held: readonly { readonly why: Exclude<HeldWhy, "awaiting_scan">; readonly files: number }[];
};

/** Takes nothing, and answers how the scanner stands. Admitted to an administrator's session. */
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:pe24m0 — Security
export const scannerState: Op<
  Record<never, never>,
  ScannerShown,
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "look"
> = scannerStateImpl;

/** The scanner looked for new signatures less than fifteen minutes ago. */
export type SignaturesRecent = "signatures_recent";
/** The scanner is fetching signatures now. */
export type SignaturesUnderWay = "signatures_under_way";

/** Takes nothing, and asks the scanner to look for new signatures now, answering once it has begun. The scanner looks
 *  each day by itself, and while it has none this package asks it every six hours. Admitted to an administrator's
 *  session. */
// canon:pe24m0 — Security
// canon:yb6yrq — The built-in scanner, the renderer and the catalog
export const fetchSignatures: Op<
  Record<never, never>,
  { readonly begun: true },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | ScannerAbsent
  | ScannerUnreachable
  | SignaturesRecent
  | SignaturesUnderWay
  | FilesUnavailable,
  "authored"
> = fetchSignaturesImpl;

// ---- when a document goes ----

/** Takes the handle, the open transaction of the package that expunges a document, which it joins, and the document,
 *  and removes everything held here of its files: notes, holds, what waits, views and copies, whose bytes are gone at
 *  the next run unless another document's are the same. What is held of another document of the same bytes stays. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetDocument: (safety: FileSafety, tx: Transaction, document: Id<string>) => void = forgetDocumentImpl;

// ---- what members are told ----

/** What an item about a scan hold placed says: that a threat was found in the file, or that an engine only warned of
 *  it, by which engine and under what name; and whether the hold stands still, was released since, or ended as the
 *  engine that warned found the file clean. */
export type HoldPlacedCode = "threat_found" | "warned" | "hold_stands" | "hold_released" | "warning_ended";
/** What an item about a listed address says: that every address the file was fetched from is listed as bad. */
export type AddressListedCode = "addresses_listed";
/** What an item about a hold waiting for its second word says: that one member gave theirs, with their reason. */
export type SecondWordCode = "one_word_given";
/** What an item about a tool says: that it was switched off for answering in another mode than the private one it
 *  requires; that its handling statement changed, or the catalog offers it no longer, so that it is used for nothing;
 *  or that one that works on every file has spent its budget, so that it scans none until the next month. */
export type ToolTroubleCode = "switched_off" | "handling_changed" | "not_offered" | "budget_spent";
/** What an item about a copy left behind says: that the scanner could not delete it, and its random name. */
export type CopyLeftCode = "copy_left";

/** The kinds of item file safety puts before members, for the composition root to bind to the catalog.
 *
 *  A Noticed item, once for each hold placed, to everyone who can see the file, naming no member. A hold that stands
 *  again after a release was taken back is no new one. It offers `fileSafetyOf` and `releaseHold`.
 *
 *  A Noticed item, once for each file whose every address came to be listed, whichever tools list them, to the member
 *  it was captured for, alone.
 *
 *  A To-do for each hold that one member's word is given on, addressed to nobody yet and seen by whoever can see the
 *  file, but not by the member whose word it is. It leaves by `releaseHold`, or by itself once the hold stands no
 *  longer or the word is taken back or has lapsed.
 *
 *  A Status item to the administrators for each tool in trouble, once for each time it came to be, and once a month
 *  for a budget. It is open while the trouble lasts, and offers `testSecurityTool` where that can end it, and
 *  `removeSecurityTool`.
 *
 *  A To-do to the administrators for each copy the scanner left in the organization's own storage and could not
 *  delete, since only a person with access to that storage can: it leaves by the general "resolve".
 *
 *  None of the last two names a file, a document or a member. */
// canon:ms6qtr — When a finding holds a file, the members who can see it are told once, naming no one
// canon:zwx918 — A document from a site known to be bad is still captured, as high risk, and opens first in the safe view
// canon:a7gg5j — A hold is released by two different members, each with a reason
// canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
// canon:qqk2mf — Every outside tool states its data handling before it is enabled
// canon:vzbf9v — A tool that shares samples is refused, and one whose maker does not state its sample sharing is held back
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const FILE_SAFETY_ITEMS: readonly [
  ItemKind<HoldPlacedCode>,
  ItemKind<AddressListedCode>,
  ItemKind<SecondWordCode>,
  ItemKind<ToolTroubleCode>,
  ItemKind<CopyLeftCode>,
] = FILE_SAFETY_ITEMSImpl;
