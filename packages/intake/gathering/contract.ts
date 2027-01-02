// The contract of `intake/gathering`: how documents are brought in. An address a member names, or that standing intent
// or an assistant's run asks for, and the request that goes on with it; a file a member brings; what a member pulls
// from the inbox, another team's published case and the kept part of a public register; and what comes with a file: a
// page's parts, and the files of an archive.
//
// What a document is, its files, its arrivals and its grade are `intake/capture`'s, and whatever is brought in here is
// filed by the one act there, `fileDocument`, in the same transaction as the request, the upload or the item that
// brought it. This package has the captured bytes by `keptFiles` of `intake/captured-files`, to find a page's parts and
// to cut an archive, and gives out none of them. What the team's own copy did or couldn't do is never told as the
// source's answer. It lives in the corpus, and every read is answered under the call's sight, but one that says it is
// internal.

import type { ArchiveWorker } from "@civicsmith/fleet-archive-worker";
import type { FigureStanding } from "@civicsmith/found-calc";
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
import type { PartKind } from "@civicsmith/found-html-capture";
import type {
  AddressShortened,
  AlreadyHeld,
  BrowserStopped,
  Captured,
  CaptureHold,
  CapturePage,
  CaptureStopped,
  Capturing,
  Completeness,
  CopyServed,
  DocumentUnknown,
  GradeNote,
  HeldOpenly,
  InformationId,
  LetterAsSent,
  LetterMalformed,
  LimitRefused,
  PartNotHeld,
  PositionMalformed,
  Purpose,
  PurposeUnknown,
  ReceivedLetter,
  RegistrationRefused,
  Weighing,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type {
  CaptureFeedPosition,
  DigestMismatch,
  FileHold,
  FileKept,
  FilesUnavailable,
  HeldFrom,
  OverLimit,
} from "@civicsmith/intake-captured-files";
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
  MandateReader,
  MemberGone,
  NextStep,
  OrderCode,
  OwnHost,
  PrivateAddress,
  RenderEmpty,
  SignIn,
  SourceReason,
  Tried,
} from "@civicsmith/intake-fetch";
import type { HandOverAbsent, HandOverMeans, MemberSignIns } from "@civicsmith/intake-member-sign-ins";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { CaptureLetter } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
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
  DirectingAct,
  EvidenceClass,
  GivenAs,
  ImportedEdition,
  ObservationMalformed,
  PartOfRegister,
  Provenance,
} from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  HoldAnswer,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { ApplicationShell, Looks, UnderAct } from "@civicsmith/slice-looks";
import { captureUnder as captureUnderImpl } from "./src/asking.ts";
import {
  admitImported as admitImportedImpl,
  admitPulled as admitPulledImpl,
  admitRegisterPart as admitRegisterPartImpl,
} from "./src/brought.ts";
import {
  abandonUpload as abandonUploadImpl,
  archiveEntries as archiveEntriesImpl,
  askForCapture as askForCaptureImpl,
  beginUpload as beginUploadImpl,
  CAPTURE_REQUEST_ID as CAPTURE_REQUEST_IDImpl,
  captureAddress as captureAddressImpl,
  captureRequests as captureRequestsImpl,
  fileOnItsOwn as fileOnItsOwnImpl,
  finishUpload as finishUploadImpl,
  GATHERING_PACKAGE as GATHERING_PACKAGEImpl,
  openUploads as openUploadsImpl,
  partsOf as partsOfImpl,
  putUploadPart as putUploadPartImpl,
  recordUncaptured as recordUncapturedImpl,
  requestCapture as requestCaptureImpl,
  retryCaptureRequest as retryCaptureRequestImpl,
  takeOverCaptureRequest as takeOverCaptureRequestImpl,
  UPLOAD_PART_BYTES as UPLOAD_PART_BYTESImpl,
  withdrawCaptureRequest as withdrawCaptureRequestImpl,
} from "./src/declare.ts";
import { filesInArchive as filesInArchiveImpl } from "./src/entries.ts";
import { cutGathered as cutGatheredImpl, forgetGathered as forgetGatheredImpl } from "./src/forgetting.ts";
import { GATHERING_ITEMS as GATHERING_ITEMSImpl } from "./src/items.ts";
import { heldLater as heldLaterImpl } from "./src/later.ts";
import { pageParts as pagePartsImpl, wholenessOf as wholenessOfImpl } from "./src/parts.ts";
import {
  GATHERING_READINGS as GATHERING_READINGSImpl,
  gatheringRebuild as gatheringRebuildImpl,
} from "./src/readings.ts";
import {
  registerHeldLater as registerHeldLaterImpl,
  registerNamedRequests as registerNamedRequestsImpl,
  registerReasonKept as registerReasonKeptImpl,
  registerRunReader as registerRunReaderImpl,
  startGathering as startGatheringImpl,
} from "./src/start.ts";
import {
  requestsEnded as requestsEndedImpl,
  requestsToPause as requestsToPauseImpl,
  requestsUnder as requestsUnderImpl,
} from "./src/told.ts";
import { spendUpload as spendUploadImpl, uploadReady as uploadReadyImpl } from "./src/uploads.ts";

export type { BrowserStopped, CaptureStopped } from "@civicsmith/intake-capture";

// ---- binding ----

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its
 *  tables, its id kind and its dependencies. In either kind of a team's copy its requests, their purposes and the
 *  uploads in progress travel as never exported, with no rows; a page's parts, and an archive's files with why one was
 *  not filed, are exported; a page's plan is derived (`gatheringRebuild`); and the last number given to the rows of
 *  each table that numbers them is exported for administrators only, so that in a copy put back no position of
 *  `requestsEnded` is given twice. No table here says who a source is. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const GATHERING_PACKAGE: PackageDeclaration<CorpusScope> = GATHERING_PACKAGEImpl;

