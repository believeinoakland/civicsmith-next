// The contract of `intake/review`: a held copy read over, and released. It gives the whole view of a document, its
// versions and its repeats; makes what is worked out of a copy, as its digests, the page as it looked and its links
// with their verdicts; sets documents aside, releases and retires them; says who did what to one; and keeps what a
// member or a machine says of one: its origin system, why it was brought in, that a posted copy matches it, a signed
// account, that it may bear on a question.
//
// The document itself, its files, its arrivals and its grade are `intake/capture`'s, and a page's parts
// `intake/gathering`'s. This package has the captured bytes by `keptFiles` of `intake/captured-files`, and gives out
// nothing of a file but once the record says that its document is in use. It lives in the corpus, and every read is
// answered under the call's sight, but one that says it is internal.

import type { FigureStanding } from "@civicsmith/found-calc";
import type { LinkRecord } from "@civicsmith/found-html-capture";
import type { Attesting } from "@civicsmith/intake-attestations";
import type {
  AddressShortened,
  CaptureHold,
  CapturePage,
  Capturing,
  Completeness,
  CopySaid,
  DocumentCourse,
  DocumentNotInUse,
  DocumentUnknown,
  GradeNote,
  InformationId,
  InformationState,
  NoteNotHere,
  NothingCaptured,
  NotTheCapturer,
  PageUnreadable,
  PositionMalformed,
  Purpose,
  PurposeUnknown,
  RegistrationRefused,
  SourceStatus,
  WeighingHeld,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { FileHold, FilesUnavailable, HeldFrom } from "@civicsmith/intake-captured-files";
import type { Fetching } from "@civicsmith/intake-fetch";
import type { Gathering } from "@civicsmith/intake-gathering";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ItemOutcome,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DespiteHold } from "@civicsmith/kernel-passages";
import type { CorroboratingEdge, Provenance } from "@civicsmith/kernel-provenance";
import type { EdgeKind, RecordHold, RetirementCited } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  FileStore,
  HoldAnswer,
  OwnerLocked,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { FreeWords, WorkHold } from "@civicsmith/kernel-work";
import type { FrontierSource, Looks } from "@civicsmith/slice-looks";
import { areSetAside as areSetAsideImpl, asideActsOf as asideActsOfImpl } from "./src/aside.ts";
import {
  keepReasonBroughtIn as keepReasonBroughtInImpl,
  reasonsBroughtIn as reasonsBroughtInImpl,
  registerLaterHeld as registerLaterHeldImpl,
} from "./src/brought.ts";
import { companionOf as companionOfImpl, digestsOf as digestsOfImpl } from "./src/copies.ts";
import {
  addCaptureAccount as addCaptureAccountImpl,
  answerSuggestion as answerSuggestionImpl,
  captureAccounts as captureAccountsImpl,
  classifyLink as classifyLinkImpl,
  corroborateCopy as corroborateCopyImpl,
  declareOrigin as declareOriginImpl,
  dismissedSuggestions as dismissedSuggestionsImpl,
  documentStanding as documentStandingImpl,
  giveReasonBroughtIn as giveReasonBroughtInImpl,
  heldAt as heldAtImpl,
  heldCaptures as heldCapturesImpl,
  heldDocument as heldDocumentImpl,
  heldSuggestions as heldSuggestionsImpl,
  linksOf as linksOfImpl,
  linkVerdicts as linkVerdictsImpl,
  matchesRecorded as matchesRecordedImpl,
  originsDeclared as originsDeclaredImpl,
  REVIEW_PACKAGE as REVIEW_PACKAGEImpl,
  releaseDocuments as releaseDocumentsImpl,
  repeatsOf as repeatsOfImpl,
  restoreDocuments as restoreDocumentsImpl,
  retireDocument as retireDocumentImpl,
  reviewForRelease as reviewForReleaseImpl,
  SUGGESTION_FREE_WORDS as SUGGESTION_FREE_WORDSImpl,
  setAsideDocuments as setAsideDocumentsImpl,
  suggestHeldCapture as suggestHeldCaptureImpl,
  wantSuggestions as wantSuggestionsImpl,
  whyBroughtIn as whyBroughtInImpl,
  withdrawMatch as withdrawMatchImpl,
} from "./src/declare.ts";
import {
  cutReviewed as cutReviewedImpl,
  fitLinks as fitLinksImpl,
  forgetReviewed as forgetReviewedImpl,
} from "./src/fitting.ts";
import {
  adjacentFrontier as adjacentFrontierImpl,
  linkFrontier as linkFrontierImpl,
  registerWatchedReader as registerWatchedReaderImpl,
} from "./src/links.ts";
import { reviewLocked as reviewLockedImpl } from "./src/locked.ts";
import { corroborationOf as corroborationOfImpl } from "./src/matches.ts";
import { originReader as originReaderImpl } from "./src/origins.ts";
import { REVIEW_READINGS as REVIEW_READINGSImpl, reviewRebuild as reviewRebuildImpl } from "./src/readings.ts";
import { registerContested as registerContestedImpl } from "./src/releasing.ts";
import { heldDocuments as heldDocumentsImpl, stillWaiting as stillWaitingImpl } from "./src/seen.ts";
import { startReview as startReviewImpl } from "./src/start.ts";
import {
  suggestedWordsExpungedUnderHold as suggestedWordsExpungedUnderHoldImpl,
  suggestionsAnswered as suggestionsAnsweredImpl,
} from "./src/suggesting.ts";
import { newerDocuments as newerDocumentsImpl, versionsServed as versionsServedImpl } from "./src/versions.ts";

