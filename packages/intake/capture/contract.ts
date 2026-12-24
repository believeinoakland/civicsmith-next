// The contract of `intake/capture`: how a document enters the team's record. An address a member names, or that
// standing intent or an assistant's run asks for; a file a member brings, or was given; what a member pulls from the
// inbox; a page with its parts; an archive with its files. It keeps the bytes under their digest, files each as an
// information document held for review, and says what the copy is worth, what it repeats, and what is still to come.
// A member then releases it, sets it aside, retires it, opens to the team what was kept to named projects, or makes a
// redacted copy; and removes what may not be held.
// Capture is unconditional and gives out no content: whether a file may be used is `intake/file-safety`'s to say, and
// `kernel/record` carries that answer. It alone holds the captured files; the bytes leave it through `rawFiles` only,
// which that one package is given. It lives in the corpus, and every read is answered under the call's sight.

import type { ArchiveWorker } from "@civicsmith/fleet-archive-worker";
import type { FormatKey } from "@civicsmith/found-formats";
import type {
  ArchiveRefusal,
  MemberCorrupt,
  OverInlineCode,
  PackedRefusal,
  PackedVerdict,
  RowVerdict,
  SourceUnreadableCode,
} from "@civicsmith/found-formats-container";
import type { LinkRecord, PageRefusal, PartKind, PartReason } from "@civicsmith/found-html-capture";
import type { Redacted, RedactRefusal } from "@civicsmith/found-redaction";
import type {
  ActiveMemberReader,
  AddressCode,
  AddressNotCovered,
  AddressNotPublic,
  AllowanceSpent,
  ArchiveSaveChoice,
  BrowserDown,
  BrowserFull,
  CoolingOff,
  FailureReason,
  Fetching,
  HandOverAbsent,
  HandOverMeans,
  Header,
  MandateReader,
  MemberGone,
  NextStep,
  OrderCode,
  OwnHost,
  PrivateAddress,
  Redirect,
  RenderEmpty,
  RenderLoad,
  SignIn,
  SourceReason,
  Through,
  Tried,
} from "@civicsmith/intake-fetch";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ConfidentialReader,
  ContributeReader,
  EveryProjectReader,
  JoinedReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { SigningKey } from "@civicsmith/kernel-credentials";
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
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  ItemOutcome,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type {
  ActReader,
  AssistantCapture,
  CapturerAsSource,
  ContainerTooDeep,
  CopyStated,
  CorroboratingEdge,
  DirectingAct,
  EvidenceClass,
  ImportedEdition,
  Observation,
  ObservationMalformed,
  PartOfRegister,
  Provenance,
} from "@civicsmith/kernel-provenance";
import type {
  BundleType,
  EdgeKind,
  ProjectReader,
  ProjectsUnreadable,
  RecordHold,
  RestrictionMalformed,
  RestrictionNotProject,
  RestrictionUnseen,
  RestingReader as RestsOnDocuments,
  RetirementCited,
  UseReader,
  UseReaderRegistered,
  UsesUnreadable,
} from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FileStore,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  RangeMalformed,
  Transaction,
} from "@civicsmith/kernel-store";
import type { ApplicationShell, FrontierSource, Looks, UnderAct } from "@civicsmith/slice-looks";
import {
  asideActsOf as asideActsOfImpl,
  corroborationOf as corroborationOfImpl,
  originReader as originReaderImpl,
  recordSourceStatus as recordSourceStatusImpl,
  stateContentHash as stateContentHashImpl,
} from "./src/acts.ts";
import { captureUnder as captureUnderImpl } from "./src/asking.ts";
import { useJudged as useJudgedImpl } from "./src/consumers.ts";
import { cutPaidAddress as cutPaidAddressImpl, registerPaidReader as registerPaidReaderImpl } from "./src/cut.ts";
import {
  abandonUpload as abandonUploadImpl,
  addCaptureAccount as addCaptureAccountImpl,
  answerSuggestion as answerSuggestionImpl,
  approveRedaction as approveRedactionImpl,
  archiveEntries as archiveEntriesImpl,
  askForCapture as askForCaptureImpl,
  beginUpload as beginUploadImpl,
  CAPTURE_PACKAGE as CAPTURE_PACKAGEImpl,
  captureAccounts as captureAccountsImpl,
  captureAddress as captureAddressImpl,
  captureRequests as captureRequestsImpl,
  classifyLink as classifyLinkImpl,
  corroborateCopy as corroborateCopyImpl,
  declareOrigin as declareOriginImpl,
  expungeDocument as expungeDocumentImpl,
  fileOnItsOwn as fileOnItsOwnImpl,
  finishUpload as finishUploadImpl,
  flagForRedaction as flagForRedactionImpl,
  handOver as handOverImpl,
  heldAt as heldAtImpl,
  heldCaptures as heldCapturesImpl,
  heldDocument as heldDocumentImpl,
  heldSuggestions as heldSuggestionsImpl,
  limitedDocuments as limitedDocumentsImpl,
  limitToProjects as limitToProjectsImpl,
  linksOf as linksOfImpl,
  linkVerdicts as linkVerdictsImpl,
  observationsOf as observationsOfImpl,
  openToTeam as openToTeamImpl,
  openUploads as openUploadsImpl,
  partsOf as partsOfImpl,
  passOverCandidates as passOverCandidatesImpl,
  putUploadPart as putUploadPartImpl,
  recordUncaptured as recordUncapturedImpl,
  redactDocument as redactDocumentImpl,
  redactionsOf as redactionsOfImpl,
  releaseDocuments as releaseDocumentsImpl,
  repeatsOf as repeatsOfImpl,
  requestCapture as requestCaptureImpl,
  restoreDocuments as restoreDocumentsImpl,
  retireDocument as retireDocumentImpl,
  retryCaptureRequest as retryCaptureRequestImpl,
  reviewForRelease as reviewForReleaseImpl,
  setAsideDocuments as setAsideDocumentsImpl,
  suggestHeldCapture as suggestHeldCaptureImpl,
  takeOverCaptureRequest as takeOverCaptureRequestImpl,
  wantSuggestions as wantSuggestionsImpl,
  weighDocument as weighDocumentImpl,
  withdrawCaptureRequest as withdrawCaptureRequestImpl,
} from "./src/declare.ts";
import { companionOf as companionOfImpl, digestsOf as digestsOfImpl } from "./src/derive.ts";
import {
  documentsGone as documentsGoneImpl,
  expungedUnderHold as expungedUnderHoldImpl,
  holdersOf as holdersOfImpl,
  registerDocumentForgetter as registerDocumentForgetterImpl,
  registerPublishedReader as registerPublishedReaderImpl,
} from "./src/expunge.ts";
import { filesArrived as filesArrivedImpl } from "./src/feed.ts";
import { adjacentFrontier as adjacentFrontierImpl, linkFrontier as linkFrontierImpl } from "./src/frontier.ts";
import {
  arrivalNamed as arrivalNamedImpl,
  arrivalsOf as arrivalsOfImpl,
  arrivalsUntold as arrivalsUntoldImpl,
  broughtByMember as broughtByMemberImpl,
  documentFacts as documentFactsImpl,
  documentsAt as documentsAtImpl,
  factsChanged as factsChangedImpl,
  heldDocuments as heldDocumentsImpl,
  stillWaiting as stillWaitingImpl,
  transportOf as transportOfImpl,
} from "./src/held.ts";
import {
  ARRIVAL_ID as ARRIVAL_IDImpl,
  CAPTURE_REQUEST_ID as CAPTURE_REQUEST_IDImpl,
  INFORMATION_ID as INFORMATION_IDImpl,
  INFORMATION as INFORMATIONImpl,
} from "./src/ids.ts";
import { CAPTURE_ITEMS as CAPTURE_ITEMSImpl } from "./src/items.ts";
import { UPLOAD_PART_BYTES as UPLOAD_PART_BYTESImpl } from "./src/keep.ts";
import { CAPTURE_LIMITS as CAPTURE_LIMITSImpl } from "./src/kinds.ts";
import {
  heldInConfidence as heldInConfidenceImpl,
  registerRestingReader as registerRestingReaderImpl,
  whoMayOpen as whoMayOpenImpl,
} from "./src/limited.ts";
import { CAPTURE_READINGS as CAPTURE_READINGSImpl } from "./src/readings.ts";
import { captureRebuild as captureRebuildImpl } from "./src/rebuild.ts";
import {
  admitImported as admitImportedImpl,
  admitPulled as admitPulledImpl,
  admitRegisterPart as admitRegisterPartImpl,
  giveWayToCopy as giveWayToCopyImpl,
  waitingFiles as waitingFilesImpl,
} from "./src/received.ts";
import {
  registerNamedRequests as registerNamedRequestsImpl,
  registerRunReader as registerRunReaderImpl,
  requestsEnded as requestsEndedImpl,
  requestsToPause as requestsToPauseImpl,
  requestsUnder as requestsUnderImpl,
} from "./src/requests.ts";
import {
  FETCHED_CEILING as FETCHED_CEILINGImpl,
  gradeOf as gradeOfImpl,
  newerDocuments as newerDocumentsImpl,
  RECEIVED_CEILING as RECEIVED_CEILINGImpl,
  rawFiles as rawFilesImpl,
  registerContested as registerContestedImpl,
  registerFileUse as registerFileUseImpl,
  registerWatchedReader as registerWatchedReaderImpl,
} from "./src/slots.ts";
import { startCapture as startCaptureImpl } from "./src/start.ts";
import { suggestionsAnswered as suggestionsAnsweredImpl } from "./src/suggestions.ts";
import {
  CAPTURE_PAGE_MAX as CAPTURE_PAGE_MAXImpl,
  REASON_MAX as REASON_MAXImpl,
  WORDS_MAX as WORDS_MAXImpl,
} from "./src/values.ts";

// ---- binding ----

/** What capture declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its tables,
 *  its id kinds and its dependencies. The rows that say what a capture was made for (`Purpose`), the suggestions
 *  made of held captures, with how many were answered, and the requests are never exported; nor is why a redacted copy
 *  could not be made for a member, or what this copy alone needs to know of its files.
 *  What was removed, with the names of its arrivals (`arrivalNamed`), that other documents still hold the bytes of one
 *  removed on any ground but the confidential, the places in public that carried those, and the last number given to the
 *  rows of each table that numbers them are exported for administrators only. Every other table is exported, or is stated as derived (`captureRebuild`). */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:fycvfs — A project's interest in material is a property of the project
export const CAPTURE_PACKAGE: PackageDeclaration<CorpusScope> = CAPTURE_PACKAGEImpl;

/** What capture's exported rows name, for an export: each file a document holds, as a captured file. Its other rows name
 *  nothing a check follows. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CAPTURE_READINGS: OwnerReadings = CAPTURE_READINGSImpl;

/** Capture's handle, given by the composition root to the packages that depend on capture. */
export type Capturing = Branded<object, "Capturing">;

/** Takes the handle, and returns what capture does over its own tables once a team's copy is put back. Every file a
 *  document holds is told of again (`filesArrived`), as it was before; one whose bytes had not been read back when the
 *  copy was taken is read back first. Every document is marked due, and what is made of it (a page's plan, its links,
 *  its digests, the page as it looked) is made by capture's own consumer once the document is in use, as it is after
 *  any capture: until then those tables are empty and their readers answer that nothing is made yet. A page is made
 *  though the bytes of a part are lost. No request travels, so a page whose parts were still coming is asked for no
 *  more, and says from the start how many it lacks (`Completeness.partsNotHeld`); each is told of by itself (`partsOf`)
 *  once the page is made. The rebuild judges no file: what was found of one in the earlier copy stands until it is
 *  scanned in this one, since its bytes are put back under the digest that was scanned, so a document whose verdict
 *  travelled is in use at once, and one without waits. The rebuild arms no alarm. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const captureRebuild: (capturing: Capturing) => OwnerRebuild = captureRebuildImpl;

/** Answers the origin system an address names by itself, as the jurisdiction's profiles measure it, or `null` where
 *  its host serves several or none is measured. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type SystemOfAddress = (address: string) => string | null;
/** Answers whether an origin system is one the team's jurisdiction profiles know. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type KnownSystem = (system: string) => boolean;

/** Takes the kind of a lawful demand, and answers whether an active jurisdiction profile lists it, one that others
 *  describe otherwise included. Given by the composition root, from the team's active jurisdiction profiles. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:sqnf2v — No jurisdiction in the product's code
export type KnownDemand = (kind: string) => boolean;

/** What reads an archive that needs more memory than the main program has: the fleet's archive worker, and the key a
 *  captured file is held under in the team's bucket, by its digest, composed by the composition root (`kernel/store`'s
 *  `fileKey`). Only an archive that the main program could not open for memory is named to it, by that key and its
 *  digest: never its name, its document, who brought it or whom it is limited to. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export type LargeArchives = {
  readonly worker: Pick<ArchiveWorker, "list" | "cut">;
  readonly keyOf: (capture: Sha256Hex) => string;
};

/** What capture is given at startup: its store handle; the captured files, which no other package is given, and its
 *  own space of the files the system derives from them (`kernel/store`'s `derived`); its holds on ops, the record, the
 *  scheduler and the catalog of what is put before members, bound with `CAPTURE_ITEMS`; the handles of provenance, fetch and the log of
 *  looks; the edge kind of a link the source made (`substrate/ties`' `links_to`); the readers of the contribute
 *  capability, of active members, of who has joined a project, of a project's owners, of every project, of an address's
 *  origin system and of the systems there are; the maker of redacted copies, `null` where the runtime has none; what
 *  reads an archive that needs more memory than there is here (`LargeArchives`), `null` where the installation has no
 *  archive worker; the packages that keep something of a document and must forget it when it goes (`registerDocumentForgetter`); the packages that keep what may rest on a document by
 *  something other than an edge of the record (`registerRestingReader`); the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:ddhejm — Three storage roles: the record, blobs and bulk
export type CaptureStart = {
  readonly store: PackageStore;
  readonly files: FileStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly looks: Looks;
  readonly linksTo: EdgeKind;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly everyProject: EveryProjectReader;
  readonly systemOf: SystemOfAddress;
  readonly systemKnown: KnownSystem;
  readonly demandKnown: KnownDemand;
  readonly redactor: Redactor | null;
  readonly largeArchives: LargeArchives | null;
  readonly forgetters: readonly PackageName[];
  readonly resting: readonly PackageName[];
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what capture is given; registers with the record the edge kind of `corroborateCopy`, its mechanical
 *  operations, its checks, who may open a limited document to the team (`openToTeam`) and who may limit an open one
 *  (`limitToProjects`); registers the producers of
 *  `CAPTURE_ITEMS`; registers with fetch, provenance and the log of looks the one reader of acts of the kind `request`
 *  (`registerNamedRequests`); gives the log the links and the adjacency channels of its frontier (`linkFrontier`,
 *  `adjacentFrontier`); registers the consumers `capture-continue`, `capture-derive`, `capture-clear` and
 *  `capture-unpack`; provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup, with the
 *  record's hold bound with `INFORMATION`.
 *
 *  `capture-continue` finishes what was begun, but asks a source nothing that must be asked signed in: a large or slow
 *  fetch, a page's parts and its rendering, the whole of a file that arrived in parts, and the requests waiting. A file put in the store in parts is read back whole from there and held to its digest before
 *  anything names it as held (`filesArrived`), and one that is not its digest's bytes is put again from the parts it
 *  came in, which are kept until it is: whoever reads one page of it later has no such check to make. Where the parts
 *  no longer make that digest either, the file is given as not sound (`FileArrived.sound`), so that its document says
 *  what is wrong with it and not that it waits. `capture-derive` makes, once a document is released for use, what
 *  `digestsOf`, `companionOf` and `linksOf` answer, and reads what `adjacentFrontier` does. `capture-clear` removes the
 *  files no row names any longer: those of an expunging, a purge or an abandoned upload. `capture-unpack` opens archives
 *  and cuts their files. It is a consumer of its own because the archive worker may take minutes over one, and nothing
 *  else here waits for it. Each takes a claim, which
 *  expires by itself, before it creates anything, writes what completes a piece of work last, and leaves nothing that a
 *  second run would double. Where more is due than a batch, what has waited longest goes first: capture cannot see what
 *  objective a capture serves. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startCapture: (
  start: CaptureStart,
) => Outcome<
  Capturing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaptureImpl;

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
 *  retiring one (`openToTeam`, `limitToProjects`, `releaseDocuments`, `retireDocument`). The record keeps such a reason
 *  for good as one sentence, so it is one line too. */
export const REASON_MAX: 500 = REASON_MAXImpl;
/** Words are blank or longer than `WORDS_MAX`; or a reason that `REASON_MAX` bounds is longer than that, or of more than
 *  one line. */
export type WordsMalformed = "words_malformed";

/** The document is not held, or the call may not see it; the two answer alike. */
export type DocumentUnknown = "document_unknown";