/** What this package's exported rows name, for an export: each file a page or an archive holds, as a captured file. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const GATHERING_READINGS: OwnerReadings = GATHERING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that bring documents in or ask how that
 *  stands. */
export type Gathering = Branded<object, "Gathering">;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back, after
 *  `captureRebuild` of `intake/capture`: each page's plan is made again by `capture-continue` once the document is in
 *  use, though the bytes of a part are lost, and until then its parts are told as not read yet. No request travels, so
 *  a page whose parts were still coming is asked for no more, and says from the start how many it lacks
 *  (`Completeness.partsNotHeld` of `intake/capture`); each is told of by itself (`partsOf`) once the page is read. The
 *  rebuild arms no alarm. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const gatheringRebuild: (gathering: Gathering) => OwnerRebuild = gatheringRebuildImpl;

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

/** What this package is given at startup: its store handle; its holds on ops, the record (of no bundle type, to read
 *  by), the scheduler and the catalog of what is put before members, bound with `GATHERING_ITEMS`; the handles of
 *  provenance, fetch, members' sign-ins and the log of looks; the hold on the captured files (`fileHold` of
 *  `intake/captured-files`), and capture's handle with its hold (`captureHold` of `intake/capture`); the readers of the
 *  contribute capability and of active members; its hold on work, of no kind of its own, by which a run's requests are
 *  told (`proposalsTold` of `kernel/work`); what reads an archive that needs more memory than there is here
 *  (`LargeArchives`), `null` where the installation has no archive worker; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type GatheringStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly signIns: MemberSignIns;
  readonly looks: Looks;
  readonly fileHold: FileHold;
  readonly capturing: Capturing;
  readonly captureHold: CaptureHold;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly work: WorkHold;
  readonly largeArchives: LargeArchives | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given; fills capture's slot after a filing (`registerFollowsFiling` of `intake/capture`);
 *  registers with fetch, provenance and the log of looks the one reader of acts of the kind `request`
 *  (`registerNamedRequests`); registers the producers of `GATHERING_ITEMS`, the consumers `capture-continue` and
 *  `capture-unpack`, and what arms them (`registerWake` of `intake/capture`); provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, after `startCapture` of `intake/capture` and
 *  before anything is filed.
 *
 *  As a file is filed, by whichever route, its page's plan or its archive's row is written in that transaction. A file
 *  that comes to a document already held brings what that one lacks: a page met again brings its missing parts in,
 *  where the request that met it does; and an archive that waited for sound bytes is opened.
 *
 *  What `intake/capture` must know is told it in the transaction that learns it: of what a member's own act asked for
 *  by its address, or brought as from there, when they asked (`DocumentFiling.asked`), as the request was made or the
 *  upload begun, a request taken over keeping its first asking; and that a page's part came over an unprotected
 *  connection (`markUnprotected`), or came late (`markDue`). A place that a document came through signed in and that
 *  its own filing didn't state is kept with it by `keepDocumentPlace` of `intake/member-sign-ins`, so that its
 *  expunging forgets that place too: where a page's parts are finished at another place than the page came by; and, of
 *  what is cut from a page or an archive, every place that one came through.
 *
 *  `capture-continue` finishes what was begun, but asks a source nothing that must be asked signed in: a large or slow
 *  fetch, a page's parts and its rendering, the whole of a file that came in parts, and the requests waiting. It has a
 *  file that a request still needs named as such (`nameFile` of `intake/captured-files`), so that none is cleared under
 *  it. `capture-unpack` opens archives and cuts their files, filing each by itself. It is a consumer of its own because
 *  the archive worker may take minutes over one, and nothing else here waits for it.
 *
 *  Each takes a claim, which expires by itself, before it creates anything, writes what completes a piece of work last,
 *  and leaves nothing that a second run would double. Where more is due than a batch, what has waited longest goes
 *  first: this package cannot see what objective a capture serves. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startGathering: (
  start: GatheringStart,
) => Outcome<
  Gathering,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startGatheringImpl;

// ---- how a capture came out ----

/** The capture was begun and is not done: what it is doing now, and what the team's browser said where it waits for
 *  that (`CaptureRequest.browser`). It goes on without the caller, unless it needs a login (`needs_login`), when only
 *  its member goes on with it, or its run as that member directs. A member's or a run's is read and stopped by the
 *  request's id, and another package's act's by that package (`requestsUnder`). */
export type GoingOn = {
  readonly outcome: "going_on";
  readonly request: CaptureRequestId;
  readonly doing: "fetching" | "keeping" | "rendering" | "waiting" | "needs_login";
  readonly until: Instant | null;
  readonly browser: BrowserDown | BrowserFull | null;
};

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

/** The attempt came to no end before its request did: whoever asked withdrew it, its day was over, its address was cut
 *  back or no right to ask was left, while the source, a browser or the team's files were still to answer, or once the
 *  call that was at it was cut off. It says nothing of the source. The log of looks has it, and it is what a call that
 *  is still at a request answers once another call ended that; the request itself says how it ended. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export type CaptureUnfinished = "capture_unfinished";

/** The file is of a format that the act which asked for it doesn't take (`StandingOrder.formats`), or of one that can't
 *  be told. */
// canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
export type FormatNotTaken = "format_not_taken";

