// The contract of `intake/withholding`: what limits a document, and what takes it away. What is limited to named
// projects, opened to the team or handed over; a redacted copy, from the place flagged to its approval; the expunging
// of a document, and who above must forget it; and the cut of a paid address.
//
// The document itself, who holds it, and why something may be removed (`RemovalClass`) are `intake/capture`'s. For now
// this contract only passes items on from `intake/capture`: each is declared, explained, bound and started in that
// package, and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Capturing as WithholdingActs } from "@civicsmith/intake-capture";

// ---- binding ----

export type { KnownDemand } from "@civicsmith/intake-capture";

// ---- material another package brings ----

export type { GivingWay } from "@civicsmith/intake-capture";
export { giveWayToCopy } from "@civicsmith/intake-capture";

// ---- what was limited to named projects ----

export type {
  BroughtByAnother,
  CannotHold,
  LimitedAlready,
  LimitedDocument,
  MayOpen,
  NotLimited,
  NotTheReceiver,
  OpeningTells,
  RestingReader,
  RestingReaderRegistered,
  RestingReaderUnexpected,
  RestsElsewhere,
} from "@civicsmith/intake-capture";
export {
  handOver,
  heldInConfidence,
  limitedDocuments,
  limitToProjects,
  openToTeam,
  registerRestingReader,
  whoMayOpen,
} from "@civicsmith/intake-capture";

// ---- redaction ----

export type {
  CopyNotInUse,
  CopyRefused,
  CopyTold,
  CopyUnchanged,
  Redaction,
  RedactionApproved,
  RedactionId,
  RedactionUnknown,
  Redactor,
  RedactorCode,
  Removal,
  RemovalPlace,
  ShownElsewhere,
} from "@civicsmith/intake-capture";
export {
  approveRedaction,
  flagForRedaction,
  passOverCandidates,
  redactDocument,
  redactionsOf,
} from "@civicsmith/intake-capture";

// ---- expunging ----

export type {
  DemandKindUnlisted,
  DocumentExpunged,
  DocumentForgetter,
  DocumentForgetterRegistered,
  DocumentForgetterUnexpected,
} from "@civicsmith/intake-capture";
export {
  documentsGone,
  expungeDocument,
  expungedUnderHold,
  registerDocumentForgetter,
} from "@civicsmith/intake-capture";

// ---- for the packages above ----

export type { AddressKept, AddressNotCut } from "@civicsmith/intake-capture";
export { cutPaidAddress } from "@civicsmith/intake-capture";

// ---- what members are told ----

export type { BytesHeldCode } from "@civicsmith/intake-capture";
export { CAPTURE_ITEMS } from "@civicsmith/intake-capture";