// ---- binding ----

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its
 *  tables, no id kind, and its dependencies. In either kind of a team's copy the suggestions made of held captures, how
 *  many were answered, and who wants none, travel as never exported, with no rows. Set-asides, reasons for which a
 *  document was brought in, matches recorded and withdrawn, origins declared, furniture named by a member, verdicts and signed accounts are exported; but the
 *  words of an account and the signature over them stand in a table of their own, since any of them may name somebody:
 *  it leaves locked (`reviewLocked`), while that the account was given, by whom, with which key and when, goes in either
 *  kind of copy. Digests, the page as it looked, the links and the folders read of a page are derived (`reviewRebuild`).
 *  No table here says who a source is. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const REVIEW_PACKAGE: PackageDeclaration<CorpusScope> = REVIEW_PACKAGEImpl;

/** What this package's exported rows name, for an export: nothing a check follows. The composition root registers it
 *  with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REVIEW_READINGS: OwnerReadings = REVIEW_READINGSImpl;

/** This package's handle, given by the composition root to the packages that show or weigh held documents. */
export type Reviewing = Branded<object, "Reviewing">;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back, after
 *  `gatheringRebuild` of `intake/gathering`: what is made of a document (its links, its digests, the page as it looked)
 *  is made by `capture-derive` once the document is in use, as it is after any capture, a page's though the bytes of a
 *  part are lost; until then those tables are empty and their readers answer that nothing is made yet. The rebuild arms
 *  no alarm. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const reviewRebuild: (reviewing: Reviewing) => OwnerRebuild = reviewRebuildImpl;

/** Takes the handle, and returns what this package offers of its table that leaves locked, for the composition root to
 *  register with `intake/source-parts`: the words and the signature of each account of a capture (`captureAccounts`)
 *  whose document the member may see. Put back, they stand with their account again, for whoever sees the document
 *  here; those of an account that isn't here are passed over. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const reviewLocked: (reviewing: Reviewing) => OwnerLocked<CallContext> = reviewLockedImpl;

/** Answers the origin system an address names by itself, as the jurisdiction's profiles measure it, or `null` where
 *  its host serves several or none is measured. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type SystemOfAddress = (address: string) => string | null;

/** Answers whether an origin system is one the team's jurisdiction profiles know. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type KnownSystem = (system: string) => boolean;

/** A records system that the team's jurisdiction profiles name: the origin it is declared by, and what a person calls
 *  it. */
export type SystemNamed = { readonly system: string; readonly name: string };
/** Answers the origin systems that the team's jurisdiction profiles name, each once, in their order: those that
 *  `KnownSystem` knows. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type SystemsNamed = () => readonly SystemNamed[];

/** What this package is given at startup: its store handle; its own space of the files the system derives from the
 *  captured ones (`kernel/store`'s `derived`); its holds on ops, the record (of no bundle type, to read by and to
 *  register its kind of edge) and the scheduler; the handles of provenance, fetch, attestations and the log of looks;
 *  the hold on the captured files (`fileHold` of `intake/captured-files`), capture's handle with its hold
 *  (`captureHold` of `intake/capture`), and gathering's handle; the edge kind of a link the source made
 *  (`substrate/ties`' `links_to`); the reader of the contribute capability; those of an address's origin system and of
 *  the systems there are, and what they are called (none are offered where it is left out); the clock and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:ddhejm — Three storage roles: the record, blobs and bulk
export type ReviewStart = {
  readonly store: PackageStore;
  readonly derived: FileStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly provenance: Provenance;
  readonly fetching: Fetching;
  readonly attesting: Attesting;
  readonly looks: Looks;
  readonly fileHold: FileHold;
  readonly capturing: Capturing;
  readonly captureHold: CaptureHold;
  readonly gathering: Gathering;
  readonly linksTo: EdgeKind;
  readonly contribute: ContributeReader;
  readonly systemOf: SystemOfAddress;
  readonly systemKnown: KnownSystem;
  readonly systemsNamed?: SystemsNamed;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given; registers with the record the edge kind of `corroborateCopy`; gives the log of
 *  looks the links and the adjacency channels of its frontier (`linkFrontier`, `adjacentFrontier`); registers the
 *  consumer `capture-derive` and what arms it (`registerWake` of `intake/capture`); provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup, after `startGathering` of
 *  `intake/gathering`.
 *
 *  `capture-derive` makes, once a document is released for use, what `digestsOf`, `companionOf` and `linksOf` answer,
 *  and reads what `adjacentFrontier` does; it judges anew, as `documentsDue` of `intake/capture` says, a document's
 *  repeats, its links, the links of other pages that lead to it, and the verdicts on both. It puts the page as it
 *  looked in the store before the row that names it, and removes from there, at its next run, every such file that no
 *  row names: of a page expunged, of one made anew since, or one whose row was never written. It takes a claim, which
 *  expires by itself, before it creates anything, writes what completes a piece of work last, and leaves nothing that a
 *  second run would double. Where more is due than a batch, what has waited longest goes first: this package cannot see
 *  what objective a capture serves. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:rmtktn — The consequences of a change are written before the record of the change
export const startReview: (
  start: ReviewStart,
) => Outcome<
  Reviewing,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startReviewImpl;

// ---- what the record holds of a document ----

/** That a member set a document aside, why and when, and that nobody has restored it since. */
// canon:y9eaj0 — Set aside
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
export type SetAside = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** A held document, as the call may see it: its id, its capture and size (`null` for a source cited and not captured,
 *  with why); the name and media type it came with, each a statement; the first note a stranger sent with it, shown as
 *  their words and never as evidence that they are so, or that its words aren't here (`NoteNotHere` of
 *  `intake/capture`), `null` for none; the address it is of, and whether that was cut back as a paid result's is
 *  (`cutPaidAddress` of `intake/withholding`), when it says where the document came from and names no one document;
 *  when it entered; its state, and whether it is set aside; its weighing; its grade note; for a page how whole it is;
 *  how its source stands; why it is out of use, `null` where it is not; the projects it is limited to that the call
 *  sees, `null` where it is open; the archive it was cut from, the page it was served with or the original it is a
 *  redacted copy of, where the call may see that; for a redacted copy, what was withheld, what else it leaves out and
 *  who made it, told to whoever may see the copy, `null` for any other; the earlier document it repeats, as `digestsOf`
 *  says, `null` for none; and how many documents that the call may see repeat it (`repeatsOf`). A redacted copy goes by
 *  its original's name, for a call that may see the original, and else by none. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