/** Nothing was captured, and the attempt is recorded: why, as `intake/fetch` says it, or that all there was is an
 *  application's shell; and what goes with that code (`null` for what does not): the source's reason, the failure's,
 *  the host's hold, the redirect's or the rendering's; its status, until when to wait, the file's size (`null` where it
 *  wasn't read to its end and no size was stated, or a smaller one than had come) and the limit, the format of a file
 *  that is not taken (`null` beside `format_not_taken` for one that can't be told), and where a refused redirect led,
 *  `null` where the browser stopped it without saying, or where the page that asks for a password was served; for a
 *  source's refusal, whether it came over an unprotected connection, so that anyone on the way could have made it in
 *  the source's name, which its look says too; each route tried that brought nothing usable, and so none that served
 *  what came, beside `format_not_taken`, or `application_shell` of a page that shows no more, or where the team's own
 *  copy stopped at the file; and what could be done next, the lightest first.
 *
 *  A page that asks for a password where another was asked for is what the source refused with: `source_refused`,
 *  `login`. It is one a redirect led to from another page, or one built in the browser that sent nothing but a shell; a
 *  page at the very address asked is captured, sign-in box and all, and so is that page when its own address, `target`,
 *  is named: it may be the document itself, moved. An archive's copy counts as the page it is a copy of.
 *  `capture_stopped`, `browser_stopped` and `files_unavailable` are the team's own copy's, whatever stopped it, a time
 *  limit of its own too, and never the source's failure: none is told as `source_failed` or counts as a failure of the
 *  source; `reason` beside one is `null`, and a member is told that it was ours (`CaptureEndedCode`).
 *  `private_address`: the host's name leads to a private network. A browser of the team's that is down or full is no
 *  answer of the source's, and the capture waits for it, unless it stops at this very work each time (`BrowserStopped`
 *  of `intake/capture`). */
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

// ---- a better document held already ----

/** A document that holds the same data in a later or more final state: which, how settled it says the data is, and the
 *  words in it that say so, `null` where they lie in a text kept inside the team and the call is no member's. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type HeldLater = {
  readonly document: InformationId;
  readonly standing: Exclude<FigureStanding, "undetermined">;
  readonly words: string | null;
};

/** Takes the handle; whom it is asked for, which is the call's own context, or the member who stands behind an act, by
 *  what that member may see now, though nobody of theirs calls; the words of a title or a link, as the source has them;
 *  and, where not every document may be gone by, what answers for each whether it may. It returns a document that they
 *  may see and that holds the data those words name in a later or more final state, the first that may be gone by; or
 *  `null`, which is also said where that can't be told, as mostly, and until `registerHeldLater` was called. It is for
 *  the packages that list what a search or standing intent finds: where it returns a document, what was found is listed
 *  and not asked for, and else it is asked for. A context that sees every project speaks for no member, and is a defect
 *  that throws.
 *
 *  The document may be limited to projects that others can't see. Whoever keeps a list that others read too goes only by
 *  a document that every reader of the list may see, and names it to nobody who may not see it later. */
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
// canon:m3nb22 — A count is a disclosure
export const heldLater: (
  gathering: Gathering,
  whom: CallContext | Actor,
  words: string,
  mayGoBy?: (document: InformationId) => boolean,
) => Promise<HeldLater | null> = heldLaterImpl;

/** Answers `heldLater` with every such document, in the order they are to be gone by; of a member by a context made of
 *  them as they stand, away, and with none for one who has left. */
export type HeldLaterReader = (whom: CallContext | Actor, words: string) => Promise<readonly HeldLater[]>;
/** Such a reader is already registered. */
export type HeldLaterRegistered = "held_later_registered";
/** Takes the handle and the reader that the composition root makes of `statesOfData` of `intake/interpretation`, which
 *  stands above, and registers it; there is one. */
export const registerHeldLater: (gathering: Gathering, reader: HeldLaterReader) => Outcome<true, HeldLaterRegistered> =
  registerHeldLaterImpl;

/** Why a member brings a document in though the team holds the same data in a later or more final state, in a line, as
 *  "to show how the count changed"; `null`, as where it is left out, for none given. None is ever asked for here, and
 *  nothing is refused for want of one. What is given is judged there and then by its form alone, and refused
 *  (`words_malformed`) where it is blank, longer than `WORDS_MAX` of `intake/capture`, or begins with a web address,
 *  since no cut of an address reaches it. It is kept with the request or the upload, with who gave it and when, whoever
 *  takes the request over or tries it again; goes as that does, and where the request's address is cut back
 *  (`cutGathered`); and is handed on once, in the transaction that files the document or finds it held
 *  (`registerReasonKept`). An upload spent for a redacted copy (`spendUpload`) files none, and its reason ends with it:
 *  a copy cut from a document held is no lesser one, so whoever asks for such a copy asks for no reason. From then on whoever reads the document reads it, which the member is told before they write
 *  it. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type ReasonGiven = string | null;

/** Keeps a reason with its document, in the open transaction that files that, which it joins: the document, the reason,
 *  who gave it and when. What it throws undoes the filing. */
