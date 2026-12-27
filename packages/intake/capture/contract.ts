// The contract of `intake/capture`: a document as evidence. It files one, whichever route brought it, and keeps what is
// stated of it: when, how and by whom each copy arrived, what the copy is worth, how it is weighed, how its source
// stands, what it was captured for, whom it is limited to and who holds it. The captured files themselves are
// `intake/captured-files`', whose items that take no handle are passed on here. Three packages stand on it:
// `intake/gathering` brings documents in, `intake/review` reads them over and releases them, `intake/withholding`
// limits, redacts and removes them. Capture is unconditional and gives out no content: whether a file may be used is `intake/file-safety`'s to say, and
// `kernel/record` carries that answer. It lives in the corpus, and every read is answered under the call's sight, but
// one that says it is internal.
//
// **The family's rule.** An item that takes `CaptureHold` is for those three packages alone and is internal: it applies
// no sight but where it takes a call's context and says so, and what it answers is told to nobody by itself. One that
// takes a transaction joins the caller's, open in the corpus, with capture's own store handle, and awaits nothing. It
// refuses before it writes, so that after a refusal the caller may go on and commit; and what it wrote goes with the
// caller's transaction where that is undone. Given a document that is not
// held, or that doesn't stand as the item asks, it throws. Once such a transaction has committed the caller calls
// `armCapture`.

