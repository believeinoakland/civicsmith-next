// The contract of `intake/review`: reading a held copy and releasing it. The whole view of a document, its versions and
// its repeats; what is worked out of a copy, as its digests, the page as it looked and its links with their verdicts;
// setting aside, releasing and retiring; suggestions; and what a member says of a document's origin.
//
// The document itself, its files, its arrivals and its grade are `intake/capture`'s. For now this contract only passes
// items on from `intake/capture`: each is declared, explained, bound and started in that package, and this one keeps
// and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Capturing as Reviewing } from "@civicsmith/intake-capture";

// ---- binding ----

export type { KnownSystem, SystemOfAddress } from "@civicsmith/intake-capture";

// ---- what the record holds of a document ----

export type { AddressVersion, HeldDocument, SetAside } from "@civicsmith/intake-capture";
export {
  heldAt,
  heldDocument,
  heldDocuments,
  newerDocuments,
  repeatsOf,
  stillWaiting,
} from "@civicsmith/intake-capture";

// ---- a page's parts, and the page as it looked ----

export type { Companion, NotAPage, NotDerivedYet, PageOverBound } from "@civicsmith/intake-capture";
export { companionOf } from "@civicsmith/intake-capture";

// ---- comparing two copies ----

export type { DocumentDigests } from "@civicsmith/intake-capture";
export { digestsOf } from "@civicsmith/intake-capture";

// ---- the links a page carries ----

export type {
  Furniture,
  LinkUnknown,
  LinkVerdict,
  PageLink,
  VerdictBasis,
  VerdictGiven,
  WatchedReader,
  WatchedReaderRegistered,
} from "@civicsmith/intake-capture";
export {
  adjacentFrontier,
  classifyLink,
  linkFrontier,
  linksOf,
  linkVerdicts,
  registerWatchedReader,
} from "@civicsmith/intake-capture";

// ---- captures still held ----

export type {
  AsideAct,
  AsideAlready,
  ContestedReader,
  ContestedReaderRegistered,
  HeldCapture,
  NotAside,
  NotCollected,
  NotInABatch,
} from "@civicsmith/intake-capture";
export {
  asideActsOf,
  heldCaptures,
  registerContested,
  restoreDocuments,
  setAsideDocuments,
} from "@civicsmith/intake-capture";

// ---- releasing a document ----

export type {
  AttestationsUnverified,
  BatchUnacknowledged,
  GradeTooLow,
  NeverInABatch,
  NotVerified,
  ReleaseCaution,
  ReleaseCode,
  ReleaseGiven,
  ReviewSeen,
} from "@civicsmith/intake-capture";
export { releaseDocuments, retireDocument, reviewForRelease } from "@civicsmith/intake-capture";

// ---- a held capture that may bear on a question ----

export type { HeldSuggestion, SuggestionDismissed, SuggestionId, SuggestionUnknown } from "@civicsmith/intake-capture";
export {
  answerSuggestion,
  heldSuggestions,
  suggestHeldCapture,
  suggestionsAnswered,
  wantSuggestions,
} from "@civicsmith/intake-capture";

// ---- what a member says of a document ----

export type { CaptureAccount, NotInHand, NotPosted, SignatureRefused, SystemUnknown } from "@civicsmith/intake-capture";
export {
  addCaptureAccount,
  captureAccounts,
  corroborateCopy,
  corroborationOf,
  declareOrigin,
  originReader,
} from "@civicsmith/intake-capture";