/** Why a document or a file is out of use now: the code `intake/file-safety` gives, or that it cannot be read. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type HeldFrom = ForeignCode | UsesUnreadable;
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
 *  whether the receipt it rests on was lowered one rank as a paid or account-gated result; whether any of it came to the
 *  system over an unprotected connection, so that anyone on the way could have changed it unseen, and the letter is C, no
 *  higher than an archive's copy; and the gap to grade A. `day_end_timestamp` is the second timestamp of material a
 *  person gave, asked for after the day it came in has ended. It says how the copy was obtained, and nothing of whether
 *  what it states is true. */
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

/** The page's address was cut back (`cutPaidAddress`) before the part was fetched, so it can be asked for no more. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressCutBack = "address_cut_back";

/** Why a part of a page is not held: as `found/html-capture` says for one the page names, or what became of what the
 *  page loaded as it was rendered; or that the page's address was cut back first; or that the page names more parts, or
 *  carries more links, than a page is read for, or can't be read, so that none of its parts was taken up. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export type PartNotHeld =
  PartReason | Exclude<RenderLoad["outcome"], "completed"> | AddressCutBack | PageRefusal["code"] | PageUnreadable;

/** How whole a captured page is, stated apart from its grade: how its rendering ended, `null` where it was not
 *  rendered; how many of its parts are held, and how many are not, with why (for a page that names more than it is read
 *  for, how many parts it names, or links it carries); how many are still to come; and whether it is only an application's
 *  shell, which is not the document. Only a file someone brought can be one: a shell the system fetched is never filed
 *  (`PageAs`).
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
 *  request (`CaptureRequest`) nor the feed of those that ended (`requestsEnded`) gives it, and that others brought the
 *  same is told without it (`ObservationNoted`). */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:m3nb22 — A count is a disclosure
export type ArrivalId = Id<"ARRV">;

/** New bytes were captured, as a new document: the document; the arrival that brought it in; its capture; its
 *  grade note, whole; for a page, how whole it is; and the newest document of the same address held before it that the
 *  call may see, one whose address was cut back (`cutPaidAddress`) left out, `null` for none. It is held out of use until
 *  its files are judged, and nobody has vouched for it. */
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
  readonly earlier: InformationId | null;
};

/** The record already holds these bytes, and the arrival is a second sighting of them: an observation of the
 *  document that holds them, with no new document. `confirmed` says how: the same bytes arrived, or the source
 *  answered that what it holds is unchanged and served none.
 *
 *  An arrival is a second sighting only where it and the document are both open to the team, or are limited to the same
 *  projects and were brought in by the same member. Otherwise an observation would tell some of the document's readers
 *  who gave the material, or keep it from those it was brought in for: it is filed as a document of its own, as though
 *  the bytes were new.
 *
 *  `arrival` names this sighting, and never an earlier one: `null` where the act filed none, having only found the
 *  document that was there already: a page's part that is a document of its own (`fileOnItsOwn`), or a part of a
 *  limited register's file whose bytes the team holds openly (`admitRegisterPart`). What a member brings or pulls
 *  always has one. */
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
  readonly grade: GradeNote;
};

/** The capture was begun and is not done: what it is doing now, and what the team's browser said where it waits for that
 *  (`CaptureRequest.browser`). It goes on without the caller, unless it needs a login (`needs_login`), when only its
 *  member goes on with it, or its run as that member directs. A member's or a run's is read and stopped by the request's
 *  id, and another package's act's by that package (`requestsUnder`). */
export type GoingOn = {
  readonly outcome: "going_on";
  readonly request: CaptureRequestId;
  readonly doing: "fetching" | "keeping" | "rendering" | "waiting" | "needs_login";
  readonly until: Instant | null;
  readonly browser: BrowserDown | BrowserFull | null;
};

/** The kinds a file is held to a size by. */
export type SizedKind = "pdf" | "text" | "sheet" | "image" | "archive" | "other";
/** The bytes are more than the largest file of their kind that is read whole: the code names the kind the file was held
 *  to, so its limit is `CAPTURE_LIMITS`' for that kind; the size is the one the caller stated. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export type OverLimit = `over_limit_${SizedKind}`;
/** The team's files could not be reached. Nothing was kept, and the act may be made again. */
export type FilesUnavailable = "files_unavailable";

/** Why a source, a host, a redirect or a browser gave nothing, read beside `NotCaptured.why`. */
export type NotCapturedReason =
  | SourceReason
  | FailureReason
  | CoolingOff
  | AllowanceSpent
  | AddressCode
  | OwnHost
  | AddressNotCovered
  | PrivateAddress
  | RenderEmpty
  | BrowserStopped;

/** The team's browser stopped each time this was fetched or rendered, three times over, and was asked for it no more: the
 *  file or the page may be what stops it. It says nothing of the source. A page that is no shell is captured as it was
 *  served; one that is a shell is nothing (`application_shell`), with this as the reason; a part is one the page lacks. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type BrowserStopped = "browser_stopped";
/** The team's own copy stopped, or failed, each time it worked at this, three times in a row, and tries it no more: the
 *  page or the file may be what stops it. It says nothing of the source, which may have answered each time. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type CaptureStopped = "capture_stopped";
/** The attempt came to no end before its request did: whoever asked withdrew it, its day was over, its address was cut
 *  back or no right to ask was left, while the source, a browser or the team's files were still to answer, or once the
 *  call that was at it was cut off. It says nothing of the source. Only the log of looks has it: the request itself says
 *  how that ended, and no act answers it. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export type CaptureUnfinished = "capture_unfinished";

/** The file is of a format that the act which asked for it doesn't take (`StandingOrder.formats`), or of one that can't
 *  be told. */
// canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
export type FormatNotTaken = "format_not_taken";

/** Nothing was captured, and the attempt is recorded: why, as `intake/fetch` says it, or that all there was is an
 *  application's shell; and what goes with that code (`null` for what does not): the source's reason, the failure's,
 *  the host's hold, the redirect's or the rendering's; its status, until when to wait, the file's size
 *  (`null` where it wasn't read to its end and no size was stated, or a smaller one than had come)
 *  and the limit, the format of a file that is not taken (`null` beside `format_not_taken` for one that can't be told),
 *  and where a refused redirect led, `null` where the browser stopped it without saying, or where the page that asks for
 *  a password was served; for a source's refusal, whether it came over an unprotected connection, so that anyone on the
 *  way could have made it in the source's name, which its look says too; each route tried; and what could be done next,
 *  the lightest first.
 *
 *  A page that asks for a password where another was asked for is what the source refused with: `source_refused`,
 *  `login`. It is one a redirect led to from another page, or one built in the browser that sent nothing but a shell; a
 *  page at the very address asked is captured, sign-in box and all, and so is that page when its own address, `target`, is
 *  named: it may be the document itself, moved. An archive's copy counts as the page it is a copy of.
 *  `private_address`: the host's name leads to a private network. A browser of the team's that is down or full is no
 *  answer of the source's, and the capture waits for it, unless it stops at this very work each time
 *  (`BrowserStopped`). */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type NotCaptured = {
  readonly outcome: "not_captured";
  readonly why:
    | "host_held"
    | "source_refused"
    | "source_failed"
    | "redirect_refused"
    | "drive_not_a_document"
    | "drive_shell"
    | PrivateAddress
    | BrowserStopped
    | CaptureStopped
    | CaptureUnfinished
    | ApplicationShell
    | OverLimit
    | FormatNotTaken
    | FilesUnavailable;
  readonly reason: NotCapturedReason | null;
  readonly status: number | null;
  readonly until: Instant | null;
  readonly statedBytes: number | null;
  readonly limitBytes: number | null;
  readonly format: FormatKey | null;
  readonly target: string | null;
  readonly unprotected: boolean | null;
  readonly tried: readonly Tried[];
  readonly next: readonly NextStep[];
};

/** How a capture of an address came out. */
export type CaptureOutcome = Captured | AlreadyHeld | GoingOn | NotCaptured;

/** The largest file of each kind that is taken in, in bytes, from `found/runtime-limits`: a file is judged by the
 *  kind its bytes show, whatever its name says, and one of any other kind by `other`. An archive is held besides to
 *  what it unpacks to, how many files it holds and how deep. `documentPages` and `sheetRows` are the most pages of a
 *  document and rows of a spreadsheet read whole. They are stated here with the sizes and not judged here: a file shows
 *  how many it has only when it is read, which waits for its safety verdict, and the package that reads it says so. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type CaptureLimits = Readonly<Record<SizedKind, number>> & {
  readonly documentPages: number;
  readonly sheetRows: number;
  readonly archiveUnpacked: number;
  readonly archiveFiles: number;
  readonly archiveDepth: number;
};

/** The limits, frozen, for the screen that states them before a file is added. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const CAPTURE_LIMITS: CaptureLimits = CAPTURE_LIMITSImpl;

// ---- capturing an address ----

/** How a page is captured. Its parts always are. `as_served`: the document the source sent; where that is only an
 *  application's shell, the page is rendered in its place, without being asked. `as_seen`: the page as a visitor's
 *  browser shows it. A rendered page is the document, and what the source sent is kept as one of its parts. A shell is
 *  never filed: while no browser is free the capture waits; and where the page cannot be rendered, or still shows
 *  nothing but the shell, nothing is captured (`application_shell`) and the look is recorded as indeterminate. Neither
 *  choice changes anything for what is no page. */
// canon:v4374t — A shell is recognized and not captured as evidence
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
export type PageAs = "as_served" | "as_seen";

/** How a member's own call is signed in to a source: the place, and the secret their page holds that opens it. The secret
 *  is in no row, log or answer. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type MemberSignIn = Extract<SignIn, { readonly secret: unknown }>;
/** How a run's call is signed in: the place its member directed it to use, and the opening made for that run
 *  (`openSourceSignIn` of `intake/fetch`), kept no more than the secret is. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type RunSignIn = Extract<SignIn, { readonly opening: unknown }>;

/** Takes an address, how a page is captured, a weighing, what the capture is for, whether a public archive is asked to
 *  save the address too (`ArchiveSaveChoice`: the member's choice either way for this capture, or `team_setting` where
 *  they made none), and how the fetch is signed in (`null` for not), and captures the address as the member's own act,
 *  answering how that came out. An archive save tells the public that someone is interested in the address, so the
 *  screen shows the setting (`intake/fetch`'s `archiveSaving`) before the member captures. A refusal is given before
 *  anything is sent; whatever the source answered is recorded, and is no refusal. An address that carries a login
 *  within another address in it is no public one (`address_not_public`), here and wherever an address is asked for.
 *
 *  The address is asked first at the publisher, then by the other routes fetch offers. An address already held is asked
 *  conditionally, so an unchanged source costs it little; but never by a document whose address was cut back, since the
 *  source would be asked whether one page is unchanged by what is held of another; nor where the act asks an archive
 *  for a save and none is held or owed, or leaves that to the team's setting where every act before declined one for
 *  itself, since only an arrival of the bytes can be owed one. What is captured is held at
 *  `collected`, is seen by every member whatever project it was captured for, and is never limited to projects: where
 *  the record holds the same bytes only in a document that is, they are filed as though they were new, and nothing
 *  tells of the other. A look is recorded in the same commit, for a document or for the address; one that brought
 *  nothing in names the project the member was working in and no other, and is shown to who sees that project. Where the
 *  member was working in none, it is shown to the whole team: the address, when it was tried and who tried, which the
 *  screen says before the member captures. So too where the attempt ends later with nothing in, withdrawn or with no
 *  right left to ask (`CaptureUnfinished`). The answer waits some seconds at most, and what
 *  is not done by then goes on by itself.
 *
 *  A capture signed in asks the source nothing outside this call, so the answer waits for as long as the call may run,
 *  and what is still to be fetched or rendered then waits for the member to go on with it (`needs_login`). What needs
 *  no more of the source, such as an archive's files, goes on by itself. Admitted to a session of a member who holds
 *  contribute; its effect outside the record cannot be taken back. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:229tgk — What limits the system's own fetching limits nothing about what the store may contain
// canon:vf1q2f — Material that serves no request and no live investigation is still admissible
// canon:0tz3ns — No bias statement changes what may be captured or released
// canon:he108p — No intake path writes the live record directly
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:kkz2bh — The path of a document
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const captureAddress: Op<
  {
    readonly address: string;
    readonly page: PageAs;
    readonly weighing: Weighing;
    readonly purpose: Purpose;
    readonly archiveSave: ArchiveSaveChoice;
    readonly signIn: MemberSignIn | null;
  },
  CaptureOutcome,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | PurposeUnknown | OrderCode,
  "authored"
> = captureAddressImpl;

/** What another package's act asks captured: the address; the act that directs it, whose owner answers fetch what it
 *  covers; the authority the look is recorded under; how a page is captured; the weighing, `null` where no member gave
 *  one; what the capture is for; whether a public archive is asked to save the address, `team_setting` unless a member
 *  chose otherwise as they set the act up; and what follows.
 *
 *  `formats`: the formats the act takes, `null` for any. A file of another, or of one that can't be told, is not filed
 *  (`FormatNotTaken`): it is judged by its structure, whatever its name says, on the whole file as it came, before a
 *  page is rendered, and is then let go. Where the source says that what is held is unchanged, the copy held is judged
 *  so. `archives`: whether the address may be asked of a web archive where the publisher fails, by the act's own count
 *  of its failures, in place of `intake/fetch`'s, which counts everybody's: so by which route a look was answered tells
 *  nothing of another's looks. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export type StandingOrder = {
  readonly address: string;
  readonly directedBy: DirectingAct;
  readonly look: UnderAct;
  readonly page: PageAs;
  readonly weighing: Weighing | null;
  readonly purpose: Purpose;
  readonly archiveSave: ArchiveSaveChoice;
  readonly formats: readonly FormatKey[] | null;
  readonly archives: "may" | "not_yet";
};

/** Takes the handle, the call's context and a standing order, and captures the address as `captureAddress` does, for
 *  the packages that keep sweeps, watches and what is followed; or refuses before anything is sent. The context may
 *  be the scheduler's. A purpose is taken as its owner gives it and is told as `Purpose` says. No order is signed
 *  in, none is under an act of this package's own, and none enters above `collected`. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const captureUnder: (
  capturing: Capturing,
  ctx: CallContext,
  order: StandingOrder,
) => Promise<Outcome<CaptureOutcome, AddressCode | OrderCode>> = captureUnderImpl;

// ---- requests to capture ----

/** A capture request's id kind: prefix `CREQ`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CAPTURE_REQUEST_ID: IdKind<"CREQ"> = CAPTURE_REQUEST_IDImpl;
/** A capture request's id. */
export type CaptureRequestId = Id<"CREQ">;

/** Who asked: a member, in their own session; an assistant's run, for the member it works for; or an act that another
 *  package keeps, by a standing order (`captureUnder`). */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export type AskedBy =
  | { readonly by: "member"; readonly member: Actor }
  | { readonly by: "run"; readonly run: RunId }
  | { readonly by: "act"; readonly act: DirectingAct };

/** Where a request stands. */
export type RequestState =
  /** It waits its turn, for a host or for a browser, until the instant beside it where one is known. One whose source
   *  failed, and did not refuse, waits an hour, then a day, and then reads `refused`, whoever asked: but at once
   *  where it was asked signed in. */
  | "waiting"
  /** It is being worked. */
  | "working"
  /** What is left must be fetched signed in: a member's own request by that member, in a call of theirs
   *  (`retryCaptureRequest`); a run's by the run, with a login its member directed it to use (`requestCapture`). Its
   *  document may be held already. So stands one whose source asked for the sign-in again once its document
   *  was in, or whose opening ended once the source, or a web archive in its place, may have been asked: the member
   *  signs in there anew first, or the run asks for another opening. It reads `captured` once nothing of its page is
   *  left to come, whichever request brought that in. */
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  | "needs_login"
  /** Its document is held; its parts or its files may still be coming. */
  | "captured"
  /** It brought nothing in, for the reason beside it. */
  | "refused"
  /** A run's request was not answered in a day. */
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  | "expired"
  /** Its member has left the team while something of it was still to be done, which parts that another's request alone
   *  brings in are not; or, for another package's act, the member behind that act has, and it goes on as the
   *  act does. A run's request never pauses: it ends with its run, or when it expires. */
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  | "paused"
  /** Its asker withdrew it; or its address was cut back (`cutPaidAddress`) before it brought anything in. */
  | "withdrawn";