import type { PageRefusal, PartReason } from "@civicsmith/found-html-capture";
import type { Redacted } from "@civicsmith/found-redaction";
import type { Attesting } from "@civicsmith/intake-attestations";
import type {
  CaptureFeedPosition,
  DigestMismatch,
  FileArrived,
  FileHold,
  FileKept,
  FilesUnavailable,
  HeldFrom,
} from "@civicsmith/intake-captured-files";
import type {
  ActiveMemberReader,
  ArchiveSaveChoice,
  Header,
  MemberGone,
  Redirect,
  RenderLoad,
  SourcePlace,
  Through,
  Validators,
} from "@civicsmith/intake-fetch";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  JoinedReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { CaptureLetter } from "@civicsmith/kernel-dimension";
import type {
  Branded,
  Id,
  IdKind,
  Instant,
  JsonValue,
  ObjectTypeName,
  Outcome,
  Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type {
  AssistantCapture,
  CapturerAsSource,
  ContainerTooDeep,
  DocumentExpunged,
  EvidenceClass,
  Fetch,
  Observation,
  ObservationMalformed,
  Provenance,
} from "@civicsmith/kernel-provenance";
import type {
  BundleType,
  EdgeKind,
  ProjectsUnreadable,
  RecordHold,
  RestrictionCited,
  RestrictionMalformed,
  RestrictionNotProject,
  RestrictionUnseen,
  RetirementCited,
} from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  HoldAnswer,
  OwnerLocked,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import { askedUnchanged as askedUnchangedImpl } from "./src/asking.ts";
import { documentCourse as documentCourseImpl, documentsBrought as documentsBroughtImpl } from "./src/brought.ts";
import { fileCitation as fileCitationImpl } from "./src/citing.ts";
import { cutArrivals as cutArrivalsImpl } from "./src/cutting.ts";
import {
  ARRIVAL_ID as ARRIVAL_IDImpl,
  CAPTURE_PACKAGE as CAPTURE_PACKAGEImpl,
  CAPTURE_PAGE_MAX as CAPTURE_PAGE_MAXImpl,
  FETCHED_CEILING as FETCHED_CEILINGImpl,
  INFORMATION_ID as INFORMATION_IDImpl,
  INFORMATION as INFORMATIONImpl,
  observationsOf as observationsOfImpl,
  REASON_MAX as REASON_MAXImpl,
  RECEIVED_CEILING as RECEIVED_CEILINGImpl,
  WORDS_MAX as WORDS_MAXImpl,
  weighDocument as weighDocumentImpl,
} from "./src/declare.ts";
import {
  documentFacts as documentFactsImpl,
  documentsSeen as documentsSeenImpl,
  outOfUseSince as outOfUseSinceImpl,
  recordSourceStatus as recordSourceStatusImpl,
  stateContentHash as stateContentHashImpl,
  useJudged as useJudgedImpl,
} from "./src/facts.ts";
import {
  documentsDue as documentsDueImpl,
  factsChanged as factsChangedImpl,
  filesArrived as filesArrivedImpl,
  markChanged as markChangedImpl,
  markDue as markDueImpl,
  markUnprotected as markUnprotectedImpl,
} from "./src/feeds.ts";
import {
  fileDocument as fileDocumentImpl,
  fileUnchanged as fileUnchangedImpl,
  judgeFiling as judgeFilingImpl,
} from "./src/filing.ts";
import { forgetCaptured as forgetCapturedImpl } from "./src/forgetting.ts";
import {
  cameAs as cameAsImpl,
  capturesOf as capturesOfImpl,
  coverCame as coverCameImpl,
  replaceFile as replaceFileImpl,
} from "./src/giving-way.ts";
import { gradeOf as gradeOfImpl } from "./src/grade.ts";
import {
  holdersOf as holdersOfImpl,
  holdingOf as holdingOfImpl,
  limitDocuments as limitDocumentsImpl,
  limitedHeldBy as limitedHeldByImpl,
  limitedSeen as limitedSeenImpl,
  openDocuments as openDocumentsImpl,
  passDocuments as passDocumentsImpl,
} from "./src/holding.ts";
import { captureLocked as captureLockedImpl } from "./src/locked.ts";
import { CAPTURE_READINGS as CAPTURE_READINGSImpl, captureRebuild as captureRebuildImpl } from "./src/readings.ts";
import {
  readyFile as readyFileImpl,
  registerFollowsFiling as registerFollowsFilingImpl,
  waitingReady as waitingReadyImpl,
} from "./src/ready.ts";
import {
  cutEdgeWords as cutEdgeWordsImpl,
  moveDocument as moveDocumentImpl,
  setDocumentEdge as setDocumentEdgeImpl,
  withdrawLinks as withdrawLinksImpl,
} from "./src/record.ts";
import { registerPaidReader as registerPaidReaderImpl, startCapture as startCaptureImpl } from "./src/start.ts";
import { captureHold as captureHoldImpl } from "./src/state.ts";
import {
  armCapture as armCaptureImpl,
  registerWake as registerWakeImpl,
  waitingFiles as waitingFilesImpl,
} from "./src/waiting.ts";
import {
  addressSaid as addressSaidImpl,
  addressServings as addressServingsImpl,
  arrivalNamed as arrivalNamedImpl,
  arrivalsOf as arrivalsOfImpl,
  arrivalsUntold as arrivalsUntoldImpl,
  broughtByMember as broughtByMemberImpl,
  digestsOf as digestsOfImpl,
  documentsAt as documentsAtImpl,
  filesIn as filesInImpl,
  madeFrom as madeFromImpl,
  tiesOf as tiesOfImpl,
  transportOf as transportOfImpl,
} from "./src/ways.ts";

// ---- passed on from `intake/captured-files` ----

export type {
  CaptureFeedPosition,
  CaptureLimits,
  DigestMismatch,
  FileAbsent,
  FileArrived,
  FilesUnavailable,
  HeldFrom,
  OverLimit,
  RawFiles,
  SizedKind,
} from "@civicsmith/intake-captured-files";
export { CAPTURE_LIMITS } from "@civicsmith/intake-captured-files";

// ---- binding ----

/** What capture declares to the store, to ops and to the record: its name, the corpus, its tables, its id kinds and its
 *  dependencies. In either kind of a team's copy, the rows that say what a capture was made for (`Purpose`) travel as
 *  never exported, with no rows. The names that arrivals of a removed document had (`arrivalNamed`), and the last
 *  number given to the rows of each table that numbers them, are exported for administrators only. Every other table is
 *  exported, and none is derived. One table alone may say who a source is, and holds nothing else: the words a stranger
 *  sent with a file (`DocumentSeen.note`), any of which may name somebody. It leaves locked (`captureLocked`). That a
 *  stranger sent one with an arrival is kept beside it and travels in every copy, so in a copy put back a note whose
 *  words aren't here says so (`NoteNotHere`). */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:fycvfs — A project's interest in material is a property of the project
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const CAPTURE_PACKAGE: PackageDeclaration<CorpusScope> = CAPTURE_PACKAGEImpl;

/** What capture's exported rows name, for an export: each file a document holds, as a captured file. Its other rows
 *  name nothing a check follows. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURE_READINGS: OwnerReadings = CAPTURE_READINGSImpl;

/** Capture's handle, given by the composition root to the packages that depend on capture. */
export type Capturing = Branded<object, "Capturing">;

/** Capture's hold for the three packages that work on its documents with it, by which the items of the family's rule
 *  (in the head) are called. */
export type CaptureHold = Branded<object, "CaptureHold">;
/** Takes the handle, and returns the hold. The composition root gives it to `intake/gathering`, `intake/review` and
 *  `intake/withholding`, and to no other. */
export const captureHold: (capturing: Capturing) => CaptureHold = captureHoldImpl;

/** Takes the handle, and returns what capture does over its own tables once a team's copy is put back, after
 *  `capturedFilesRebuild` of `intake/captured-files`: every document is marked due (`documentsDue`), by which what is
 *  made of it is made again by `intake/gathering` and `intake/review`. The composition root registers it with the
 *  package that puts a copy back, before the rebuilds of those two. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const captureRebuild: (capturing: Capturing) => OwnerRebuild = captureRebuildImpl;

/** Takes the handle, and returns what capture offers of its table that leaves locked, for the composition root to
 *  register with `intake/source-parts`: the words a stranger sent with each arrival of a document that the member may
 *  see. Put back, they stand with their arrival again, for whoever sees the document here; those of an arrival that
 *  isn't here are passed over. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const captureLocked: (capturing: Capturing) => OwnerLocked<CallContext> = captureLockedImpl;

/** What capture is given at startup: its store handle; its hold on the captured files (`fileHold` of
 *  `intake/captured-files`); its holds on ops and the record; the handles of provenance and of attestations; the
 *  readers of the contribute capability, of active members, of whether a member has joined a project, and of every
 *  project; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaptureStart = {
  readonly store: PackageStore;
  readonly fileHold: FileHold;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly provenance: Provenance;
  readonly attesting: Attesting;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly joined: JoinedReader;
  readonly everyProject: EveryProjectReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what capture is given; registers with the record its mechanical operations, its checks, its focus reader, and who
 *  may open a limited document to the team and who may limit an open one, which is the member who holds it
 *  (`holdingOf`); provides every op below; and returns the handle, or refuses. It has no consumer: whatever is left to
 *  do of a document is done by the packages beneath it and above.
 *
 *  Of a document, the focus reader answers every project it was ever limited to, opened since or not; and, of one cut,
 *  copied or served from another document, those that this other one answered as it was filed, whomever it is limited to
 *  itself. It answers none where there is neither. It answers the same once either of the two is removed; and what
 *  becomes of the other later, or the same bytes coming once more, adds none.
 *
 *  Called once by the composition root, at startup, with the record's hold bound with `INFORMATION`, after
 *  `startCapturedFiles` of `intake/captured-files` and `startAttestations`, and before the starts of
 *  `intake/gathering`, `intake/review` and `intake/withholding`, in that order. */
export const startCapture: (
  start: CaptureStart,
) => Outcome<
  Capturing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaptureImpl;

/** Takes the hold, one of the three packages and what arms the alarm for that one's consumers, and registers it; each
 *  package has one, and a second replaces none: it throws. */
export const registerWake: (hold: CaptureHold, owner: PackageName, wake: () => Promise<void>) => void =
  registerWakeImpl;
/** Takes the handle, and leaves the alarm armed at what the consumers want of `intake/captured-files`, of
 *  `intake/attestations` (`armAttestations`) and of the three packages above this one (`registerWake`). Called, in no
 *  transaction, once one has committed that filed, limited, opened, cut or removed anything. Work never armed for is
 *  still found at the next start, at the next firing, or at a request. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armCapture: (capturing: Capturing) => Promise<void> = armCaptureImpl;

// ---- the information document ----

/** An information document's id kind: prefix `INFO`, opaque and with no slug, since a document may be one some
 *  members may not see, and its id outlives an expunging of what it held. One already written with a sequence and a
 *  slug is still read as valid, and none is written so. */
// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:dcw5xt — An id carries no count and is never issued again
export const INFORMATION_ID: IdKind<"INFO"> = INFORMATION_IDImpl;

/** An information document's id. */
export type InformationId = Id<"INFO">;

/** The type of bundle a captured document is held as, bound with the record by the composition root. Its one large
 *  file is the capture, always held as one whatever its size and stated to be the captured original; other packages
 *  read what the document is through this contract, never from its front matter. */
// canon:91feyk — Capture
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const INFORMATION: BundleType & { readonly name: ObjectTypeName; readonly kind: IdKind<"INFO"> } =
  INFORMATIONImpl;

/** Where a document stands. `collected`: held, vouched for by nobody. `verified`: released by a member. `retired`:
 *  kept and no longer cited. It moves in that order alone, each move a member's act. */
// canon:d44hbf — An information item's states
// canon:z6yaf8 — Held and released
// canon:p8n46s — Verifying a captured item is a named member's act
export type InformationState = "collected" | "verified" | "retired";

/** What a submission is classed as. */
// canon:rwrmga — Every submission carries its classification and its criticality
export type Classification = "fact" | "analysis" | "judgment";

/** How much rests on it. */
// canon:rwrmga — Every submission carries its classification and its criticality
export type Criticality = "crucial" | "supporting";

/** The class and weight a member gives a submission. */
// canon:rwrmga — Every submission carries its classification and its criticality
export type Weighing = { readonly classification: Classification; readonly criticality: Criticality };

/** The weighing a document carries, and who gave it: `null` where no member has, and it is then a supporting fact. */
// canon:rwrmga — Every submission carries its classification and its criticality
export type WeighingHeld = Weighing & { readonly by: Actor | null };

/** What a capture is made for: a question, and the project the member is working in, each `null` where there is
 *  none. It is kept apart from the document, which says nothing of it. Each half is told only to a call that may see
 *  that question or that project; to any other it is left out whole, with no mark that anything was. */
// canon:fycvfs — A project's interest in material is a property of the project
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export type Purpose = { readonly question: Id<string> | null; readonly project: Id<string> | null };

/** The question is not one the call may see, or not held where the team shares its questions; or the project is not
 *  one the call sees in full. The cases are not told apart. */
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export type PurposeUnknown = "purpose_unknown";

/** The longest words a member writes with any act here, in characters, but for a reason that `REASON_MAX` bounds. */
export const WORDS_MAX: 2000 = WORDS_MAXImpl;

/** The longest reason, in characters, for opening a document to the team, limiting one to projects, releasing one or
 *  retiring one (`openToTeam`, `limitToProjects` of `intake/withholding`, `releaseDocuments`, `retireDocument` of
 *  `intake/review`). The record keeps it as one line. */
export const REASON_MAX: 500 = REASON_MAXImpl;

/** Words are blank or longer than `WORDS_MAX`; or a reason that `REASON_MAX` bounds is longer than that, or of more
 *  than one line; or one no cut reaches begins with an address, or is a document's in any spelling (`addressSaid`); or
 *  words begin with their document's address as it was cut back, and go on. */
export type WordsMalformed = "words_malformed";

/** The document is not held, or the call may not see it; the two answer alike. */
export type DocumentUnknown = "document_unknown";

/** The act reads the document's content, and the document is held out of use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";

// ---- what a copy is worth ----

/** The most a fetched capture earns: B. */
// canon:pbcnpm — Grade B is the bytes as fetched, hashed at receipt, with locator and instant
// canon:gz47p3 — No surface displays the top capture grade for a direct capture
export const FETCHED_CEILING: "B" = FETCHED_CEILINGImpl;

/** The most a member may write for material that was received, or made in person: B. */
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export const RECEIVED_CEILING: "B" = RECEIVED_CEILINGImpl;

/** The letter a member may write for material that was received, or made in person. */
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
export type ReceivedLetter = Exclude<CaptureLetter, "A">;

/** The letter is above `RECEIVED_CEILING`, or is none. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export type LetterMalformed = "letter_malformed";

/** What a capture's letter rests on. */
export type GradeBasis =
  /** The system fetched it from the source, as served, exported or rendered. */
  // canon:pbcnpm — Grade B is the bytes as fetched, hashed at receipt, with locator and instant
  // canon:8qphvx — A Drive export keeps capture grade B, and its conversion step's cap is undetermined until calibrated
  | "fetched"
  /** The system fetched it from a web archive. */
  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  | "archived"
  /** It was received: the letter is the member's, within the ceiling, and was measured by nothing. */
  // canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
  // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
  | "member"
  /** A member made or obtained it in person: likewise the member's letter. */
  // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
  | "in_person"
  /** It was cut from a captured archive: the letter is the archive's, and so is what that rests on. */
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
  | "container"
  /** It was served with a page that was captured: the letter is that fetch's. */
  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  | "page"
  /** It is a redacted copy: the letter is the one the original had when the copy was made. */
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  | "original"
  /** It is part of a case another team published: the letter is the lower of the one that team's edition states for the
   *  file and a fetched copy's, and C where the edition states none. */
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  | "imported"
  /** It is the part kept of a public register's file: the letter is that of a file as fetched, or, where it was taken
   *  from a document of the record, the one that document had then. */
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  | "register_part"
  /** It cites a source that cannot be captured, and holds no bytes. */
  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  | "cited_only";

/** What stands between a capture and grade A. No route here reaches it. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:9ak6vs — Grade A is a full, replayable web-archive capture of the source as served
export type GapToA = "no_replayable_archive";

/** What is said of a capture's grade, whole: the letter; what it rests on; who wrote it, for a member's own letter
 *  (`null` for one the record computed); whether the capture is co-attested, and which attestations are still owed;
 *  whether the receipt it rests on was lowered one rank as a paid or account-gated result; whether any of it came to
 *  the system over an unprotected connection, so that anyone on the way could have changed it unseen, and the letter is
 *  C, no higher than an archive's copy; and the gap to grade A. `day_end_timestamp` is the second timestamp of material
 *  a person gave, asked for after the day it came in has ended. It says how the copy was obtained, and nothing of
 *  whether what it states is true. */
// canon:8399w9 — Capture grade
// canon:3zf49n — Provenance has two axes, and the capture grade is entirely on how the copy was obtained
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type GradeNote = {
  readonly letter: ReceivedLetter;
  readonly rests: GradeBasis;
  readonly by: Actor | null;
  readonly coAttested: boolean;
  readonly owed: readonly ("timestamp" | "day_end_timestamp" | "archive_save" | "signed_receipt")[];
  readonly lowered: boolean;
  readonly unprotected: boolean;
  readonly gap: GapToA;
};

/** Takes the handle, the call's context and a document, and returns its grade note, computed from the receipts the
 *  call may see: each receipt's own letter, one rank lower where that arrival was a paid or account-gated result
 *  (`PaidReader`), and then the strongest among them; or refuses. Never stored. A public fetch of the same bytes is
 *  so never lowered by a paid one. A file cut from an archive has its archive's letter and attestations, neither
 *  stronger nor weaker. */
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export const gradeOf: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<GradeNote, DocumentUnknown> = gradeOfImpl;

// ---- how a capture came out ----

/** The page's address was cut back (`cutPaidAddress` of `intake/withholding`) before the part was fetched, so it can be
 *  asked for no more. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressCutBack = "address_cut_back";

/** Why a part of a page is not held: as `found/html-capture` says for one the page names, or what became of what the
 *  page loaded as it was rendered; or that the team's own browser or copy stopped at it each time, which says nothing
 *  of the source; or that the page's address was cut back first; or that the page names more parts, or carries more
 *  links, than a page is read for, or can't be read, so that none of its parts was taken up. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export type PartNotHeld =
  | PartReason
  | Exclude<RenderLoad["outcome"], "completed">
  | AddressCutBack
  | BrowserStopped
  | CaptureStopped
  | PageRefusal["code"]
  | PageUnreadable;

/** How whole a captured page is, stated apart from its grade: how its rendering ended, `null` where it was not
 *  rendered; how many of its parts are held, and how many are not, with why (for a page that names more than it is read
 *  for, how many parts it names, or links it carries); how many are still to come; and whether it is only an
 *  application's shell, which is not the document. Only a file someone brought can be one: a shell the system fetched
 *  is never filed (`PageAs` of `intake/gathering`). A page that was not read for its parts yet counts one as still to
 *  come, so that it never reads as whole.
 *
 *  A page's parts are brought in once for all the requests that met it while some were to come: one call at a time asks
 *  for a part, and what is answered to it settles that part for them all. What is still to come is given up only as the
 *  last request that brings it in ends, and is asked for no more, though the page is met again. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
// canon:v4374t — A shell is recognized and not captured as evidence
export type Completeness = {
  readonly rendered: "settled" | "settled_with_open_requests" | "timed_out" | null;
  readonly partsHeld: number;
  readonly partsNotHeld: readonly { readonly why: PartNotHeld; readonly count: number }[];
  readonly outstanding: number;
  readonly shell: boolean;
};

/** An arrival's id kind: prefix `ARRV`, opaque and with no slug. An arrival is one coming of a document's bytes, or of
 *  a source with none: the first, which brought the document in, and each second sighting of it alike, one that has no
 *  receipt of its own too. Each is given its name as it is filed, in the same commit; the name never changes and is
 *  never given again, whatever is purged. By it a package above speaks of one sending of one file, where the document's
 *  id and its digest are the same for everybody who sent it. What came of another document, as a file cut from an
 *  archive did, was sent by nobody by itself: its arrival names the cutting. The sendings, if there were any, are among
 *  the arrivals of the document that `Arrived.from` names, while that is held, or further up where that was cut from
 *  another too. What was cut from the team's own redacted copy was sent by nobody (`Arrived.fromCopy`), unless somebody
 *  sent that same copy too, which is an arrival of the copy. The year it was filed in can be read in it, as in every
 *  id, and nothing else: not which document, how many came before, how it came or by whom. */
// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:dcw5xt — An id carries no count and is never issued again
// canon:d5fzkw — Source and disclosure
export const ARRIVAL_ID: IdKind<"ARRV"> = ARRIVAL_IDImpl;

/** An arrival's id. A member is told only that of an arrival their own act filed, in what that act answers: neither a
 *  request (`CaptureRequest` of `intake/gathering`) nor the feed of those that ended (`requestsEnded` of
 *  `intake/gathering`) gives it, and that others brought the same is told without it (`ObservationNoted`). */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:m3nb22 — A count is a disclosure
export type ArrivalId = Id<"ARRV">;

/** How a copy came from its source, for whoever looks for changes there: by which route; the address that served it in
 *  the end, and whether a redirect led there from the one asked; and when the source served it or, for a copy an
 *  archive gave, when the archive took it, which may be long before a copy already held was served. So a source that
 *  went back to an earlier text shows as that, though an archive alone shows it. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
export type CopyServed = {
  readonly route: Through["route"];
  readonly from: string;
  readonly redirected: boolean;
  readonly at: Instant;
};

/** New bytes were captured, as a new document: the document; the arrival that brought it in; its capture; its grade
 *  note, whole; for a page, how whole it is; how the copy came from its source, `null` for what was not fetched; and
 *  the newest document of the same address held before it that the call may see, one whose address was cut back
 *  (`cutPaidAddress` of `intake/withholding`) left out, `null` for none. It is held out of use until its files are
 *  judged, and nobody has vouched for it. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
export type Captured = {
  readonly outcome: "captured";
  readonly document: InformationId;
  readonly arrival: ArrivalId;
  readonly capture: Sha256Hex;
  readonly grade: GradeNote;
  readonly page: Completeness | null;
  readonly served: CopyServed | null;
  readonly earlier: InformationId | null;
};

/** The record already holds these bytes, and the arrival is a second sighting of them: an observation of the document
 *  that holds them, with no new document. `confirmed` says how: the same bytes arrived, or the source answered that
 *  what it holds is unchanged and served none.
 *
 *  An arrival is a second sighting only where it and the document are both open to the team, or are limited to the same
 *  projects and were brought in by the same member. Otherwise an observation would tell some of the document's readers
 *  who gave the material, or keep it from those it was brought in for: it is filed as a document of its own, as though
 *  the bytes were new.
 *
 *  `arrival` names this sighting, and never an earlier one: `null` where the act filed none, having only found the
 *  document that was there already: a page's part that is a document of its own (`fileOnItsOwn` of `intake/gathering`),
 *  or a part of a limited register's file whose bytes the team holds openly (`admitRegisterPart` of
 *  `intake/gathering`). What a member brings or pulls always has one. `served` says how this copy, or that answer, came
 *  from its source, `null` for what was not fetched: a sighting of an earlier version served after a later one is a
 *  source that went back. */
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
// canon:xpn043 — A member is told in one sentence that the document is already held, and never asked to adjudicate it
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type AlreadyHeld = {
  readonly outcome: "already_held";
  readonly document: InformationId;
  readonly arrival: ArrivalId | null;
  readonly capture: Sha256Hex;
  readonly confirmed: "same_bytes" | "said_unchanged";
  readonly served: CopyServed | null;
  readonly grade: GradeNote;
};

/** The team's browser stopped each time this was fetched or rendered, three times over, and was asked for it no more:
 *  the file or the page may be what stops it. It says nothing of the source. A page that is no shell is captured as it
 *  was served; one that is a shell is nothing (`application_shell`), with this as the reason; a part is one the page
 *  lacks. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type BrowserStopped = "browser_stopped";

/** The team's own copy stopped, or failed, each time it worked at this, three times in a row, and tries it no more: the
 *  page or the file may be what stops it. It says nothing of the source, which may have answered each time. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type CaptureStopped = "capture_stopped";

// ---- requests to capture ----

/** The position given is not one this read made. */
export type PositionMalformed = "position_malformed";

/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const CAPTURE_PAGE_MAX: 200 = CAPTURE_PAGE_MAXImpl;

/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more
 *  that the call may see follows. It is filled with what the call may see, and says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type CapturePage<T> = { readonly items: readonly T[]; readonly next: string | null };

// ---- a file a member brings ----

/** Material that was fetched, that says it was published at an address, or that was fetched in the member's own
 *  browser, is not limited to projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type PublicNotLimited = "public_not_limited";

/** Why material cannot be limited to the projects named. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type LimitRefused =
  PublicNotLimited | RestrictionMalformed | RestrictionUnseen | RestrictionNotProject | ProjectsUnreadable;

/** Material was to be limited whose bytes the record already holds open to the whole team, so limiting them would
 *  protect nothing, and an arrival recorded there would show the team who gave them. Nothing was recorded. The items
 *  name the document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type HeldOpenly = "held_openly";

// ---- material another package brings ----

/** The files that wait outside the record, such as what a stranger hands in, held for the package that keeps the inbox.
 *  Waiting is no capture: the bytes have no document, no receipt and no grade. `put` holds bytes under their digest,
 *  whatever their size, which is judged as they are pulled, `drop` lets them go and wakes the alarm, for what a pull
 *  filed too (`admitPulled` of `intake/gathering`), and neither touches a file the record itself holds, nor tells that
 *  it does. A purge leaves them, as it leaves the inbox. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:kdt899 — What arrives at the doorbell is material, never an act
export type WaitingFiles = {
  readonly put: (digest: Sha256Hex, bytes: Uint8Array) => Promise<Outcome<true, DigestMismatch | FilesUnavailable>>;
  readonly drop: (digest: Sha256Hex) => Promise<Outcome<true, FilesUnavailable>>;
};

/** Takes the handle, and returns the files that wait. The composition root gives them to `intake/inbox` and to no
 *  other. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const waitingFiles: (capturing: Capturing) => WaitingFiles = waitingFilesImpl;

// ---- what the record holds of a document ----

/** How a publisher's copy stands beside the one held, as the package that looks for changes last told it: `null` where
 *  nobody has looked, and also where a project alone has and found it the same, which is that project's to tell.
 *  `unwatchable` is an address that serves only an application's shell. `at` is the last call that told of how it stands
 *  now, and `since` the first: of a changed one, the first of those that named the version last named; and of either,
 *  none before one that said it was found anew. */
// canon:e395cv — An information item's source status
// canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
// canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
export type SourceStatus = {
  readonly status: "unchanged" | "modified" | "removed" | "unwatchable";
  readonly at: Instant;
  readonly since: Instant;
};

/** What a redacted copy says of itself to whoever may see it: what was withheld, by class and reason; whether it was
 *  made here or by a member; and what else it leaves out that nobody marked. It is stated as the copy is filed. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type CopySaid = {
  readonly withheld: readonly { readonly class: RemovalClass; readonly reason: string }[];
  readonly made: "here" | "by_member";
  readonly leftOut: Redacted["leftOut"];
};

/** What is told of a document with no sight applied: its name; its address, and whether that was cut back; its state;
 *  when it entered; and every project it is limited to, `null` for one that is open. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type DocumentFacts = {
  readonly document: InformationId;
  readonly name: string | null;
  readonly address: string | null;
  readonly addressCut: boolean;
  readonly state: InformationState;
  readonly entered: Instant;
  readonly limitedTo: readonly Id<string>[] | null;
};

/** Takes the handle and at most 200 documents, more being a defect that throws, and returns the facts of each, in the
 *  order given, `null` for one not held. It answers still while a document is being removed, when a `DocumentForgetter`
 *  of `intake/withholding` asks. Internal: it applies no sight, and what it tells is shown to nobody by itself. For the
 *  packages that index documents, or that keep acts by address. */
export const documentFacts: (
  capturing: Capturing,
  documents: readonly Id<string>[],
) => readonly (DocumentFacts | null)[] = documentFactsImpl;

/** Takes the handle, the call's context and a document, and returns the instant from which it has been out of use with
 *  no break since: when it came in, for one that never was in use; else when that was first told here (`useJudged`);
 *  and `null` where it is in use now, or that can't be read; or refuses. Whether it is in use is asked of the record as
 *  it is read; the instant alone is kept here. */
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export const outOfUseSince: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<Instant | null, DocumentUnknown> = outOfUseSinceImpl;

/** Takes the handle and an address, and returns every document an arrival here gives that address, by whatever route it
 *  came, the last served first, as `heldAt` of `intake/review` has them; one whose address was cut back is at none. For
 *  the packages that must find a document by its address and keep no address of their own, which a cut would have to
 *  reach (`intake/interpretation`). Internal: it applies no sight, and what it tells is shown to nobody by itself. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const documentsAt: (capturing: Capturing, address: string) => readonly InformationId[] = documentsAtImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the documents of which
 *  something changed by no write to their bundle: a name or an address cut back, or that of an archive a file was cut
 *  from or of a document a redacted copy was made from, which their receipts hold; a new word on how the source stands;
 *  a second sighting; a setting aside or a restoring; and those limited to projects or opened to the team since they were
 *  taken in, which the record's own feed says too, with every other change. A document stands once, at its last change.
 *  A reader keeps its own position. Internal: it applies no sight. */
// canon:g38qjw — The change feed is emitted from the first version
export const factsChanged: (
  capturing: Capturing,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly changed: readonly { readonly position: CaptureFeedPosition; readonly document: InformationId }[];
  readonly next: CaptureFeedPosition | null;
} = factsChangedImpl;

/** Takes the handle, an address and an instant, and returns whether a document held at that address came by a member's
 *  own act made since: naming the address, there and then or for later, or bringing in a file they say is from there.
 *  An act is dated when it was asked (`DocumentFiling.asked`), so what was asked for before and captured since is none;
 *  nor is anything an assistant's run, a sweep, a watch, a named request or something followed brought in. Internal: it
 *  applies no sight. */
export const broughtByMember: (capturing: Capturing, address: string, since: Instant) => boolean = broughtByMemberImpl;

/** Takes a document's classification and criticality and why, and gives it that weighing, keeping every one before
 *  it. Admitted to a session of a member who holds contribute. */
// canon:yyjr09 — Classify material as fact, analysis or judgment
// canon:rwrmga — Every submission carries its classification and its criticality
export const weighDocument: Op<
  { readonly document: string; readonly weighing: Weighing; readonly reason: string },
  { readonly document: InformationId; readonly weighing: WeighingHeld },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | WordsMalformed,
  "authored"
> = weighDocumentImpl;

/** That a stranger sent a note, whose words are not here: in a team's copy put back, until a part that holds them is
 *  opened (`captureLocked`), and after a reduced copy for good. Which of the two it will be can't be told. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type NoteNotHere = { readonly words: null };

/** One dated note that a capture's bytes were met again: when; by which route, a source's, an upload, the doorbell, a
 *  member's own browser, an archive they were cut from, a page they were served with, a redaction that gave the same
 *  copy, a member's own hand or an imported case; and whether the bytes came or the source said
 *  they were unchanged; and the note a stranger sent with them, shown as their words, or that its words aren't here
 *  (`NoteNotHere`), `null` for none. It names no member, no act and no archive, and doesn't give the arrival's id:
 *  whoever met that id elsewhere could tell by it which sending this was. */
// canon:wb1a0r — Observation
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export type ObservationNoted = {
  readonly at: Instant;
  readonly route: Through["route"] | Observation["route"];
  readonly note: string | NoteNotHere | null;
  readonly confirmed: AlreadyHeld["confirmed"];
};

/** Takes a document, a position (or `null`) and a limit, and answers its observations, newest first. The first
 *  arrival by a route it had not come by is a receipt of its own as well, so the strongest counts; and so is each of
 *  which something else was stated than before, since that is kept there alone. Admitted to a member's session and to
 *  the assistant. */
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
export const observationsOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<ObservationNoted>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = observationsOfImpl;

/** What was observed as a capture was fetched, kept whole so that a standard web archive file could be written of it
 *  later: the route; the headers sent, with whether a member's browser was presented and never what it said; each
 *  redirect; the address that served it; the status; the headers received; and the instant. Of a fetch whose address
 *  was cut back (`cutPaidAddress` of `intake/withholding`) only the route, the shorter address, the status and the
 *  instant are kept. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
export type Transport = {
  readonly through: Through;
  readonly sent: readonly Header[];
  readonly presented: boolean;
  readonly redirects: readonly Redirect[];
  readonly servedFrom: string;
  readonly status: number;
  readonly headers: readonly Header[];
  readonly at: Instant;
};

/** Takes the handle, the call's context and a document, and returns what was observed at each fetch of it that has a
 *  receipt, oldest first, or refuses; of a page's part that was made a document, at the part's own fetch. None for what
 *  was not fetched, nor for a part the browser loaded as it rendered the page, of which nothing more was observed. */
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
export const transportOf: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<readonly Transport[], DocumentUnknown> = transportOfImpl;

// ---- a page's parts, and the page as it looked ----

/** The page can't be read: it is in an encoding that nothing here decodes, or its bytes are lost, or its reading was
 *  cut off each of three times. So what it names isn't known, no copy of it is made and its links are not listed. The
 *  document is held all the same. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type PageUnreadable = "page_unreadable";

// ---- comparing two copies ----

/** The document's structured content, or its text, was hashed: which it was, and the digest. */
// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export type ContentHash = { readonly of: "dataset" | "text"; readonly digest: Sha256Hex };

/** Takes the handle, the open transaction of the package that read the document, which it joins, the scheduler's or
 *  a member's context, a document and the digest of the normalized dataset it yielded, or of its canonical text
 *  where it yielded none, and states it on the document; or refuses. */
// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export const stateContentHash: (
  capturing: Capturing,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  hash: ContentHash,
) => Outcome<true, DocumentUnknown | DocumentNotInUse> = stateContentHashImpl;