// canon:8399w9 — Capture grade
// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type HeldDocument = {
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
  readonly redacted: CopySaid | null;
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
  reviewing: Reviewing,
  ctx: CallContext,
  documents: readonly Id<string>[],
) => readonly (HeldDocument | null)[] = heldDocumentsImpl;

/** Takes the handle and at most 200 documents, more being a defect that throws, and returns how many of them still wait
 *  for a member: held at `collected`, not set aside, and no repeat of an earlier document, which is no item to review
 *  (`heldCaptures`); or `null` when that can't be read. Internal: it applies no sight, and counts for the act that
 *  brought them in. */
// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export const stillWaiting: (reviewing: Reviewing, documents: readonly Id<string>[]) => number | null = stillWaitingImpl;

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

/** One document of an address or of a digest: its id and capture; the instant the source first served it and the last
 *  it was seen to, which for an archive's copy are when the archive took it; whether the publisher served it, an
 *  archive did, a member says it was published there, or it is of no address; whether its address was cut back
 *  (`cutPaidAddress` of `intake/withholding`), when it is no version of the others listed with it; and the earlier
 *  document it repeats, as `digestsOf` says, `null` for none. For the last two of these ways, and for an archive's copy
 *  of which the archive didn't say when it took it, both instants are when it came into the record. */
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
 *  that of a document whose address was cut back, which no longer says which page it was, or of one held only as an
 *  archive's copy of an instant that the archive didn't say; and none for a document of no address. A second sighting is a serving too: a source that goes back to an earlier text makes that earlier document
 *  newer than what came between, and nothing newer than itself. A document that repeats the version served just before
 *  it is no change and is never one, but one that repeats an older version is; one that a member only says was
 *  published there, or an archive serves without saying when it took it, never is; and a document whose address was cut back is newer than none, since two results of a
 *  service may share what is left. It applies no sight, which the record does. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const newerDocuments: (reviewing: Reviewing) => (document: Id<string>) => readonly Id<string>[] | null =
  newerDocumentsImpl;

/** One time that an address came to serve another document than before: the document, the earlier one it repeats (as in
 *  `heldAt`), and when that turn came into the record: the latest of when it and the one before it in the list were served
 *  and entered. A copy taken earlier may come late, and gives its own turn and the one after it that day, so `at` may
 *  fall further down the list; whoever tells what is new since an instant takes each entry by its own `at`. */
export type VersionServed = {
  readonly document: InformationId;
  readonly repeats: InformationId | null;
  readonly at: Instant;
};

/** Takes the handle, the call's context and a document, and answers what its own address (`HeldDocument.address`) served
 *  since it first served that document, in order, that document first: one entry each time it served another than just
 *  before. `null` where the address's history can't be read, as `newerDocuments` says; none for a document of no address,
 *  or one the call may not see. An archive's copy counts once, by when the document entered, and only where such a copy
 *  at this address is known to have brought it in, since nothing tells when one of a document held already came. What a member only says was
 *  published there, an archive's copy of an unknown day and an address cut back give none; but that document
 *  begins the list however it came. Documents the call may not see are left out first. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:m3nb22 — A count is a disclosure
export const versionsServed: (
  reviewing: Reviewing,
  ctx: CallContext,
  document: Id<string>,
) => readonly VersionServed[] | null = versionsServedImpl;

// ---- a page's parts, and the page as it looked ----

/** The copy is not made yet: the document has only now come into use, or a part of its page has only now come. It is
 *  never said of a source cited and not captured, of which nothing will be made. */
export type NotDerivedYet = "not_derived_yet";

/** The document is not a page. */
export type NotAPage = "not_a_page";

/** The page is larger, names more parts, or carries more links, than a page is read for (`PartNotHeld` of
 *  `intake/capture`), so no copy of it is made and its links are not listed. It is held whole all the same. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export type PageOverBound = "page_over_bound";

/** The page as it looked: a copy made from it, labeled as one, under its own digest, with no script and no live link.
 *  Each part it shows is named by the digest of a held file. Made again of the same page and the same held parts, as in
 *  a team's copy put back, it is the same bytes under the same digest, whatever `made` says. `unavailable` counts the
 *  places of the copy that show nothing, since the part they name isn't held or is out of use. It is never evidence,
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

/** Takes the handle, the call's context and a page's document, and returns the page as it looked, or refuses: a source
 *  cited and not captured is `nothing_captured`, never one whose copy is not made yet. A part held out of use is named
 *  as unavailable, whatever it was when the copy was made. */
// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const companionOf: (
  reviewing: Reviewing,
  ctx: CallContext,
  document: Id<string>,
) => Promise<
  Outcome<
    Companion,
    | DocumentUnknown
    | NothingCaptured
    | NotAPage
    | DocumentNotInUse
    | NotDerivedYet
    | PageOverBound
    | PageUnreadable
    | FilesUnavailable
  >
> = companionOfImpl;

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
 *  document is released for use, and never of a source cited and not captured (`nothing_captured`). What is no page has
 *  its own bytes' digest for all three.
 *
 *  Of two documents whose rendition digests agree under one method, the later to enter is stated to repeat the earlier
 *  (`HeldDocument`), is no second item to review, and stays held unless a member releases it by name. Two are compared
 *  only where every reader of the later may see the earlier: the earlier is open to the team, or is limited to at least
 *  every project the later is. So a document never tells of one that some of its readers may not see. It is judged as
 *  the two stand now, and anew when either is opened or expunged. A call that may not see the earlier, as one from
 *  which a project's material is kept away, is told of no repeat. No member is ever asked about any of it. */
// canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:w32y90 — None of the volatile-region work is put to a member
// canon:s4ekap — Byte-identical content is corroboration on the one entry, never a second review item
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m3nb22 — A count is a disclosure
export const digestsOf: (
  reviewing: Reviewing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<DocumentDigests, DocumentUnknown | NothingCaptured | DocumentNotInUse | NotDerivedYet> = digestsOfImpl;

// ---- the links a page carries ----

/** Whether the document held for a link is the version the page pointed at: `contemporaneous`, `superseded`, or
 *  `undetermined`, the default. */
// canon:216a0t — Whether the held target is the version the page pointed at has three answers
export type LinkVerdict = "contemporaneous" | "superseded" | "undetermined";

/** What a verdict rests on, the strongest that held: the address was watched across the interval with no change; a
 *  timestamp over the target predates the page; a web archive's copy of that very day, in UTC, with the same bytes as
 *  the version held, shows it; or the same bytes were captured either side of it. For `superseded`, that the address
 *  was watched and a change was found between the page and the first copy held from after it. `null` for none. No
 *  verdict rests on `archive`: which copy an archive held on which day isn't kept, so a link that this alone could
 *  settle is `undetermined`. What the target's server says of its own date is never one alone. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:8fe7av — Showing a link's version by a web archive's copy is not built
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
 *  place; the address as written, of which its first 8,192 characters are told where it is longer, and `writtenCut` says
 *  so, and as compared; its partition; why it was refused, `null` where it was not, which is
 *  not the same as nothing being held; whether it is furniture; the document held for its target now that the call may
 *  see, the one the page pointed at where that is known and else the newest; and the latest verdict on it of those that
 *  rest on no capture the call may not see, `null` where there is none. A target the call may not see reads in every
 *  part as nothing held, and so does a document whose address was cut back (`cutPaidAddress` of `intake/withholding`),
 *  which names no one document. */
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
  readonly writtenCut: boolean;
  readonly address: string | null;
  readonly partition: "inside" | "alongside" | "deferred" | "refused";
  readonly refused: NonNullable<LinkRecord["reason"]> | null;
  readonly furniture: Furniture;
  readonly target: InformationId | null;
  readonly verdict: VerdictGiven | null;
};

/** Takes a page's document, a position (or `null`) and a limit, and answers its links in the page's order. They are
 *  read once the page is released for use, and never of a source cited and not captured (`nothing_captured`). Whether a
 *  target is held is judged now, through the caller's sight. Admitted to a member's session, to the assistant and to the
 *  scheduler. */
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
export const linksOf: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<PageLink>,
  | ArgumentsMalformed
  | DocumentUnknown
  | NothingCaptured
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
 *  that rests on a capture the caller may not see; or why the page's links can't be told, as `linksOf` does. Admitted
 *  to a member's session and to the assistant. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export const linkVerdicts: Op<
  { readonly document: string; readonly index: number },
  readonly VerdictGiven[],
  | ArgumentsMalformed
  | DocumentUnknown
  | NothingCaptured
  | NotAPage
  | DocumentNotInUse
  | NotDerivedYet
  | PageOverBound
  | PageUnreadable
  | LinkUnknown,
  "look"
> = linkVerdictsImpl;

/** Takes a page's document, a link's place, whether it is furniture and why, and says so in place of the system's
 *  word, which is kept; or why the page's links can't be told, as `linksOf` does. Admitted to a session of a member who
 *  holds contribute. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export const classifyLink: Op<
  { readonly document: string; readonly index: number; readonly furniture: boolean; readonly reason: string },
  Furniture,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | NothingCaptured
  | NotAPage
  | DocumentNotInUse
  | NotDerivedYet
  | PageOverBound
  | PageUnreadable
  | LinkUnknown
  | WordsMalformed,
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
  reviewing: Reviewing,
  reader: WatchedReader,
) => Outcome<true, WatchedReaderRegistered> = registerWatchedReaderImpl;

/** Takes the handle, and returns the links channel of the log's frontier at the document level: every address a held
 *  page in use links to, with that page, as the call may see it. Startup registers it with the log.
 *
 *  Between two held documents a link is also an edge of the record, `links_to`, from the page to its target, written as
 *  the system's own act when both are in use, whichever came first. None is written to a document that some call which
 *  sees the page may not see, since the edge would name it there: so only to one that is open, or is limited to the
 *  very projects the page is, since a call from which the material of one of several projects is kept away sees nothing
 *  limited to that one among others. Nor is one written to a document whose address was cut back; an edge written
 *  before the cut stays, and names no address. As newer versions of the target come, the edge stays on the one it was
 *  first written to, unless a verdict says that the page pointed at another; which one is held for the link now,
 *  `linksOf` tells. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:x02zsb — The address is a comment on a connection, not the connection
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
// canon:xaka4d — The references of every document are held as edges between documents
export const linkFrontier: (reviewing: Reviewing) => FrontierSource = linkFrontierImpl;

/** Takes the handle, and returns the adjacency channel of the log's frontier at the document level: every address that
 *  a public archive's index lists in the folder a held document came from, with that document, as the call may see it.
 *  Startup registers it with the log.
 *
 *  `intake/fetch` reads the index (`archiveFolder`), in the consumer's call, under the act that captured the document,
 *  and none of the addresses is fetched by it. A folder is read once, and only of a document the system fetched
 *  unsigned from its source or from an archive, so nothing is asked about what was given, or was read behind a login.
 *  Until its folder is read a document adds nothing here; one that could be read only in part adds what was listed, and
 *  is read on. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:x02zsb — The address is a comment on a connection, not the connection
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const adjacentFrontier: (reviewing: Reviewing) => FrontierSource = adjacentFrontierImpl;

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
 *  differs; what it was captured for and who asked, each entry told only as `Purpose` of `intake/capture` is, and
 *  absent whole, its asker with it, where the call may see neither half or it was for nothing; why it may not be
 *  released with others; and how many files cut from it, an archive, are held beside it. A file of a limited archive
 *  whose bytes the team held openly already was not cut from it (`EntryState` of `intake/gathering`): its document is
 *  listed by itself, and is not counted. */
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
 *  one that is not. Nothing says that anything was left out, and nothing here is ever notified, but for one thing: whoever
 *  holds material limited to some projects is told of another project's question that it bears on
 *  (`slice/watches`). Admitted to a member's session and to the assistant. */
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