export type ReasonKeeper = (tx: Transaction, document: Id<string>, reason: string, by: Actor, at: Instant) => void;
/** Such a keeper is already registered. */
export type ReasonKeptRegistered = "reason_kept_registered";
/** Takes the handle and the keeper, which the composition root makes of `keepReasonBroughtIn` of `intake/review`, and
 *  registers it; there is one. Until it is registered a document is filed all the same: a request keeps its reason, and
 *  the reason of an upload, or of what another package brings, is lost. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export const registerReasonKept: (gathering: Gathering, keeper: ReasonKeeper) => Outcome<true, ReasonKeptRegistered> =
  registerReasonKeptImpl;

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

/** How a member's own call is signed in to a source: the place, and the secret their page holds that opens it. The
 *  secret is in no row, log or answer. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type MemberSignIn = Extract<SignIn, { readonly secret: unknown }>;

/** How a run's call is signed in: the place its member directed it to use, and the opening made for that run
 *  (`openSourceSignIn` of `intake/member-sign-ins`), kept no more than the secret is. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type RunSignIn = Extract<SignIn, { readonly opening: unknown }>;

/** Takes an address, how a page is captured, a weighing, what the capture is for, whether a public archive is asked to
 *  save the address too (`ArchiveSaveChoice`: the member's choice either way for this capture, or `team_setting` where
 *  they made none), and how the fetch is signed in (`null` for not), and captures the address as the member's own act,
 *  answering how that came out. An archive save tells the public that someone is interested in the address, so the
 *  screen shows the setting (`archiveSaving` of `intake/attestations`) before the member captures. A refusal is given
 *  before anything is sent; whatever the source answered is recorded, and is no refusal. An address that carries a
 *  login within another address in it is no public one (`address_not_public`), here and wherever an address is asked
 *  for.
 *
 *  The address is asked first at the publisher, then by the other routes fetch offers. An address already held is asked
 *  conditionally, so an unchanged source costs it little; but never by a document whose address was cut back, since the
 *  source would be asked whether one page is unchanged by what is held of another; nor where the act asks an archive
 *  for a save and none is held or owed, or leaves that to the team's setting where every act before declined one for
 *  itself, since only an arrival of the bytes can be owed one. What is captured is held at `collected`, is seen by
 *  every member whatever project it was captured for, and is never limited to projects: where the record holds the same
 *  bytes only in a document that is, they are filed as though they were new, and nothing tells of the other. A look is
 *  recorded in the same commit, for a document or for the address: among the documents where it brought one in, or where
 *  one that is open to the team is held from the address, and else on the internet; one that brought nothing in names the project the
 *  member was working in and no other, and is shown to who sees that project. Where the member was working in none, it
 *  is shown to the whole team: the address, when it was tried and who tried, which the screen says before the member
 *  captures. So too where the attempt ends later with nothing in, withdrawn or with no right left to ask
 *  (`CaptureUnfinished`). The answer waits some seconds at most, and what is not done by then goes on by itself. A
 *  `reason` (`ReasonGiven`) goes with the capture until its document is in.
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const captureAddress: Op<
  {
    readonly address: string;
    readonly page: PageAs;
    readonly weighing: Weighing;
    readonly purpose: Purpose;
    readonly archiveSave: ArchiveSaveChoice;
    readonly signIn: MemberSignIn | null;
    readonly reason?: ReasonGiven;
  },
  CaptureOutcome,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | PurposeUnknown | WordsMalformed | OrderCode,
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
 *  the packages that keep sweeps, watches and what is followed; or refuses before anything is sent. The context may be
 *  the scheduler's. An address that the act has waiting already is asked there and then in a member's own call, and in
 *  the scheduler's when its turn comes. A purpose is taken as its owner gives it and is told as `Purpose` of
 *  `intake/capture` says. No order is signed in, none is under an act of this package's own, and none enters above
 *  `collected`. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const captureUnder: (
  gathering: Gathering,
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

/** Where a request stands, and what moves it on; nothing else does.
 *
 *  From `waiting`: to `working` as its turn comes; and where its document is in already, to `captured` or
 *  `needs_login`. From `working`: to `captured` in the transaction that files its document; back to `waiting` where a
 *  host holds it, the browser is down or full, the source failed or the team's own copy stopped; to `needs_login`; or
 *  to `refused`. From `needs_login`: on by an act of its asker's (`retryCaptureRequest`, `requestCapture`). From
 *  `refused`: on by the same acts, a run's only signed in. From `captured`, while something is still to come: to
 *  `needs_login`. From any with something still to be done: to `withdrawn`; a member's or another package's act's to
 *  `paused`; and a run's to `expired`. From `paused`: to `waiting`, a member's once it is taken over, and another
 *  package's act's as that act goes on; and that one to `refused` where its act is over and it brought nothing in.
 *  From each of these but `refused`, with its document in: to `captured` once nothing of that is left to come,
 *  whichever request brought it in, or once the document is removed or its address cut back. From `withdrawn` and
 *  `expired` nothing moves it.
 *
 *  That a request ended is told at the first of `captured`, `refused`, `expired` and `withdrawn` that it comes to,
 *  though parts are then still to come, and what follows `captured` is told no more; one that a run took up again from
 *  `refused` is told anew (`requestsEnded`).
 *
 *  Two things are counted, each by itself: the source's failures, and the times in a row that the team's own copy or
 *  browser stopped at it, which a call that worked at it and wasn't stopped ends. An answer puts both back to none, and
 *  so does an act that takes the request up again; a host's hold or a browser's wait counts as neither. */
export type RequestState =
  /** It waits its turn, for a host or for a browser, until the instant beside it where one is known. One whose source
   *  failed, and did not refuse, or at which the team's own copy or browser stopped, waits an hour, then a day, and
   *  then reads `refused`, whoever asked: but at once where it was asked signed in. */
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
  /** A run's request was not answered in a day. One whose file came whole is filed first, by the call that is at it as
   *  the day ends, or by a turn that it has by then. */
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  | "expired"
  /** Its member has left the team while something of it was still to be done, which parts that another's request alone
   *  brings in are not; or, for another package's act, the member behind that act has, and it goes on as the
   *  act does. A run's request never pauses: it ends with its run, or when it expires. */
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  | "paused"
  /** Its asker withdrew it; or its address was cut back (`cutPaidAddress` of `intake/withholding`) before it brought
   *  anything in. */
  | "withdrawn";