// ---- what a member says of a document ----

/** The caller did not capture the document, nor was it captured for them. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type NotTheCapturer = "not_the_capturer";

// ---- redaction ----

/** What kind of thing a redaction removes. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type RemovalClass =
  | "identity"
  | "home_address"
  | "contact"
  | "health"
  | "child"
  | "financial_account"
  | "security"
  | "privileged"
  | "confidential_source"
  | "other";

/** The document holds no bytes. */
export type NothingCaptured = "nothing_captured";

// ---- expunging ----

/** Who may be told that a document still holds bytes removed elsewhere, as `WITHHOLDING_ITEMS` of `intake/withholding`
 *  says: the member who brought it in, or of a limited one who holds it now (`handOver` of `intake/withholding`); or,
 *  once they have left the team, or every project it is limited to and so can't see it, the owners of those projects,
 *  or for an open one the administrators. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type HolderTold = { readonly member: Actor } | { readonly ownersOf: readonly Id<string>[] } | "administrators";

/** Takes the handle and a digest, and returns the documents that hold those bytes now, as `DocumentExpunged` of
 *  `intake/withholding` counts them, each with who is told of it. It is for `intake/inbox`, when what it removes may
 *  be held here too. Internal: it applies no sight. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const holdersOf: (
  capturing: Capturing,
  capture: Sha256Hex,
) => readonly { readonly document: InformationId; readonly tell: HolderTold }[] = holdersOfImpl;

// ---- filing a document ----

/** A file ready to be filed, good in the call that made it ready and in no other. */
export type FileReady = Branded<{ readonly file: FileKept }, "FileReady">;
/** Takes the hold, a file kept, and what its bringer tells the slot's filler of it, as how a page was rendered (`null`
 *  for nothing), and answers the file ready, once the filler has read of it what it will need in the transaction
 *  (`FollowsFiling.ready`), since nothing can be awaited there; or refuses. It writes nothing. */