/** Takes documents still held and one reason, and sets them all aside, or none: they stay held, with the reason, and go
 *  no further toward release. Nothing is deleted. Each is told as changed (`markChanged` of `intake/capture`). Each
 *  question one was captured for keeps the act (`asideActsOf`). Admitted to a session of a member who holds
 *  contribute. */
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

/** Takes documents set aside and one reason, and restores them all, or none, keeping the act they undo; each is told as
 *  changed (`markChanged` of `intake/capture`). Admitted to a session of any member who holds contribute, whoever set
 *  them aside. */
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

/** Takes the handle and at most 200 documents, more being a defect that throws, and returns, in the order given, whether
 *  each is set aside now, `false` for one that is not held. It is internal: it applies no sight, and is for
 *  `slice/find`, whose index keeps it of every document and answers by it only to a call that may see the document. */
// canon:y9eaj0 — Set aside
export const areSetAside: (reviewing: Reviewing, documents: readonly Id<string>[]) => readonly boolean[] =
  areSetAsideImpl;

/** Takes the handle, the call's context, a question, a position (or `null`) and a limit, and returns every set-aside
 *  and restore of a document captured for it, oldest first, for the question's own history; or refuses. A document
 *  the call may not see is left out. It counts no disagreement and proposes no outcome. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export const asideActsOf: (
  reviewing: Reviewing,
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
  reviewing: Reviewing,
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

/** One thing done to a document that bears on its standing, as `DocumentCourse` of `intake/capture` tells it: who
 *  captured it and for whom, who weighed it, vouched for it or retired it, with what words, and when its letter became
 *  another; or that a member set it aside or restored it, and why. */
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:a91wgz — Document
export type StandingEntry =
  | DocumentCourse
  | {
      readonly at: Instant;
      readonly by: Actor;
      readonly did: "set_aside" | "restored";
      readonly reason: string;
    };
/** Takes at most 200 documents, and answers, in the order given, what was done to each since it was captured, the first
 *  first, `null` for one the caller may not see. Who brought the same bytes again is not told (`ObservationNoted` of
 *  `intake/capture`), nor what it was captured for. Admitted to a member's session. */
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:a91wgz — Document
export const documentStanding: Op<
  { readonly documents: readonly string[] },
  readonly (readonly StandingEntry[] | null)[],
  ArgumentsMalformed | NotASession,
  "look"
> = documentStandingImpl;

// ---- a held capture that may bear on a question ----

/** A suggestion's id. */
export type SuggestionId = Branded<string, "SuggestionId">;

/** One machine's suggestion that a held capture bears on a question: labeled as machine work, with its reason, a text of
 *  nothing where the machine gave none, or where something that it had read is gone. To a call that may not see all that
 *  it had read there is none, unless a member took it up, which is told without the reason (`proposalsTold` of
 *  `kernel/work`). */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export type HeldSuggestion = {
  readonly suggestion: SuggestionId;
  readonly document: InformationId;
  readonly question: Id<string>;
  readonly reason: string;
  readonly at: Instant;
};

/** Where a machine's own words stand in a suggestion (`FreeWords` of `kernel/work`, and the rule of its head): its reason,
 *  and what it names in `connects`, which is told to nobody. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const SUGGESTION_FREE_WORDS: FreeWords = SUGGESTION_FREE_WORDSImpl;

/** It was suggested for that question before and dismissed, and nothing new connects them. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export type SuggestionDismissed = "suggestion_dismissed";

/** Takes a held document, a question and a reason, and suggests that the one bears on the other. Nothing is linked and
 *  nobody is told. `connects` names what connects them, so that a pair once dismissed is suggested again only for
 *  something else; for a pair whose suggestion a member took up, and nothing else, that suggestion is answered, and
 *  `takenUp` says so: a member had done it already, so this call suggested nothing. Of any other `takenUp` is `false`.
 *  Given again by one run for the same document and question while its suggestion stands, whatever then connects them,
 *  it answers the suggestion held and makes no second; another run's that stands, or another member's, is no answer,
 *  and one of this run's own is made beside it. One made in a run over a project is told, and answered, only by a call
 *  that sees that project, and that may be told of it as a proposal; to any other call it is as one never made. It keeps
 *  nothing from being suggested anew, but where it was dismissed and the call sees its project. `reason` may be a text of nothing. Admitted to the
 *  assistant, for what its run may see. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export const suggestHeldCapture: Op<
  {
    readonly document: string;
    readonly question: string;
    readonly reason: string;
    readonly connects: readonly string[];
  },
  HeldSuggestion & { readonly takenUp: boolean },
  ArgumentsMalformed | DocumentUnknown | NotCollected | PurposeUnknown | WordsMalformed | SuggestionDismissed,
  "propose"
> = suggestHeldCaptureImpl;

/** Takes a question, and answers the suggestions standing for it that the call may be told of, none to a member who
 *  turned them off. Of several runs' for one document, one that names nothing an earlier one doesn't, whose reason the
 *  call is told, is left out. It
 *  is read only where the question is worked, never during a signing or a publication, which its reader sees to.
 *  Admitted to a member's session. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const heldSuggestions: Op<
  { readonly question: string },
  readonly HeldSuggestion[],
  ArgumentsMalformed | NotASession | PurposeUnknown,
  "look"
> = heldSuggestionsImpl;

/** The suggestion does not stand, or the caller may not see it. */
export type SuggestionUnknown = "suggestion_unknown";