/** One request to capture one address: its id; the address; who asked and when; how a page is captured; what it is for,
 *  as `Purpose` of `intake/capture` is told; where it stands, and until when it waits; what the team's browser said
 *  where it, or the parts of its page, wait for that, where it needs a sign-in anew because of it, or where it was
 *  waiting for that as it expired (`null` for not): that it is down, asked again within the hour, or full, neither of
 *  which says anything of the source or counts as a failure of it; the document it brought in or found, where the call
 *  may see it; how many parts and files of that document are outstanding, whichever request brings them in; why it
 *  brought nothing, with what could be done next; and when it expires, `null` for a member's, which does not. */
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

/** Takes what `captureAddress` takes, its reason too, but no sign-in, and records the request as the member's own act,
 *  answering it: the system captures the address when its turn comes, presenting as that member. Admitted to a session of a member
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
    readonly reason?: ReasonGiven;
  },
  CaptureRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | PurposeUnknown | WordsMalformed | OrderCode,
  "authored"
> = askForCaptureImpl;

/** The assistant's credential is for no run. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type RunMissing = "run_missing";

/** Nothing was asked for, since the team holds the same data in a later or more final state (`HeldLater`), in a document
 *  that the call may see: the source was asked nothing, no request was made, and the log of looks has none. */
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export type CaptureListed = { readonly outcome: "listed"; readonly held: HeldLater };

