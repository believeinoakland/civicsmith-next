// The contract of `intake/withholding`: what limits a document, and what takes it away. What is limited to named
// projects, opened to the team or handed over; a redacted copy, from the place flagged to its approval; the expunging
// of a document, and who above must forget it; and the cut of a paid address.
//
// The document itself, who holds it, and why something may be removed (`RemovalClass`) are `intake/capture`'s. For now
// this contract has its own declaration, start and handle, and passes the rest on from `intake/capture`: each of those
// items is declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of
// them takes it from here, and gives it this package's handle.

import type { Attesting } from "@civicsmith/intake-attestations";
import type { Capturing, KnownDemand, Redactor } from "@civicsmith/intake-capture";
import type { ActiveMemberReader } from "@civicsmith/intake-fetch";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { Reviewing } from "@civicsmith/intake-review";
import type { ContributeReader, EveryProjectReader, JoinedReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import { WITHHOLDING_PACKAGE as WITHHOLDING_PACKAGEImpl } from "./src/declare.ts";
import { startWithholding as startWithholdingImpl } from "./src/start.ts";

// ---- binding ----

export type { KnownDemand } from "@civicsmith/intake-capture";

/** What this package is given at startup: its store handle; its holds on ops, the record (of no bundle type, to read
 *  by) and the scheduler; the handles of provenance, attestations, the log of looks, capture, gathering and review; the
 *  readers of the contribute capability, of active members, of whether a member has joined a project, of every project,
 *  and of which demands are lawful; the maker of redacted copies, `null` where the runtime has none; the packages that
 *  keep something of a document and must forget it when it goes (`registerDocumentForgetter`); those that keep what may
 *  rest on a document by something other than an edge of the record (`registerRestingReader`); the clock and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type WithholdingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly provenance: Provenance;
  readonly attesting: Attesting;
  readonly looks: Looks;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly joined: JoinedReader;
  readonly everyProject: EveryProjectReader;
  readonly demandKnown: KnownDemand;
  readonly redactor: Redactor | null;
  readonly forgetters: readonly PackageName[];
  readonly resting: readonly PackageName[];
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, no table
 *  and no id kind, and its dependencies. */
export const WITHHOLDING_PACKAGE: PackageDeclaration<CorpusScope> = WITHHOLDING_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that remove documents, that keep something of
 *  them, or that ask who may open one. */
export type WithholdingActs = Capturing;

/** Takes what this package is given, and returns its handle, which is capture's own, since every item passed on here
 *  reads what capture keeps. It refuses nothing. What `startCapture` of `intake/capture` takes too is given alike to
 *  both, and that one goes by it. Called once by the composition root, at startup, after `startReview` of
 *  `intake/review`. */
export const startWithholding: (start: WithholdingStart) => Outcome<WithholdingActs, never> = startWithholdingImpl;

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