export const readyFile: (
  hold: CaptureHold,
  file: FileKept,
  told: JsonValue,
) => Promise<Outcome<FileReady, FilesUnavailable>> = readyFileImpl;
/** Takes the hold and a digest, and answers the file that waits outside the record under it (`waitingFiles`) as ready
 *  without being read, since a pull is one transaction with the inbox's; `null` where none waits. */
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
export const waitingReady: (hold: CaptureHold, capture: Sha256Hex) => FileReady | null = waitingReadyImpl;
/** What is stated of a file as it is filed: the name and the media type it came with; a stranger's note; what was
 *  observed of its arrival, as `kernel/provenance` takes it, by which it is known how it came; what was observed of the
 *  fetch, `null` for what was not fetched; what kind of evidence it is; the letter a member put on it, or another
 *  team's edition states, `null` for one that is computed and for an edition that states none; its weighing, `null` for
 *  none; what it was captured for; when a member asked for it, where that was by an act of their own that named its
 *  address, or that brought in a file they say is from there, and `null` for all else (`broughtByMember`); the member
 *  behind it where the call is not that member's own, `null` where it is or none stands behind it; the projects it is
 *  limited to, `null` for none, or `as_source` for the sight, and the holder, that the document it is cut or made from
 *  has now; what is done where it would be limited and the team holds the same bytes openly: `refuse` (`HeldOpenly`),
 *  or `answer` that document and record no arrival, only that they came once more (`arrivalsUntold`); what the act says
 *  of an archive save; the place it was fetched signed in at, `null` for not; and, of a redacted copy, what it says of
 *  itself, `null` for any other. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export type DocumentFiling = {
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly note: string | null;
  readonly observed: Observation;
  readonly transport: Transport | null;
  readonly evidence: EvidenceClass;
  readonly letter: CaptureLetter | null;
  readonly weighing: WeighingHeld | null;
  readonly purpose: Purpose;
  readonly asked: Instant | null;
  readonly member: Actor | null;
  readonly limitedTo: readonly Id<string>[] | "as_source" | null;
  readonly heldOpenly: "refuse" | "answer";
  readonly archiveSave: ArchiveSaveChoice;
  readonly place: SourcePlace | null;
  readonly copy: CopySaid | null;
};
/** Why a filing is refused by what is stated of it, whatever the file. `document_unknown` is of the document it is cut
 *  or made from, which is held no more or which the call may not see. */