/** One request to capture one address: its id; the address; who asked and when; how a page is captured; what it is
 *  for, as `Purpose` is told; where it stands, and until when it waits; what the team's browser said where it, or the
 *  parts of its page, wait for that, where it needs a sign-in anew because of it, or where it was waiting for that as it
 *  expired (`null` for not): that it is down, asked again within the hour, or full, neither of which says anything of the
 *  source or counts as a failure of it; the document it brought in or found, where
 *  the call may see it; how many parts and files of that document are outstanding, whichever request brings them in; why
 *  it brought nothing, with what could be done next; and when it expires, `null` for a member's, which does not. */
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
// canon:65jd3f — Capturing several documents takes one request for each
export type CaptureRequest = {
  readonly request: CaptureRequestId;
  readonly address: string;
  readonly askedBy: AskedBy;
  readonly asked: Instant;
  readonly page: PageAs;
  readonly purpose: Purpose;
  readonly state: RequestState;
  readonly until: Instant | null;
  readonly browser: BrowserDown | BrowserFull | null;
  readonly document: InformationId | null;
  readonly outstanding: number;
  readonly refusal: NotCaptured | OrderCode | null;
  readonly expires: Instant | null;
};

/** No request of that id is held, or the call may not see it; the two answer alike. */
export type RequestUnknown = "request_unknown";

/** Takes what `captureAddress` takes, but no sign-in, and records the request as the member's own act, answering it:
 *  the system captures the address when its turn comes, presenting as that member. Admitted to a session of a member
 *  who holds contribute. */
// canon:y550ez — Add
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:q719ej — Standing intent
export const askForCapture: Op<
  {
    readonly address: string;
    readonly page: PageAs;
    readonly weighing: Weighing;
    readonly purpose: Purpose;
    readonly archiveSave: ArchiveSaveChoice;
  },
  CaptureRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | PurposeUnknown | OrderCode,
  "authored"
> = askForCaptureImpl;

/** The assistant's credential is for no run. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type RunMissing = "run_missing";

/** Takes an address, how a page is captured and how the fetch is signed in (`null` for not), and records the request
 *  for the call's own run, answering it, or the request the run already made of that address. It is judged at once by
 *  the run's owner, through fetch, and is refused `address_not_covered` unless the address stands word for word in what
 *  the system fetched during the run, or in a document of the record that the run read and that is not confidential, or
 *  is one of the few made from such an address by changing only a date or a short number, of which the receipt then says
 *  from which and what was changed. The system then captures it in a call of its own: the assistant captures nothing,
 *  whether an archive is asked to save the address follows the team's setting, no member's weighing is given, and the
 *  document enters at `collected`. It expires a day on, and never waits for a member's approval.
 *
 *  Signed in, which fetch allows only where the run's member directed the run to use that place and their session is
 *  live, the source is asked in this call and in no other, as in a member's own; the system records what came, in a
 *  call of its own, as fetched under the run. A request the run made of the address goes on so, its document asked for
 *  anew where it was coming publicly; but a page that is held already as it came publicly gets its parts publicly too.
 *  What is left when the call ends waits for the login again (`needs_login`). One that a signed-in call of the run's is
 *  still at is answered as it stands. Admitted to the assistant alone. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:5h729s — Let the assistant request captures while it works
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
export const requestCapture: Op<
  { readonly address: string; readonly page: PageAs; readonly signIn: RunSignIn | null },
  CaptureRequest,
  ArgumentsMalformed | RunMissing | AddressCode | OrderCode,
  "propose"
> = requestCaptureImpl;

/** The position given is not one this read made. */
export type PositionMalformed = "position_malformed";
/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const CAPTURE_PAGE_MAX: 200 = CAPTURE_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more
 *  that the call may see follows. It is filled with what the call may see, and says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type CapturePage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** Takes which requests to read, a position (or `null`) and a limit, and answers requests, newest first. `open`:
 *  those waiting, being worked, needing a login, paused, or captured with something outstanding. A member reads their
 *  own; those of a run they may see; and another member's that is `paused`, where they may see either half of its
 *  purpose or it had none, one whose every half is withheld being absent. The assistant reads its own run's alone. One
 *  that another package's act asked is never here (`requestsUnder`). Admitted to both. */
// canon:y550ez — Add
// canon:5h729s — Let the assistant request captures while it works
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const captureRequests: Op<
  { readonly which: "open" | "refused" | "all"; readonly after: string | null; readonly limit: number },
  CapturePage<CaptureRequest>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = captureRequestsImpl;

/** The request is not one this act fits as it stands. */
export type RequestStanding = "request_standing";

/** Takes a request of the member's own that was refused or needs a login, with a login or `null`, and goes on with it:
 *  with a login at once, in this call alone, as `captureAddress` does; and else when its turn comes. One that needs a
 *  login goes on only with one, and one whose address was cut back not at all: what is left of it names another page.
 *  Nor does one that a call is still at, which may be so for some minutes after that call was cut off.
 *  Another's request is tried again by naming its address oneself. Admitted to a session of a member who holds
 *  contribute. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:y550ez — Add
export const retryCaptureRequest: Op<
  { readonly request: string; readonly signIn: MemberSignIn | null },
  CaptureRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | RequestUnknown | RequestStanding | OrderCode,
  "authored"
> = retryCaptureRequestImpl;

/** Takes a request of the member's own, or of a run that works for them, and stops what it has not done. What it
 *  captured stays as it is, and says what is missing; parts that another request of the page brings in still come.
 *  Where it had brought nothing in, the last attempt that may have asked the source is in the log of looks, as one that
 *  could not tell. One that a host or the browser held back before that asked it nothing, and is told only where the
 *  same member made no attempt that may have; and a request whose turn never came leaves none. Admitted to a member's
 *  session. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:nnapet — The store is accretive
export const withdrawCaptureRequest: Op<
  { readonly request: string },
  CaptureRequest,
  ArgumentsMalformed | NotASession | RequestUnknown | RequestStanding,
  "authored"
> = withdrawCaptureRequestImpl;

/** Takes a request paused because its member left, and takes it over: from then on it is the caller's own, presents
 *  as them, and goes on. The record keeps who asked first; and where nothing came in yet, what was tried last for the
 *  member who left is in the log of looks from then on, in that member's name. It never passes to anyone by itself.
 *  Admitted to a session of a member who holds contribute. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const takeOverCaptureRequest: Op<
  { readonly request: string },
  CaptureRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | RequestUnknown | RequestStanding | OrderCode,
  "authored"
> = takeOverCaptureRequestImpl;

/** The readers of the named requests another package keeps, which direct fetches as an act of the same kind as this
 *  package's: what one authorizes, as `intake/fetch` asks it, and whether the call may see it. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
export type NamedRequestReaders = {
  readonly mandate: MandateReader;
  readonly seen: ActReader;
};
/** The readers are already registered. */
export type NamedRequestsRegistered = "named_requests_registered";

/** Takes the handle and the readers of the package that keeps named requests, and registers them; there is one.
 *  Capture answers fetch, provenance and the log for every act of the kind `request`: for its own by their id's
 *  kind, and for every other through these. Until they are registered, a named request directs nothing and is seen
 *  by no one. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const registerNamedRequests: (
  capturing: Capturing,
  readers: NamedRequestReaders,
) => Outcome<true, NamedRequestsRegistered> = registerNamedRequestsImpl;

/** Answers the member a run works for, where the call may see that run, and `null` otherwise, which withholds it. Read
 *  at each use. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export type RunReader = (ctx: CallContext, run: RunId) => { readonly member: Actor } | null;
/** A run reader is already registered. */
export type RunReaderRegistered = "run_reader_registered";
/** Takes the handle and the reader the package that runs the assistant offers, and registers it; there is one. Until
 *  it is registered, no member sees a run's request. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const registerRunReader: (capturing: Capturing, reader: RunReader) => Outcome<true, RunReaderRegistered> =
  registerRunReaderImpl;

/** A position in a feed of this package's, read back only by the feed that gave it. Positions only increase. */
export type CaptureFeedPosition = Branded<number, "CaptureFeedPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the requests of runs and
 *  of other packages' acts that ended (captured, refused, expired or withdrawn), each once, in the order they did, with
 *  the position to read on from. It is for the package that wakes a run which waited, and for those that keep the acts;
 *  each keeps its own position, so each end is told it once. Internal: it applies no sight. */
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const requestsEnded: (
  capturing: Capturing,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly ended: readonly {
    readonly position: CaptureFeedPosition;
    readonly askedBy: Exclude<AskedBy, { readonly by: "member" }>;
    readonly request: CaptureRequestId;
    readonly state: RequestState;
    readonly document: InformationId | null;
  }[];
  readonly next: CaptureFeedPosition | null;
} = requestsEndedImpl;

/** Takes the handle, an act, a position (or `null`) and a limit, and returns the requests its orders made, newest
 *  first, for the package that keeps the act, which shows them only to those who may see it. None is stopped here:
 *  fetch asks what the act covers at each fetch, so one whose act no longer stands ends `refused`. Internal: it applies
 *  no sight. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const requestsUnder: (
  capturing: Capturing,
  act: DirectingAct,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<CaptureRequest>, PositionMalformed> = requestsUnderImpl;

/** Takes the handle, the call's context, a member, a position (or `null`) and a limit, and returns that member's
 *  requests that would pause if they left the team now, as `captureRequests` would tell the call of them once paused,
 *  for the screen shown before a member is removed. Nothing says that any was left out. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:m3nb22 — A count is a disclosure
export const requestsToPause: (
  capturing: Capturing,
  ctx: CallContext,
  member: Actor,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<CaptureRequest>, PositionMalformed> = requestsToPauseImpl;

// ---- a file a member brings ----

/** Where a file came from, as the member who brings it says. */
export type Arrival =
  /** It was given to them, or they hold it. `from` is who or where it came from, in their words, kept as their
   *  statement and never as evidence that it is so. `where` is the address it is published at, if they say so; or the
   *  custody of a paper or a disk held in hand; never both, since a paper is matched with a posted copy by
   *  `corroborateCopy`. With neither (`null`) it is recorded as in hand, its custody being the words of `from`. Whoever
   *  sees the document reads all of it, so a giver to be kept unnamed is stated as the team is to see them. */
  // canon:170x29 — An upload requires the member's statement of where the file came from
  // canon:hpw9ba — The capturing member is never recorded as the source
  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  | {
      readonly came: "given";
      readonly from: string;
      readonly where: { readonly address: string } | { readonly custody: string } | null;
    }
  /** They fetched it in their own browser, under the ticket `intake/fetch` gave them, which is spent as the upload
   *  begins. `copy` is what the browser stated of the copy: whether it is the file as it was sent or a page as it was
   *  shown, when that device says it was taken, and what was left out; `null`, as where it is not given, for nothing
   *  stated. It is kept as stated, on the arrival's receipt (`OwnBrowser` of `kernel/provenance`), where the address
   *  being one over http is said too: the letter is then C at most, whatever the member puts on it, and
   *  `GradeNote.unprotected` says why. */
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  | {
      readonly came: "own_browser";
      readonly ticket: string;
      readonly means: HandOverMeans;
      readonly signedInAs: "member" | "team" | null;
      readonly copy?: CopyStated | null;
    }
  /** They made it or obtained it in person: when, with what device or in what setting, who has held it, and their
   *  attestation. */
  // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
  | {
      readonly came: "in_person";
      readonly madeAt: string;
      readonly deviceOrSetting: string;
      readonly custody: string;
      readonly attestation: string;
    };

/** What a member states of a file they bring: its digest and size, which their browser computed; the name they give
 *  it and the media type it was given, each `null` for none; where it came from; what kind of evidence it is; the
 *  letter they put on it; its weighing; what it is for; and the projects it is limited to, `null` for the whole
 *  team. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
// canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type FileStated = {
  readonly sha256: string;
  readonly bytes: number;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly arrival: Arrival;
  readonly evidence: EvidenceClass;
  readonly letter: ReceivedLetter;
  readonly weighing: Weighing;
  readonly purpose: Purpose;
  readonly limitedTo: readonly Id<string>[] | null;
};

/** The size of each part of an upload but its last: 8 MiB. */
export const UPLOAD_PART_BYTES: 8_388_608 = UPLOAD_PART_BYTESImpl;
/** An upload's id, its member's own and no credential. */
export type UploadId = Branded<string, "UploadId">;
/** An upload in progress: its id, the file's stated name and size, how many parts are held, and when it is dropped
 *  if nothing more comes. */
export type UploadOpen = {
  readonly upload: UploadId;
  readonly name: string | null;
  readonly bytes: number;
  readonly partsHeld: number;
  readonly until: Instant;
};

/** Material that was fetched, that says it was published at an address, or that was fetched in the member's own browser,
 *  is not limited to projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type PublicNotLimited = "public_not_limited";
/** Why material cannot be limited to the projects named. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type LimitRefused =
  PublicNotLimited | RestrictionMalformed | RestrictionUnseen | RestrictionNotProject | ProjectsUnreadable;
/** An observation is stated that cannot be what happened, as `kernel/provenance` judges it, a copy (`CopyStated`) in
 *  words it doesn't know among them, or an address, that of a hand-over too, with a login within it; or an instant that is later than now or no instant. When a copy was taken, by its
 *  device's clock, may be later than now. */
export type ArrivalMalformed = ObservationMalformed;

/** Takes what a member states of a file, and begins its upload, answering it. Nothing is said of whether the bytes
 *  are held already: that is answered when they have all come, since only then does the member show they have them. A
 *  hand-over's ticket is judged and spent here, before anything is sent, so the upload may outlast it; one dropped is
 *  begun again with a new ticket. A size over the largest file of any kind is refused here. An upload with nothing
 *  new for seven days is dropped. Admitted to a session of a member who holds contribute; no machine uploads. */
// canon:tyq3dm — Only a signed-in member uploads
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const beginUpload: Op<
  FileStated,
  UploadOpen,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | WordsMalformed
  | ArrivalMalformed
  | CapturerAsSource
  | LetterMalformed
  | PurposeUnknown
  | OverLimit
  | HandOverAbsent
  | LimitRefused
  | FilesUnavailable,
  "authored"
> = beginUploadImpl;

/** No upload of the caller's own is open under that id. */
export type UploadUnknown = "upload_unknown";
/** The part is not the next one, or not of its size. */
export type PartMalformed = "part_malformed";

/** Takes an upload, a part's place from 0 and its bytes, and keeps the part, answering the upload. The part last kept
 *  may be given again, and changes nothing. The first part shows the file's kind, and one over that kind's limit is
 *  refused with it and dropped; a kind that only the whole shows is judged by `finishUpload`. Admitted to a member's
 *  session. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
export const putUploadPart: Op<
  { readonly upload: string; readonly index: number; readonly bytes: Uint8Array },
  UploadOpen,
  ArgumentsMalformed | NotASession | UploadUnknown | PartMalformed | OverLimit | FilesUnavailable,
  "authored"
> = putUploadPartImpl;

/** Not every part has come. */
export type UploadIncomplete = "upload_incomplete";
/** The parts together are not the digest's bytes; the upload is dropped. */
export type DigestMismatch = "digest_mismatch";
/** Material was to be limited whose bytes the record already holds open to the whole team, so limiting them would
 *  protect nothing, and an arrival recorded there would show the team who gave them. Nothing was recorded. The items
 *  name the document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type HeldOpenly = "held_openly";

/** Takes an upload whose parts have all come, and files it, answering as `captureAddress` does: one capture under
 *  the digest of the whole, or a second sighting where `AlreadyHeld` allows one. Bytes held only in documents that it
 *  does not allow are filed as though they were new, and nothing tells the caller of one they may not see. A document
 *  limited to projects is seen by their members alone, and so is each file cut from it. Admitted to a
 *  member's session. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:ep3cxn — Registering held bytes under a second document is refused by name
export const finishUpload: Op<
  { readonly upload: string },
  Captured | AlreadyHeld,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | UploadUnknown
  | UploadIncomplete
  | DigestMismatch
  | OverLimit
  | PurposeUnknown
  | LimitRefused
  | HeldOpenly
  | FilesUnavailable,
  "authored"
> = finishUploadImpl;

/** Takes nothing, and answers the caller's own uploads in progress. Admitted to a member's session. */
export const openUploads: Op<
  Record<never, never>,
  readonly UploadOpen[],
  ArgumentsMalformed | NotASession,
  "look"
> = openUploadsImpl;

/** Takes an upload of the caller's own and drops it with its parts. Admitted to a member's session. */
export const abandonUpload: Op<
  { readonly upload: string },
  { readonly dropped: true },
  ArgumentsMalformed | NotASession | UploadUnknown,
  "authored"
> = abandonUploadImpl;

/** Takes an address, or a description where there is none, why the source cannot be captured, a weighing and what it
 *  is for, and records the source as a document that holds no bytes, at grade C: a citation, which is never
 *  released. Admitted to a session of a member who holds contribute. */
// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const recordUncaptured: Op<
  {
    readonly source: { readonly address: string } | { readonly words: string };
    readonly why: string;
    readonly weighing: Weighing;
    readonly purpose: Purpose;
  },
  { readonly document: InformationId; readonly grade: GradeNote },
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | WordsMalformed | PurposeUnknown,
  "authored"
> = recordUncapturedImpl;

// ---- material another package brings ----

