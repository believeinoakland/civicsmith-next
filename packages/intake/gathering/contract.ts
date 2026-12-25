// The contract of `intake/gathering`: how material is brought in. An address captured at a member's word or under a
// standing order; a request to capture, from its asking to its end; a file a member uploads; what the packages above
// admit; a page's parts; and an archive with its files.
//
// The document that comes of it, its files, its arrivals and its grade are `intake/capture`'s. For now this contract has
// its own declaration, start and handle, and passes the rest on from `intake/capture`: each of those items is declared,
// explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes it from
// here, and gives it this package's handle.

import type { Capturing } from "@civicsmith/intake-capture";
import type { ActiveMemberReader, Fetching } from "@civicsmith/intake-fetch";
import type { MemberSignIns } from "@civicsmith/intake-member-sign-ins";
import type { ContributeReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, CorpusScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import { GATHERING_PACKAGE as GATHERING_PACKAGEImpl } from "./src/declare.ts";
import { startGathering as startGatheringImpl } from "./src/start.ts";

// ---- binding ----

/** What this package is given at startup: its store handle; its holds on ops, the record (of no bundle type, to read
 *  by) and the scheduler; the handles of provenance, fetch, members' sign-ins, the log of looks and capture; the readers
 *  of the contribute capability and of active members; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type GatheringStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly signIns: MemberSignIns;
  readonly looks: Looks;
  readonly capturing: Capturing;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, no table
 *  and no id kind, and its dependencies. */
export const GATHERING_PACKAGE: PackageDeclaration<CorpusScope> = GATHERING_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that bring documents in or ask how that
 *  stands. */
export type Gathering = Capturing;

/** Takes what this package is given, and returns its handle, which is capture's own, since every item passed on here
 *  reads what capture keeps. It refuses nothing. What `startCapture` of `intake/capture` takes too is given alike to
 *  both, and that one goes by it. Called once by the composition root, at startup, after `startCapture` of
 *  `intake/capture`. */
export const startGathering: (start: GatheringStart) => Outcome<Gathering, never> = startGatheringImpl;

// ---- how a capture came out ----

export type {
  BrowserStopped,
  CaptureOutcome,
  CaptureStopped,
  FormatNotTaken,
  GoingOn,
  NotCaptured,
  NotCapturedReason,
} from "@civicsmith/intake-capture";

// ---- capturing an address ----

export type { MemberSignIn, PageAs, RunSignIn, StandingOrder } from "@civicsmith/intake-capture";
export { captureAddress, captureUnder } from "@civicsmith/intake-capture";

// ---- requests to capture ----

export type {
  AskedBy,
  CaptureRequest,
  CaptureRequestId,
  NamedRequestReaders,
  NamedRequestsRegistered,
  RequestStanding,
  RequestState,
  RequestUnknown,
  RunMissing,
  RunReader,
  RunReaderRegistered,
} from "@civicsmith/intake-capture";
export {
  askForCapture,
  CAPTURE_REQUEST_ID,
  captureRequests,
  registerNamedRequests,
  registerRunReader,
  requestCapture,
  requestsEnded,
  requestsToPause,
  requestsUnder,
  retryCaptureRequest,
  takeOverCaptureRequest,
  withdrawCaptureRequest,
} from "@civicsmith/intake-capture";

// ---- a file a member brings ----

export type {
  Arrival,
  ArrivalMalformed,
  FileStated,
  PartMalformed,
  UploadId,
  UploadIncomplete,
  UploadOpen,
  UploadUnknown,
} from "@civicsmith/intake-capture";
export {
  abandonUpload,
  beginUpload,
  finishUpload,
  openUploads,
  putUploadPart,
  recordUncaptured,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-capture";

// ---- material another package brings ----

export type { FileNotWaiting, Pulled } from "@civicsmith/intake-capture";
export { admitImported, admitPulled, admitRegisterPart } from "@civicsmith/intake-capture";

// ---- a page's parts, and the page as it looked ----

export type { PagePart, PartUnknown } from "@civicsmith/intake-capture";
export { fileOnItsOwn, partsOf } from "@civicsmith/intake-capture";

// ---- an archive's files ----

export type { ArchiveEntry, ArchiveRefused, ArchiveWaits, EntryState, NotAnArchive } from "@civicsmith/intake-capture";
export { archiveEntries } from "@civicsmith/intake-capture";

// ---- what members are told ----

export type { CaptureEndedCode, RequestPausedCode } from "@civicsmith/intake-capture";