/** One that a member dismissed: who did it and when, or `null` for one dismissed before that was kept; and of one
 *  taken up since, `taken`, by whom and when. */
export type DismissedSuggestion = HeldSuggestion & {
  readonly dismissed: { readonly by: Actor; readonly at: Instant } | null;
  readonly taken?: { readonly by: Actor; readonly at: Instant };
};
/** Takes 1 to 200 questions, and answers the suggestions dismissed for them, those taken up since too, as
 *  `heldSuggestions` does those that stand: the same members are told, of documents still held, and the same is left
 *  out. A question that the call may not see finds nothing, and isn't told. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const dismissedSuggestions: Op<
  { readonly questions: readonly string[] },
  readonly DismissedSuggestion[],
  ArgumentsMalformed | NotASession,
  "look"
> = dismissedSuggestionsImpl;

/** Takes a suggestion and whether the member took it up or dismisses it, and ends it for everyone who works the
 *  question, with any other that they may see for that document and question that names nothing beyond what those ended
 *  name.
 *  One dismissed may be taken up later, with those dismissed beside it, and is then counted as taken up alone; both
 *  acts stay kept. Linking the document is the member's own act, elsewhere. How many were taken up
 *  and dismissed is kept, by no name.
 *  Admitted to a member's session. */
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
export const suggestionsAnswered: (reviewing: Reviewing) => {
  readonly taken: number;
  readonly dismissed: number;
} = suggestionsAnsweredImpl;

/** A position in what the next tells. */
export type SuggestedWordsUnderHold = Branded<number, "SuggestedWordsUnderHold">;
/** What a machine had said in suggestions and went under a hold, once something its run had read was expunged, for the
 *  package that keeps the holds: `despiteHold` of `kernel/passages`. What goes with the held document itself
 *  `intake/withholding` tells of. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const suggestedWordsExpungedUnderHold: (
  reviewing: Reviewing,
  after: SuggestedWordsUnderHold | null,
  limit: number,
) => {
  readonly expunged: readonly DespiteHold<SuggestedWordsUnderHold>[];
  readonly next: SuggestedWordsUnderHold | null;
} = suggestedWordsExpungedUnderHoldImpl;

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
  reviewing: Reviewing,
) => (ctx: CallContext, document: Id<string>) => { readonly origin: string } | { readonly origin: null } =
  originReaderImpl;

/** One declaration of a document's origin system: which, by whom, when and why. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export type OriginDeclared = {
  readonly system: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};
/** Takes a document, and answers the origin system it stands under now, by a member's declaration or by its address,
 *  `null` where it is undetermined, as `originReader` reads it; every declaration made of it, newest first; and the
 *  systems there are, by which `declareOrigin` takes one, the same for every document. Admitted to a member's session. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export const originsDeclared: Op<
  { readonly document: string },
  {
    readonly origin: { readonly system: string; readonly by: "declaration" | "address" } | null;
    readonly declared: readonly OriginDeclared[];
    readonly systems: readonly SystemNamed[];
  },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = originsDeclaredImpl;

/** Why a document was brought in, as it is worked out at each reading. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export type WhyBroughtIn =
  /** Somebody gave a reason, and the latest governs. */
  | "given"
  /** It came in under a named request, which is its reason: a member named its address. A sweep, a watch, something
   *  followed or a run is none, nor is a request to capture (`CAPTURE_REQUEST_ID` of `intake/gathering`), which every
   *  address that a member asks for later has. What was cut from something that came in so, as a file from an archive, came
   *  in under it too. */
  | "asked_for"
  /** It came with a case that was brought in, by itself or cut from something of that case, which is its reason. */
  | "with_a_case"
  /** The team held the same data already, in a later or more final state that the call may see, as this one came in, and
   *  nobody gave a reason. */
  | "none_yet"
  /** No such state was held as it came in, so far as the call may see: one that came in after it asks for no reason, though
   *  it is told (`BroughtIn.later`). Nor does a redacted copy that the team made need one, since nobody brought it in. */
  | "none_needed"
  /** Nothing can be read of the data it holds now; or nothing here can ask (`registerLaterHeld`); or more later states are
   *  held than are told, and each of those told came in after it. */
  | "cannot_be_told";

/** One reason given for bringing a document in: in which words, by whom and when. */
export type ReasonBroughtIn = { readonly reason: string; readonly by: Actor; readonly at: Instant };