/** The files that wait outside the record, such as what a stranger hands in, held for the package that keeps the
 *  inbox. Waiting is no capture: the bytes have no document, no receipt and no grade. `put` holds bytes under their
 *  digest, `drop` lets them go and wakes the alarm, for what a pull filed too (`admitPulled`), and neither touches a
 *  file the record itself holds, nor tells that it does. A purge
 *  leaves them, as it leaves the inbox. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:kdt899 — What arrives at the doorbell is material, never an act
export type WaitingFiles = {
  readonly put: (digest: Sha256Hex, bytes: Uint8Array) => Promise<Outcome<true, DigestMismatch | FilesUnavailable>>;
  readonly drop: (digest: Sha256Hex) => Promise<Outcome<true, FilesUnavailable>>;
};

/** Takes the handle, and returns the files that wait. The composition root gives them to `intake/sources` and to no
 *  other. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const waitingFiles: (capturing: Capturing) => WaitingFiles = waitingFilesImpl;

/** What a member pulls from the inbox: the waiting file's digest and size; the name and media type its sender gave
 *  it; the id of the receipt the sender was given; their note, kept as their words; the letter the member puts on
 *  it; and the rest as for a file they bring. A way to reach the sender is never given here. */
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type Pulled = Pick<
  FileStated,
  "name" | "mediaType" | "evidence" | "letter" | "weighing" | "purpose" | "limitedTo"
> & {
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly receipt: string;
  readonly note: string | null;
};

/** The file does not wait here. */
export type FileNotWaiting = "file_not_waiting";

/** Takes the handle, the open transaction in which the inbox records who pulled the item, which it joins, the
 *  context of that member's call and what they pull, and files it as `finishUpload` files a file, as received from
 *  an unnamed sender; or refuses, writing nothing. The member vouches for nothing by it. Within a transaction it can't
 *  wake the alarm for what it filed: letting the waiting file go once that has committed does (`WaitingFiles.drop`), and
 *  without it the work is found at the next request or firing. */
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:p832q6 — No transaction spans two scopes
export const admitPulled: (
  capturing: Capturing,
  tx: Transaction,
  ctx: CallContext,
  pulled: Pulled,
) => Outcome<
  Captured | AlreadyHeld,
  | NotASession
  | CapabilityMissing
  | FileNotWaiting
  | WordsMalformed
  | ArrivalMalformed
  | LetterMalformed
  | PurposeUnknown
  | OverLimit
  | LimitRefused
  | HeldOpenly
> = admitPulledImpl;

/** Takes the handle, the context of a member's call or of the scheduler's, what provenance is to record of another
 *  team's edition, a file of it as its bytes arrive, its name, its media type, the capture letter the edition states for
 *  it (`null` for none) and, in the scheduler's call alone, the member whose bringing in it finishes; and files it as
 *  analysis, whatever it says of itself, as brought in by that member; or refuses, the detail saying how many bytes had
 *  come when a file over its limit was stopped. In the scheduler's call the member is to be active still
 *  (`member_gone`), and that they held contribute as they asked is the calling package's to have seen. Naming none
 *  there, or another than the caller in a member's own call, is a defect and throws. No archive is asked to save its
 *  address, whatever the team's setting: a save tells the public, and nobody chose that for a case. For the package that imports a
 *  published case. */
// canon:rwrmga — Every submission carries its classification and its criticality
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const admitImported: (
  capturing: Capturing,
  ctx: CallContext,
  observed: ImportedEdition,
  file: AsyncIterable<Uint8Array>,
  name: string | null,
  mediaType: string | null,
  letter: CaptureLetter | null,
  member?: Actor,
) => Promise<
  Outcome<
    Captured | AlreadyHeld,
    NotASession | CapabilityMissing | MemberGone | AssistantCapture | ArrivalMalformed | OverLimit | FilesUnavailable,
    { readonly bytes?: number }
  >
> = admitImportedImpl;

/** Takes the handle, the scheduler's context or a member's own, what provenance is to record of a part of a public
 *  register's file, the part itself as delimited text in UTF-8 as its bytes arrive, its name, and the member whose
 *  bringing in it is; and files it as a document of the team's; or refuses. The bytes given are all that is held: what
 *  was left out of the file never came here. It is no version of what the file's address serves, so nothing answers it
 *  there. A part of a document limited to projects is limited to them too, and is held by the member who holds that
 *  document, whoever brings it in. Named as brought in by a member who has left, it is refused; a call of any other class is a defect and
 *  throws. For the package that brings public registers in. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export const admitRegisterPart: (
  capturing: Capturing,
  ctx: CallContext,
  observed: PartOfRegister,
  file: AsyncIterable<Uint8Array>,
  name: string,
  member: Actor,
) => Promise<
  Outcome<
    Captured | AlreadyHeld,
    MemberGone | DocumentUnknown | ObservationMalformed | OverLimit | FilesUnavailable,
    { readonly bytes?: number }
  >
> = admitRegisterPartImpl;

/** A document that gives way to a redacted copy of itself: which; on what ground, and why, as for an expunging; and
 *  what was removed, by its class and the words told to readers of the copy, neither of which holds it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type GivingWay = {
  readonly document: InformationId;
  readonly ground: ExpungeGround;
  readonly reason: string;
  readonly removed: { readonly class: RemovalClass; readonly reason: string };
};
/** Takes the handle, the context of a member's own call, a document giving way, the copy as its bytes arrive, and what
 *  the calling package writes in the same commit once the copy is filed and before the document goes; and files the copy
 *  as a redacted copy at the document's letter, sight and weighing, expunging the document as `expungeDocument` does; or
 *  refuses and leaves both as they were. It answers the copy, which waits for its own verdict, and whether a litigation
 *  hold covered the document or could not be asked. That the member may expunge is the calling package's to have seen,
 *  and that the copy holds nothing of what was removed. For the package that keeps the rows of public registers. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:tnxf4b — The removal of cited material is never silent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const giveWayToCopy: (
  capturing: Capturing,
  ctx: CallContext,
  given: GivingWay,
  file: AsyncIterable<Uint8Array>,
  also: (tx: Transaction, copy: InformationId) => void,
) => Promise<
  Outcome<
    { readonly copy: InformationId; readonly underHold: boolean },
    DocumentUnknown | GroundIncomplete | HoldInPlace | HoldUnknown | FilesUnavailable
  >
> = giveWayToCopyImpl;

// ---- what was limited to named projects ----

/** What opening a document to the team shows them besides its bytes: */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type OpeningTells =
  /** who or where it came from, as the member stated it; */
  | "giver"
  /** who brought it in; */
  | "receiver"
  /** who has held it; */
  | "custody"
  /** the words a stranger sent with it; */
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  | "note"
  /** the name it came with; */
  | "name"
  /** the device it was made with or the setting it was obtained in; */
  | "setting"
  /** the signed accounts of its capture; */
  | "accounts"
  /** the reasons members gave for what they did with it: weighing it, setting it aside, declaring its origin, matching
   *  it with a posted copy, flagging or making a removal; */
  | "reasons"
  /** every release of its files from a scan hold, who gave it and with what reason; always named, since only
   *  `intake/file-safety` can tell whether there is one; */
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  | "releases"
  /** the archive it was cut from, its name and digest; */
  | "container"
  /** the files cut from it, which open with it. */
  | "files";

/** One document limited to projects: its id; the projects it is limited to that the call sees; who brought it in and
 *  when; who holds it, and so may open it or hand it on (`handOver`), `null` once they have left the team, when nobody
 *  can; whether the caller may open it now; and what opening it tells. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type LimitedDocument = {
  readonly document: InformationId;
  readonly limitedTo: readonly Id<string>[];
  readonly receivedBy: Actor;
  readonly at: Instant;
  readonly holder: Actor | null;
  readonly mayOpen: boolean;
  readonly tells: readonly OpeningTells[];
};

/** Takes a position (or `null`) and a limit, and answers the documents still limited to projects that the caller may
 *  see, newest first. To anyone else none of them exists, here or in any count. Admitted to a member's session. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:wtjztg — The evidence stays shared, with named exceptions
export const limitedDocuments: Op<
  { readonly after: string | null; readonly limit: number },
  CapturePage<LimitedDocument>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = limitedDocumentsImpl;

/** The document is open to the team. */
export type NotLimited = "not_limited";
/** The caller is not the member who holds it: the one who brought it in, or the one it was handed to since; or it is an
 *  archive, and they do not hold every limited document that a file of it is held as, or no longer see one. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type NotTheReceiver = "not_the_receiver";

/** Takes documents and a reason, and opens each to the whole team, an archive with every limited document that a file
 *  of it is held as, answering each by itself. It is opened too where the record holds the same bytes open elsewhere:
 *  both documents stand, and the later repeats the earlier (`digestsOf`). Admitted to the member who holds it, in their
 *  session, and to nobody else: once they have left without handing it on (`handOver`), the members of its projects
 *  still read it and nobody opens it. An archive is not opened while another member holds a limited file of it, whose
 *  bytes would open with it, until that one opens the file or hands it back. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const openToTeam: Op<
  { readonly documents: readonly string[]; readonly reason: string },
  readonly ItemOutcome<{ readonly opened: readonly InformationId[] }, DocumentUnknown | NotLimited | NotTheReceiver>[],
  ArgumentsMalformed | NotASession | WordsMalformed,
  "authored"
> = openToTeamImpl;

/** The member named can't hold the document: it is the caller, or is no active member of the team, or has joined none of
 *  the projects that it, or something that would go with it, is limited to that the caller sees. What is limited to
 *  other projects than the rest is handed on first, by itself, to a member of those. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type CannotHold = "cannot_hold";

/** Takes limited documents, another member of a project each is limited to, and a reason, and hands each to that member,
 *  who from then on stands in the caller's place: that member alone can open it to the team, hand it on, or let it go to
 *  an outside security company. The files cut from it that the caller holds and sees go with it, those still to be cut
 *  included, and so do the limited redacted copies made from any of them. It answers each by itself, and the giver takes nothing
 *  back. Who brought it in stays as it is, and so does who may read it. Admitted to the member who holds it, in their
 *  session. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const handOver: Op<
  { readonly documents: readonly string[]; readonly to: Actor; readonly reason: string },
  readonly ItemOutcome<
    { readonly handed: readonly InformationId[] },
    DocumentUnknown | NotLimited | NotTheReceiver | CannotHold
  >[],
  ArgumentsMalformed | NotASession | WordsMalformed,
  "authored"
> = handOverImpl;

/** Takes the handle, and returns the reader `kernel/authority` asks before a member is deactivated: how many pieces of
 *  confidential material that member holds. An archive is one piece with the files cut from it that they hold. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const heldInConfidence: (capturing: Capturing) => ConfidentialReader = heldInConfidenceImpl;

/** Whether the caller could open a limited document to the team now, and whom to ask who can: the member who holds it,
 *  or, for whoever holds an archive a file of which they do not, the member who holds that; or `nobody` once that one
 *  has left the team, or where it is a file that the caller may not see. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export type MayOpen = { readonly caller: boolean; readonly ask: Actor | "nobody" };

/** Takes the handle, the call's context and a document, and returns who may open it, or `null` where it is open; or
 *  refuses. A file cut from an archive is judged as the document it is. For `intake/file-safety`, which sends limited
 *  material to an outside company only as that member asks. */
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const whoMayOpen: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<MayOpen | null, DocumentUnknown> = whoMayOpenImpl;

/** A document named is limited to projects already; the items name it. */
export type LimitedAlready = "limited_already";
/** Another member brought in as well a document named, or a file or a redacted copy that would be limited with it, or
 *  another document that one of these was cut or made from; the items name it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type BroughtByAnother = "brought_by_another";
/** Something outside those projects may rest on a document named, on a file cut from it or on a redacted copy made from
 *  any of them. It is said alike whether the member sees what rests on it, doesn't, or it can't be told: the items name
 *  only what they see, and where they name nothing, nothing more is said. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestsElsewhere = "rests_elsewhere";

/** Takes documents that are open to the team, projects and a reason, and limits them all to the members of those
 *  projects, or none: each with every file cut from it and every open redacted copy made from any of them, whoever made
 *  the copy, all of which the caller then holds. A copy that is limited already stays as it is. To anyone else they are
 *  from then on as documents not held, and what was made of them follows by the record's feed.
 *
 *  Refused where one of them, or what it was cut or made from, was published (`PublicNotLimited`) or was brought in by
 *  another member too (`BroughtByAnother`); where one, a file or a copy included, is another member's to hold since it
 *  was handed on (`NotTheReceiver`); where the team holds its bytes openly in a document that is none of them, whose
 *  readers would lose nothing (`HeldOpenly`); and while something outside those projects rests on one: a bundle of the
 *  record that cites it by an edge, a hidden project's included, a part kept of it as of a public register's
 *  file (`admitRegisterPart`) that others see, or what `registerRestingReader`'s readers name. The
 *  answer says that others may already have read what was limited, for the screen to say so. Admitted to the member who
 *  brought it in, or the one it was handed to since, in their session. Whoever a fetch presented as counts here as the
 *  one who brought it in, and is told that it is public. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const limitToProjects: Op<
  { readonly documents: readonly string[]; readonly projects: readonly string[]; readonly reason: string },
  { readonly limited: readonly InformationId[]; readonly othersMayHaveRead: true },
  | ArgumentsMalformed
  | NotASession
  | WordsMalformed
  | DocumentUnknown
  | LimitedAlready
  | NotTheReceiver
  | LimitRefused
  | BroughtByAnother
  | HeldOpenly
  | RestsElsewhere,
  "authored"
> = limitToProjectsImpl;

/** Takes documents, the projects they are to be limited to and every project there is, and answers the ids of what of one
 *  package's own rests on any of them and is seen by somebody who sees none of those projects: a norm whose text one of
 *  them states, a published case that carries one; and, where the package keeps facts drawn from documents, of what cites
 *  a fact that goes with one (`kernel/record`'s `restingOutside`, for which every project is given); or `null` when that
 *  can't be told. An edge of the record to the document itself needs no saying here. It is asked in the transaction that
 *  limits them, before they are limited, and awaits nothing; a throw reads as `null`. It judges no sight: capture names
 *  to the member only what they see. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type RestingReader = RestsOnDocuments;
/** The package's reader of what rests on a document is already registered. */
export type RestingReaderRegistered = "resting_reader_registered";
/** The package is not one of `CaptureStart.resting`. */
export type RestingReaderUnexpected = "resting_reader_unexpected";
/** Takes the handle, a package's name and the reader that package offers, and registers it; there is one for each. While
 *  any package named in `CaptureStart.resting` has registered none, whether something rests on a document can't be told,
 *  and nothing is limited once it was open (`RestsElsewhere`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const registerRestingReader: (
  capturing: Capturing,
  owner: PackageName,
  reader: RestingReader,
) => Outcome<true, RestingReaderRegistered | RestingReaderUnexpected> = registerRestingReaderImpl;

// ---- what the record holds of a document ----

/** How a publisher's copy stands beside the one held, as the package that looks for changes last told it: `null` where
 *  nobody has looked, and also where a project alone has and found it the same, which is that project's to tell. `unwatchable` is an address that serves only an application's shell. */
// canon:e395cv — An information item's source status
// canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
// canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
export type SourceStatus = {
  readonly status: "unchanged" | "modified" | "removed" | "unwatchable";
  readonly at: Instant;
};

/** That a member set a document aside, why and when, and that nobody has restored it since. */
// canon:y9eaj0 — Set aside
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
export type SetAside = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** A held document, as the call may see it: its id, its capture and size (`null` for a source cited and not captured,
 *  with why); the name and media type it came with, each a statement; the first note a stranger sent with it, shown
 *  as their words and never as evidence that they are so, `null` for none; the address it is of, and whether that was cut back
 *  as a paid result's is (`cutPaidAddress`), when it says where the document came from and names no one document; when
 *  it entered; its state, and whether it is set aside; its weighing; its grade note; for a page how whole it is; how
 *  its source stands; why it is out of use, `null` where it is not; the projects it is limited to that the call sees,
 *  `null` where it is open; the archive it was cut from, the page it was served with or the original it is a redacted
 *  copy of, where the call may see that; for a redacted copy, what was withheld, what else it leaves out and who made
 *  it, told to whoever may see the copy, `null` for any other; the earlier document it repeats, as `digestsOf` says,
 *  `null` for none; and how many documents that the call may see repeat it (`repeatsOf`). */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
// canon:8399w9 — Capture grade
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type HeldDocument = {
  readonly document: InformationId;
  readonly capture: Sha256Hex | null;
  readonly bytes: number | null;
  readonly uncaptured: string | null;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly note: string | null;
  readonly address: string | null;
  readonly addressCut: boolean;
  readonly entered: Instant;
  readonly state: InformationState;
  readonly setAside: SetAside | null;
  readonly weighing: WeighingHeld;
  readonly grade: GradeNote;
  readonly page: Completeness | null;
  readonly source: SourceStatus | null;
  readonly heldFrom: HeldFrom | null;
  readonly limitedTo: readonly Id<string>[] | null;
  readonly cutFrom: InformationId | null;
  readonly servedWith: InformationId | null;
  readonly redactedFrom: InformationId | null;
  readonly redacted: {
    readonly withheld: readonly Pick<Removal, "class" | "reason">[];
    readonly made: Redaction["made"];
    readonly leftOut: CopyTold["leftOut"];
  } | null;
  readonly repeats: InformationId | null;
  readonly repeatedBy: number;
};

