// The contract of `intake/review`: reading a held copy and releasing it. The whole view of a document, its versions and
// its repeats; what is worked out of a copy, as its digests, the page as it looked and its links with their verdicts;
// setting aside, releasing and retiring; suggestions; and what a member says of a document's origin.
//
// The document itself, its files, its arrivals and its grade are `intake/capture`'s. For now this contract has its own
// declaration, start and handle, and passes the rest on from `intake/capture`: each of those items is declared,
// explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes it from
// here, and gives it this package's handle.

import type { Attesting } from "@civicsmith/intake-attestations";
import type { Capturing, KnownSystem, SystemOfAddress } from "@civicsmith/intake-capture";
import type { Fetching } from "@civicsmith/intake-fetch";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { ContributeReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { EdgeKind, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  FileStore,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import { REVIEW_PACKAGE as REVIEW_PACKAGEImpl } from "./src/declare.ts";
import { startReview as startReviewImpl } from "./src/start.ts";

// ---- binding ----

export type { KnownSystem, SystemOfAddress } from "@civicsmith/intake-capture";

/** What this package is given at startup: its store handle; its own space of the files the system derives from the
 *  captured ones (`kernel/store`'s `derived`); its holds on ops, the record (of no bundle type, to read by) and the
 *  scheduler; the handles of provenance, fetch, attestations, the log of looks, capture and gathering; the edge kind of a
 *  link the source made (`substrate/ties`' `links_to`); the reader of the contribute capability; those of an address's
 *  origin system and of the systems there are; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ReviewStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly attesting: Attesting;
  readonly looks: Looks;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly linksTo: EdgeKind;
  readonly contribute: ContributeReader;
  readonly systemOf: SystemOfAddress;
  readonly systemKnown: KnownSystem;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, no table
 *  and no id kind, and its dependencies. */
export const REVIEW_PACKAGE: PackageDeclaration<CorpusScope> = REVIEW_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that show or weigh held documents. */
export type Reviewing = Capturing;

/** Takes what this package is given, and returns its handle, which is capture's own, since every item passed on here
 *  reads what capture keeps. It refuses nothing. What `startCapture` of `intake/capture` takes too is given alike to
 *  both, and that one goes by it. Called once by the composition root, at startup, after `startGathering` of
 *  `intake/gathering`. */
export const startReview: (start: ReviewStart) => Outcome<Reviewing, never> = startReviewImpl;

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