/** Another document that holds the same data in a later or more final state: which, how settled it says the data is, and
 *  the words in it that say so, `null` where they lie in a text kept inside the team and the call is no member's. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type LaterHeld = {
  readonly document: InformationId;
  readonly standing: Exclude<FigureStanding, "undetermined">;
  readonly words: string | null;
};

/** Why one document was brought in, for a call that may see it: the answer; every reason given, the latest first; and
 *  the documents that hold its data in a later or more final state and that the call may see, of which there may be more
 *  than are told (`LaterHeldTold`), `null` where that can't be told now. Of one that the call may not see nothing here says that there is one, so of one document one member may be
 *  told `none_yet` and another `none_needed`. Which act or case it came by is not said either, and one that the call may
 *  not see is no answer. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:m3nb22 — A count is a disclosure
export type BroughtIn = {
  readonly document: InformationId;
  readonly why: WhyBroughtIn;
  readonly reasons: readonly ReasonBroughtIn[];
  readonly later: readonly LaterHeld[] | null;
};

/** Takes a document and why it is brought in though the team holds the same data in a later or more final state, and keeps
 *  the reason with it, dated and theirs; the latest governs, and none is taken away. It may be given of any document, though
 *  none is needed or nobody has read it yet. Whoever reads the document reads it, which the member is told
 *  before they write it. The document is told as changed (`markChanged` of `intake/capture`). Admitted to a session of a
 *  member who holds contribute. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export const giveReasonBroughtIn: Op<
  { readonly document: string; readonly reason: string },
  { readonly document: InformationId; readonly given: ReasonBroughtIn },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | WordsMalformed,
  "authored"
> = giveReasonBroughtInImpl;

/** Takes at most 200 documents, and answers, in the order given, why each was brought in, `null` for one the caller may
 *  not see. Admitted to a member's session. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export const whyBroughtIn: Op<
  { readonly documents: readonly string[] },
  readonly (BroughtIn | null)[],
  ArgumentsMalformed | NotASession,
  "look"
> = whyBroughtInImpl;

/** Takes the handle, the call's context and at most 200 documents, more being a defect that throws, and returns what
 *  `whyBroughtIn` answers of each. The context is that of the member it is told to, or who stands behind a request, away
 *  or not; one that sees every project speaks for no member, so it is a defect and throws. A caller that has read the
 *  later states already, in this turn and for this context, gives them as `held`, one for each document and as
 *  `LaterHeldReader` answers; the registered reader isn't asked then, so the documents aren't read again. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export const reasonsBroughtIn: (
  reviewing: Reviewing,
  ctx: CallContext,
  documents: readonly Id<string>[],
  held?: readonly (LaterHeldTold | null)[],
) => readonly (BroughtIn | null)[] = reasonsBroughtInImpl;

/** Takes the handle, the open transaction that files a document, which it joins, that document, the reason that was given
 *  before it was in, by whom and when, and keeps it as `giveReasonBroughtIn` does; one given of the document later than
 *  that governs still. The caller arms the consumers once its transaction has committed (`armCapture` of
 *  `intake/capture`).
 *
 *  It refuses nothing, since no filing may fail for a reason. The caller judged the words as they were given: they say
 *  something, are no longer than `WORDS_MAX` of `intake/capture`, and begin with no web address (`beginsWithAddress` of
 *  `kernel/provenance`), since nobody knew yet which document they would stand with, nor which address of it was cut
 *  back. Other words, or a document that is not held, are a defect and throw, which undoes the filing. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const keepReasonBroughtIn: (
  reviewing: Reviewing,
  tx: Transaction,
  document: Id<string>,
  reason: string,
  by: Actor,
  at: Instant,
) => void = keepReasonBroughtInImpl;

/** The documents that hold the same data in a later or more final state and that the call may see, none where there is
 *  none, and whether there are more than are told here. */
export type LaterHeldTold = { readonly later: readonly LaterHeld[]; readonly more: boolean };

/** Takes the call's context and at most 200 documents it may see, and answers of each, in the order given, which others
 *  hold its data in a later or more final state; or `null` where nothing can be read of its data now, as of a document
 *  held out of use or one of whose data nobody stated what it measures and for which period. They are given together, so
 *  that what many of them share is read once. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export type LaterHeldReader = (ctx: CallContext, documents: readonly Id<string>[]) => readonly (LaterHeldTold | null)[];

/** A reader of later states is already registered. */
export type LaterHeldRegistered = "later_held_registered";

/** Takes the handle and the reader made of what the package that reads documents offers, and registers it; there is one.
 *  Until it is, no later state is told, and `cannot_be_told` stands in the place of `none_yet` and `none_needed`. */
export const registerLaterHeld: (reviewing: Reviewing, reader: LaterHeldReader) => Outcome<true, LaterHeldRegistered> =
  registerLaterHeldImpl;

/** The document was not received, nor obtained in person. */
export type NotInHand = "not_in_hand";

/** The posted copy was not fetched from its publisher or an archive, by itself or with its page, is limited to
 *  projects, or was retired; or it is the document itself. */
export type NotPosted = "not_posted";

/** Takes a document held in hand, the posted copy the member compared it with and what they compared, and records,
 *  as their own act, that the posted copy matches what they hold: an edge from the first to the second, which keeps
 *  their words as one line, a break in them as a space. It is corroboration, and never co-attestation. One that stands
 *  already stays as it was recorded, and nothing is added; any member who holds contribute can withdraw it
 *  (`withdrawMatch`), and then it can be recorded again. Refused where
 *  either document is held out of use; the items name which; and, as
 *  `words_malformed`, where what they compared begins with an address, but for either document's own and nothing more,
 *  since a cut reaches that alone (`cutReviewed`). Admitted to a session of a member who holds contribute. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export const corroborateCopy: Op<
  { readonly held: string; readonly posted: string; readonly reason: string },
  { readonly held: InformationId; readonly posted: InformationId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NotInHand
  | NotPosted
  | WordsMalformed,
  "authored"
> = corroborateCopyImpl;

/** No match of the two stands: none was ever recorded, it is withdrawn already, or the two are given the wrong way
 *  round. */
export type NotMatched = "not_matched";