/** Takes a document, and answers what the record holds of it. Admitted to a member's session and to the assistant. */
export const heldDocument: Op<
  { readonly document: string },
  HeldDocument,
  ArgumentsMalformed | DocumentUnknown,
  "look"
> = heldDocumentImpl;

/** Takes the handle, the call's context and at most 200 documents, more being a defect that throws, and returns what
 *  `heldDocument` answers of each, in the order given, `null` for one it refuses. */
export const heldDocuments: (
  capturing: Capturing,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (HeldDocument | null)[] = heldDocumentsImpl;

/** What is told of a document with no sight applied: its name; its address, and whether that was cut back; its state;
 *  whether it is set aside; when it entered; and every project it is limited to, `null` for one that is open. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type DocumentFacts = {
  readonly document: InformationId;
  readonly name: string | null;
  readonly address: string | null;
  readonly addressCut: boolean;
  readonly state: InformationState;
  readonly setAside: boolean;
  readonly entered: Instant;
  readonly limitedTo: readonly Id<string>[] | null;
};

/** Takes the handle and at most 200 documents, more being a defect that throws, and returns the facts of each, in the
 *  order given, `null` for one not held. It answers still while a document is being removed, when a
 *  `DocumentForgetter` asks. Internal: it applies no sight, and what it tells is shown to nobody by itself. For the
 *  packages that index documents, or that keep acts by address. */
export const documentFacts: (
  capturing: Capturing,
  documents: readonly Id<string>[],
) => readonly (DocumentFacts | null)[] = documentFactsImpl;

/** Takes the handle and an address, and returns every document an arrival here gives that address, by whatever route it
 *  came, the last served first, as `heldAt` has them; one whose address was cut back is at none. For the packages that
 *  must find a document by its address and keep no address of their own, which a cut would have to reach
 *  (`intake/acquisition`). Internal: it applies no sight, and what it tells is shown to nobody by itself. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const documentsAt: (capturing: Capturing, address: string) => readonly InformationId[] = documentsAtImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the documents of which
 *  something changed by no write to their bundle: a name or an address cut back, a new word on how the source stands, a
 *  second sighting, a setting aside or a restoring; and those limited to projects or opened to the team since they were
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

/** Takes the handle and at most 200 documents, more being a defect that throws, and returns how many of them still wait
 *  for a member: held at `collected`, not set aside, and no repeat of an earlier document, which is no item to review
 *  (`heldCaptures`); or `null` when that can't be read. Internal: it applies no sight, and counts for the act that
 *  brought them in. */
// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export const stillWaiting: (capturing: Capturing, documents: readonly Id<string>[]) => number | null = stillWaitingImpl;

/** Takes the handle, an address and an instant, and returns whether a document held at that address came by a member's
 *  own act made since: naming the address, there and then or for later, or bringing in a file they say is from there. An
 *  act is dated when it was asked, so what was asked for before and captured since is none; nor is anything an
 *  assistant's run, a sweep, a watch, a named request or something followed brought in. Internal: it applies no sight. */
export const broughtByMember: (capturing: Capturing, address: string, since: Instant) => boolean = broughtByMemberImpl;

/** Takes a document, a position (or `null`) and a limit, and answers the documents the call may see that repeat it, as
 *  `digestsOf` says, newest first, whatever has become of any of them. Admitted to a member's session and to the
 *  assistant. */
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
export const repeatsOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<InformationId>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = repeatsOfImpl;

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

/** One document of an address or of a digest: its id and capture; the instant the source first served it and the last
 *  it was seen to, which for an archive's copy are when the archive took it; whether the publisher served it, an
 *  archive did, a member says it was published there, or it is of no address; whether its address was cut back
 *  (`cutPaidAddress`), when it is no version of the others listed with it; and the earlier document it repeats, as
 *  `digestsOf` says, `null` for none. For the last two of these ways, both instants are when it came into the
 *  record. */
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
export type AddressVersion = {
  readonly document: InformationId;
  readonly capture: Sha256Hex;
  readonly at: Instant;
  readonly last: Instant;
  readonly by: "publisher" | "archive" | "stated" | "no_address";
  readonly cut: boolean;
  readonly repeats: InformationId | null;
};

/** Takes an address or a capture's digest, a position (or `null`) and a limit, and answers what the record holds of
 *  it that the call may see: the documents of the address, or of those bytes, by whatever route each came, the last
 *  served first. None says only that the caller sees none held; it says nothing of the source, which is not asked.
 *  Admitted to a member's session and to the assistant. */
// canon:02fp31 — See the versions the record holds of one address
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:m3nb22 — A count is a disclosure
export const heldAt: Op<
  {
    readonly at: { readonly address: string } | { readonly capture: string };
    readonly after: string | null;
    readonly limit: number;
  },
  CapturePage<AddressVersion>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = heldAtImpl;

/** Takes the handle, and returns the reader `kernel/record` asks which documents the source served at a document's
 *  address after it last served that one, the last served first; `null` where the address's history cannot be read, as
 *  that of a document whose address was cut back, which no longer says which page it was; and none for a document of no
 *  address. A second sighting is a serving too: a source that goes back to an earlier text makes that earlier document
 *  newer than what came between, and nothing newer than itself. A document that repeats the version served just before
 *  it is no change and is never one, but one that repeats an older version is; one that a member only says was
 *  published there never is; and a document whose address was cut back is newer than none, since two results of a
 *  service may share what is left. It applies no sight, which the record does. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const newerDocuments: (capturing: Capturing) => (document: Id<string>) => readonly Id<string>[] | null =
  newerDocumentsImpl;

/** One dated note that a capture's bytes were met again: when; by which route, a source's, an upload, the doorbell, a
 *  member's own browser, an archive they were cut from, a page they were served with, a redaction that gave the same
 *  copy, a member's own hand or an imported case; and whether the bytes came or the source said
 *  they were unchanged; and the note a stranger sent with them, shown as their words, `null` for none. It names no
 *  member, no act and no archive, and doesn't give the arrival's id: whoever met that id elsewhere could tell by it
 *  which sending this was. */
// canon:wb1a0r — Observation
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export type ObservationNoted = {
  readonly at: Instant;
  readonly route: Through["route"] | Observation["route"];
  readonly note: string | null;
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
 *  was cut back (`cutPaidAddress`) only the route, the shorter address, the status and the instant are kept. */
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

/** One part of a captured page: its address and kind, `served_page` being what the source sent for a page that was
 *  rendered, and `other` what a rendering loaded of no kind named here; whether it is held, with its digest, size and
 *  media type; or why it is not; what an earlier capture's copy stood in for; the document it was
 *  made (`fileOnItsOwn`); and why it is out of use. A part is a capture under its own digest, judged for safety by
 *  itself. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export type PagePart = {
  readonly address: string;
  readonly kind: PartKind | "served_page" | "other";
  readonly held: { readonly capture: Sha256Hex; readonly bytes: number; readonly mediaType: string | null } | null;
  readonly why: PartNotHeld | null;
  readonly reused: boolean;
  readonly document: InformationId | null;
  readonly heldFrom: HeldFrom | null;
};

/** Takes a page's document, a position (or `null`) and a limit, and answers its parts in the order the page names
 *  them. Admitted to a member's session and to the assistant. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export const partsOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<PagePart>,
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = partsOfImpl;

/** The page holds no such part. */
export type PartUnknown = "part_unknown";

/** Takes a page's document and the digest of a part it holds, and files that part as a document of its own, so that
 *  it can be released and cited whole; or answers the document it already is. It keeps the page's sight, its fetch
 *  and its letter. A part whose address carries a login within it is refused as `address_not_public`, since no receipt
 *  could state where it came from; it stays a part of its page. Admitted to a session of a member who holds contribute. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
export const fileOnItsOwn: Op<
  { readonly page: string; readonly part: string; readonly weighing: Weighing },
  Captured | AlreadyHeld,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | PartUnknown
  | AddressNotPublic
  | FilesUnavailable,
  "authored"
> = fileOnItsOwnImpl;

/** The copy is not made yet: the document has only now come into use. */
export type NotDerivedYet = "not_derived_yet";
/** The document is not a page. */
export type NotAPage = "not_a_page";
/** The page names more parts, or carries more links, than a page is read for (`PartNotHeld`), so no copy of it is made
 *  and its links are not listed. It is held whole all the same. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type PageOverBound = "page_over_bound";
/** The page can't be read: it is in an encoding that nothing here decodes, or its bytes are lost, or its reading was cut
 *  off each of three times. So what it names isn't known, no copy of it is made and its links are not listed. The
 *  document is held all the same. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type PageUnreadable = "page_unreadable";
/** The page as it looked: a copy made from it, labeled as one, under its own digest, with no script and no live
 *  link. Each part it shows is named by the digest of a held file. Made again of the same page and the same held parts,
 *  as in a team's copy put back, it is the same bytes under the same digest, whatever `made` says. It is never evidence,
 *  and nothing cites it. */
// canon:vvhtje — Render companion
// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:08b9zg — No live link survives in a render companion, and no address is lost
export type Companion = {
  readonly of: Sha256Hex;
  readonly digest: Sha256Hex;
  readonly html: string;
  readonly made: Instant;
  readonly unavailable: number;
};

/** Takes the handle, the call's context and a page's document, and returns the page as it looked, or refuses. A part
 *  held out of use is named as unavailable, whatever it was when the copy was made. */
// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const companionOf: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Promise<
  Outcome<
    Companion,
    DocumentUnknown | NotAPage | DocumentNotInUse | NotDerivedYet | PageOverBound | PageUnreadable | FilesUnavailable
  >
> = companionOfImpl;

// ---- an archive's files ----

/** Where one file of a captured archive stands. The document of one that is held is `null` where it is held no more, or
 *  the call may not see it: the archive still states the file, and nothing else is told. */
// canon:2r9zeb — Archive
export type EntryState =
  /** It is a document of its own, held for review beside the archive. */
  | { readonly entry: "filed"; readonly document: InformationId | null }
  /** The record already held its bytes: in a document the arrival is a second sighting of, as `AlreadyHeld` says; or,
   *  for a file of a limited archive, in one open to the team, where nothing is recorded, since every member would
   *  read there of an arrival nobody they can see made. The archive's own entries alone say it. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  | { readonly entry: "already_held"; readonly document: InformationId | null }
  /** It could not be cut out unambiguously, or is over a limit, and is not filed at any grade: why, as
   *  `found/formats-container` says, with the limit. */
  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  | {
      readonly entry: "not_filed";
      readonly why:
        | Exclude<RowVerdict | PackedVerdict, "ok" | "directory" | "symlink" | "hard-link" | "special">
        | MemberCorrupt["code"];
      readonly limit: number | null;
    }
  /** It is a folder; a link to another file, or a second name for one, which is stated and never followed; or a device,
   *  a pipe or another thing a TAR or a 7z file can state that holds no file. */
  | { readonly entry: "no_file"; readonly what: "folder" | "link" | "special" }
  /** It is still to be cut. */
  | { readonly entry: "waiting" };

/** Why an archive was refused whole: as `found/formats-container` says, or it lies too deep inside others. An archive
 *  within the limits that needs more memory to open than there is here is not refused: it waits (`ArchiveWaits`). */
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
export type ArchiveRefused =
  | Exclude<ArchiveRefusal["code"] | PackedRefusal["code"], SourceUnreadableCode | OverInlineCode | "not-the-format">
  | ContainerTooDeep;

/** Why an archive waits, and since when: why none of its files is listed yet or, for one that the archive worker reads or
 *  whose bytes are unsound, why files it lists are not cut yet. `not_opened`: its turn has not come. `needs_memory`: it
 *  is within the published limits and its compression needs more memory than the main program has, so it waits, held
 *  whole, for the fleet's archive worker, which is asked again by itself until it answers. `no_archive_worker`: it needs
 *  that worker and this installation has none; it is read once there is one. `file_unsound`: what is held is no longer
 *  the file's bytes, so it is not opened until the same bytes come again (`FileArrived.sound`). */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type ArchiveWaits = {
  readonly why: "not_opened" | "needs_memory" | "no_archive_worker" | "file_unsound";
  readonly since: Instant;
};

/** One entry of an archive: its place; its name as the archive states it or, for a single compressed file that states
 *  none, the archive's own name without its ending; its stated size; and where it stands. */
export type ArchiveEntry = {
  readonly index: number;
  readonly name: string;
  readonly bytes: number;
  readonly state: EntryState;
};

/** The document is no archive that is opened: a ZIP, TAR or 7z file, or one file or a TAR compressed as gzip, bzip2, XZ
 *  or Zstandard. */
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export type NotAnArchive = "not_an_archive";

/** Takes an archive's document, a state to list or `null` for all, a position (or `null`) and a limit, and answers the
 *  archive's count of files in each state; why it was refused whole, `null` where it was not; why it waits
 *  (`ArchiveWaits`), `null` where it does not, so that it never reads as an archive with nothing in it, nor as one whose
 *  files are about to be cut while it waits for the archive worker or for sound bytes; and its entries in their order. A file whose bytes are held only in a document limited otherwise is `filed`, as its own document. Admitted to
 *  a member's session and to the assistant. */
// canon:2r9zeb — Archive
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export const archiveEntries: Op<
  {
    readonly document: string;
    readonly state: EntryState["entry"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  {
    readonly counts: Readonly<Record<EntryState["entry"], number>>;
    readonly refused: { readonly why: ArchiveRefused; readonly limit: number | null } | null;
    readonly waits: ArchiveWaits | null;
    readonly entries: CapturePage<ArchiveEntry>;
  },
  ArgumentsMalformed | DocumentUnknown | NotAnArchive | PositionMalformed,
  "look"
> = archiveEntriesImpl;

// ---- comparing two copies ----

/** A page's three digests, each for comparing and none for telling who a document is but the first: of its bytes;
 *  with what is rebuilt on every response set aside; and with the furniture around the document set aside too.
 *  `normalized` says what was, by family, count and volume, on a copy: the bytes themselves are never touched. */
// canon:qaxykg — Stable digest
// canon:k3bxyg — Three digests are kept: identity, rendition and evidentiary
// canon:bwrgtd — Comparison normalizes known-volatile regions on a copy, never the raw bytes
// canon:fhj2ah — What was normalized is recorded by family, count and volume
// canon:k9m1nc — Digests beyond identity are computed only when the stack was identified with certainty
export type DocumentDigests = {
  readonly identity: Sha256Hex;
  readonly rendition: Sha256Hex;
  readonly evidentiary: Sha256Hex;
  readonly normalized: readonly { readonly family: string; readonly count: number; readonly bytes: number }[];
  readonly method: string;
};

/** Takes the handle, the call's context and a document, and returns its digests, or refuses. They are made once the
 *  document is released for use, and never of a source cited and not captured (`nothing_captured`). What is no page
 *  has its own bytes' digest for all three.
 *
 *  Of two documents whose rendition digests agree under one method, the later to enter is stated to repeat the earlier
 *  (`HeldDocument`), is no second item to review, and stays held unless a member releases it by name. Two are compared
 *  only where every reader of the later may see the earlier: the earlier is open to the team, or is limited to at least
 *  every project the later is. So a document never tells of one that some of its readers may not see. It is judged as
 *  the two stand now, and anew when either is opened or expunged. A call that may not see the earlier, as one from which
 *  a project's material is kept away, is told of no repeat. No member is ever asked about any of it. */
// canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:w32y90 — None of the volatile-region work is put to a member
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m3nb22 — A count is a disclosure
export const digestsOf: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<DocumentDigests, DocumentUnknown | NothingCaptured | DocumentNotInUse | NotDerivedYet> = digestsOfImpl;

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

// ---- the links a page carries ----

/** Whether the document held for a link is the version the page pointed at: `contemporaneous`, `superseded`, or
 *  `undetermined`, the default. */
// canon:216a0t — Whether the held target is the version the page pointed at has three answers
export type LinkVerdict = "contemporaneous" | "superseded" | "undetermined";
/** What a verdict rests on, the strongest that held: the address was watched across the interval with no change; a
 *  timestamp over the target predates the page; an archive held it at the date; or the same bytes were captured
 *  either side of it. For `superseded`, that the address was watched and a change was found between the page and the
 *  first copy held from after it. `null` for none. What the target's server says of its own date is never one alone. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
export type VerdictBasis = "watched" | "timestamp" | "archive" | "both_sides";
/** One verdict as it was given: which, on what basis, resting on which captures, and when. None is ever changed; a
 *  later one is added. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export type VerdictGiven = {
  readonly verdict: LinkVerdict;
  readonly basis: VerdictBasis | null;
  readonly rests: readonly Sha256Hex[];
  readonly at: Instant;
};

/** Whether a link is part of the site's furniture: said by the system from where it stands on the page and how many
 *  pages of the site carry it, or by a member; which of these it rests on; and when. `null` twice where the system
 *  cannot say. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export type Furniture = {
  readonly furniture: boolean | null;
  readonly basis: "place" | "pages" | "member" | null;
  readonly by: Actor | null;
  readonly at: Instant;
};

/** One link of a captured page, which is the source's own statement that two things are connected, and no citation: its
 *  place; the address as written and as compared; its partition; why it was refused, `null` where it was not, which is
 *  not the same as nothing being held; whether it is furniture; the document held for its target now that the call may
 *  see, the one the page pointed at where that is known and else the newest; and the latest verdict on it of those that
 *  rest on no capture the call may not see, `null` where there is none. A target the call may not see reads in every
 *  part as nothing held, and so does a document whose address was cut back (`cutPaidAddress`), which names no one
 *  document. */
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
// canon:2c79mb — Every link is put in one of four partitions
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
// canon:m3nb22 — A count is a disclosure
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
// canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
// canon:x02zsb — The address is a comment on a connection, not the connection
export type PageLink = {
  readonly index: number;
  readonly written: string;
  readonly address: string | null;
  readonly partition: "inside" | "alongside" | "deferred" | "refused";
  readonly refused: NonNullable<LinkRecord["reason"]> | null;
  readonly furniture: Furniture;
  readonly target: InformationId | null;
  readonly verdict: VerdictGiven | null;
};

/** Takes a page's document, a position (or `null`) and a limit, and answers its links in the page's order. They are
 *  read once the page is released for use. Whether a target is held is judged now, through the caller's sight.
 *  Admitted to a member's session and to the assistant. */
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
export const linksOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<PageLink>,
  | ArgumentsMalformed
  | DocumentUnknown
  | NotAPage
  | DocumentNotInUse
  | NotDerivedYet
  | PageOverBound
  | PageUnreadable
  | PositionMalformed,
  "look"
> = linksOfImpl;

/** The page carries no link at that place. */
export type LinkUnknown = "link_unknown";

/** Takes a page's document and a link's place, and answers every verdict given on it, oldest first, leaving out one
 *  that rests on a capture the caller may not see. Admitted to a member's session and to the assistant. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export const linkVerdicts: Op<
  { readonly document: string; readonly index: number },
  readonly VerdictGiven[],
  ArgumentsMalformed | DocumentUnknown | NotAPage | LinkUnknown,
  "look"
> = linkVerdictsImpl;

/** Takes a page's document, a link's place, whether it is furniture and why, and says so in place of the system's
 *  word, which is kept. Admitted to a session of a member who holds contribute. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export const classifyLink: Op<
  { readonly document: string; readonly index: number; readonly furniture: boolean; readonly reason: string },
  Furniture,
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | NotAPage | LinkUnknown | WordsMalformed,
  "authored"
> = classifyLinkImpl;

/** Answers whether an address was watched from one instant to another with no change found, or `null` when that cannot
 *  be told. The verdict is told to every reader of the page, so what answers reads only the watches made for the whole
 *  team. It is never asked of a document whose address was cut back, which is no link's target. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
export type WatchedReader = (address: string, from: Instant, to: Instant) => boolean | null;
/** A watched reader is already registered. */
export type WatchedReaderRegistered = "watched_reader_registered";
/** Takes the handle and the reader the package that watches addresses offers, and registers it; there is one. Until
 *  it is, no verdict rests on watching. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
export const registerWatchedReader: (
  capturing: Capturing,
  reader: WatchedReader,
) => Outcome<true, WatchedReaderRegistered> = registerWatchedReaderImpl;

/** Takes the handle, and returns the links channel of the log's frontier at the document level: every address a held
 *  page in use links to, with that page, as the call may see it. Startup registers it with the log.
 *
 *  Between two held documents a link is also an edge of the record, `links_to`, from the page to its target, written as
 *  the system's own act when both are in use, whichever came first. None is written to a document that some
 *  call which sees the page may not see, since the edge would name it there: so only to one that is open, or is limited
 *  to the very projects the page is, since a call from which the material of one of several projects is kept away sees
 *  nothing limited to that one among others. Nor is one written to a document whose address was cut back; an edge written
 *  before the cut stays, and names no address. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:x02zsb — The address is a comment on a connection, not the connection
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
// canon:xaka4d — The references of every document are held as edges between documents
export const linkFrontier: (capturing: Capturing) => FrontierSource = linkFrontierImpl;

/** Takes the handle, and returns the adjacency channel of the log's frontier at the document level: every address that
 *  a public archive's index lists in the folder a held document came from, with that document, as the call may see it.
 *  Startup registers it with the log.
 *
 *  `intake/fetch` reads the index, in the consumer's call, under the act that captured the document, and none of the
 *  addresses is fetched by it. A folder is read once, and only of a document the system fetched unsigned from its
 *  source or from an archive, so nothing is asked about what was given, or was read behind a login. Until its folder is
 *  read a document adds nothing here; one that could be read only in part adds what was listed, and is read on. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:x02zsb — The address is a comment on a connection, not the connection
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const adjacentFrontier: (capturing: Capturing) => FrontierSource = adjacentFrontierImpl;

// ---- captures still held ----

/** Why a document may not be released with others in one act. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export type NotInABatch =
  /** It is crucial. */
  | "crucial"
  /** It is caught in a contradiction nobody has resolved, or otherwise contested. */
  | "contested"
  /** Whether it is contested cannot be told. */
  | "contested_unread";

/** One capture still held: the document, as `heldDocument` answers it; who captured it, and for whom where that
 *  differs; what it was captured for and who asked, each entry told only as `Purpose` is, and absent whole, its asker
 *  with it, where the call may see neither half or it was for nothing; why it may not be released with others; and
 *  how many files cut from it, an archive, are held beside it. A file of a limited archive whose bytes the team held
 *  openly already was not cut from it (`EntryState`): its document is listed by itself, and is not counted. */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
// canon:c6h4j6 — From the list a member acts on several captures together, and nothing is ticked in advance
export type HeldCapture = {
  readonly held: HeldDocument;
  readonly by: Actor;
  readonly onBehalfOf: Actor | null;
  readonly askedFor: readonly (Purpose & { readonly asker: Actor })[];
  readonly notInABatch: readonly NotInABatch[];
  readonly filesHeld: number;
};

/** Takes whose captures to list (a member's, a project's, a question's, or everyone's), whether those held or those
 *  set aside, a position (or `null`) and a limit, and answers the documents at `collected` that the caller may see,
 *  the longest held first. One cut from an archive listed with it stands under that one (`filesHeld`). One that
 *  repeats an earlier document is no item here, whatever has become of the earlier: that one's `repeatedBy` counts it
 *  and `repeatsOf` lists it. A project or a question the caller may not see answers `purpose_unknown`, as
 *  one that is not. Nothing says that anything was left out, and nothing here is ever notified. Admitted to a
 *  member's session and to the assistant. */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
// canon:sng8c3 — Held captures
// canon:m3nb22 — A count is a disclosure
export const heldCaptures: Op<
  {
    readonly of: { readonly member: Actor } | { readonly project: string } | { readonly question: string } | null;
    readonly which: "held" | "set_aside";
    readonly after: string | null;
    readonly limit: number;
  },
  CapturePage<HeldCapture>,
  ArgumentsMalformed | PurposeUnknown | PositionMalformed,
  "look"
> = heldCapturesImpl;

/** The document is not at `collected`; the items name each. */
export type NotCollected = "not_collected";
/** The document is set aside already; the items name each. */
export type AsideAlready = "aside_already";
/** The document is not set aside; the items name each. */
export type NotAside = "not_aside";

/** Takes documents still held and one reason, and sets them all aside, or none: they stay held, with the reason, and
 *  go no further toward release. Nothing is deleted. Each question one was captured for keeps the act
 *  (`asideActsOf`). Admitted to a session of a member who holds contribute. */
// canon:y9eaj0 — Set aside
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
// canon:c6h4j6 — From the list a member acts on several captures together, and nothing is ticked in advance
export const setAsideDocuments: Op<
  { readonly documents: readonly string[]; readonly reason: string },
  { readonly documents: readonly InformationId[] },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | NotCollected | AsideAlready | WordsMalformed,
  "authored"
> = setAsideDocumentsImpl;

/** Takes documents set aside and one reason, and restores them all, or none, keeping the act they undo. Admitted to
 *  a session of any member who holds contribute, whoever set them aside. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export const restoreDocuments: Op<
  { readonly documents: readonly string[]; readonly reason: string },
  { readonly documents: readonly InformationId[] },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | NotAside | WordsMalformed,
  "authored"
> = restoreDocumentsImpl;

/** One set-aside or restore of a document captured for a question: the document, which act, by whom, when and why. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export type AsideAct = {
  readonly document: InformationId;
  readonly act: "set_aside" | "restored";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** Takes the handle, the call's context, a question, a position (or `null`) and a limit, and returns every set-aside
 *  and restore of a document captured for it, oldest first, for the question's own history; or refuses. A document
 *  the call may not see is left out. It counts no disagreement and proposes no outcome. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export const asideActsOf: (
  capturing: Capturing,
  ctx: CallContext,
  question: Id<string>,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<AsideAct>, PurposeUnknown | PositionMalformed> = asideActsOfImpl;

/** Answers whether a document is contested, as in an unresolved contradiction, or `null` when that cannot be told. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export type ContestedReader = (ctx: CallContext, document: Id<string>) => boolean | null;
/** A contested reader is already registered. */
export type ContestedReaderRegistered = "contested_reader_registered";
/** Takes the handle and the reader the package that keeps contradictions offers, and registers it; there is one.
 *  Until it is, whether a document is contested cannot be told, and none is released with others. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export const registerContested: (
  capturing: Capturing,
  reader: ContestedReader,
) => Outcome<true, ContestedReaderRegistered> = registerContestedImpl;

// ---- releasing a document ----

/** What a member was shown of a document before releasing it, as an opaque value to give back with the act. */
// canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
export type ReviewSeen = Branded<string, "ReviewSeen">;

/** What is told a member as they review a document for release, and stops nothing. */
export type ReleaseCaution =
  /** It is not co-attested (a timestamp, and an archive's copy where it came from an address), and no member's match
   *  with a posted copy stands beside it. */
  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  // canon:yevgcz — Co-attestation
  | "neither_co_attested_nor_corroborated"
  /** No member has weighed it: it reads as a supporting fact by default. */
  | "never_weighed"
  /** Only part of the page is held. */
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  | "page_incomplete"
  /** The file someone brought is only an application's shell. */
  // canon:0jnrsm — A release says exactly what the capture is and no more
  | "shell";

/** Takes a document, and answers what its reviewer needs beside the source itself: the document; whether anything
 *  would refuse its release now; the cautions; why it may not go with others; its attestations by kind and outcome;
 *  the copies a member matched it with; and the value to give back. Admitted to a member's session. */
// canon:1h6m8e — Release a captured document: vouch for it
// canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export const reviewForRelease: Op<
  { readonly document: string },
  {
    readonly held: HeldDocument;
    readonly refusals: readonly ReleaseCode[];
    readonly cautions: readonly ReleaseCaution[];
    readonly notInABatch: readonly NotInABatch[];
    readonly attestations: readonly { readonly kind: "timestamp" | "archive_save"; readonly held: boolean }[];
    readonly matched: readonly InformationId[];
    readonly seen: ReviewSeen;
  },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = reviewForReleaseImpl;

/** The document's letter is below B. */
// canon:dv0gxq — Release requires Grade B or better on every attesting document
// canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
export type GradeTooLow = "grade_too_low";
/** The document is crucial or contested, or whether it is contested cannot be told, and it was given with others. */
// canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
export type NeverInABatch = "never_in_a_batch";
/** The document is crucial, contested or cannot be told, and the caller did not give back what `reviewForRelease`
 *  answers of it now. */
// canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
export type AttestationsUnverified = "attestations_unverified";

/** Why one document is not released. */
export type ReleaseCode =
  | DocumentUnknown
  | NotCollected
  | AsideAlready
  | DocumentNotInUse
  | GradeTooLow
  | NeverInABatch
  | AttestationsUnverified;

/** Several documents were given, and not that they are alike, with what was sampled and checked. */
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export type BatchUnacknowledged = "batch_unacknowledged";

/** One document's release: the document; who released it and when; and, for one released with others, what the
 *  member said they sampled and checked. It says that the document appears to be what it claims to be, and nothing
 *  of whether what it states is true. */
// canon:1kvxym — Release asserts only that a document appears to be what it claims to be
// canon:0jnrsm — A release says exactly what the capture is and no more
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export type ReleaseGiven = {
  readonly document: InformationId;
  readonly by: Actor;
  readonly at: Instant;
  readonly batch: string | null;
};

/** Takes documents, each with what its review answered or `null`, a reason, and, where there are several, the
 *  member's words that they are alike and what they sampled, and releases each by itself, answering each. A document
 *  that repeats another is released only when it is named here itself, never with the other. Attested: admitted to a
 *  member's own session alone, holding contribute. No machine releases, and an assistant's help with the review is
 *  not the release. */
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
// canon:hj42e9 — AI may assist a review, and a release is made by and recorded as a member
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
// canon:dv0gxq — Release requires Grade B or better on every attesting document
export const releaseDocuments: Op<
  {
    readonly documents: readonly { readonly document: string; readonly seen: ReviewSeen | null }[];
    readonly reason: string;
    readonly alike: string | null;
  },
  readonly ItemOutcome<ReleaseGiven, ReleaseCode>[],
  ArgumentsMalformed | NotASession | CapabilityMissing | WordsMalformed | BatchUnacknowledged,
  "authored"
> = releaseDocumentsImpl;

/** The document is not released. */
export type NotVerified = "not_verified";

/** Takes a released document and a reason, and retires it: it is kept, and nothing cites it from then on. Refused
 *  while something the caller may see cites it; the items name what does. Admitted to a session of a member who
 *  holds contribute. */
// canon:d44hbf — An information item's states
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const retireDocument: Op<
  { readonly document: string; readonly reason: string },
  { readonly document: InformationId; readonly state: InformationState },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | NotVerified
  | RetirementCited
  | WordsMalformed,
  "authored"
> = retireDocumentImpl;

// ---- a held capture that may bear on a question ----

/** A suggestion's id. */
export type SuggestionId = Branded<string, "SuggestionId">;
/** One machine's suggestion that a held capture bears on a question: labeled as machine work, with its reason. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export type HeldSuggestion = {
  readonly suggestion: SuggestionId;
  readonly document: InformationId;
  readonly question: Id<string>;
  readonly reason: string;
  readonly at: Instant;
};

/** It was suggested for that question before and dismissed, and nothing new connects them. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export type SuggestionDismissed = "suggestion_dismissed";

/** Takes a held document, a question and a reason, and suggests that the one bears on the other. Nothing is linked
 *  and nobody is told. `connects` names what connects them, so that a pair once dismissed is suggested again only
 *  for something else; for a pair whose suggestion a member took up, and nothing else, that suggestion is answered. Admitted to the assistant, for what its run may see. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export const suggestHeldCapture: Op<
  {
    readonly document: string;
    readonly question: string;
    readonly reason: string;
    readonly connects: readonly string[];
  },
  HeldSuggestion,
  ArgumentsMalformed | DocumentUnknown | NotCollected | PurposeUnknown | WordsMalformed | SuggestionDismissed,
  "propose"
> = suggestHeldCaptureImpl;

/** Takes a question, and answers the suggestions standing for it, none to a member who turned them off. It is read
 *  only where the question is worked, never during a signing or a publication, which its reader sees to. Admitted to
 *  a member's session. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const heldSuggestions: Op<
  { readonly question: string },
  readonly HeldSuggestion[],
  ArgumentsMalformed | NotASession | PurposeUnknown,
  "look"
> = heldSuggestionsImpl;

/** The suggestion does not stand, or the caller may not see it. */
export type SuggestionUnknown = "suggestion_unknown";

/** Takes a suggestion and whether the member took it up or dismisses it, and ends it for everyone who works the
 *  question. Linking the document is the member's own act, elsewhere. How many were taken up and dismissed is kept,
 *  by no name. Admitted to a member's session. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const answerSuggestion: Op<
  { readonly suggestion: string; readonly taken: boolean },
  { readonly ended: true },
  ArgumentsMalformed | NotASession | SuggestionUnknown,
  "authored"
> = answerSuggestionImpl;

/** Takes whether the member wants suggestions of held captures, for themselves alone. Admitted to a member's
 *  session. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const wantSuggestions: Op<
  { readonly wanted: boolean },
  { readonly wanted: boolean },
  ArgumentsMalformed | NotASession,
  "authored"
> = wantSuggestionsImpl;

/** Takes the handle, and returns how many suggestions were taken up and how many dismissed, naming nobody and
 *  nothing. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const suggestionsAnswered: (capturing: Capturing) => {
  readonly taken: number;
  readonly dismissed: number;
} = suggestionsAnsweredImpl;

// ---- what a member says of a document ----

/** The system named is none the team's jurisdiction profiles know. */
export type SystemUnknown = "system_unknown";

/** Takes a document, the system it comes from and why the member says so, and declares it, dated and theirs; the
 *  latest governs, and none is removed. Admitted to a session of a member who holds contribute. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export const declareOrigin: Op<
  { readonly document: string; readonly system: string; readonly reason: string },
  { readonly document: InformationId; readonly system: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | SystemUnknown | WordsMalformed,
  "authored"
> = declareOriginImpl;

/** Takes the handle, and returns the reader `substrate/ties` asks for a document's origin system: the latest
 *  member's declaration; else the system its addresses name by themselves, where they name one; else `null`. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export const originReader: (
  capturing: Capturing,
) => (ctx: CallContext, document: Id<string>) => { readonly origin: string } | { readonly origin: null } =
  originReaderImpl;

/** The document was not received, nor obtained in person. */
export type NotInHand = "not_in_hand";
/** The posted copy was not fetched from its publisher or an archive, by itself or with its page, is limited to projects, or was retired; or it is
 *  the document itself. */
export type NotPosted = "not_posted";

/** Takes a document held in hand, the posted copy the member compared it with and what they compared, and records,
 *  as their own act, that the posted copy matches what they hold: an edge from the first to the second. It is
 *  corroboration, and never co-attestation. Admitted to a session of a member who holds contribute. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export const corroborateCopy: Op<
  { readonly held: string; readonly posted: string; readonly reason: string },
  { readonly held: InformationId; readonly posted: InformationId },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | NotInHand | NotPosted | WordsMalformed,
  "authored"
> = corroborateCopyImpl;

/** Takes the handle, the call's context and a document, and returns the edges that corroborate it, for
 *  `kernel/provenance`'s `weightOf`, from the documents the call may see; or refuses. */
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
// canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
export const corroborationOf: (
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<readonly CorroboratingEdge[], DocumentUnknown> = corroborationOfImpl;

/** The caller did not capture the document, nor was it captured for them. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type NotTheCapturer = "not_the_capturer";
/** The signature is not the caller's over exactly these words and this capture, in the namespace a member signs in,
 *  by a key accepted as theirs now. */
export type SignatureRefused = "signature_refused";
/** A capturing member's signed account of how a capture was made, in their words. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type CaptureAccount = {
  readonly by: Actor;
  readonly at: Instant;
  readonly words: string;
  readonly signature: string;
  readonly key: SigningKey;
};

/** Takes a document, the member's account of how they captured it, their signature over `found/signatures`'
 *  statement of the two, and the key, and adds it beside the capture, for good. Attested. Admitted to the session of
 *  the member who captured it. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const addCaptureAccount: Op<
  { readonly document: string; readonly words: string; readonly signature: string; readonly key: SigningKey },
  CaptureAccount,
  ArgumentsMalformed | NotASession | DocumentUnknown | NotTheCapturer | WordsMalformed | SignatureRefused,
  "authored"
> = addCaptureAccountImpl;

/** Takes a document, and answers the signed accounts of its capture, oldest first. Admitted to a member's session. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:a91wgz — Document
export const captureAccounts: Op<
  { readonly document: string },
  readonly CaptureAccount[],
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = captureAccountsImpl;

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

/** Where a removal is: a passage of the text by its extent, or the characters `[from, to)` of it; an area from the top
 *  left of a page or a picture as it is shown, in a picture's pixels or in points of a page, 72 to the inch; a whole
 *  page, from zero; or one of the file's own hidden fields. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type RemovalPlace =
  | {
      readonly at: "extent";
      readonly extent: JsonValue;
      readonly chars?: readonly [from: number, to: number];
    }
  | {
      readonly at: "area";
      readonly page: number;
      readonly box: readonly [number, number, number, number];
    }
  | { readonly at: "page"; readonly page: number }
  | { readonly at: "metadata"; readonly field: string };

/** One removal: where, its class, and why in the member's words. The reason and the class are told to readers of the
 *  copy, so neither ever holds what was removed. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type Removal = { readonly place: RemovalPlace; readonly class: RemovalClass; readonly reason: string };

/** Why a redacted copy cannot be made here. The member may bring one they made. */
export type RedactorCode =
  /** The runtime has no redactor, or it does not redact files of this kind. */
  | "kind_not_redacted"
  /** A place named is not in the file. */
  | "place_unknown"
  /** The file could not be read, or is over what the redactor takes. */
  | "file_unreadable"
  /** What was to be removed could still be found in the copy, by reading the copy again, and none was kept. */
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  | "removal_unproven"
  /** A passage to be removed also stands elsewhere where a reader sees it, and was not let stand there. The places are
   *  told by `redactionsOf`. */
  // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
  | "still_shown";

/** What the redactor says of a copy it made, for the member who looks at it, as `found/redaction` states each: what
 *  the copy leaves out that nobody marked; which removals had words that were not looked for in the rest of it; where a
 *  removed passage still shows, which the member allowed; and where it may show words that could not be read, so that a
 *  person must look; the last two each by its extent. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type CopyTold = Pick<Redacted, "leftOut" | "unsought"> & {
  readonly stillShown: readonly JsonValue[];
  readonly unread: readonly JsonValue[];
};

/** What becomes of a removed passage that also stands elsewhere where a reader sees it: the copy is refused, and the
 *  member marks those places too; or it is made, and says where they are (`CopyTold.stillShown`). */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export type ShownElsewhere = "refuse" | "allow";

/** Makes a redacted copy: takes the original's digest and media type, its bytes by range, the removals, and what
 *  becomes of a passage shown elsewhere, and returns a new file from which that data is gone, from its text, its hidden
 *  parts and its earlier saved states, and not merely covered, with what is to be told of it; or refuses, saying what
 *  the refusal rests on, which removal it concerns, and where a removed passage still shows. It reads its own copy back
 *  before it answers. Given by the composition root, from `found/redaction`. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type Redactor = (
  original: { readonly sha256: Sha256Hex; readonly mediaType: string | null; readonly bytes: number },
  read: (offset: number, length: number) => Promise<Uint8Array | null>,
  removals: readonly Removal[],
  shownElsewhere: ShownElsewhere,
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly mediaType: string } & CopyTold,
    RedactorCode,
    Pick<RedactRefusal, "detail" | "place"> & { readonly shownAt: readonly JsonValue[] }
  >
>;

/** Takes a document, places that may need redacting, each with its class and why, and flags them as candidates, for
 *  a member to look at: nothing is removed. Admitted to a member's session and to the assistant. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const flagForRedaction: Op<
  { readonly document: string; readonly removals: readonly Removal[] },
  { readonly flagged: number },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | WordsMalformed,
  "propose"
> = flagForRedactionImpl;

/** A redaction's id. */
export type RedactionId = Branded<string, "RedactionId">;
/** A redaction as it stands: its document, seen by whoever sees that; its removals; whether the copy was made here or
 *  by the member; what the redactor says of it, `null` for a member's own; the copy's digest and size, and why it is
 *  out of use, `null` where it is not; who made it and when;
 *  and, once approved, by whom, and the copy's own document. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export type Redaction = {
  readonly redaction: RedactionId;
  readonly document: InformationId;
  readonly removals: readonly Removal[];
  readonly made: "here" | "by_member";
  readonly told: CopyTold | null;
  readonly copy: Sha256Hex;
  readonly bytes: number;
  readonly heldFrom: HeldFrom | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly approved: { readonly by: Actor; readonly at: Instant; readonly document: InformationId } | null;
};

/** A copy that could not be made: when it was asked for; why; what that rests on, as `found/redaction` says; the index
 *  of the removal it concerns, `null` for none; and each place where a passage to be removed still stands, by its
 *  extent, for the member to mark too or to let stand. It holds no word of the file. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export type CopyRefused = {
  readonly at: Instant;
  readonly why: RedactorCode;
  readonly detail: RedactRefusal["detail"];
  readonly place: RedactRefusal["place"];
  readonly shownAt: readonly JsonValue[];
};

/** Takes a document, and answers the places flagged on it that no member has taken up or passed over, whether each was
 *  flagged by the assistant; its redactions, newest first; and why the caller's own last try to have a copy made here
 *  was refused, `null` where it was not. Admitted to a member's session. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const redactionsOf: Op<
  { readonly document: string },
  {
    readonly candidates: readonly (Removal & { readonly candidate: number; readonly byAssistant: boolean })[];
    readonly redactions: readonly Redaction[];
    readonly refused: CopyRefused | null;
  },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = redactionsOfImpl;

/** Takes a flagged document and candidates a member looked at and will not redact, and passes them over. Admitted to
 *  a session of a member who holds contribute. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const passOverCandidates: Op<
  { readonly document: string; readonly candidates: readonly number[] },
  { readonly passed: number },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown,
  "authored"
> = passOverCandidatesImpl;

/** The document holds no bytes. */
export type NothingCaptured = "nothing_captured";
/** The copy is the original's own bytes. */
export type CopyUnchanged = "copy_unchanged";

/** Takes a document, its removals and how the copy is made, and carries the redaction out, answering it for the
 *  member to look at: here, by the redactor, with what becomes of a passage that stands elsewhere too; or by the
 *  member, who brings under an upload of theirs a copy they made
 *  with a tool of their own, and says what it removes. The copy waits, is no document yet, is judged for safety as
 *  any file is, and is then seen by whoever sees the original; an upload taken so is spent. Nothing happens to the
 *  original. Admitted to a session of a member who holds contribute. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
export const redactDocument: Op<
  {
    readonly document: string;
    readonly removals: readonly Removal[];
    readonly copy:
      | { readonly made: "here"; readonly shownElsewhere: ShownElsewhere }
      | { readonly made: "by_member"; readonly upload: string };
  },
  Redaction,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | WordsMalformed
  | RedactorCode
  | UploadUnknown
  | UploadIncomplete
  | DigestMismatch
  | CopyUnchanged
  | FilesUnavailable,
  "authored"
> = redactDocumentImpl;

/** The redaction is not held, or the caller may not see it. */
export type RedactionUnknown = "redaction_unknown";
/** The copy is out of use: not judged for safety yet, or found unsafe. Nobody could have looked at it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export type CopyNotInUse = "copy_not_in_use";
/** The redaction was approved already. */
export type RedactionApproved = "redaction_approved";
/** Takes a redaction, whether the copy opens to the whole team or stays limited as the original is, and a reason, and
 *  approves it. It is refused until the copy is in use, so that the member has seen what they approve. The copy becomes
 *  a document of its own at `collected`, released like any other, with the original's letter and weighing. Its
 *  provenance states the original's digest, who made it and what was removed, by class and reason, with what else the
 *  copy leaves out (`HeldDocument.redacted`), and tells nothing else of an original its reader may not see: not the
 *  giver, the custody, the note, the name, who put the letter on it or, of one that is limited, who weighed it and what
 *  it was captured for: the weighing is then the approving member's.
 *
 *  The original stays as it is, seen by whoever could already see it; what may not be held at all is expunged
 *  (`expungeDocument`). Opening a copy of limited material is refused to whoever could not open the material
 *  (`openToTeam`), and a copy that is to stay limited is refused where the team already holds the same bytes openly
 *  (`HeldOpenly`). The same member may redact and approve. Admitted to a session of a member who holds contribute; it
 *  cannot be undone. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:xq84nv — Unredacted originals need no restricted tier of their own
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const approveRedaction: Op<
  { readonly redaction: string; readonly copyTo: "team" | "as_original"; readonly reason: string },
  Redaction,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | RedactionUnknown
  | RedactionApproved
  | CopyNotInUse
  | NotTheReceiver
  | HeldOpenly
  | FilesUnavailable
  | WordsMalformed,
  "authored"
> = approveRedactionImpl;

// ---- expunging ----

/** What an expunging removed: the document; the ground; whether a litigation hold covered it, which the act records;
 *  the documents cut from it that the caller may see, each of which still states what it was cut from until it is
 *  expunged itself; and the documents the caller may see that hold its bytes still: one of the same bytes, an archive
 *  it was cut from, or a page it is a part of. That others hold them is not told here; whom it is told is said by
 *  `CAPTURE_ITEMS`. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type DocumentExpunged = {
  readonly expunged: InformationId;
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
  readonly cutFrom: readonly InformationId[];
  readonly stillHeld: readonly InformationId[];
};

/** Who may be told that a document still holds bytes removed elsewhere, as `CAPTURE_ITEMS` says: the member who brought
 *  it in, or of a limited one who holds it now (`handOver`); or, once they have left the team, or every project it is
 *  limited to and so can't see it, the owners of those projects, or for an open one the administrators. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type HolderTold = { readonly member: Actor } | { readonly ownersOf: readonly Id<string>[] } | "administrators";

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a document, a ground and a reason, and removes the document: its bytes, its parts, its name, its history, its
 *  receipts, its links and what was derived from it, leaving that it was done, on what ground, by whom and when. Beside
 *  that, and only while a document or a file that waits still holds the bytes, it is kept which projects the document
 *  was limited to and, for such a file or an archive that holds them, the digest: by them it is judged who is told, no
 *  screen shows them, and they are cleared once nothing holds the bytes (`documentsGone`). On any ground but the
 *  confidential it is kept for good which published editions and docket entries carried the bytes then
 *  (`registerPublishedReader`), as `PublishedPlace` says. Whatever cites it is flagged. The bytes are gone from
 *  the store within the consumer's next run, unless another document holds them still, or a file of the same bytes
 *  waits outside the record: the caller is told of the documents they may see, and `CAPTURE_ITEMS` and `intake/sources`
 *  tell whoever may act on the rest, as far as the ground allows. Where it came signed in, what the member's browser
 *  remembers of each place that it or its parts were asked for through is forgotten, and the member signs in there
 *  again. The reason is kept for good, so it never holds what was removed. The document's id and those of its arrivals
 *  (`arrivalNamed`), its looks in the log and past published editions stay. Each document made from it stays too, and
 *  still states what it was made from (`Arrived.from`), its letter by that and, of a file cut from it, whether it was a
 *  redacted copy the team made (`Arrived.fromCopy`).
 *
 *  The litigation hold is asked of the document through `kernel/store`'s `askHold`. Under one the confidential ground
 *  is refused, and so it is while the hold cannot be asked. The other three proceed, recording the hold, or that it
 *  could not be asked, a lawful demand only where its kind is one an active profile lists; on the ground that the
 *  material is unlawful to hold, whoever placed the hold and the
 *  administrators are told. Admitted to a session of a member who holds contribute and may see the document. Its rung
 *  is irreversible. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export const expungeDocument: Op<
  { readonly document: string; readonly ground: ExpungeGround; readonly reason: string },
  DocumentExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeDocumentImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made while
 *  a litigation hold covered the document, or could not be asked, one for each act though its tombstones are many, for
 *  the package that keeps the holds, which alone can tell the hold's placer and the administrators. Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungedUnderHold: (
  capturing: Capturing,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: CaptureFeedPosition;
    readonly document: InformationId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: CaptureFeedPosition | null;
} = expungedUnderHoldImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns every document expunged,
 *  in order: on what ground, by whom and when; and what is kept of it while its bytes are still held elsewhere, `null`
 *  once they are not: the projects it was limited to then, `null` where it was open, by which it is judged who could
 *  see it; and its digest where a file of the same bytes waits outside the record (`waitingFiles`), `null` where only
 *  documents hold them. In a team's copy put back it is `null` for each document removed before: no copy carries whom a
 *  removed document was limited to, that bytes removed as confidential are held elsewhere, or a file that waited;
 *  whoever holds bytes removed on any ground but the confidential is told all the same (`CAPTURE_ITEMS`).
 *
 *  `stillHeld` is the documents that held its bytes too as it was removed and hold them yet, counted as `holdersOf`
 *  counts them: one of the same bytes, an archive it was cut from, or a page it is a part of. It is judged as the feed
 *  is read, and nothing is told again when one of them goes, but that one's own removal. A redacted copy that waited
 *  then is told of by its original, and once it is approved by the document it is. One that brought the bytes in later
 *  is not among them. It is empty where none does. Of a removal on the confidential ground it is always `null`,
 *  here as in a team's copy put back, whether anything holds the bytes or not: of `null` nobody is told anything, and
 *  whoever could see the removed document hears of one that holds its bytes yet by `CAPTURE_ITEMS` alone. Of a removal
 *  on another ground a copy put back answers it as before. Whoever reads it tells of such a document only to those who
 *  may see that document, and of the other nothing but the ground and when.
 *
 *  `publishedIn` is the places in public that carried its bytes as it was removed, whether it was published itself or
 *  the same bytes were, brought in at another time as another document that may be gone long since. It is empty where
 *  none did, where the document held no bytes, and where it was removed before there was a reader to ask
 *  (`registerPublishedReader`). It is kept with the removal and answers the same ever after, in a team's copy put back
 *  too: whether a place stands yet is the reader's to ask. It says of an edition no more than its number, so not which
 *  of its files that was; but an entry carries one copy, so naming the entry names the file. No digest is kept here;
 *  what the published record states of such a copy, or shows, is public whatever is kept here. It is of the document's own bytes alone: of a page's parts nothing is
 *  asked; and a place that carries only an archive the document was cut from, or a covered copy made from it, is not
 *  among them. Of a removal on the confidential ground it is always `null`, whether anything carried the bytes or not.
 *  Whoever reads it tells the owners of such a case the ground and when, and nothing else of the document.
 *
 *  Whether a document is a home of the bytes still is `kernel/provenance`'s to say, by the numbers its
 *  `expungeDocument` answered at the removal (`DocumentExpunged.removals`, read by `removalHolders`). It is for
 *  `intake/sources`, whose item that brought the document in gives up what its sender sent, and which tells whoever may
 *  act on an item that still holds the bytes; and for the packages that must tell where else what was removed still
 *  stands, as in a published case. Internal: it applies no sight. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const documentsGone: (
  capturing: Capturing,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly gone: readonly {
    readonly position: CaptureFeedPosition;
    readonly document: InformationId;
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly at: Instant;
    readonly remains: {
      readonly limitedTo: readonly Id<string>[] | null;
      readonly waits: Sha256Hex | null;
    } | null;
    readonly stillHeld: readonly InformationId[] | null;
    readonly publishedIn: readonly PublishedPlace[] | null;
  }[];
  readonly next: CaptureFeedPosition | null;
} = documentsGoneImpl;

/** One place in public that carries a file: an edition of a case, or an entry of its docket, by its captured copy. Each
 *  is what an owner can have deleted for cause, an edition whole and an entry's copy alone, so it is named by its
 *  number. Which of an edition's files it was isn't said. An entry carries one copy, and so the entry names it. */
export type PublishedPlace =
  { readonly case: Id<"CASE">; readonly edition: number } | { readonly case: Id<"CASE">; readonly entry: number };
/** Takes the digest of a document's own bytes as the document is removed, and answers each place in public that carries
 *  those bytes then, each once, whatever a court order withholds. It is asked in the transaction that removes the
 *  document, before anything of it goes, and never of a removal on the confidential ground. It awaits nothing, writes
 *  nothing and keeps nothing of the digest; a throw undoes the whole removal. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type PublishedReader = (capture: Sha256Hex) => readonly PublishedPlace[];
/** A reader of what is published is already registered. */
export type PublishedReaderRegistered = "published_reader_registered";
/** Takes the handle and the reader the package that keeps published cases' dockets offers (`slice/docket-signing`), and
 *  registers it; there is one. Until it is, nothing is asked, and `documentsGone` names no place of what is removed. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const registerPublishedReader: (
  capturing: Capturing,
  reader: PublishedReader,
) => Outcome<true, PublishedReaderRegistered> = registerPublishedReaderImpl;

/** Takes the handle and a digest, and returns the documents that hold those bytes now, as `DocumentExpunged` counts
 *  them, each with who is told of it. It is for `intake/sources`, when what it removes may be held here too. Internal:
 *  it applies no sight. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const holdersOf: (
  capturing: Capturing,
  capture: Sha256Hex,
) => readonly { readonly document: InformationId; readonly tell: HolderTold }[] = holdersOfImpl;

/** Removes what one package holds of a document, given the open transaction, which it joins, the document, the ground
 *  of the removal, the member whose act it is, and what the litigation hold's check answered of the document, by which
 *  the package leaves its own tombstones (`kernel/store`'s `expunge`). It awaits nothing; a throw undoes the whole removal. What the
 *  document was is still answered here while it is called (`documentFacts`, `arrivalNamed`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type DocumentForgetter = (
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => void;
/** The package's forgetter is already registered. */
export type DocumentForgetterRegistered = "document_forgetter_registered";
/** The package is not one of `CaptureStart.forgetters`. */
export type DocumentForgetterUnexpected = "document_forgetter_unexpected";
/** Takes the handle, a package's name and what that package offers to remove all it holds of a document: `intake/
 *  file-safety` its notes, views and copies, `intake/acquisition` the text and its place in the index, and whichever
 *  packages above them keep any of it. There is one for each package. All are called in the transaction that expunges
 *  a document, in the order of `CaptureStart.forgetters`, so that nothing outlives what it was
 *  drawn from. While any package named there has registered none, no document is removed: the act throws. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const registerDocumentForgetter: (
  capturing: Capturing,
  owner: PackageName,
  forget: DocumentForgetter,
) => Outcome<true, DocumentForgetterRegistered | DocumentForgetterUnexpected> = registerDocumentForgetterImpl;

// ---- for the packages above ----

/** Takes the handle and the reader `intake/file-safety` offers of whether files are released (its `useReader`), and
 *  registers it; there is one. The record asks it only of a document's own capture; capture asks it, at each use, of a
 *  page's parts and of a redacted copy that waits (`PagePart.heldFrom`, `Redaction.heldFrom`, `companionOf`,
 *  `approveRedaction`). Until it is registered, and where it throws, each of those is out of use
 *  (`uses_unreadable`). */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const registerFileUse: (capturing: Capturing, reader: UseReader) => Outcome<true, UseReaderRegistered> =
  registerFileUseImpl;

/** One arrival of a document, whether it brought the document in or was a second sighting of it: its id, the same in a
 *  team's copy put back; when, no two arrivals of one document having the same instant; the member who
 *  brought it or whom the fetch presented as, and of a redacted copy whoever made it, which need not be who approved it,
 *  `null` where no member stood behind it; how it came, `cited` being a source with no bytes, and `with_page`, `unpacked` and `redacted` one made from the document that `from` names, the
 *  page, the archive or the original, as is a `register_part` where the record holds the register's file it was kept
 *  from as a document; `null` for the rest; of a file cut from an archive, whether that archive was the team's own
 *  redacted copy; and whether it came signed in, `null` where that cannot be told.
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
 *  document so limited that gave way to a redacted copy of itself, whose bytes it did (`giveWayToCopy`). One that
 *  brought in so not this document but an archive it was cut from, at any depth, is named as well, and still is once
 *  that archive is expunged. One of them that was expunged itself, as a document that gave way always is, is named
 *  still. Where there is any, `arrivalsOf` is not every way the bytes came: whoever takes the only arrival for the one
 *  that was meant asks this too, and tells of such a document to nobody who may not see it. Of an archive named here
 *  that was expunged, nothing says any longer whether it was the team's redacted copy. Internal: it applies no
 *  sight. */
// canon:d5fzkw — Source and disclosure
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const arrivalsUntold: (capturing: Capturing, document: Id<string>) => readonly InformationId[] =
  arrivalsUntoldImpl;

/** What an arrival's name stands for: the document it was an arrival of; and the arrival, as `arrivalsOf` answers it, or
 *  `null` once that document was expunged. When it came, how, by whom, its note and its address went with the document,
 *  and only that it was an arrival of that document is left, with the year that its id shows. Whether the document was a
 *  redacted copy the team made is told by no name of its own then, but by the arrival of each file cut from it that is
 *  still held (`Arrived.fromCopy`). */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type ArrivalNamed = { readonly document: InformationId; readonly arrived: Arrived | null };

/** Takes the handle and an arrival's id, and returns what it names, or `null` for one that names no arrival here. A
 *  name whose document is expunged stays gone: the same bytes brought in again are a new arrival of a new document. A
 *  purge, which leaves nothing, takes the names of what it clears too, and they then name nothing. In a team's copy put
 *  back each name answers as it did. It answers from the moment the arrival is filed, in that same transaction too, and
 *  still answers the arrival whole while its document is being removed, when a `DocumentForgetter` asks. Internal: it
 *  applies no sight, and what it tells is shown to nobody by itself. For the packages that keep something of one
 *  sending: `intake/sources`, who gave it and whether they withdrew it, and those above that keep which arrival they
 *  took. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:dcw5xt — An id carries no count and is never issued again
// canon:d5fzkw — Source and disclosure
export const arrivalNamed: (capturing: Capturing, arrival: Id<string>) => ArrivalNamed | null = arrivalNamedImpl;

/** One file the record took in: the position; when, from which it is said to be waiting; its digest and size; what it
 *  is: a document's capture, a part of a page, or a redacted copy that waits; the document it belongs to; the name and
 *  media type it came with; whether the system fetched it; and whether what is held is that digest's bytes, which is
 *  false only where the parts it came in no longer make them (`startCapture`): `intake/file-safety` then holds it as
 *  altered, and never as waiting. A file cut from an archive is a document's capture. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export type FileArrived = {
  readonly position: CaptureFeedPosition;
  readonly at: Instant;
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly is: "document" | "part" | "waiting_copy";
  readonly document: InformationId;
  readonly name: string | null;
  readonly mediaType: string | null;
  readonly fetched: boolean;
  readonly sound: boolean;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the files taken in since,
 *  in order, each once its whole is held under its digest and, where it was put in parts, was read back and found to be
 *  that digest's bytes, or to be so no longer (`FileArrived.sound`), with the position to read on from: every one is to
 *  be judged for safety, each as its own. One given as not sound is put again from the next arrival of the same bytes,
 *  and is then given again. In a team's copy put back every file held is given again. No position is given twice, there
 *  either. An arrival wakes the alarm, a pulled one as `admitPulled` says. Internal: it applies no sight. */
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
 *  withheld, at the consumer's next run. It keeps no answer: whether a document is in use is asked of the record at
 *  each use. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export const useJudged: (capturing: Capturing, documents: readonly Id<string>[]) => void = useJudgedImpl;

/** Takes the handle, the open transaction of the package that looks for changes, which it joins, its call's context,
 *  a document and how its source now stands, and records that beside the document's own state; and, where it changed
 *  to modified or removed, flags what cites the document; or refuses. Both copies stay, and the document stays
 *  citable. */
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
) => Outcome<{ readonly flagged: readonly Id<string>[] }, DocumentUnknown> = recordSourceStatusImpl;

/** Answers whether one arrival of a document, by the member who brought it and its instant, was a result of a paid or
 *  account-gated service, as that member marked it, or `null` when that cannot be told, which lowers that arrival too.
 *  A fetch the system made signed in by nobody is public by what it is, and is never asked about; a file from a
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

/** The address a paid result is to be kept under is not the captured one cut back: it is of another host, or its path
 *  is not where the captured one's begins, or something follows its path; or one was given where there is nothing to
 *  cut, the arrival being of no address or no service being named for it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressNotCut = "address_not_cut";

/** The address kept of a paid result: the shorter one, `null` for an arrival of none; and whether the longer one still
 *  stands whole in the record, by an arrival that is no paid result (`cutPaidAddress`), so that the member is told. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressKept = { readonly address: string | null; readonly wholeElsewhere: boolean };

/** Takes the handle, the open transaction in which the package that keeps paid marks records one, which it joins, what
 *  the litigation hold's check answered of the whole store (`kernel/store`'s `askHold`), the context of the member's
 *  own call, a document, the instant of their own arrival of it, and the shorter address the member cut it back to
 *  (`null` for the captured address as far as its path ends), and keeps the address so from then on, answering it; or
 *  refuses, writing nothing. Given again with one shorter still, it cuts further; nothing brings back what was cut. An
 *  arrival the document does not have is a defect and throws.
 *
 *  What followed is destroyed, as confidential, in every place that kept that very address: the address of each arrival
 *  of it and of its versions, the requests of it, what was observed of each fetch (`Transport`), a name taken from it,
 *  the receipts of each document and of each cut from it (`kernel/provenance`'s `cutReceiptAddress`, given each arrival
 *  reached), the addresses beside it (`adjacentFrontier`), and what `intake/fetch` (its `cutAddress`) and the log of
 *  looks (`slice/looks`' `cutLookAddress`) hold under it. So it is not for this arrival alone, but for each other of that
 *  address, in this document or another, that is the same member's, or came signed in, or of which that cannot be told.
 *  Only one that is not the member's, was not signed in and is not marked keeps it whole, being public; then fetch and
 *  the log, which keep an address and not whose it was, keep it too, and `wholeElsewhere` says so. The captured bytes
 *  are never touched, so words that stand in the page itself stay, and so does what left before in an export or a
 *  published case.
 *
 *  A request of an address so cut asks the source nothing more, since what is left names another page: parts still to
 *  be fetched read as not held (`address_cut_back`), a rendering or a login it waited for is given up, what needs
 *  nothing of the source goes on, and one that brought nothing in yet ends `withdrawn`. A document that stands whole at
 *  another address too keeps what it has by that: the parts that a request of that address still brings in, that request
 *  itself, and its place in the folder of that address.
 *
 *  It is no expunging, whose grounds are not asked, but destroys as one does: while any litigation hold stands in the
 *  team, or none can be asked about, it is refused, as one on the confidential ground is, since the words kept with a
 *  look belong to no document a hold could be asked of. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const cutPaidAddress: (
  capturing: Capturing,
  tx: Transaction,
  hold: HoldAnswer,
  ctx: CallContext,
  document: Id<string>,
  arrived: Instant,
  keep: string | null,
) => Outcome<AddressKept, DocumentUnknown | NotTheCapturer | AddressNotCut | HoldInPlace | HoldUnknown> =
  cutPaidAddressImpl;

/** The captured files as they are, whether or not they may be used. It is the one way their bytes leave this
 *  package. `size` answers a file's size, and `read` a range of its bytes, of any file the record took in and of one that
 *  waits. A range that goes past the end is cut there, and one that doesn't begin at a byte of the file is `range_malformed`,
 *  however the file is held. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export type RawFiles = {
  readonly size: (capture: Sha256Hex) => Promise<Outcome<number, FileAbsent | FilesUnavailable>>;
  readonly read: (
    capture: Sha256Hex,
    offset: number,
    length: number,
  ) => Promise<Outcome<Uint8Array, FileAbsent | RangeMalformed | FilesUnavailable>>;
};
/** No such file is held. */
export type FileAbsent = "file_absent";

/** Takes the handle, and returns the raw files. The composition root gives them to `intake/file-safety` and to no
 *  other; every other package reads captured bytes through that one, which answers only for a file it has released. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:3mddxr — Only a clear verdict releases a captured document to acquisition
export const rawFiles: (capturing: Capturing) => RawFiles = rawFilesImpl;

// ---- what members are told ----

/** What an item about a capture that ended says: that it brought a document in, or found it held already, with the
 *  letter it was given; that some of its parts or files are not held; that it waits for its member's login; or that it
 *  brought nothing in. */
export type CaptureEndedCode = "captured" | "already_held" | "not_whole" | "needs_login" | "brought_nothing";
/** What an item about a paused request says: that the member who made it has left. */
export type RequestPausedCode = "asker_left";
/** What an item about bytes removed elsewhere says: that the same bytes were removed elsewhere, as unlawful to hold, as
 *  confidential, or because an order or a demand required it. */
export type BytesHeldCode = "removed_elsewhere" | ExpungeGround["ground"];

/** The kinds of item capture puts before members, for the composition root to bind to the catalog.
 *
 *  A Noticed item when a member's own request ends, or can go no further without their login, in no call of theirs:
 *  told to that member alone, once for each request, with the letter and the gap of its grade note. It offers
 *  `heldDocument`, or `retryCaptureRequest` where that fits. A capture that ended in the member's own call raises none,
 *  as they were answered.
 *
 *  A To-do for each request paused because its member left, addressed to nobody yet and seen by whoever
 *  `captureRequests` shows it to. It leaves by `takeOverCaptureRequest`, or by itself once the request is paused no
 *  longer.
 *
 *  A To-do for each document that still holds the bytes of one that was expunged:
 *  addressed as `HolderTold` says, naming to each caller only the projects they see, and seen only by who may see the
 *  document that remains, which is the one document it names. Where the other was removed as confidential, it is seen
 *  only by who could see that one too, and to anyone else nothing is told; on the other three grounds, which concern
 *  whoever holds the bytes, it says the ground and when, and nothing else of the other: not its id, whom it was
 *  limited to or who removed it. For a document that is a home of the bytes that is what `kernel/provenance`'s
 *  `removedElsewhere` answers. It offers `expungeDocument`; it leaves by the general "resolve", since the document
 *  may rightly stay, and by itself once that is gone too. In a team's copy put back it stands as it did, under the same
 *  key, but for bytes removed as confidential, which no copy tells of. */
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const CAPTURE_ITEMS: readonly [
  ItemKind<CaptureEndedCode>,
  ItemKind<RequestPausedCode>,
  ItemKind<BytesHeldCode>,
] = CAPTURE_ITEMSImpl;