export type FilingRefused =
  | WordsMalformed
  | ObservationMalformed
  | CapturerAsSource
  | AssistantCapture
  | LetterMalformed
  | PurposeUnknown
  | MemberGone
  | DocumentUnknown
  | ContainerTooDeep
  | LimitRefused;
/** Takes the hold, the call's context and a filing, and answers whether `fileDocument` would take it now of some file,
 *  or why not, so that a file is refused before any of it is sent. It writes nothing, and never says that the bytes are
 *  held. What the filing names is judged under the call's sight. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export const judgeFiling: (
  hold: CaptureHold,
  ctx: CallContext,
  filing: DocumentFiling,
) => Outcome<true, FilingRefused> = judgeFilingImpl;
/** Takes the hold, the caller's open transaction, the call's context, a file ready and what is stated of it, and files
 *  it: as a new document, or as a second sighting where `AlreadyHeld` allows one; or refuses. It is the one act by
 *  which a file becomes a document, whichever route brought it: an address, a file a member brings, the inbox, an
 *  imported case, a public register, an archive, a page's part, or a redaction. The caller has seen
 *  that the member may contribute, and records the look, where there is one, in this same transaction.
 *
 *  All is judged before anything is written: the filing, as `judgeFiling` judges it, and what holds the bytes now. Then
 *  are written together: the document at `collected`, its sight and who holds it, its weighing and what it was captured
 *  for; that it is a home of the bytes, and the receipt; the arrival and its name; that it names the file, which is
 *  then to be judged for safety; and the attestations owed over it, the place it was fetched signed in at with them
 *  (`oweAttestations` of `intake/attestations`). A second sighting writes no document: its arrival, a receipt where it
 *  has one of its own (`observationsOf`, `replaceFile`), what it was captured for, and the attestations; the document's name for the
 *  file, given again; and that the document changed and is due (`factsChanged`, `documentsDue`). A file that was not
 *  sound, or was altered since, is put again. Last the slot after a filing is called (`registerFollowsFiling`), and
 *  what it answers is `Captured.page`; it is not called where no arrival is recorded (`DocumentFiling.heldOpenly`).
 *
 *  A refusal leaves nothing written and the caller's transaction open; the file stays kept, named by whatever named it.
 *  The filler of the slot can't refuse. A throw, its own or a defect here, undoes the caller's whole transaction: the
 *  document, the arrival and its name, what the filler wrote and what the caller did; nothing is told of the file, and
 *  it may be filed again. While the slot is empty every filing throws. */
// canon:he108p — No intake path writes the live record directly
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:ep3cxn — Registering held bytes under a second document is refused by name
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export const fileDocument: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  file: FileReady,
  filing: DocumentFiling,
) => Outcome<Captured | AlreadyHeld, FilingRefused | HeldOpenly> = fileDocumentImpl;
/** What was filed, as the slot's filler is told: the document; the arrival; its file, which is the one held where the
 *  source served none; whether it was a second sighting, by which what the document lacked may come; and how the file
 *  came: `read` by `FollowsFiling.ready`, `waited` outside the record and not read yet, or `unchanged`, as its source
 *  said (`fileUnchanged`). */
export type FiledFile = {
  readonly document: InformationId;
  readonly arrival: ArrivalId;
  readonly file: FileKept;
  readonly again: boolean;
  readonly came: "read" | "waited" | "unchanged";
};
/** What follows a filing: a page's parts and an archive's files. `ready` reads, before any transaction, a file about to
 *  be filed, with what its bringer tells of it, and answers what `follow` needs; `null` reads as a file that can't be
 *  reached. `follow` is called last in the filing, in its open transaction, which it joins and in which it awaits
 *  nothing, with what `ready` answered, `null` for a file that wasn't `read` (`FiledFile.came`); it writes what is to
 *  come of the file, and answers how whole a page is, `null` for what is none. It has no refusal, since the document
 *  stands whatever its file proves to be: a throw is a defect, and undoes all that `fileDocument` says. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export type FollowsFiling = {
  readonly ready: (file: FileKept, told: JsonValue) => Promise<{ readonly ready: JsonValue } | null>;
  readonly follow: (
    tx: Transaction,
    ctx: CallContext,
    filed: FiledFile,
    ready: JsonValue | null,
  ) => Completeness | null;
};
/** The slot after a filing is filled already. */
export type FollowsFilingRegistered = "follows_filing_registered";
/** Takes the hold and what follows a filing, which `intake/gathering` offers, and registers it; there is one. */
export const registerFollowsFiling: (
  hold: CaptureHold,
  follows: FollowsFiling,
) => Outcome<true, FollowsFilingRegistered> = registerFollowsFilingImpl;
/** Takes the hold, the call's context, an address and what an act says of an archive save, and answers the newest
 *  document the address may be asked by whether it has changed, with what its source gave for that; `null` where it is
 *  to be asked for whole: none is held openly that was fetched there with such validators and whose address stands
 *  whole; or the act wants an archive's save that only an arrival of the bytes can be owed, none being held or owed: it
 *  asks for one, or leaves it to the team's setting where every act before declined one. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export const askedUnchanged: (
  hold: CaptureHold,
  ctx: CallContext,
  address: string,
  archiveSave: ArchiveSaveChoice,
) => { readonly document: InformationId; readonly unlessChanged: Validators } | null = askedUnchangedImpl;
/** Takes the hold, the open transaction, the call's context, the document an address was asked by (`askedUnchanged`),
 *  and what is stated of a fetch to which the source answered that nothing changed, and records that as a second
 *  sighting, as `fileDocument` does, the slot's call included; or refuses where the document is held no more, or its
 *  address was cut back meanwhile, and the address is then asked again for the whole. */
export const fileUnchanged: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  filing: DocumentFiling,
) => Outcome<AlreadyHeld, DocumentUnknown> = fileUnchangedImpl;
/** Takes the hold, the open transaction, the call's context, a source that cannot be captured, by its address or a
 *  description, why, a weighing and what it is for, and files it as a document that holds no bytes, at grade C; or
 *  refuses. It is as `fileDocument` where a throw is concerned; nothing follows it. */
// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
export const fileCitation: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  source: { readonly address: string } | { readonly words: string },
  why: string,
  weighing: Weighing,
  purpose: Purpose,
) => Outcome<{ readonly document: InformationId; readonly grade: GradeNote }, WordsMalformed | PurposeUnknown> =
  fileCitationImpl;

// ---- what a document says, for the packages of this family ----

/** What capture holds of a document, as the call may see it: its id, its capture and size (`null` for a source cited
 *  and not captured, with why); the name and media type it came with; the first note a stranger sent with it, or that
 *  its words aren't here (`NoteNotHere`), `null` for none; its address, and whether that was cut back; when it entered;
 *  its state; its weighing; its grade note; how its source stands; why it is out of use, `null` where it is not; the
 *  projects it is limited to that the call sees, `null` where it is open; what it was cut or made from, where the call
 *  may see that; and, for a redacted copy, what that says of itself, and its original's name where the call may see
 *  that. */
export type DocumentSeen = {
  readonly document: InformationId;
  readonly capture: Sha256Hex | null;
  readonly bytes: number | null;
  readonly uncaptured: string | null;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly note: string | NoteNotHere | null;
  readonly address: string | null;
  readonly addressCut: boolean;
  readonly entered: Instant;
  readonly state: InformationState;
  readonly weighing: WeighingHeld;
  readonly grade: GradeNote;
  readonly source: SourceStatus | null;
  readonly heldFrom: HeldFrom | null;
  readonly limitedTo: readonly Id<string>[] | null;
  readonly cutFrom: InformationId | null;
  readonly servedWith: InformationId | null;
  readonly redactedFrom: InformationId | null;
  readonly redacted: CopySaid | null;
};
/** Takes the hold, the call's context and at most 200 documents, and answers each in the order given, `null` for one
 *  not held or that the call may not see. It is answered under the call's sight. */
export const documentsSeen: (
  hold: CaptureHold,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (DocumentSeen | null)[] = documentsSeenImpl;
/** One thing that was done to a document and bears on its standing: when, by whom, and what. `captured` is its first
 *  arrival, with for whom where that differs and the letter it then had; `graded`, that its letter became another,
 *  since a second sighting earned a better one, whose bringer isn't named (`ObservationNoted`), or a part of its page
 *  came over an unprotected connection. A mark of a paid result lowers the letter with no date here: the grade note
 *  says it (`GradeNote.lowered`). */
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:8399w9 — Capture grade
export type DocumentCourse = { readonly at: Instant; readonly by: Actor | null } & (
  | { readonly did: "captured"; readonly onBehalfOf: Actor | null; readonly letter: ReceivedLetter }
  | { readonly did: "weighed"; readonly weighing: Weighing; readonly reason: string }
  | {
      readonly did: "graded";
      readonly letter: ReceivedLetter;
      readonly because: "second_sighting" | "part_unprotected";
    }
  | { readonly did: "released" | "retired"; readonly reason: string }
);
/** Takes the hold, the call's context and a document, and answers what was done to it, the first first, `null` for one
 *  the call may not see. It is answered under the call's sight. */
export const documentCourse: (
  hold: CaptureHold,
  ctx: CallContext,
  document: Id<string>,
) => readonly DocumentCourse[] | null = documentCourseImpl;
/** Who captured a document, for whom where that differs, and what for: each entry with who asked, told only as
 *  `Purpose` is, and absent whole where the call may see neither half or it was for nothing. */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export type DocumentBrought = {
  readonly document: InformationId;
  readonly by: Actor;
  readonly onBehalfOf: Actor | null;
  readonly askedFor: readonly (Purpose & { readonly asker: Actor })[];
};
/** Takes the hold, the call's context, whose captures (a member's, a project's, a question's, or `null` for
 *  everyone's), a state or `null` for any, a position (or `null`) and a limit, and answers the documents that the call
 *  may see, the first to enter first; or refuses. It is answered under the call's sight. */
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export const documentsBrought: (
  hold: CaptureHold,
  ctx: CallContext,
  of: { readonly member: Actor } | { readonly project: string } | { readonly question: string } | null,
  state: InformationState | null,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<DocumentBrought>, PurposeUnknown | PositionMalformed> = documentsBroughtImpl;
/** One arrival of a document at an address: the document and its capture; the address as captured, and whether it was
 *  cut back; when the source served it, or an archive took the copy, or, of what no source served here, when it came
 *  in, `null` for an archive's copy of which the archive didn't say when it took it; and whether the publisher served
 *  it, an archive did, or a member says that it was published there; what directed the fetch, and whether it was signed
 *  in, each `null` where nothing was fetched. */
export type AddressServed = {
  readonly document: InformationId;
  readonly capture: Sha256Hex;
  readonly address: string;
  readonly cut: boolean;
  readonly at: Instant | null;
  readonly by: "publisher" | "archive" | "stated";
  readonly directedBy: Fetch["directedBy"] | null;
  readonly signedIn: boolean | null;
};
/** Takes the hold and an address or a document, and answers every arrival at that address, or of that document at any,
 *  the last served first, and after them those of which nobody can say when. An address is compared in its normalized form, and one cut back is at none. By it alone are
 *  versions, repeats and a link's target told. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const addressServings: (
  hold: CaptureHold,
  of: { readonly address: string } | { readonly document: Id<string> },
) => readonly AddressServed[] = addressServingsImpl;
/** Takes the hold, the call's context, a document and words given with it, and answers `whole` where they are an address
 *  it came at that stands whole, and nothing more, a space typed in it included, though no `#` part, which no captured
 *  address has; else `cut` where they begin with one cut back, in any spelling, and go on, which may be what was cut off
 *  and no later cut would reach, a sentence that begins so among them, since the two can't be told apart; else `whole` where they are what is left of one cut back; else
 *  `elsewhere` where another document that the call may see stands at them in any spelling; else `null`, as for a
 *  document or an arrival that the call may not see. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const addressSaid: (
  hold: CaptureHold,
  ctx: CallContext,
  document: Id<string>,
  words: string,
) => "whole" | "cut" | "elsewhere" | null = addressSaidImpl;
/** Takes the hold, a position to read after (`null` for the start) and a limit, and returns the documents for which
 *  what is made of them is to be made, or judged, anew, each at its last such change: its files' use was judged
 *  (`useJudged`), a second sighting of it came, it was limited or opened, more of its page came (`markDue`), or a
 *  team's copy was put back. A reader keeps its own position. */
export const documentsDue: (
  hold: CaptureHold,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly due: readonly { readonly position: CaptureFeedPosition; readonly document: InformationId }[];
  readonly next: CaptureFeedPosition | null;
} = documentsDueImpl;
/** Takes the hold, the open transaction and a document, and marks it due (`documentsDue`). */
export const markDue: (hold: CaptureHold, tx: Transaction, document: Id<string>) => void = markDueImpl;
/** Takes the hold, the open transaction and a document of which another package of the family keeps something that
 *  changed, as that it was set aside, and tells it in `factsChanged`. */
// canon:g38qjw — The change feed is emitted from the first version
export const markChanged: (hold: CaptureHold, tx: Transaction, document: Id<string>) => void = markChangedImpl;
/** Takes the hold, the open transaction and a page's document, a part of which came over an unprotected connection, and
 *  keeps that with it: its letter is then C, and `GradeNote.unprotected` says so. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const markUnprotected: (hold: CaptureHold, tx: Transaction, document: Id<string>) => void = markUnprotectedImpl;

// ---- moving, limiting and removing a document, for the packages of this family ----

/** Takes the hold, the open transaction, the context of a member's own call, a document, the state it enters and why,
 *  and moves it there, answering when; or refuses to retire one that something the caller may see cites, the items
 *  naming what does. By the family's rule: whether it may be released is `intake/review`'s to have judged. */
// canon:d44hbf — An information item's states
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const moveDocument: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  to: Exclude<InformationState, "collected">,
  reason: string,
) => Outcome<{ readonly at: Instant }, RetirementCited> = moveDocumentImpl;
/** Takes the hold, the open transaction, the call's context, a document, a kind of edge, the document it leads to and
 *  whether the edge is to stand, and writes or withdraws it on the first: as the caller's own act with their words, or
 *  with `null` as the system's own. One that stands so already changes nothing. The call sees the first. */
// canon:xaka4d — The references of every document are held as edges between documents
export const setDocumentEdge: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  edge: EdgeKind,
  to: Id<string>,
  stands: boolean,
  words: string | null,
) => void = setDocumentEdgeImpl;
/** Takes the hold, the open transaction, the call's context, a kind of edge and a document that the call sees, and
 *  withdraws, as the system's own act, each edge of that kind that the system wrote to it, whether or not the call sees
 *  the document it leads from. One that a member's own write made or altered stays. It tells nothing of what there was. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const withdrawLinks: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  edge: EdgeKind,
  to: Id<string>,
) => void = withdrawLinksImpl;
/** Takes the hold, the open transaction, the context of a member's own call, a kind of edge, a document that is
 *  held, a function that answers the shorter of an edge's words, or `null` to leave them, and what the litigation hold's
 *  check answered of the whole store, and cuts the words of each such edge from the document or to it, as `cutEdgeNotes`
 *  of `kernel/record` does: in every version held, whether or not the call sees either document, each edge
 *  staying whose it was. By the family's rule: that no hold stands is the caller's to have judged. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutEdgeWords: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  edge: EdgeKind,
  document: Id<string>,
  shorter: (words: string) => string | null,
  answer: HoldAnswer,
) => void = cutEdgeWordsImpl;
/** Whom a document is limited to and who holds it: every project, `null` where it is open; the member who first brought
 *  it in, or whom that fetch presented as, and when; and the member who holds it now, to whom it was handed on or who
 *  brought it in, `null` once they have left the team. */