/** Takes the document in hand, the posted copy and why, and withdraws the match of the two (`corroborateCopy`), whoever
 *  recorded it and without asking them, as the caller's own act. From then on it corroborates neither and holds back
 *  no retiring. Who recorded it, who withdrew it, when and why stay (`matchesRecorded`), and it can be recorded again.
 *  Nothing is refused for how either document stands, be it held out of use, limited, set aside or retired. The
 *  reason is kept, refused and later cut as one given to `corroborateCopy` is. Admitted to a session of a member who
 *  holds contribute. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const withdrawMatch: Op<
  { readonly held: string; readonly posted: string; readonly reason: string },
  { readonly held: InformationId; readonly posted: InformationId },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | NotMatched | WordsMalformed,
  "authored"
> = withdrawMatchImpl;

/** One recording of a match: the document in hand and the posted copy; who recorded it, when and in which words; and who
 *  withdrew it, when and why, `null` while it stands. One recorded again after a withdrawal is another. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export type MatchRecorded = {
  readonly held: InformationId;
  readonly posted: InformationId;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** Takes a document, a position (or `null`) and a limit, and answers every match recorded of it, whichever of the two it
 *  is: those that stand first, and the latest recorded first among those that stand and among those withdrawn. One with
 *  a document that the caller may not see is left out, and nothing says so. They go along in either
 *  kind of a team's copy. Admitted to a member's session. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:m3nb22 — A count is a disclosure
export const matchesRecorded: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<MatchRecorded>,
  ArgumentsMalformed | NotASession | DocumentUnknown | PositionMalformed,
  "look"
> = matchesRecordedImpl;

/** Takes the handle, the call's context and a document, and returns the edges that corroborate it, for
 *  `kernel/provenance`'s `weightOf`, from the documents the call may see, a match withdrawn being none of them; or
 *  refuses. */
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
// canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
export const corroborationOf: (
  reviewing: Reviewing,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<readonly CorroboratingEdge[], DocumentUnknown> = corroborationOfImpl;

/** The signature is not the caller's over exactly these words and this capture, in the namespace a member signs in,
 *  by a key accepted as theirs now. */
export type SignatureRefused = "signature_refused";

/** A capturing member's signed account of how a capture was made, in their words. In a team's copy put back the words
 *  and the signature are `null` until a part that holds them is opened (`reviewLocked`), and after a reduced copy for
 *  good. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type CaptureAccount = {
  readonly by: Actor;
  readonly at: Instant;
  readonly words: string | null;
  readonly signature: string | null;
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

// ---- a document limited, opened, removed or cut back ----

/** Takes the handle, the open transaction, which it joins, the context of the caller's own call, documents, and the
 *  projects they are about to be limited to, or are all limited to since they were just shared with more, or `null` where
 *  they were just opened, and brings the record's links into step: limited, each `links_to` edge that would name one to
 *  somebody who may not see it (`linkFrontier`) is withdrawn, so that a page's link, which is no citation, keeps nobody
 *  from limiting; shared or opened, those that may then stand are written at the consumer's next run. Repeats are judged as the documents stand (`digestsOf`). Where the
 *  limiting is then refused (`limitDocuments` of `intake/capture`), the caller undoes the whole transaction, and no
 *  edge is gone. It is a part of `limitToProjects`, `shareWithProjects` and `openToTeam` of `intake/withholding`, which
 *  alone calls it. Documents that were shared and are limited to other projects than each other are given apart. */
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const fitLinks: (
  reviewing: Reviewing,
  tx: Transaction,
  ctx: CallContext,
  documents: readonly Id<string>[],
  within: readonly Id<string>[] | null,
) => void = fitLinksImpl;

/** Takes the handle, the open transaction, which it joins, a document, the ground of its removal, the member whose act
 *  it is, what the litigation hold's check answered of it, and whether the document goes or its file alone, the document
 *  staying under its id. Of a document it removes what is held of it here: its digests, the
 *  page as it looked, its links with their verdicts, its folder, its set-asides, declarations, reasons for which it was
 *  brought in, accounts and suggestions, and, where it is the one in hand, who recorded or withdrew a match of it. Of a
 *  match with another in hand, the edge and its acts are that one's and stay with it, and are told to nobody
 *  (`matchesRecorded`). So does a verdict on another page's link that rests on it: it stays that page's, keeps the bare id
 *  alone of the document removed, and is told to nobody (`linksOf`, `linkVerdicts`); the page's links are judged anew.
 *  What repeated it is judged anew too. The file of the page as it looked goes from the
 *  store at the consumer's next run (`startReview`), since nothing is awaited here. Of a file it removes what was read
 *  or made of that: the digests, the page as it looked, the links with their verdicts and what a member said of one,
 *  and the suggestions, whose reasons a machine drew from it. All else stays, its set-asides, declarations, reasons and
 *  accounts among it, and the digests are made anew as another file takes the place. It is a part of
 *  `expungeDocument` and `removePassage` of `intake/withholding`, which alone calls it and has judged the ground and the
 *  hold. A throw undoes the whole
 *  removal. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetReviewed: (
  reviewing: Reviewing,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
  goes: "document" | "file",
) => void = forgetReviewedImpl;
/** Takes the handle, the open transaction, which it joins, the context of the member's own call, an address cut back as
 *  `cutArrivals` of `intake/capture` answered it, and what the litigation hold's check answered of the whole store, and
 *  drops the addresses that a web archive lists beside the longer one from each document cut there
 *  (`adjacentFrontier`). Where a reason or other words kept here, given with whatever document, are the longer address
 *  and nothing more, the shorter takes its place, but where another's public capture keeps the longer whole, in those
 *  given with a document cut alone: in the reason of a match and of its withdrawal too (`corroborateCopy`,
 *  `withdrawMatch`), whoever made it and whichever side of it a document cut stands on, seen by the call or not. Such a reason
 *  that is no longer than the shorter address, as one written without its scheme may be, keeps its own spelling as far
 *  as that address goes. No link leads to such a document from then on, as `PageLink` says, and a verdict
 *  given on it for a link to the longer address names it no more, stays with its page and is told to nobody. So it is with
 *  one given on any document for a link of a page cut back itself, where which address the link leads to can be told no
 *  more, since it would tie the page to the longer one. An
 *  address that stands in a page's own links stays, being the page's words. A signed account that is the longer address
 *  and nothing more stays whole until its author has it expunged, since the signature is over those very words. A reason
 *  of a release or a retirement stays as it was given, which is why one that begins with an address, or is one in any
 *  spelling of a document that the call may see, is refused (`words_malformed`). Refused so with any act on such a
 *  document from then on, but a signed account, are words that begin with the shorter address and go on (`addressSaid`
 *  of `intake/capture`). It is a part of `cutPaidAddress` of
 *  `intake/withholding`, which alone calls it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutReviewed: (
  reviewing: Reviewing,
  tx: Transaction,
  ctx: CallContext,
  cut: AddressShortened,
  hold: HoldAnswer,
) => void = cutReviewedImpl;