/** Takes an address, the words of the title or the link by which the run found it, as the source has them (`null` for
 *  none), how a page is captured and how the fetch is signed in (`null` for not), and records the request
 *  for the call's own run, answering it, or the request the run already made of that address. Where the run made none
 *  and those words name data that the team holds in a later or more final state (`heldLater`), it answers that in the
 *  request's place (`CaptureListed`): bringing the lesser document in is then a member's act, by naming its address with
 *  a reason. It is judged at once by
 *  the run's owner, through fetch, and is refused `address_not_covered` unless the address stands word for word in what
 *  the system fetched during the run, or in a document of the record that the run read and that is not confidential, or
 *  is one of the few made from such an address by changing only a date or a short number, of which the receipt then
 *  says from which and what was changed. The system then captures it in a call of its own: the assistant captures
 *  nothing, whether an archive is asked to save the address follows the team's setting, no member's weighing is given,
 *  and the document enters at `collected`. It expires a day on, and never waits for a member's approval.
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
  {
    readonly address: string;
    readonly words: string | null;
    readonly page: PageAs;
    readonly signIn: RunSignIn | null;
  },
  CaptureRequest | CaptureListed,
  ArgumentsMalformed | RunMissing | AddressCode | OrderCode,
  "propose"
> = requestCaptureImpl;

/** Takes which requests to read, a position (or `null`) and a limit, and answers requests, newest first. `open`:
 *  those waiting, being worked, needing a login, paused, or captured with something outstanding. A member reads their
 *  own; those of a run they may see, but one where something is kept from them that the run had read as it asked; and
 *  another member's that is `paused`, where they may see either half of its purpose or it had none, one whose every half
 *  is withheld being absent. The assistant reads its own run's alone. One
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

/** Takes the handle and the readers of the package that keeps named requests, and registers them; there is one. This
 *  package answers fetch, provenance and the log for every act of the kind `request`: for its own by their id's kind,
 *  and for every other through these. An own request covers its address, and wherever a redirect leads from there as the
 *  source's own answer, to be captured while it is open; and once it ended `captured`, its address alone, to be read in a
 *  web archive's index for `intake/review` (`adjacentFrontier`) and for nothing else.
 *  Until they are registered, a named request directs nothing and is seen by no one. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const registerNamedRequests: (
  gathering: Gathering,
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
export const registerRunReader: (gathering: Gathering, reader: RunReader) => Outcome<true, RunReaderRegistered> =
  registerRunReaderImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the requests of runs and
 *  of other packages' acts that ended (captured, refused, expired or withdrawn), each once (`RequestState`), in the
 *  order they did, with the position to read on from. With each: the document, and whether the capture brought it in or
 *  found it held, and how, `null` for the first; how the copy or the answer came from its source, `null` for none
 *  (`CopyServed` of `intake/capture`), so that a source that went back to an earlier text is told; and, of one that
 *  brought nothing in, why. One whose act no longer stands ends `refused`, by that act's own code, and is given once
 *  like any other, its act still named; and one of a run's that
 *  ended `refused` and that the run then asked for signed in (`requestCapture`) goes on, and is given again as it ends
 *  anew, for the run waits for it again. It is for the package that wakes a run which waited, and for those that keep
 *  the acts; each keeps its own position, so each end is told it once. Internal: it applies no sight. */
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const requestsEnded: (
  gathering: Gathering,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly ended: readonly {
    readonly position: CaptureFeedPosition;
    readonly askedBy: Exclude<AskedBy, { readonly by: "member" }>;
    readonly request: CaptureRequestId;
    readonly state: RequestState;
    readonly document: InformationId | null;
    readonly confirmed: AlreadyHeld["confirmed"] | null;
    readonly served: CopyServed | null;
    readonly refusal: CaptureRequest["refusal"];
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
  gathering: Gathering,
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
  gathering: Gathering,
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
   *  `corroborateCopy` of `intake/review`. With neither (`null`) it is recorded as in hand, its custody being the words
   *  of `from`. Whoever sees the document reads all of it, so a giver to be kept unnamed is stated as the team is to
   *  see them. `gave` is who that was, where they were asked: an office or a public body, whose name `from` then is
   *  (`isOfficeName` of `kernel/provenance`), a person, or nobody, since they took it from a public place. It is left
   *  out where they weren't asked, and `intake/sources` says what follows from it. */
  // canon:170x29 — An upload requires the member's statement of where the file came from
  // canon:hpw9ba — The capturing member is never recorded as the source
  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  | {
      readonly came: "given";
      readonly from: string;
      readonly where: { readonly address: string } | { readonly custody: string } | null;
      readonly gave?: GivenAs;
    }
  /** They fetched it in their own browser, under the ticket `intake/member-sign-ins` gave them, which is spent as the
   *  upload begins. `copy` is what the browser stated of the copy: whether it is the file as it was sent or a page as
   *  it was shown, when that device says it was taken, and what was left out; `null`, as where it is not given, for
   *  nothing stated. It is kept as stated, on the arrival's receipt (`OwnBrowser` of `kernel/provenance`), where the
   *  address being one over http is said too: the letter is then C at most, whatever the member puts on it, and
   *  `GradeNote.unprotected` of `intake/capture` says why. */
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

/** What a member states of a file they bring: its digest and size, which their browser computed, a file with no bytes
 *  being one like any other, of which no part is put; the name they give
 *  it and the media type it was given, each `null` for none; where it came from; what kind of evidence it is; the
 *  letter they put on it; its weighing; what it is for; the projects it is limited to, `null` for the whole
 *  team; and why they bring it (`ReasonGiven`). */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
// canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
  readonly reason?: ReasonGiven;
};

/** The size of each part of an upload but its last: 8 MiB. */
export const UPLOAD_PART_BYTES: 8_388_608 = UPLOAD_PART_BYTESImpl;

/** An upload's id, its member's own and no credential. */
export type UploadId = Branded<string, "UploadId">;

/** An upload in progress: its id; the file's stated name, size and digest, by which its member's own page tells whether a
 *  file given again is the same before any of it is sent, `null` in one begun before that was kept; how many parts are held;
 *  and when it is dropped if nothing more comes. */
export type UploadOpen = {
  readonly upload: UploadId;
  readonly name: string | null;
  readonly bytes: number;
  readonly sha256: Sha256Hex | null;
  readonly partsHeld: number;
  readonly until: Instant;
};

/** An observation is stated that cannot be what happened, as `kernel/provenance` judges it, a copy (`CopyStated`) in
 *  words it doesn't know among them, or an address, that of a hand-over too, with a login within it; or an instant that
 *  is later than now or no instant. When a copy was taken, by its device's clock, may be later than now. */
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
  | LimitRefused,
  "authored"
> = beginUploadImpl;

/** No upload of the caller's own is open under that id, or what had come of it is held no more; its bytes are not said
 *  to be wrong, and it is begun again. */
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

/** Takes an upload whose parts have all come, and files it, answering as `captureAddress` does: one capture under the
 *  digest of the whole, or a second sighting where `AlreadyHeld` of `intake/capture` allows one. Bytes held only in
 *  documents that it does not allow are filed as though they were new, but for a letter as it was sent (`LetterAsSent`
 *  there), and nothing tells the caller of one they may not see. A document limited to projects is seen by their members alone, and so is each file cut from it. The file is
 *  filed by the one act of `intake/capture`, `fileDocument`, and the upload ends in that commit. Where its parts, or
 *  the whole made of them, are held no more (`file_absent` of `finish`, in `KeptFiles` of `intake/captured-files`), it
 *  is `upload_unknown`, and never `digest_mismatch`. Admitted to a member's session. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
  | LetterAsSent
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

/** Takes the handle, the context of a member's own call and an upload of theirs whose parts have all come, and answers
 *  the file they make, kept and not filed; or refuses. It is for `intake/withholding`, for a redacted copy that a
 *  member made with a tool of their own; the upload stands until it is spent (`spendUpload`). */
// canon:57kkxv — An upload is one capture under the digest of the whole file
export const uploadReady: (
  gathering: Gathering,
  ctx: CallContext,
  upload: string,
) => Promise<Outcome<FileKept, UploadUnknown | UploadIncomplete | DigestMismatch | OverLimit | FilesUnavailable>> =
  uploadReadyImpl;
/** Takes the handle, the open transaction that names the upload's file, which it joins, the context of that member's
 *  call and the upload, and ends it with any reason given for it (`ReasonGiven`), letting the file go here; or refuses one that is open no more. A throw or a
 *  refusal by the caller leaves the upload as it was. */
export const spendUpload: (
  gathering: Gathering,
  tx: Transaction,
  ctx: CallContext,
  upload: string,
) => Outcome<true, UploadUnknown> = spendUploadImpl;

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

/** What a member pulls from the inbox: the waiting file's digest and size; the name and media type its sender gave
 *  it; the id of the receipt the sender was given; their note, kept as their words; the letter the member puts on
 *  it; and the rest as for a file they bring. A way to reach the sender is never given here. */
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type Pulled = Pick<
  FileStated,
  "name" | "mediaType" | "evidence" | "letter" | "weighing" | "purpose" | "limitedTo" | "reason"
> & {
  readonly capture: Sha256Hex;
  readonly bytes: number;
  readonly receipt: string;
  readonly note: string | null;
};

/** The file does not wait here. */
export type FileNotWaiting = "file_not_waiting";

/** Takes the handle, the open transaction in which the inbox records who pulled the item, which it joins, the context
 *  of that member's call and what they pull, and files it as `finishUpload` files a file, as received from an unnamed
 *  sender; or refuses, writing nothing. The member vouches for nothing by it. A page among them is read for its parts
 *  at the consumer's next run, and until then has one still to come. Within a transaction it can't wake the alarm for
 *  what it filed: letting the waiting file go once that has committed does (`WaitingFiles.drop` of `intake/capture`),
 *  and without it the work is found at the next request or firing. */
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:p832q6 — No transaction spans two scopes
export const admitPulled: (
  gathering: Gathering,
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
  | LetterAsSent
> = admitPulledImpl;

/** Takes the handle, the context of a member's call or of the scheduler's, what provenance is to record of another
 *  team's edition, a file of it as its bytes arrive, its name, its media type, the capture letter the edition states
 *  for it (`null` for none) and, in the scheduler's call alone, the member whose bringing in it finishes; and files it
 *  as analysis, whatever it says of itself, as brought in by that member; or refuses, the detail saying how many bytes
 *  had come when a file over its limit was stopped. In the scheduler's call the member is to be active still
 *  (`member_gone`), and that they held contribute as they asked is the calling package's to have seen. Whom an earlier
 *  fetch of the file presented as may be another, who may have left since. Naming none
 *  there, or another than the caller in a member's own call, is a defect and throws. A name or a media type that can't be
 *  held, blank or too long, is left out, and the file is filed without it. No archive is asked to save its
 *  address, whatever the team's setting: a save tells the public, and nobody chose that for a case. For the package
 *  that imports a published case. */
// canon:rwrmga — Every submission carries its classification and its criticality
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const admitImported: (
  gathering: Gathering,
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
 *  register's file, the part itself as delimited text in UTF-8 as its bytes arrive, its name, the member whose
 *  bringing in it is, and that member's reason (`ReasonGiven`), dated now; and files it as a document of the team's; or
 *  refuses. The bytes given are all that is held: what was left out of the file never came here. It is no version of what the file's address serves, so nothing answers it
 *  there. A name that can't be held is left out, as `admitImported` does. A part of a document limited to projects is limited to them too, and is held by the member who holds that
 *  document, whoever brings it in. Named as brought in by a member who has left, it is refused; a call of any other
 *  class is a defect and throws. For the package that brings public registers in. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export const admitRegisterPart: (
  gathering: Gathering,
  ctx: CallContext,
  observed: PartOfRegister,
  file: AsyncIterable<Uint8Array>,
  name: string,
  member: Actor,
  reason?: ReasonGiven,
) => Promise<
  Outcome<
    Captured | AlreadyHeld,
    MemberGone | DocumentUnknown | ObservationMalformed | WordsMalformed | OverLimit | FilesUnavailable,
    { readonly bytes?: number }
  >
> = admitRegisterPartImpl;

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

/** Takes a page's document and the digest of a part it holds, and files that part as a document of its own, so that it
 *  can be released and cited whole; or answers the document it already is. It keeps the page's sight, its fetch and its
 *  letter. A part whose address carries a login within it is refused as `address_not_public`, since no receipt could
 *  state where it came from, and one that is a letter as it was sent as `LetterAsSent` of `intake/capture` says; it
 *  stays a part of its page. Admitted to a session of a member who holds contribute. */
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
  | LetterAsSent
  | FilesUnavailable,
  "authored"
> = fileOnItsOwnImpl;

/** Takes the handle and at most 200 documents, more being a defect that throws, and returns how whole each page is now,
 *  in the order given, `null` for one that is no page. It is the one answer of it, for `intake/review`. Internal: it
 *  applies no sight. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export const wholenessOf: (gathering: Gathering, documents: readonly Id<string>[]) => readonly (Completeness | null)[] =
  wholenessOfImpl;
/** Takes the handle and a page's document, and returns every part it names, in the page's order, as `partsOf` answers
 *  them, or `null` for what is no page, or one not read for its parts yet. It is for `intake/review`, which makes the
 *  page as it looked. When a part comes to a page later, the page is marked due there (`markDue` of `intake/capture`).
 *  Internal: it applies no sight, so `PagePart.document` is told whatever that is limited to. */
export const pageParts: (gathering: Gathering, document: Id<string>) => readonly PagePart[] | null = pagePartsImpl;

// ---- an archive's files ----

/** Where one file of a captured archive stands. The document of one that is held is `null` where it is held no more, or
 *  the call may not see it: the archive still states the file, and nothing else is told. */
// canon:2r9zeb — Archive
export type EntryState =
  /** It is a document of its own, held for review beside the archive. */
  | { readonly entry: "filed"; readonly document: InformationId | null }
  /** The record already held its bytes: in a document the arrival is a second sighting of, as `AlreadyHeld` of
   *  `intake/capture` says; or, for a file of a limited archive, in one open to the team, where nothing is recorded,
   *  since every member would read there of an arrival nobody they can see made; or in a letter limited as the archive
   *  is, which it was before that gave way (`LetterAsSent` there), where nothing is recorded either. The archive's own entries alone say
   *  it. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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

/** Why an archive waits, and since when: why none of its files is listed yet or, for one that the archive worker reads
 *  or whose bytes are unsound, why files it lists are not cut yet. `not_opened`: its turn has not come. `needs_memory`:
 *  it is within the published limits and its compression needs more memory than the main program has, so it waits, held
 *  whole, for the fleet's archive worker, which is asked again by itself until it answers. `no_archive_worker`: it
 *  needs that worker and this installation has none; it is read once there is one. `file_unsound`: what is held is no
 *  longer the file's bytes, so it is not opened until the same bytes come again (`FileArrived.sound` of
 *  `intake/captured-files`). `stopped_here`: the team's own calls were cut off at it each time, or at every file of it
 *  that is still to be cut, or its bytes can't be reached now; it is taken up again by itself, ever more seldom where
 *  calls are cut off, and nothing is said by that of the archive. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type ArchiveWaits = {
  readonly why: "not_opened" | "needs_memory" | "no_archive_worker" | "file_unsound" | "stopped_here";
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

/** An archive as it is listed: its count of files in each state; why it was refused whole, and why it waits, each
 *  `null` where that isn't so; and a page of its entries. */
// canon:2r9zeb — Archive
export type ArchiveListed = {
  readonly counts: Readonly<Record<EntryState["entry"], number>>;
  readonly refused: { readonly why: ArchiveRefused; readonly limit: number | null } | null;
  readonly waits: ArchiveWaits | null;
  readonly entries: CapturePage<ArchiveEntry>;
};

/** Takes an archive's document, a state to list or `null` for all, a position (or `null`) and a limit, and answers the
 *  archive as it is listed, so that it never reads as an archive with nothing in it, nor as one whose files are about
 *  to be cut while it waits for the archive worker or for sound bytes; and its entries in their order. A file whose
 *  bytes are held only in a document limited otherwise is `filed`, as its own document. Admitted to a member's session
 *  and to the assistant. */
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
  ArchiveListed,
  ArgumentsMalformed | DocumentUnknown | NotAnArchive | PositionMalformed,
  "look"
> = archiveEntriesImpl;

/** Takes the handle, an archive's document, a position (or `null`) and a limit, and returns its files as
 *  `archiveEntries` answers them in every state, for no caller: so that a package which reads on by itself sees how an
 *  archive stands that nobody asked about; or refuses what is no archive or not held. Internal: it applies no sight, so
 *  each file's document is named, and what it tells is shown to nobody by itself. */
// canon:2r9zeb — Archive
export const filesInArchive: (
  gathering: Gathering,
  document: Id<string>,
  after: string | null,
  limit: number,
) => Outcome<ArchiveListed, NotAnArchive | PositionMalformed> = filesInArchiveImpl;

// ---- a document removed, and an address cut back ----

/** Takes the handle, the open transaction, which it joins, a document, the ground of its removal, the member whose act
 *  it is, what the litigation hold's check answered of it, and whether the document goes or its file alone, the
 *  document staying under its id; and removes what is held of it here: its page's plan and
 *  parts, or its archive's rows, letting go the files they name. What a request still had to bring of it is stopped;
 *  the request stays, as asked and as it ended, and names no document, but where the file alone goes, when it names the
 *  document still. A document cut from it stays, and is an entry of
 *  nothing. It is a part of `expungeDocument` and `removePassage` of `intake/withholding`, which alone calls it and has
 *  judged the ground and the hold. A throw undoes the whole removal. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetGathered: (
  gathering: Gathering,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
  goes: "document" | "file",
) => void = forgetGatheredImpl;
/** Takes the handle, the open transaction, which it joins, the context of the member's own call, an address cut back as
 *  `cutArrivals` of `intake/capture` answered it, and what the litigation hold's check answered of the whole store, and
 *  cuts it here too: each request of that address that is that member's, or was signed in, or of which that cannot be
 *  told, and that brought in no document left whole there, keeps the shorter, drops the reason it had, and asks the
 *  source nothing more, as
 *  `cutPaidAddress` of `intake/withholding` says; and each part's address that is that very one is cut with it. It is a
 *  part of that act, which alone calls it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutGathered: (
  gathering: Gathering,
  tx: Transaction,
  ctx: CallContext,
  cut: AddressShortened,
  hold: HoldAnswer,
) => void = cutGatheredImpl;

// ---- what members are told ----

/** What an item about a capture that ended says: that it brought a document in, or found it held already, with the
 *  letter it was given; that some of its parts or files are not held; that it waits for its member's login; that it
 *  brought nothing in, which by itself doesn't say whose doing that was: the source's, by what it answered or failed to,
 *  a limit of size, or what the team's copy may fetch (`CaptureRequest.refusal` tells); or that the team's own copy or
 *  browser stopped at it each time (`capture_stopped`, `browser_stopped`), or its files could not be reached, which says
 *  nothing of the source. */
export type CaptureEndedCode =
  "captured" | "already_held" | "not_whole" | "needs_login" | "brought_nothing" | "stopped_here";

/** What an item about a paused request says: that the member who made it has left. */
export type RequestPausedCode = "asker_left";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A Noticed item when a member's own request ends, or can go no further without their login, in no call of theirs:
 *  told to that member alone, once for each request, with the letter and the gap of its grade note. It names the
 *  document, which a screen opens by `heldDocument` of `intake/review`, or offers `retryCaptureRequest` where that fits.
 *  A capture that ended in the member's
 *  own call raises none, as they were answered. Its values are the address, and beside `captured` and `already_held`
 *  the letter and the gap; beside `not_whole` how many parts or files are not held, an archive refused whole being one.
 *
 *  A To-do for each request paused because its member left, addressed to nobody yet and seen by whoever
 *  `captureRequests` shows it to, with the address and the member who asked. It leaves by `takeOverCaptureRequest`, or
 *  by itself once the request is paused no longer. */
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const GATHERING_ITEMS: readonly [ItemKind<CaptureEndedCode>, ItemKind<RequestPausedCode>] = GATHERING_ITEMSImpl;