export type DocumentHolding = {
  readonly limitedTo: readonly Id<string>[] | null;
  readonly receivedBy: Actor | null;
  readonly at: Instant;
  readonly holder: Actor | null;
};
/** Takes the hold and a document, and answers its holding. */
export const holdingOf: (hold: CaptureHold, document: Id<string>) => DocumentHolding = holdingOfImpl;
/** Takes the hold and a member, and answers every limited document that member holds. */
export const limitedHeldBy: (hold: CaptureHold, member: Actor) => readonly InformationId[] = limitedHeldByImpl;
/** Takes the hold, the call's context, a position (or `null`) and a limit, and answers the limited documents that the
 *  call may see, newest first; or refuses. It is answered under the call's sight. */
export const limitedSeen: (
  hold: CaptureHold,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<InformationId>, PositionMalformed> = limitedSeenImpl;
/** Takes the hold, the open transaction, the context of the caller's own call, open documents that the caller holds,
 *  or that were cut from one or are redacted copies of one, whoever holds these, projects and why, and limits them all,
 *  the caller then holding each; or refuses, limiting none: `PublicNotLimited` by the same judgment as at a filing; and
 *  `RestrictionCited` where the record holds an edge to one of them from outside those projects, the items naming what
 *  the caller may see. By the family's rule: all else that stands in the way is `intake/withholding`'s to have
 *  judged. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const limitDocuments: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
  projects: readonly Id<string>[],
  reason: string,
) => Outcome<true, LimitRefused | RestrictionCited> = limitDocumentsImpl;
/** Takes the hold, the open transaction, the context of the caller's own call, limited documents that the caller holds
 *  and why, and opens them to the team. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const openDocuments: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
  reason: string,
) => void = openDocumentsImpl;
/** Takes the hold, the open transaction, the context of the caller's own call, limited documents that the caller holds,
 *  a member and why, and makes that member their holder. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const passDocuments: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
  to: Actor,
  reason: string,
) => void = passDocumentsImpl;
/** The digest and the size of the file a document came as, which gave way since (`replaceFile`) and is held no more; both
 *  `null` once they may not be told (`coverCame`). */
export type CameAs =
  { readonly capture: Sha256Hex; readonly bytes: number } | { readonly capture: null; readonly bytes: null };
/** Takes the hold and a document, and answers how it came, `null` where the file it holds is the one that came. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const cameAs: (hold: CaptureHold, document: Id<string>) => CameAs | null = cameAsImpl;
/** The digest of the file a document came as, where that gave way and is told, and last that of the one it holds; none of what holds
 *  and held none. */
export const capturesOf: (hold: CaptureHold, document: Id<string>) => readonly Sha256Hex[] = capturesOfImpl;
/** What a document's file gives way to, since a passage of another document stood in it: that one, expunged whole; the
 *  copy, kept as text; what kind of evidence it is; what is told of the removal; and what the litigation hold's check
 *  answered of the document that gives way. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type FileReplaced = {
  readonly follows: Id<string>;
  readonly file: FileKept;
  readonly evidence: EvidenceClass;
  readonly removed: { readonly class: RemovalClass; readonly reason: string };
  readonly answer: HoldAnswer;
};
/** Takes the hold, the open transaction, a call's context, which may be the scheduler's, a document and what its file
 *  gives way to, and puts the copy in the place of the file, in the record as in every read here: the document keeps
 *  its id, its arrivals, its letter, its weighing, its state and its sight; the file goes, with every version of the
 *  document's bundle before this one; and what cites the document is flagged. The digest that came stays (`cameAs`),
 *  and by it what is attested of the document; the copy has a receipt of its own, which states that digest. The same
 *  bytes brought in again are answered as this document's, for the same readers, and are not kept. The copy brought in
 *  again is a second sighting of no letter that was sent: it has no receipt, betters no letter, and is owed no
 *  attestation; who gave it is kept once a member states it (`recordGiver` of `intake/sources`). Of a copy that gives way
 *  in its turn nothing stays, its digest neither. The copy waits for its verdict as any file does. It is a part of
 *  `removePassage` of `intake/withholding`, which alone calls it and has seen that the hold lets it, and that the
 *  document is a letter the team sent: of nothing else may the digest stay. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const replaceFile: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  replaced: FileReplaced,
) => void = replaceFileImpl;
/** Takes the hold, the open transaction, a document whose file gave way though nothing was sent after all, and what the
 *  hold's check answered of it; and puts a mark, under a secret of the team's copy, in the place of the digest it came
 *  by, whose size and attestations go. By it the same bytes brought in again are this document's as before, with no
 *  receipt; answers such as `AddressServed` give the mark, the digest of no file. The secret is in no answer. The copy
 *  states the digest still, and gives way next (`replaceFile`). One whose digest stands plain no more is a defect and
 *  throws. For `forgetAsItCame` of `intake/withholding` alone. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const coverCame: (hold: CaptureHold, tx: Transaction, document: Id<string>, answer: HoldAnswer) => void =
  coverCameImpl;
/** Takes the hold, the open transaction, the context of the member's own call, a document, the ground and the words of
 *  its removal and what the litigation hold's check answered of it, and removes all that capture, the record and
 *  `kernel/provenance` hold of it, history included, leaving tombstones, the names of its arrivals (`arrivalNamed`)
 *  and whose it was for a litigation hold (`startCapture`), lets its files go, and flags what cites it; answering what
 *  provenance did, by which it is told what was cut from it and who holds the bytes still. It is a part of
 *  `expungeDocument` of `intake/withholding`, which alone calls it, last, once every other package has let go: until
 *  then all of the document is answered here as it was. That the ground stands and no hold forbids it is that act's to
 *  have judged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetCaptured: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  ground: ExpungeGround,
  reason: string,
  answer: HoldAnswer,
) => Pick<DocumentExpunged, "cutFrom" | "removals"> = forgetCapturedImpl;
/** An address that was cut back: the longer one and the shorter one kept; each document an arrival of which stood at
 *  the longer and stands there no more; and whether an arrival that is no paid result keeps the longer whole. */
export type AddressShortened = {
  readonly address: string;
  readonly kept: string;
  readonly documents: readonly InformationId[];
  readonly wholeElsewhere: boolean;
};
/** Takes the hold, the open transaction, the context of the member's own call, what the litigation hold's check
 *  answered of the whole store, a document, the instant of the caller's own arrival of it and the shorter address, and
 *  keeps every arrival that `cutPaidAddress` of `intake/withholding` says it reaches under the shorter, with what was
 *  observed of its fetch, a name taken from the address, and its receipts and those of the files cut from it. In a
 *  redacted copy, whose removal may give the longer as its reason and nothing more (`isSameAddress` of
 *  `kernel/provenance`), the shorter takes its place, there and in the receipt: in each made from a document cut, and in
 *  any other where the longer stands whole nowhere. Answers what was cut. It is a part of that act, which alone calls it and has judged the address and the hold. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutArrivals: (
  hold: CaptureHold,
  tx: Transaction,
  ctx: CallContext,
  answer: HoldAnswer,
  document: Id<string>,
  arrived: Instant,
  kept: string,
) => AddressShortened = cutArrivalsImpl;

// ---- for the packages above ----

/** One arrival of a document, whether it brought the document in or was a second sighting of it: its id, the same in a
 *  team's copy put back; when, no two arrivals of one document having the same instant; the member who brought it or
 *  whom the fetch presented as, and of a redacted copy whoever made it, which need not be who approved it, `null` where
 *  no member stood behind it; how it came, `cited` being a source with no bytes, and `with_page`, `unpacked` and
 *  `redacted` one made from the document that `from` names, the page, the archive or the original, as is a
 *  `register_part` where the record holds the register's file it was kept from as a document; `null` for the rest; of a
 *  file cut from an archive, whether that archive was the team's own redacted copy; whether it came signed in, `null`
 *  where that cannot be told; and its own address, as it is kept now, `null` for none and of a `register_part`.
 *
 *  `fromCopy` is `null` for every arrival but one `unpacked`. An archive counts as the team's own copy where its first
 *  arrival is `redacted`; and where every arrival before the first `redacted` one, or every arrival if it has none, is
 *  a cutting from an archive that counts so. So one that the team made counts though somebody sent the same later, and
 *  one sent before the team made the same doesn't, nor does an archive inside a copy that another arrival of it brought
 *  too. A way that no arrival says changes nothing here: `arrivalsUntold` of the file tells that there was one. While
 *  the archive is held this is judged at each reading, and may turn to `false` and never back; once it is expunged it
 *  stays as it was then. `false` says only that the archive was not the team's own copy, never that somebody sent it.
 *  `true` tells that there was a covered archive, and is shown to nobody who may not see what `from` names. */
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:d5fzkw — Source and disclosure
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type Arrived = {
  readonly arrival: ArrivalId;
  readonly at: Instant;
  readonly by: Actor | null;
  readonly came:
    | "fetched"
    | "own_browser"
    | "given"
    | "in_person"
    | "pulled"
    | "with_page"
    | "unpacked"
    | "redacted"
    | "imported"
    | "register_part"
    | "cited";
  readonly from: InformationId | null;
  readonly fromCopy: boolean | null;
  readonly signedIn: boolean | null;
  readonly address: string | null;
};

/** Takes the handle and a document, and returns its arrivals, the first first; none for a document that is not held. It
 *  is for `intake/sources`, which keeps who gave each and which were paid for, and for `intake/acquisition`, which
 *  tells the member who brought a document in how its first reading ended: what it says of a member and of an origin is
 *  in no answer of this package's. One that would tell the document's readers of a document they may not see is not
 *  among them (`arrivalsUntold`). Internal: it applies no sight. */
// canon:d5fzkw — Source and disclosure
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const arrivalsOf: (capturing: Capturing, document: Id<string>) => readonly Arrived[] = arrivalsOfImpl;

/** Takes the handle and a document, and returns the documents from which its bytes came once more though no arrival of
 *  it says so, each once and in no order: an archive that was limited to projects, a file of which the team held openly
 *  as this document already; a public register's file so limited, a part of which it did (`AlreadyHeld`); and a
 *  document so limited that gave way to a redacted copy of itself, whose bytes it did (`giveWayToCopy` of
 *  `intake/withholding`). One that brought in so not this document but an archive it was cut from, at any depth, is
 *  named as well, and still is once that archive is expunged. One of them that was expunged itself, as a document that
 *  gave way always is, is named still. Where there is any, `arrivalsOf` is not every way the bytes came: whoever takes
 *  the only arrival for the one that was meant asks this too, and tells of such a document to nobody who may not see
 *  it. Of an archive named here that was expunged, nothing says any longer whether it was the team's redacted copy.
 *  Internal: it applies no sight. */
// canon:d5fzkw — Source and disclosure
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const arrivalsUntold: (capturing: Capturing, document: Id<string>) => readonly InformationId[] =
  arrivalsUntoldImpl;

/** Takes the handle and a document, expunged since or not, and returns the documents held that were cut or made from
 *  it, each with how: a page's part, an archive's file, a redacted copy, or the part kept of a register's file. It is
 *  what each one's first arrival says of itself (`Arrived.from`), so a package that kept something of a document which
 *  then gave way to a member's own redacted copy finds that copy by it. Internal: it applies no sight. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
export const madeFrom: (
  capturing: Capturing,
  document: Id<string>,
) => readonly {
  readonly document: InformationId;
  readonly as: Extract<Arrived["came"], "with_page" | "unpacked" | "redacted" | "register_part">;
}[] = madeFromImpl;

/** Takes the handle and documents, expunged since or not, and returns each `document` held that has the same bytes as
 *  another, its `source`, or whose bytes came out of it by any arrival or by none that says so (`arrivalsUntold`), once
 *  for each way, wherever one of the two is asked of. `part`: a page or an archive names its file, which may have come in
 *  by itself, so this is no ground to remove or limit it. It applies no sight. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const tiesOf: (
  capturing: Capturing,
  documents: readonly Id<string>[],
) => readonly {
  readonly document: InformationId;
  readonly source: InformationId;
  readonly way: "same_bytes" | "part" | ReturnType<typeof madeFrom>[number]["as"];
}[] = tiesOfImpl;
/** Gives the digest of each of these documents that is held, or with `null` of all that are. No sight. */
export const digestsOf: (capturing: Capturing, documents: readonly string[] | null) => ReadonlyMap<string, Sha256Hex> =
  digestsOfImpl;
/** Gives the digest of each file a page or an archive names, whether or not a document is that file. No sight. */
export const filesIn: (capturing: Capturing, document: Id<string>) => readonly Sha256Hex[] = filesInImpl;

/** What an arrival's name stands for: the document it was an arrival of; and the arrival, as `arrivalsOf` answers it,
 *  or `null` once that document was expunged. When it came, how, by whom, its note and its address went with the
 *  document, and only that it was an arrival of that document is left, with the year that its id shows. Whether the
 *  document was a redacted copy the team made is told by no name of its own then, but by the arrival of each file cut
 *  from it that is still held (`Arrived.fromCopy`). */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type ArrivalNamed = { readonly document: InformationId; readonly arrived: Arrived | null };

/** Takes the handle and an arrival's id, and returns what it names, or `null` for one that names no arrival here. A
 *  name whose document is expunged stays gone: the same bytes brought in again are a new arrival of a new document. A
 *  purge, which leaves nothing, takes the names of what it clears too, and they then name nothing. In a team's copy put
 *  back each name answers as it did. It answers from the moment the arrival is filed, in that same transaction too, and
 *  still answers the arrival whole while its document is being removed, when a `DocumentForgetter` of
 *  `intake/withholding` asks. Internal: it applies no sight, and what it tells is shown to nobody by itself. For the
 *  packages that keep something of one sending: `intake/inbox`, the item it came as; `intake/sources`, who gave it and
 *  whether they withdrew it; and those above that keep which arrival they took. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:dcw5xt — An id carries no count and is never issued again
// canon:d5fzkw — Source and disclosure
export const arrivalNamed: (capturing: Capturing, arrival: Id<string>) => ArrivalNamed | null = arrivalNamedImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the files taken in since,
 *  in order, as `filesTaken` of `intake/captured-files` answers them, with the position to read on from: each once its
 *  whole is held under its digest, or was found to be its digest's bytes no longer (`FileArrived.sound` of
 *  `intake/captured-files`), and again once altered bytes were put again, and every one to be judged for safety, each
 *  as its own. An arrival wakes the alarm, a pulled one as `admitPulled` of `intake/gathering` says. Internal: it
 *  applies no sight. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:1a42tc — The intake package keeps a capture as evidence at once, and releases it to use only after a verdict
// canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
export const filesArrived: (
  capturing: Capturing,
  after: CaptureFeedPosition | null,
  limit: number,
) => { readonly files: readonly FileArrived[]; readonly next: CaptureFeedPosition | null } = filesArrivedImpl;

/** Takes the handle and documents whose files' use was judged anew, and sees that what waits on it is made, or
 *  withheld, at the consumer's next run. It keeps when a document went out of use (`outOfUseSince`) and no answer:
 *  whether one is in use is asked of the record at each use. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const useJudged: (capturing: Capturing, documents: readonly Id<string>[]) => void = useJudgedImpl;

/** Takes the handle, the open transaction of the package that looks for changes, which it joins, its call's context, a
 *  document and how its source now stands, and records that beside the document's own state; or refuses. A call that
 *  says modified or removed tells of a change or a removal just found, and flags what cites the document, whatever the
 *  status was before. The caller makes one such call for each that it finds, and none again for one it told. So that
 *  one which two packages find flags once, it says what it `found`, told to nobody: `by` which package; with
 *  `modified` the version `served` instead; `at` when the source showed it (else now); and `isAnew`, whether its own
 *  looks found the source otherwise between then and an instant when the same was found. What another told flags
 *  nobody again, until the caller tells it a second time or it is anew, or its source was told to stand otherwise
 *  since. A call that names no package, or a change with no version, always flags. Where status and flag part, it says
 *  which `only` it means: `status`, how the source stands, flagging nobody, as where one that served something else
 *  serves again what was told before; or `flag`, a change or a removal just found of a source that is known to
 *  stand otherwise by now, which flags and leaves the status and its instants. Both copies stay, and the document
 *  stays citable. */
// canon:e395cv — An information item's source status
// canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export const recordSourceStatus: (
  capturing: Capturing,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  status: SourceStatus["status"],
  only?: "status" | "flag",
  found?: {
    readonly by: string;
    readonly served?: Id<string>;
    readonly at?: Instant;
    readonly isAnew?: (last: Instant) => boolean;
  },
) => Outcome<{ readonly flagged: readonly Id<string>[] }, DocumentUnknown> = recordSourceStatusImpl;

/** Answers whether one arrival of a document, by the member who brought it and its instant, was a result of a paid or
 *  account-gated service, as that member marked it, or `null` when that cannot be told, which lowers that arrival too.
 *  It is asked of an arrival that a purge took as well: there `null` lowers it only where it came signed in, or that
 *  isn't known. A fetch the system made signed in by nobody is public by what it is, and is never asked about; a file from a
 *  member's own browser is asked about, signed in or not. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export type PaidReader = (
  document: Id<string>,
  arrival: { readonly by: Actor; readonly at: Instant },
) => boolean | null;

/** A paid reader is already registered. */
export type PaidReaderRegistered = "paid_reader_registered";

/** Takes the handle and the reader the package that keeps such marks offers (`intake/sources`), and registers it;
 *  there is one. Until it is, an arrival fetched signed in, or in a browser signed in, is lowered, and no other. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export const registerPaidReader: (capturing: Capturing, reader: PaidReader) => Outcome<true, PaidReaderRegistered> =
  registerPaidReaderImpl;
