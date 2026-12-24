// The contract of `slice/import-arrivals`: bringing another team's case in. The cases asked of a publisher and the
// files being sent, how far each has come and why one stopped; the watch on a publisher's docket, its readings and the
// entries they saw; and every item by which members are told of an imported case.
//
// The edition once held, its check, its findings and gaps, its acceptances and flags are `slice/import`'s, and how it
// stands under this team's own bar and lens is `slice/import-lens`'. For now this contract only passes items on from
// `slice/import`: each is declared, explained, bound and started in that package, and this one keeps and starts
// nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Importing as ImportArrivals } from "@civicsmith/slice-import";

// ---- ids, and what runs by itself ----

export type { BringingId, DocketWatchId, ImportConsumer } from "@civicsmith/slice-import";
export { BRINGING_ID, DOCKET_WATCH_ID } from "@civicsmith/slice-import";

// ---- bringing a case in ----

export type {
  BringInto,
  Bringing,
  BringingFailure,
  BringingFor,
  BringingStanding,
  BringingUnknown,
  BringingWaits,
  DocumentNotWanted,
  FileGiven,
  FilesIncomplete,
  FilesOverLimit,
  NoCaseThere,
  PieceMalformed,
} from "@civicsmith/slice-import";
export {
  addFile,
  bringings,
  checkAgain,
  completeWith,
  finishFiles,
  importFromAddress,
  openBringing,
  putPiece,
  stopBringing,
  takeUpBringing,
} from "@civicsmith/slice-import";

// ---- watching the publisher's docket ----

export type {
  DocketRead,
  DocketUnread,
  DocketWatch,
  EntryFault,
  EntrySeen,
  NotWatching,
  PublisherUnknown,
} from "@civicsmith/slice-import";
export { docketSeen, docketWatch, readDocketNow, stopWatching, watchDocket } from "@civicsmith/slice-import";

// ---- for the packages below and above ----

export { armImports, importsStandingBehind } from "@civicsmith/slice-import";

// ---- what members are told ----

export type {
  AcceptanceRaisedCode,
  BringingEndedCode,
  BringingPausedCode,
  DocketEntryCode,
  DocketUnreadCode,
  WatchPausedCode,
} from "@civicsmith/slice-import";
export {
  ACCEPTANCE_RAISED,
  BRINGING_ENDED,
  BRINGING_PAUSED,
  DOCKET_ENTRY,
  DOCKET_UNREAD,
  DOCKET_WATCH_PAUSED,
  IMPORT_ITEMS,
} from "@civicsmith/slice-import";
