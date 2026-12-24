// The contract of `slice/public-docket`: what happened to a published case. The entries of its docket, their one
// format, and how a signed one is verified, cleared, made ready and placed; the stamps an entry puts on an edition;
// what a court's order withholds; and reading the docket.
//
// The published editions and findings, their files and the feed of what moved are `slice/publication`'s. For now this
// contract only passes items on from `slice/publication`: each is declared, explained, bound and started in that
// package, and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Publication as PublicDocket } from "@civicsmith/slice-publication";

// ---- naming an edition ----

export type {
  CaseUnknown,
  EditionDeleted,
  EditionRef,
  EditionUnknown,
  PositionUnknown,
  PublishedPage,
  PublishedPosition,
} from "@civicsmith/slice-publication";

// ---- signatures ----

export type {
  Delivered,
  KeyNotAccepted,
  SignatureRefused,
  SignatureWhy,
  SignerNotOwner,
  TeamDiffers,
} from "@civicsmith/slice-publication";

// ---- what refuses an edition or an entry ----

export type {
  FileBeingDestroyed,
  MaterialUnderOrder,
  RefusalDetail,
  WordsUnderOrder,
} from "@civicsmith/slice-publication";

// ---- ready to commit ----

export type { FileNotCarried, ReadyEntry } from "@civicsmith/slice-publication";
export { readyEntry } from "@civicsmith/slice-publication";

// ---- the docket's entries ----

export type {
  CapturedAsSent,
  CourtOrder,
  DeletionGround,
  DocketEntry,
  DocketFormat,
  EntryBody,
  EntryCapture,
  EntryCopy,
  EntryDay,
  EntryFrom,
  EntryMalformed,
  OrderEffect,
  OrderedPart,
} from "@civicsmith/slice-publication";
export {
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  nextDocketEntry,
  readDocketEntry,
  writeDocketEntry,
} from "@civicsmith/slice-publication";

// ---- placing an entry in public ----

export type {
  AlreadyDeleted,
  AlreadyWithdrawn,
  ClearedEntry,
  EntryFinal,
  EntryForeseen,
  EntryMisdated,
  EntryRefusal,
  EntryStale,
  EntryUnknown,
  OrderUnmatched,
  QuoteDiffers,
  SignedEntry,
  VerifiedEntry,
} from "@civicsmith/slice-publication";
export { appendDocketEntry, clearEntry, foreseeEntry, verifyDocketEntry } from "@civicsmith/slice-publication";

// ---- what a court order withholds ----

export type { EditionStanding, EntryRef, OrderRef, Stamp, Withholding } from "@civicsmith/slice-publication";

// ---- reading the docket ----

export type { PublishedEntry } from "@civicsmith/slice-publication";
export { docketEntryAt, docketOf } from "@civicsmith/slice-publication";
