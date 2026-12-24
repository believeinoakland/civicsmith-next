// The contract of `intake/gathering`: how material is brought in. An address captured at a member's word or under a
// standing order; a request to capture, from its asking to its end; a file a member uploads; what the packages above
// admit; a page's parts; and an archive with its files.
//
// The document that comes of it, its files, its arrivals and its grade are `intake/capture`'s. For now this contract
// only passes items on from `intake/capture`: each is declared, explained, bound and started in that package, and this
// one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Capturing as Gathering } from "@civicsmith/intake-capture";

// ---- how a capture came out ----

export type {
  BrowserStopped,
  CaptureOutcome,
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
