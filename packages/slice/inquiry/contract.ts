// The contract of `slice/inquiry`: questions, and what the team makes of them. A question is asked, gathers what it
// rests on (passages, laws, calculations, other questions and the rest of the eight kinds of leg), and is answered by a
// claim. Here a member asks and rewords one, cites and withdraws its legs, says which sets of them are enough by
// themselves, writes and judges alternative accounts of the support, narrows a leg to the words that matter, clears its
// hunches, divides it, sets it aside, reopens it, and concludes it outside any project. Here too is what every leg has
// earned from the record, and the strength that follows, worked out by `slice/basis`' method each time it is asked for.
//
// The form of a leg, a ground, a version and a falsifier, and all arithmetic on them, are `slice/basis`'. What a
// project makes of a question (which version it stands on, its conclusion, its bar, its setting the question aside) is
// `slice/projects`'. A member's own account is `slice/content`'s; a hypothesis, and which findings a change reaches,
// `slice/understanding`'s; a contradiction, `slice/contradiction`'s. It lives in the meaning scope.
//
// A question is the team's from the moment a member asks it, save one asked in a member's own private matter, which
// is limited to that project until the member opens it. One the assistant surfaced in a run over a hidden project
// has been asked by nobody, and is limited to that project until a member's act asks it of the team. A question the
// call may not see answers exactly as one that does not exist, in every item that takes a context, and is left out
// of every list and count.
//
// Two things are said of what a caller may not see, and no more. Of a leg: `withheld`, that the question rests on
// something they may not see, with no id, kind, role or number; the one strength everybody is given counts it all the
// same. Of a project: nothing, not even in a refusal. No answer depends on whether a hidden project draws on a
// question.
//
// Other packages read a question here and never as a bundle of `kernel/record`'s, which leaves nothing out of a
// question's own document.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { Capturing } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Audience } from "@civicsmith/intake-inbox";
import type { Interpreting, PurposeWordsReader } from "@civicsmith/intake-interpretation";
import type { AsideAct, Reviewing } from "@civicsmith/intake-review";
import type { Sources } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectFence,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { QuestionCheck } from "@civicsmith/kernel-credentials";
import type { DimensionHold, DimensionsReader, FindField } from "@civicsmith/kernel-dimension";
import type {
  Branded,
  GradeLetter,
  Id,
  IdKind,
  Instant,
  JsonValue,
  Outcome,
  Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, CascadeEvent, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  AppliedStatement,
  Author,
  Axis,
  Bound,
  ChainFacts,
  CreditLevel,
  CuttingLegInGround,
  Falsifier,
  FalsifierMalformed,
  FalsifierUnaccounted,
  FrozenStrength,
  GradingVersion,
  Ground,
  GroundEmpty,
  GroundLabelRefused,
  HunchGraded,
  Independence,
  InertWhy,
  LegKindUnknown,
  LegMalformed,
  LegNever,
  LegRole,
  LegTarget,
  LetterNotOnAxis,
  LetterWithoutReferent,
  LoweredBy,
  OriginKind,
  UndeterminedWhy,
  VersionDifference,
  VersionNameRefused,
} from "@civicsmith/slice-basis";
import type { Bias, LensFingerprint, LensStamp, Serves, StatementBearing, StatementRef } from "@civicsmith/slice-bias";
import type {
  CitedReader,
  Contents,
  NotCitableNow,
  ObservationWithdrawn,
  PieceNamed,
  PlaceRefused,
  Survival,
  UseLimit,
} from "@civicsmith/slice-content";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import {
  acceptSuggestedVersion as acceptSuggestedVersionImpl,
  adoptNewerCopy as adoptNewerCopyImpl,
  answerWait as answerWaitImpl,
  applyStatement as applyStatementImpl,
  askForVersions as askForVersionsImpl,
  changeLeg as changeLegImpl,
  citeLeg as citeLegImpl,
  clearHunch as clearHunchImpl,
  compareVersionsOf as compareVersionsOfImpl,
  concludeQuestion as concludeQuestionImpl,
  divideQuestion as divideQuestionImpl,
  drawingsOf as drawingsOfImpl,
  expungeFromQuestion as expungeFromQuestionImpl,
  groupLegs as groupLegsImpl,
  hideVersion as hideVersionImpl,
  hunchesToClear as hunchesToClearImpl,
  INQUIRY_PACKAGE as INQUIRY_PACKAGEImpl,
  keepCited as keepCitedImpl,
  makeTeamQuestion as makeTeamQuestionImpl,
  moveVersion as moveVersionImpl,
  narrowerParts as narrowerPartsImpl,
  narrowLeg as narrowLegImpl,
  newerCopiesNoticed as newerCopiesNoticedImpl,
  openQuestion as openQuestionImpl,
  openSuggestedVersions as openSuggestedVersionsImpl,
  personsNamed as personsNamedImpl,
  questionHistory as questionHistoryImpl,
  questions as questionsImpl,
  readQuestion as readQuestionImpl,
  readVersion as readVersionImpl,
  remindMeOfWait as remindMeOfWaitImpl,
  reopenQuestion as reopenQuestionImpl,
  restingOn as restingOnImpl,
  restoreLeg as restoreLegImpl,
  rewordQuestion as rewordQuestionImpl,
  setAsideSuggestedVersion as setAsideSuggestedVersionImpl,
  setQuestionAside as setQuestionAsideImpl,
  setWait as setWaitImpl,
  statementsBearing as statementsBearingImpl,
  strengthOf as strengthOfImpl,
  suggestVersion as suggestVersionImpl,
  surfaceQuestion as surfaceQuestionImpl,
  takeUpForTeam as takeUpForTeamImpl,
  takeUpQuestion as takeUpQuestionImpl,
  tieSubjects as tieSubjectsImpl,
  VERSION_WORK as VERSION_WORKImpl,
  versionsOf as versionsOfImpl,
  whatIf as whatIfImpl,
  withdrawLeg as withdrawLegImpl,
  writeVersion as writeVersionImpl,
} from "./src/declare.ts";
import {
  drawingsMovedAfter as drawingsMovedAfterImpl,
  projectsDrawing as projectsDrawingImpl,
  receiveDrawings as receiveDrawingsImpl,
} from "./src/drawings.ts";
import { questionsExpungedUnderHold as questionsExpungedUnderHoldImpl } from "./src/expunge.ts";
import { INQUIRY_FIND_FIELDS as INQUIRY_FIND_FIELDSImpl } from "./src/find.ts";
import { flagOf as flagOfImpl, settleFlag as settleFlagImpl } from "./src/flags.ts";
import {
  acceptOwnVersion as acceptOwnVersionImpl,
  basesHeld as basesHeldImpl,
  chainOf as chainOfImpl,
  citedReader as citedReaderImpl,
  personsNamedIn as personsNamedInImpl,
  purposeWordsReader as purposeWordsReaderImpl,
  questionCheck as questionCheckImpl,
  questionOf as questionOfImpl,
  questionsChangedAfter as questionsChangedAfterImpl,
  registerAcceptedFindings as registerAcceptedFindingsImpl,
  registerWorkOrder as registerWorkOrderImpl,
  restingReader as restingReaderImpl,
  versionStanding as versionStandingImpl,
} from "./src/handle.ts";
import { INQUIRY_ID as INQUIRY_IDImpl, INQUIRY_TYPES as INQUIRY_TYPESImpl } from "./src/ids.ts";
import { INQUIRY_ITEMS as INQUIRY_ITEMSImpl } from "./src/items.ts";
import {
  INQUIRY_PAGE_MAX as INQUIRY_PAGE_MAXImpl,
  LEGS_MAX as LEGS_MAXImpl,
  SUBJECTS_MAX as SUBJECTS_MAXImpl,
  SURFACED_WAITS_DAYS as SURFACED_WAITS_DAYSImpl,
  TEXT_MAX as TEXT_MAXImpl,
  VERSIONS_MAX as VERSIONS_MAXImpl,
} from "./src/limits.ts";
import {
  bindQuestionOpener as bindQuestionOpenerImpl,
  concludeFor as concludeForImpl,
  openFor as openForImpl,
  readyLegs as readyLegsImpl,
} from "./src/opener.ts";
import { INQUIRY_READINGS as INQUIRY_READINGSImpl } from "./src/readings.ts";
import { startInquiry as startInquiryImpl } from "./src/start.ts";

// ---- binding ----

/** What inquiry declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. A question's document holds its words, legs and versions; the tables hold what is read across
 *  questions (the legs by what they rest on, waits, the projects drawing on each), what may not stand in a document
 *  every member may read (the project it was asked in), how what a leg names stood when the leg was written
 *  (`CitedReading`), suggested versions until a member takes one up, and the letters a search asks for, which no
 *  reading of strength answers from. */
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const INQUIRY_PACKAGE: PackageDeclaration<MeaningScope> = INQUIRY_PACKAGEImpl;
/** What inquiry's rows name, for an export. The project a question was asked in is exported never. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INQUIRY_READINGS: OwnerReadings = INQUIRY_READINGSImpl;

/** A question's id kind: prefix `INQ`, opaque and with no slug, so that no gap or word tells of a question somebody may
 *  not see; an earlier id, sequential and with a slug, is still read. */
// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
export const INQUIRY_ID: IdKind<"INQ"> = INQUIRY_IDImpl;
/** A question's id, which stays its id once it is concluded: question and finding are one object. */
// canon:gt4ndz — Question and finding are one object
export type QuestionId = Id<"INQ">;

/** Where a question stands. `surfaced`: the machine raised it and no member has taken it up. `open`. `deferred` and
 *  `dismissed`: set aside by the team, and by no project. `concluded`: concluded outside any project; a project's
 *  conclusion moves nothing here. `divided`: closed for good, its legs carried on by other questions. An earlier
 *  document held as `published` is answered as `concluded`, and one held as `elevated` as `open`. */
// canon:8tt2jx — An inquiry's states
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type QuestionState = "surfaced" | "open" | "deferred" | "dismissed" | "concluded" | "divided";

/** The question's bundle types, for the composition root to give to `bindRecordPackage`: `inquiry`, which every new
 *  question is; and `focus` and `problem`, its earlier spellings, read under the vocabulary they were written in and
 *  never written. A question enters at `surfaced`, the lowest state, or at `open`. From `surfaced` or `open` it goes to
 *  `deferred`, `dismissed`, `concluded` or `divided`, and from `surfaced` to `open`; from `deferred` and `dismissed` to
 *  `open` or to each other; from `concluded` to `open` or `divided`; from `divided` nowhere.
 *  `dismissed` and `divided` are retired: nothing newly cites one, and the record refuses to enter one while a live
 *  edge the caller may see cites the question. Every move binds, a member's alone, but `surfaced` to `deferred`, which
 *  the system makes when nobody has acted. `published` is read and never entered. */
// canon:8tt2jx — An inquiry's states
// canon:5w4jtp — A legacy `focus` document's states
// canon:c9dcdt — State and its transitions are legal for the type
// canon:1zq178 — A retired object is not citable by any path
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
export const INQUIRY_TYPES: readonly BundleType[] = INQUIRY_TYPESImpl;

/** Inquiry's handle, given by the composition root to the packages that depend on it. */
export type Inquiries = Branded<object, "Inquiries">;

/** Answers whether a project is a member's own private matter: hidden, and joined by nobody but its creator, ever. It
 *  asks no caller, and whoever holds it tells the answer to nobody who cannot see the project. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export type OwnMatterReader = (project: Id<string>) => boolean;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** What inquiry is given at startup: its store handle; its holds on ops, the record, bound with `INQUIRY_TYPES`, the
 *  scheduler, work, bound with `VERSION_WORK`, items, bound with `INQUIRY_ITEMS`, and the registry of dimensions, with
 *  that registry's reader, by which a cited connection is derived again; the handles of the packages whose records a
 *  leg rests on or is judged by, review among them, by which it knows a newer document and one set aside; authority's
 *  readers, with whether a project is hidden and whether it is a member's own matter; the kinds of lawful demand; the
 *  team's jurisdiction, in whose zone a day is read; the clock and the randomness; and the scheduler's own context,
 *  admitted by the composition root once the whole Durable Object is started. That context sees the whole record, so
 *  that the letters of one question are the same whoever reads it; nothing is written under it, and what is read under
 *  it is shown to nobody who may not see it. Ties and organisations are reached through ops alone. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InquiryStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly dimension: DimensionHold;
  readonly dimensions: DimensionsReader;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly sources: Sources;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly entities: Entities;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly ownMatter: OwnMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** How long a question the machine surfaced waits for a member before it is deferred, in days. */
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
export const SURFACED_WAITS_DAYS: 30 = SURFACED_WAITS_DAYSImpl;

/** Takes what inquiry is given; registers with the record the checks of a question's document, the kinds of edge below,
 *  the reader of the project a question was asked in as its focus, and who may open a limited question; registers its
 *  dimension, its producer of items and its consumers; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, which then gives the readers at the end of this contract to the
 *  packages that ask for them. Every op that looks admits a member's session and the assistant, but for
 *  `newerCopiesNoticed`, which serves a member's own notices and admits a session alone; every authored op a session of
 *  a member who holds contribute, but for `remindMeOfWait`, which any member's session may call; and none a caller with
 *  no credential. What is offered to packages as a read answers any context by its sight, the scheduler's and that of a
 *  member who is away among them; what writes in a member's name asks for that member's session, and nothing is
 *  written, surfaced or settled for one who is away.
 *
 *  **Edges.** A question holds a `rests_on` edge to what each leg names: confirmed while the leg is in its live basis
 *  or in an accepted version, and severed otherwise, so that what was withdrawn holds nothing back and still hears of
 *  changes; a `relies_on` edge to each row a leg's grade was read through (an event, a money fact, a line, a
 *  resolution's document), which is never a leg; and a `divided_from` edge to the question it was divided from. The last
 *  two are severed from the start: they hear of changes and hold nothing back.
 *
 *  **Checks**, at every write whoever makes it: the document's basis is read whole (`readQuestionBasis`); no version it
 *  held has changed, save one emptied by `expungeFromQuestion`; and no question comes to rest on itself through any
 *  chain of live legs and of versions not rejected.
 *
 *  **Dimension.** Its record type is a question, answered to a search by `INQUIRY_FIND_FIELDS`, and its one
 *  relationship kind is a hunch: while a hunch is held, it joins the question to what the hunch leg names, and is
 *  walked only in that question. No other leg is walked.
 *
 *  **Consumers.** Each takes a bounded batch a firing, keeps its own position, does its work before it marks it done,
 *  and wants no wake with nothing to do. What has waited longer than a whole cadence goes first; the rest in the order
 *  of what each question serves (`registerWorkOrder`), and of those alike the longest waiting.
 *  - `inquiry-ageing` defers a surfaced question no member has acted on in `SURFACED_WAITS_DAYS`, saying that this is
 *    why. It loses nothing, and a member may still take it up.
 *  - `inquiry-citations` hands each part newly cited to `intake/interpretation`, until it answers.
 *  - `inquiry-newer` works out, for each capture newer than one a leg cites, whether the passage stands there, and
 *    keeps only that its holder was told; of a passage whose own document was read again it does the same.
 *  - `inquiry-cascades` replays into the meaning scope every cascade set off in the corpus, whichever package's record
 *    it reaches there, so that no other package of the scope does; and sets off there one of its own for each published
 *    edition that was superseded, withdrawn, deleted or ordered withheld. An edge names a case and no edition, so that
 *    flags every question with a leg on any edition of the case; it keeps which edition moved and how, for `flagOf` to
 *    say. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:75741y — Severing an edge discharges support, never connection
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const startInquiry: (
  start: InquiryStart,
) => Outcome<
  Inquiries,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startInquiryImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const INQUIRY_PAGE_MAX: 200 = INQUIRY_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. */
// canon:m3nb22 — A count is a disclosure
export type InquiryPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- codes shared by the acts ----

/** No question has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type QuestionUnknown = "question_unknown";
/** The question was divided: it is closed for good, and the questions made from it carry its legs on. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type QuestionDivided = "question_divided";
/** The question has changed since the member read it (`Seen`). Nothing is written: they read it again and judge
 *  afresh. */
// canon:343836 — A write over a stale base is never silently applied
export type QuestionMoved = "question_moved";
/** A text is blank, longer than its bound, on more than one line, or not one a document can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** The question is a finding of a published case, nobody has reopened it since that was last published, and the act
 *  would reword or divide it, or group its legs otherwise: taking a leg out of its set of reasons does. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export type InPublishedCase = "in_published_case";
/** The question is set aside: it is reopened first. */
// canon:c9dcdt — State and its transitions are legal for the type
export type QuestionAside = "question_aside";

/** The longest texts, in characters: a question's words; a note on a leg; what makes a set of reasons enough; an
 *  account's description; a claim; a falsifier; a reason. */
export const TEXT_MAX: {
  readonly question: 500;
  readonly note: 500;
  readonly statement: 500;
  readonly description: 500;
  readonly claim: 2000;
  readonly falsifier: 2000;
  readonly reason: 2000;
} = TEXT_MAXImpl;

/** A question as it stood when a member read it, opaque: given back with an act that judges the question as a whole, so
 *  that nobody groups, divides, clears or concludes over something they have not seen. */
// canon:343836 — A write over a stale base is never silently applied
export type Seen = Branded<string, "Seen">;

/** What an act on a question answers: the question. An act that takes no `seen` answers none, since others may have
 *  changed the question since the member read it: they read it again before they judge it as a whole. */
// canon:343836 — A write over a stale base is never silently applied
export type QuestionWritten = { readonly question: QuestionId };
/** What an act that takes `seen`, or that writes the question anew, answers: the question, and how it stands now, which
 *  is as the member saw it with their own act done. */
// canon:343836 — A write over a stale base is never silently applied
export type QuestionJudged = QuestionWritten & { readonly seen: Seen };

/** What a refusal of a member's own act on a question begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | QuestionUnknown;

// ---- what a question is about ----

/** Something a member has tied a question to: a person, body, office, place or anything else in the registry; or a
 *  document, such as the contract it is about. A passage earns its connection to the question through these. A
 *  document the call may not see is left out wherever a question's subjects are answered. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
// canon:npv4r3 — A member draws the legs for a conclusion
export type Subject = { readonly entity: EntityId } | { readonly document: Id<string> };
/** A subject named as an op is given it, unchecked. */
export type SubjectAsked = { readonly entity: string } | { readonly document: string };
/** The most subjects one question has. */
export const SUBJECTS_MAX: 50 = SUBJECTS_MAXImpl;
/** A subject named is not in the registry, or is no document the call may see, or is a document limited to some
 *  projects where the question is not; or there are too many. The items name each. */
export type SubjectUnknown = "subject_unknown";

/** A person whom a question's words or subjects may name and for whom the record holds no public role: their entry; a
 *  name of theirs; and `false` where the lines the call may see were read and give none, or `null` where they could not
 *  be read. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export type PersonNamed = {
  readonly person: EntityId;
  readonly label: string;
  readonly publicRole: false | null;
};
/** The question names a person in no public role, and the member has not said that they mean to. The items name each,
 *  and `personsNamed` answers who they are. The member decides: said again with each acknowledged, it is written. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export type PersonUnacknowledged = "person_unacknowledged";

/** Takes a text not yet written and subjects, and answers the persons in no public role they may name: each subject that
 *  is a person, each person's id in the text, and each person a live name of whom is a run of its words; and whether
 *  more names were possible than were looked for. A public role is one held in, or done for, an office or public body,
 *  on any date. It refuses nothing and keeps nothing. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:jdbv4c — Officials are investigated in their official acts, and an investigation may concern anyone whose acts bear on a public body's act
export const personsNamed: Op<
  { readonly text: string; readonly subjects: readonly SubjectAsked[] },
  { readonly persons: readonly PersonNamed[]; readonly truncated: boolean },
  ArgumentsMalformed,
  "look"
> = personsNamedImpl;

// ---- asking a question ----

/** A requirement a question asks about: the norm, and the portion of it, or `null` for the whole. */
// canon:3k3wbp — A requirement can become a question, one question per requirement
export type RequirementAsked = { readonly norm: string; readonly portion: string | null };
/** The norm or portion is not held, or the call may not see it. */
export type RequirementUnknown = "requirement_unknown";
/** A question the member may see already asks about that requirement; the items name it. One they may not see is never
 *  told of, and theirs is written. */
// canon:3k3wbp — A requirement can become a question, one question per requirement
export type RequirementHeld = "requirement_held";

/** Takes a question in the member's words; the project they are working in, or `null`; what it is about; the requirement
 *  it asks about, or `null`; the persons in no public role they mean to name; and the mark of a machine's draft, or
 *  `null`; and opens it, answering whether it is limited to the project.
 *
 *  Any member may ask anything, whatever another project explores. Asked in a hidden project that nobody but its creator
 *  has ever joined, it is seen only there, with all it comes to rest on, until its asker makes it a team question. Asked
 *  anywhere else it is the team's at once, a hidden project's included, and says nothing of the project it was asked in
 *  to anyone who may not learn of it. Naming a project needs the member to have joined it. Rung: reversible, since it
 *  can be set aside. */
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:gs4p67 — A project does not own a line of inquiry
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const openQuestion: Op<
  {
    readonly question: string;
    readonly project: string | null;
    readonly about: readonly SubjectAsked[];
    readonly requirement: RequirementAsked | null;
    readonly acknowledged: readonly string[];
    readonly drafted: DraftMark | null;
  },
  QuestionJudged & { readonly limited: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
  | RequirementUnknown
  | RequirementHeld,
  "authored"
> = openQuestionImpl;

/** What the machine raises a question from: what was found alike, by id, at least one and at most 200, each of which
 *  the call may see; and why, as a code of its owner's or in the assistant's words. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export type SurfacedFrom = { readonly instances: readonly string[]; readonly why: string };
/** An instance named is not held, or the call may not see it. */
export type InstanceUnknown = "instance_unknown";

/** Takes a question in the assistant's words, what it is about and what it rose from, and surfaces it in the run,
 *  marked as the machine's: one question for everything one check found alike. It cites nothing, groups nothing and
 *  concludes nothing, and until a member takes it up it says that nobody has judged it worth asking.
 *
 *  One surfaced in a run over a hidden project is seen only in that project until a member's act opens it.
 *
 *  The same words raised again join the question already surfaced with them, where the call may see that one and it is
 *  held as this one would be: to the same project, or to none. Any other is not told of, and this one is surfaced
 *  beside it. The instances are added, however many there are, and move nothing: a question taken up, deferred,
 *  dismissed or concluded stays as a member left it, and one that was divided is answered and is given none. Admitted
 *  to the assistant alone, in a run. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export const surfaceQuestion: Op<
  { readonly question: string; readonly about: readonly SubjectAsked[]; readonly from: SurfacedFrom },
  { readonly question: QuestionId; readonly already: boolean },
  ArgumentsMalformed | TextMalformed | SubjectUnknown | InstanceUnknown,
  "propose"
> = surfaceQuestionImpl;

/** The question is not one the machine surfaced, or a member has already taken it up. */
export type NotSurfaced = "not_surfaced";
/** The question is held to a hidden project, and taking it up would show it to the whole team for good: `takeUpForTeam`
 *  does that. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export type OpensToTeam = "opens_to_team";
/** Takes a question the machine surfaced, whether or not it has been deferred for want of an act, the member's own
 *  words for it, or `null` to take it as it stands, and the persons they mean to name; and opens it as a question a
 *  member asks, keeping that the machine raised it, who took it up and whether they reworded it. One surfaced while its
 *  project was a member's own private matter stays limited to it. Rung: reversible. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
export const takeUpQuestion: Op<
  { readonly question: string; readonly words: string | null; readonly acknowledged: readonly string[] },
  QuestionWritten & { readonly limited: boolean },
  ActRefused | NotSurfaced | OpensToTeam | TextMalformed | PersonUnacknowledged,
  "authored"
> = takeUpQuestionImpl;
/** Takes a question the machine surfaced that is limited to a hidden project, how the member saw it, the member's own
 *  words for it or `null`, why, and the persons they mean to name; and takes it up as `takeUpQuestion` does and opens
 *  it to the whole team in the one act, with all that `makeTeamQuestion` says of opening. One surfaced in a member's
 *  own private matter is opened so by that member alone. Rung: reasoned; it can never be undone. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const takeUpForTeam: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly words: string | null;
    readonly reason: string;
    readonly acknowledged: readonly string[];
  },
  QuestionJudged,
  | ActRefused
  | NotSurfaced
  | NotLimited
  | NotTheAsker
  | RestsOnLimited
  | QuestionMoved
  | TextMalformed
  | PersonUnacknowledged,
  "authored"
> = takeUpForTeamImpl;

/** Takes a question, how the member saw it, its new words, why, the persons they mean to name and the mark of a
 *  machine's draft, and rewords it. The earlier words stay in its history with who changed them and why, and no account,
 *  claim or conclusion moves with them: whoever rests on the question or draws on it is told that its words changed.
 *  Refused once it is concluded or in a published case, until it is reopened. Rung: reasoned. */
// canon:nfz835 — One proposition has one falsifier
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const rewordQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly words: string;
    readonly reason: string;
    readonly acknowledged: readonly string[];
    readonly drafted: DraftMark | null;
  },
  QuestionJudged,
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | ConclusionStands
  | InPublishedCase
  | TextMalformed
  | PersonUnacknowledged,
  "authored"
> = rewordQuestionImpl;
/** The question's own conclusion stands: it is reopened first. */
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
export type ConclusionStands = "conclusion_stands";

/** Takes a question, subjects to tie to it and to untie from it, why, or `null`, and the persons the member means to
 *  name, and does both, keeping who tied each and when. What its legs earn is read by them from then on, in every
 *  version too, so what stands on the question is told; no published edition changes. Rung: reversible. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const tieSubjects: Op<
  {
    readonly question: string;
    readonly tie: readonly SubjectAsked[];
    readonly untie: readonly SubjectAsked[];
    readonly reason: string | null;
    readonly acknowledged: readonly string[];
  },
  QuestionWritten,
  ActRefused | QuestionDivided | SubjectUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = tieSubjectsImpl;

/** The question is seen by the whole team already. */
export type NotLimited = "not_limited";
/** The member is not the question's asker (`QuestionListed`), or, its asker having left, owns none of the projects it
 *  is limited to. */
export type NotTheAsker = "not_the_asker";
/** The question, or a version of it, rests on another that is limited to a project, which the team could not read; the
 *  items name each. */
export type RestsOnLimited = "rests_on_limited";
/** Takes a question limited to a project and why, and makes it a team question: its words, legs, notes, accounts and
 *  whole history are seen by every member from then on, and nothing undoes it. What it rests on keeps its own sight, so
 *  a document limited to the project stays so, and others are told only that something is withheld; a subject that is
 *  such a document is left out for them. The steps taken on it are seen with it, their notes and their doers' handles
 *  included. A bias statement recorded on it under the project's lens comes off, in its versions too, since only the
 *  team's stand on a shared question; a version keeps its digest. A member who wants to carry nothing of a private
 *  matter asks a new question instead. Admitted to its asker; once they have left, to an owner of its project; and to
 *  nobody while nobody has asked it, for `takeUpForTeam` asks one the machine surfaced as it opens it. Rung: reasoned;
 *  it can never be undone. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const makeTeamQuestion: Op<
  { readonly question: string; readonly seen: string; readonly reason: string },
  QuestionJudged,
  ActRefused | NotLimited | NotTheAsker | RestsOnLimited | QuestionMoved | TextMalformed,
  "authored"
> = makeTeamQuestionImpl;

// ---- citing ----

/** A leg named: the digest of what it rests on and its role, so that it is the same leg in the live basis and in every
 *  version that holds it. A basis holds one leg for each target and role. */
export type LegKey = Branded<string, "LegKey">;

/** What a leg is to rest on, as an act is given it: a place in a document or an observation, `null` for the whole of
 *  it; or a target of any kind, as `slice/basis` reads one, a passage's among them where it is already marked. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:t8dwf6 — A portion means only that portion
export type RestsAsked =
  { readonly document: string; readonly place: JsonValue | null } | { readonly target: JsonValue };

/** The letters a member states on a leg, each `null` for none. A letter may only be one the record earns there or
 *  weaker, with one exception: on connection a member may state D on a leg of any kind, on their own word that what it
 *  names bears on the question, and says how in the leg's note. Where the record earns no connection there, or cannot
 *  tell, that D is then the leg's one bound on connection, and counts. No letter is ever needed. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
// canon:55n1ah — Grade D rests on a person's word alone
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
export type LettersStated = { readonly capture: GradeLetter | null; readonly connection: GradeLetter | null };

/** What the leg names is not held, or not at the edition, portion or occurrence named; or the call may not see it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type TargetUnknown = "target_unknown";
/** What the leg names is retired, dismissed or divided, or is a published edition since deleted, and nothing newly
 *  cites it. The later edition can be cited, or the finding's own question. */
// canon:qcd0r4 — Nothing the team has retired may be cited
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:1zq178 — A retired object is not citable by any path
export type TargetRetired = "target_retired";
/** The connection cited does not derive again by its method as of its date. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type ConnectionUnderived = "connection_underived";
/** No acceptance of the other team's finding at that edition is in force, or whether one is cannot be told. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type AcceptanceAbsent = "acceptance_absent";
/** The question would rest on itself. The items are the circle: the questions in order, beginning and ending with this
 *  one. A question on the way that the call may not see is left out of them. */
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export type CircleFound = "circle_found";
/** A letter is stated that is stronger than what the record earns there; or where it earns none or cannot tell, save
 *  the member's own D on connection. */
// canon:fh4g7b — A leg is refused for claiming a letter it has not earned, never for being unmeasured
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export type LetterUnearned = "letter_unearned";
/** D is stated on connection with no note saying how what the leg names bears on the question. */
// canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
export type BearingUnsaid = "bearing_unsaid";
/** What the leg names is limited to some projects, and the question is not. The items name it. The member decides: said
 *  again with `limited` as `true`, it is cited, and whoever may not see it is told that something is withheld. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type TargetLimited = "target_limited";
/** The live basis holds a leg on the same thing in the same role. */
export type LegHeld = "leg_held";
/** The basis has as many legs as it may (`LEGS_MAX`), or the question's document would outgrow what the record holds of
 *  one, which a question of many long notes and versions does sooner. */
export type LegsOver = "legs_over";
/** The most legs a basis or a version holds. */
export const LEGS_MAX: 500 = LEGS_MAXImpl;

/** Why a leg cannot rest on what is named. A connection that says only that two things may conflict (`in_tension_with`)
 *  is a lead, and is refused as one (`leg_never`). */
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export type TargetRefused =
  | LegMalformed
  | LegKindUnknown
  | LegNever
  | TargetUnknown
  | TargetRetired
  | TargetLimited
  | ConnectionUnderived
  | AcceptanceAbsent
  | RestsOnLimited
  | CircleFound
  | NotCitableNow
  | PlaceRefused
  | ObservationWithdrawn;
/** Why a leg cited before cannot be cited anew as it stands, by a version written or taken up again or a division: what
 *  it names is gone, retired, withdrawn or no longer accepted, or the question would rest on itself. The items name
 *  each leg the call may see; for one it may not see the code is answered alone. An act made within another package's
 *  transaction, which can wait for nothing, judges an occurrence by its obligation alone (`substrate/obligations`'
 *  `obligationOf`, which answers at once). */
// canon:1zq178 — A retired object is not citable by any path
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export type LegUncitable =
  | TargetUnknown
  | TargetRetired
  | ObservationWithdrawn
  | ConnectionUnderived
  | AcceptanceAbsent
  | RestsOnLimited
  | CircleFound;
/** Why a letter or a mark cannot stand on a leg. */
export type LettersRefused = LetterWithoutReferent | HunchGraded | LetterNotOnAxis | LetterUnearned | BearingUnsaid;

/** Takes a question, what the leg rests on, whether it supports the claim or cuts against it, the letters stated,
 *  whether it is a hunch, a note or `null`, the mark of a machine's draft of the note, and whether something limited is
 *  cited knowingly; and adds the leg to the live basis, answering it with what it earned. The role is always the
 *  member's to say. The leg stands in no set of reasons, so that every reading needs it until a member groups it. An
 *  unearned leg is written, named as counting for nothing, and never refused for it. A leg on another question rests on
 *  what that question claims. What the question held as a hunch that was withdrawn and never cleared is cited again as
 *  a hunch, in either role.
 *
 *  A passage is made content first and the leg written after, so that a call stopped between them leaves a passage
 *  nobody cites. Nothing the assistant marked or read is part of the question until this act names it, and it loses
 *  nothing for who found it. Rung: reversible. */
// canon:npv4r3 — A member draws the legs for a conclusion
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:7k7bj2 — A leg attaches to the claim
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
// canon:2qck6y — A fact the AI found loses no strength for that
// canon:evbmpc — Machine-made content is part of a finding only when a member's leg cites it
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
export const citeLeg: Op<
  {
    readonly question: string;
    readonly rests: RestsAsked;
    readonly role: LegRole;
    readonly stated: LettersStated;
    readonly hunch: boolean;
    readonly note: string | null;
    readonly drafted: DraftMark | null;
    readonly limited: boolean;
  },
  QuestionWritten & { readonly leg: LegShown },
  ActRefused | QuestionDivided | TargetRefused | LettersRefused | HunchUncleared | LegHeld | LegsOver | TextMalformed,
  "authored"
> = citeLegImpl;

/** No leg of that key is in the basis named, or it is one the call may not see. */
export type LegUnknown = "leg_unknown";
/** Taking the leg out would leave a set of reasons with no supporting leg; the member groups the legs anew first. */
export type GroundLeftEmpty = "ground_left_empty";

/** Takes a question, a leg of its live basis and why, and withdraws it: it supports nothing from then on, stays in the
 *  question's history with who withdrew it and why, and stands as it was in every version that holds it. It is still
 *  told of when what it named changes. Any member who may contribute withdraws any leg. Rung: reasoned. */
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:75741y — Severing an edge discharges support, never connection
// canon:gse9ge — Retirement is refused while a live edge cites the item
export const withdrawLeg: Op<
  { readonly question: string; readonly leg: string; readonly reason: string },
  QuestionWritten,
  ActRefused | QuestionDivided | InPublishedCase | LegUnknown | GroundLeftEmpty | TextMalformed,
  "authored"
> = withdrawLegImpl;

/** Takes a question, a leg withdrawn from it, the role it is to have, whether something limited is cited knowingly, and
 *  why, and puts it back as a leg this member cites now, judged as a new one is, in no set of reasons. One withdrawn as
 *  a hunch comes back as one. Rung: reasoned. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:1zq178 — A retired object is not citable by any path
export const restoreLeg: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly role: LegRole;
    readonly limited: boolean;
    readonly reason: string;
  },
  QuestionWritten & { readonly leg: LegShown },
  ActRefused | QuestionDivided | LegUnknown | TargetRefused | LettersRefused | LegHeld | LegsOver | TextMalformed,
  "authored"
> = restoreLegImpl;

/** The leg was changed since the member read it. */
// canon:343836 — A write over a stale base is never silently applied
export type LegMoved = "leg_moved";
/** Takes a question, a leg of its live basis, the instant the leg carried when the member read it (`LegShown.at`), its
 *  role, letters, mark as a hunch and note as they are to be, with the mark of a machine's draft of the note, and why,
 *  and writes it so: how a member moves a leg to the other side, states or takes back a letter, holds an ordinary leg
 *  as a hunch, or rewords a hunch. A mark as a hunch comes off only by `clearHunch`. A leg moved to cut against the
 *  claim leaves its set of reasons. The leg is this member's from then on, and what it was stays in the history. Rung:
 *  reasoned. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export const changeLeg: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly was: string;
    readonly role: LegRole;
    readonly stated: LettersStated;
    readonly hunch: boolean;
    readonly note: string | null;
    readonly drafted: DraftMark | null;
    readonly reason: string;
  },
  QuestionWritten & { readonly leg: LegShown },
  | ActRefused
  | QuestionDivided
  | InPublishedCase
  | LegUnknown
  | LegMoved
  | LettersRefused
  | LegHeld
  | GroundLeftEmpty
  | HunchUncleared
  | TextMalformed,
  "authored"
> = changeLegImpl;
/** The question holds what the leg names as a hunch, or withdrew it as one never cleared, and it is to be one no
 *  longer: it is held as a hunch, and `clearHunch` says how it is cleared. Or a version to be concluded on has such a
 *  leg as none, being older than the hunch: another is written from it (`writeVersion`), in which it is a hunch. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export type HunchUncleared = "hunch_uncleared";

// ---- hunches ----

/** How a hunch is cleared. `evidenced`: what the leg names now shows the connection, so the mark comes off and the leg
 *  has whatever the record earns it, or no letter. `holds_without`: the claim holds with the hunch taken out of the
 *  basis; it stays on the question, listed among the hunches cleared (`QuestionShown`). */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
// canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
export type HunchCleared = "evidenced" | "holds_without";
/** The leg is not a hunch. */
export type NotAHunch = "not_a_hunch";
/** Without the hunch no supporting leg is left in the basis, or none in its set of reasons, so the claim does not hold
 *  without it. */
// canon:crekvg — Clearing a hunch means the case still holds without it
export type NeedsTheHunch = "needs_the_hunch";
/** The record earns the leg no connection to the question, so nothing shows what the hunch supposed. */
// canon:wg4kft — A hunch or bias is graded as true only when the evidence supports it through solid reasoning
export type HunchUnevidenced = "hunch_unevidenced";

/** Takes a question, how the member saw it, a hunch of its live basis, how it is cleared and why, and clears it there.
 *  A version is frozen and keeps a hunch it was written with, and what stands on that version still owes it: a member
 *  writes a version from the live basis and stands on that. A leg whose mark came off is this member's from then on.
 *  Rung: reasoned. */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export const clearHunch: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly leg: string;
    readonly how: HunchCleared;
    readonly reason: string;
  },
  QuestionJudged,
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | InPublishedCase
  | LegUnknown
  | NotAHunch
  | NeedsTheHunch
  | HunchUnevidenced
  | TextMalformed,
  "authored"
> = clearHunchImpl;

/** A hunch a basis leans on: the question that holds it, and in which version, `null` for its live basis; the leg; who
 *  holds it and since when; and their note. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:bxd3z6 — Every ungraded leg is named
export type HunchHeld = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly leg: LegKey;
  readonly by: Author;
  readonly at: Instant;
  readonly note: string | null;
};

/** A hunch that was cleared: its leg, and what that rested on; how it was cleared, by whom, when and why. */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
export type HunchClearedShown = {
  readonly leg: LegKey;
  readonly target: AsData<LegTarget>;
  readonly how: HunchCleared;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** Takes a question and a version of it, or `null` for its live basis, and answers the hunches to clear: those of that
 *  basis, and of every question it comes to rest on, each at the version read there. `whole` is `false` where a leg was
 *  withheld, could not be read, or lies beyond the depth a reading reaches, so that an empty list is no word that there
 *  is none. It is a status shown where the work is, never a notice. */
// canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
// canon:nf5j72 — Hunch debt
// canon:knbze0 — A hunch is never treated as an undetermined leg
export const hunchesToClear: Op<
  { readonly question: string; readonly version: string | null },
  { readonly hunches: readonly HunchHeld[]; readonly whole: boolean },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = hunchesToClearImpl;

// ---- sets of reasons ----

/** A set of reasons as a member asserts it: its label, the supporting legs in it, why it is enough by itself, or
 *  `null`, and the mark of a machine's draft of that. */
// canon:qawp19 — Ground
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export type GroundAsked = {
  readonly label: string;
  readonly legs: readonly string[];
  readonly statement: string | null;
  readonly drafted: DraftMark | null;
};
/** A leg is named in two sets of reasons. */
export type LegTwiceGrouped = "leg_twice_grouped";
/** The legs were grouped before, or said to be all needed, and no reason is given for changing that. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export type RegroupingUnexplained = "regrouping_unexplained";
/** Why a grouping cannot stand. */
export type GroupingRefused = LegUnknown | LegTwiceGrouped | CuttingLegInGround | GroundLabelRefused | GroundEmpty;

/** Takes a question, how the member saw it, the sets of reasons they assert are each enough by themselves, and why the
 *  grouping changes, or `null` where nobody has said yet, and writes the grouping of the live basis whole. A supporting
 *  leg in no set is needed by every one. No set at all says that every leg is needed, and is a member's word on the
 *  structure as much as any other. A set unchanged keeps who asserted it and when; every other is this member's from
 *  now. A leg they may not see stays in its set where that set is kept, and is else needed by every reading. An act
 *  that takes a leg out of its set is a grouping too, by whoever did it. It answers the strength before and after, for
 *  the structure is said before the strength is shown, and may be changed after, attributed and never blocked. Rung:
 *  reasoned. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
// canon:31aev1 — A basis carries the relationship among its legs, not only the legs
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const groupLegs: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly grounds: readonly GroundAsked[];
    readonly reason: string | null;
  },
  QuestionJudged & { readonly before: StrengthShown; readonly after: StrengthShown },
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | InPublishedCase
  | GroupingRefused
  | RegroupingUnexplained
  | TextMalformed,
  "authored"
> = groupLegsImpl;

// ---- a leg as it is read ----

/** What a leg has earned on one axis: every bound the record sets there, what each is and its letter; the weakest of
 *  them, `null` where there is none or one cannot be told; and which of the three it is. The letter stated is a bound
 *  beside the record's, by kind of leg:
 *  - a passage: on capture, what `slice/content` answers; on connection, the edge (`ConnectedThrough`);
 *  - a law, policy or standard: on capture, its held text; on connection, none;
 *  - a calculation: on capture, its inputs; on connection, none;
 *  - an occurrence of an obligation: on capture, the held text of its rule and its trigger; on connection, none;
 *  - a derived connection: on capture, none; on connection, its assertion and its weaker end;
 *  - another question, or a finding of a published case or of another team: none on either, since it takes that
 *    finding's strength, which a letter stated on connection can only lower. */
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
// canon:nvqmnn — Each step of derivation can only weaken a grade
export type Earning = {
  readonly state: "earned" | "none" | "undetermined";
  readonly letter: GradeLetter | null;
  readonly bounds: readonly Bound[];
};

/** What a passage's connection to the question was earned through: the subject; whether by a mention of it inside the
 *  passage, or by a connection of the passage's document to a document the question is about; and, for a subject that
 *  gave nothing, why: no mention is held, the mention is outside the passage, or it cannot be told. The strongest of
 *  those established counts. */
// canon:1y83f5 — A portion's connection grade is answered from the mention inside it
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
// canon:r5ex3z — Grade is improvable
export type ConnectedThrough = {
  readonly subject: Subject;
  readonly by: "mention" | "connection";
  readonly letter: GradeLetter | null;
  readonly why: "established" | "none_held" | "outside_the_passage" | "undetermined";
};

/** What has become of what a leg names, a closed list, each with what the leg then counts for. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
export type LegConditionCode =
  /** Its document is out of use, so its bounds cannot be told: it counts for nothing, but for a D stated. */
  | "out_of_use"
  /** Its document was read again otherwise: it counts as cited. */
  | "read_again"
  /** The text of its document was cleared and none is held now, as where its file was found altered: it counts as
   *  cited. */
  | "text_cleared"
  /** Its author took the observation back: it counts for nothing. */
  | "account_withdrawn"
  /** What it names was removed or expunged, or cannot be read now: a passage counts for nothing, any other is
   *  undetermined. A published edition deleted for cause is `edition_deleted`. */
  | "gone"
  /** The question it names was set aside, or was reopened since: it counts as that question's live basis does. */
  | "set_aside"
  | "reopened"
  /** The question it names stood concluded when the leg was written, and was concluded again since on another version:
   *  it counts as that version does. */
  | "concluded_anew"
  /** A newer edition was published, or the edition was withdrawn: it counts as the edition named froze it. */
  | "superseded"
  | "edition_withdrawn"
  /** An order withholds the edition, or something it says of that finding. Where what is withheld is the whole edition,
   *  its text, or that finding or its strength (`EditionStanding.withheld`), the leg is undetermined: its letters would
   *  say what the order withholds, though `slice/publication` still gives them here. Otherwise it counts as the edition
   *  froze it. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  | "edition_withheld"
  /** The edition was deleted whole: the leg is undetermined. `slice/publication` still gives the letters it froze, and
   *  they are not counted: nobody can check any more what they stood on, and a leg would go on saying what the edition
   *  may not. The question's own strength never stands in for them. */
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:q990ap — A leg on an edition since deleted is undetermined until a member cites something else
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  | "edition_deleted"
  /** The acceptance of the other team's finding is no longer in force: it is undetermined. */
  | "acceptance_ended"
  /** Another law, policy or standard took the place of the one cited, a correction of it included: it counts as
   *  cited. */
  | "norm_superseded"
  /** The obligation was revised since: it counts as its occurrence now derives, and is `gone` where none does. */
  | "obligation_revised"
  /** The obligation was withdrawn: it is undetermined. */
  | "obligation_withdrawn"
  /** The occurrence stands otherwise than when the leg was written, as one overdue that was then met: it counts as its
   *  rule and its trigger now earn. */
  | "occurrence_moved"
  /** An input of the calculation changed: it counts as computed. */
  | "stale"
  /** The connection no longer derives: it is undetermined. */
  | "underived";

/** One move of one thing under a leg, opaque: the same at every reading while no later move of that kind is known, and
 *  another after one. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export type LegMove = Branded<string, "LegMove">;

/** What has become of what a leg names since the leg was written: what; when it came about, or `null` where its owner
 *  cannot tell, when a move there and back between two readings is not known of either; and which move it was. The leg
 *  stays as it was written, and only a member's act moves it. A leg that counts for nothing or is undetermined says so
 *  in every strength, and each condition is said beside each strength that was read through it. One that would tell of
 *  something the call may not see, such as a later policy, is left out for that call. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type LegCondition = {
  readonly what: LegConditionCode;
  readonly since: Instant | null;
  readonly move: LegMove;
};

/** How the question a leg rests on read when the leg was written, here or in the version that holds it: the version its
 *  own conclusion stood on, `null` for its live basis; and its strength on each axis, by the method then in force. It
 *  is kept so that a later reading can be compared with it, and no strength is answered from it. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:xndp3h — Strength is derived, never stated
export type CitedReading = { readonly version: string | null; readonly strength: FrozenStrength };

/** A leg as it is read: its key; what it rests on; its role; its set of reasons, or `null`; whether it is a hunch; the
 *  letters stated; the author's note, with the mark of a machine's draft of it; who cited it, or changed it last, and
 *  when; what it earned on capture and connection, and whether it is a member's own account, which is testimony at D;
 *  what its connection was earned through, for a passage alone; for a leg on a finding, the strength it takes from it,
 *  with the version read, `null` where that cannot be read, and for one on a question of this team's how that question
 *  read when the leg was written, `null` for any other and for a leg older than that is kept; the bias statements
 *  recorded with it; what has become of what it names; and `wordsWider`, whether the words shown for its passage are
 *  those of a wider place, which no reader may take as the passage's own. A leg that counts for nothing is here like
 *  any other. No leg names who marked a passage, nor whose source or account is withheld. */
// canon:cz5tcg — Leg
// canon:bxd3z6 — Every ungraded leg is named
// canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export type LegShown = {
  readonly leg: LegKey;
  readonly target: AsData<LegTarget>;
  readonly role: LegRole;
  readonly ground: string | null;
  readonly hunch: boolean;
  readonly stated: LettersStated;
  readonly note: string | null;
  readonly drafted: DraftMark | null;
  readonly by: Author;
  readonly at: Instant;
  readonly capture: Earning;
  readonly connection: Earning;
  readonly testimony: boolean;
  readonly through: readonly ConnectedThrough[];
  readonly inherits: { readonly version: string | null; readonly strength: FrozenStrength } | null;
  readonly cited: CitedReading | null;
  readonly applied: readonly AppliedHere[];
  readonly conditions: readonly LegCondition[];
  readonly wordsWider: boolean;
};

/** A set of reasons as it is read, with the mark of a machine's draft of its statement. */
// canon:qawp19 — Ground
export type GroundShown = Ground & { readonly drafted: DraftMark | null };
/** A basis as it is read: its legs in order; its sets of reasons, one whose every leg is withheld left out; and whether
 *  something it rests on is withheld from the caller, which is all that is said of it. */
// canon:hkn67e — Basis
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type BasisShown = {
  readonly legs: readonly LegShown[];
  readonly grounds: readonly GroundShown[];
  readonly withheld: boolean;
};

// ---- reading strength ----

/** What a set of legs, all needed, is worth on an axis, with the leg that sets it and those that leave it undetermined;
 *  `setBy` is `null`, and `undeterminedAt` leaves the leg out, where the caller may not see it. */
// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
export type SetShown = {
  readonly state: "graded" | "unrated" | "undetermined";
  readonly letter: GradeLetter | null;
  readonly setBy: LegKey | null;
  readonly undeterminedAt: readonly LegKey[];
};

/** One leg on one axis: counted at a letter, with what lowered it and the questions and legs beneath it that set it,
 *  down to the last the caller may see; or counted for nothing, with why; or undetermined, with why. `sourceWithheld`
 *  says that it is taken from a source a case would withhold, or rests on a finding whose letter is so marked, whether or
 *  not that lowered its letter, and never whose. */
// canon:bxd3z6 — Every ungraded leg is named
// canon:e4bb4x — A leg with no earned grade is inert, and where other legs are graded does not suspend the conclusion
export type LegReadingShown = { readonly leg: LegKey; readonly role: LegRole; readonly ground: string | null } & (
  | {
      readonly state: "counted";
      readonly letter: GradeLetter;
      readonly loweredBy: readonly LoweredBy[];
      readonly beneath: readonly { readonly question: QuestionId; readonly leg: LegKey }[];
    }
  | { readonly state: "inert"; readonly why: InertWhy }
  | { readonly state: "undetermined"; readonly why: UndeterminedWhy }
) & { readonly sourceWithheld: boolean };

/** One axis: its answer; the legs every reading needs, as one set, or `null` where there are none; each set of reasons;
 *  and every leg on it, those that cut against the claim beside the answer and in no part of it. The answer alone
 *  counts what is withheld from the caller. Its parts are worked out from the legs they may see, and a part with no
 *  such leg is left out, so they may read stronger than the answer: `withheld` says why. `sourceWithheld` is
 *  `slice/basis`' mark on the answer (`FrozenStrength`). */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
export type AxisShown = SetShown & {
  readonly needed: SetShown | null;
  readonly grounds: readonly { readonly label: string; readonly reading: SetShown }[];
  readonly legs: readonly LegReadingShown[];
  readonly sourceWithheld: boolean;
};

/** Whether the sets of reasons share an origin: the answer, and for each pair that does, the kinds of thing they share;
 *  a pair is left out where the caller may see no leg of one of the two. `not_told` stands for a kind that would tell
 *  the caller of something they may not see, or of who a source or an observation's author is. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type OriginsShown = {
  readonly state: Independence["state"];
  readonly shared: readonly {
    readonly first: string;
    readonly second: string;
    readonly through: readonly (OriginKind | "not_told")[];
  }[];
};

/** What a claim is worth: the question; the version read, `null` for the live basis; the method; one answer on each
 *  axis, side by side, and no figure that joins them; how many hunches the caller may see were left out; the legs that
 *  count on no axis, of those they may see; whether the sets of reasons share an origin; whether anyone has said how
 *  the legs belong together, as whoever wrote a version did, since until then every one is taken as needed; what has
 *  become of what was read, at each leg the caller may see, here and beneath; whether it is a "what if", which is
 *  exploration and never the record's; and whether something the caller may not see is among what was read. The answer
 *  on each axis is read from everything the question rests on, whoever asks, so that two members are never given
 *  different letters for one question.
 *
 *  Whoever shows this to a member while the structure is `not_stated` first asks, for each supporting leg, whether
 *  their answer would still hold if it were wrong, and writes what they say with `groupLegs`; then the letters are
 *  shown. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:m3nb22 — A count is a disclosure
// canon:g7jjdn — Strength
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:xndp3h — Strength is derived, never stated
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type StrengthShown = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly method: GradingVersion;
  readonly axes: Readonly<Record<Axis, AxisShown>>;
  readonly hunches: number;
  readonly ungraded: readonly LegKey[];
  readonly origins: OriginsShown;
  readonly structure: "stated" | "not_stated";
  readonly conditions: readonly {
    readonly question: QuestionId;
    readonly leg: LegKey;
    readonly conditions: readonly LegCondition[];
  }[];
  readonly exploration: boolean;
  readonly withheld: boolean;
};

/** Takes a question, a version of it or `null` for the live basis, and whether to read it as a published case would,
 *  where a document from a source who may not be named counts lower unless it is shown independently to be genuine; and
 *  answers its strength. A leg on another question takes the strength of the version that question's own conclusion
 *  stands on, and of its live basis where it has none; the reading goes six questions deep, and past that is
 *  undetermined. It is worked out at each asking. */
// canon:xndp3h — Strength is derived, never stated
// canon:sj4p0p — How strength is read
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const strengthOf: Op<
  { readonly question: string; readonly version: string | null; readonly asPublished: boolean },
  StrengthShown,
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = strengthOfImpl;

/** Nobody has said yet how the legs belong together, and other sets of reasons were to be tried: that is said first,
 *  with `groupLegs`, and changed after as often as a member judges. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export type StructureUnstated = "structure_unstated";
/** Takes a question, a version or `null`, legs to leave out, and sets of reasons in place of those it has, or `null` to
 *  keep them, and answers what the strength and the shared origins would be. It is how a member sees what is left of
 *  the answer if one leg were wrong, or, once the structure is stated, what another would come to. It is exploration,
 *  says so, and is kept nowhere. */
// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export const whatIf: Op<
  {
    readonly question: string;
    readonly version: string | null;
    readonly without: readonly string[];
    readonly grounds: readonly Pick<GroundAsked, "label" | "legs">[] | null;
  },
  StrengthShown,
  ArgumentsMalformed | QuestionUnknown | VersionUnknown | StructureUnstated | GroupingRefused,
  "look"
> = whatIfImpl;

// ---- versions of the support ----

/** Where a version stands. Only the machine's begins at `suggested`; a member's own begins at `considering`. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:bce683 — A machine may only add a suggested version
export type VersionState = "suggested" | "considering" | "accepted" | "rejected";

/** The question has no version of that name, it was expunged, or the call may not see it. A version is named by its
 *  name; a suggestion no member has taken up only by its proposal's id, since its name is only proposed: another
 *  version may come to have it, and is never refused for it. */
// canon:m3nb22 — A count is a disclosure
export type VersionUnknown = "version_unknown";
/** A question has as many versions as it may (`VERSIONS_MAX`), or one more would have its document outgrow what the
 *  record holds of one; or for a suggestion, the call sees as many others not
 *  decided on. */
export type VersionsOver = "versions_over";
/** The most versions a question has; suggestions no member has taken up are not among them. */
export const VERSIONS_MAX: 200 = VERSIONS_MAXImpl;

/** A version as it is listed: its name; what this account is; its claim, or `null`; the version it was derived from,
 *  `null` where there is none or that one was expunged; who wrote it and when; its state, with who moved it there, when
 *  and why, `null` where nobody has; whether it is hidden, which is a matter of display alone; that its legs were
 *  grouped otherwise than its origin's, by whom, when and why; the mark of a machine's draft; for one the assistant
 *  suggested, its proposal, the run that made it, `null` where there is none or the caller may not learn of its
 *  project, and how a member took it up, `null` while none has; whether a leg was left behind, here or in a version it
 *  comes from, because its author might not see it, which is said to everybody alike, since the account may read
 *  stronger for it; and the digest by which a project pins it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:p99pbn — Basis version
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type VersionListed = {
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly derivedFrom: string | null;
  readonly by: Author;
  readonly at: Instant;
  readonly state: VersionState;
  readonly moved: { readonly by: Actor; readonly at: Instant; readonly reason: string | null } | null;
  readonly hidden: boolean;
  readonly regrouped: { readonly by: Actor; readonly at: Instant; readonly why: string } | null;
  readonly drafted: DraftMark | null;
  readonly suggested: {
    readonly proposal: WorkProposalId;
    readonly run: RunId | null;
    readonly uptake: Uptake<JsonValue>["uptake"] | null;
  } | null;
  readonly legLeftBehind: boolean;
  readonly digest: Sha256Hex;
};

/** Takes a question, a position (or `null`) and a limit, and answers its versions, newest first, hidden and rejected
 *  ones among them. A suggestion that names something the call may not see is left out, and so, until a member takes it
 *  up, is one made in a run over a hidden project the call may not see. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export const versionsOf: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  InquiryPage<VersionListed>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = versionsOfImpl;

/** Takes a question and the name of a version, and answers it with its basis. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export const readVersion: Op<
  { readonly question: string; readonly version: string },
  VersionListed & { readonly basis: BasisShown },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = readVersionImpl;

/** Takes a question and two of its versions, either `null` for the live basis, and answers what differs from the first
 *  to the second, with the strength of each. `withheld` says that a leg the caller may not see is in one of them. */
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export const compareVersionsOf: Op<
  { readonly question: string; readonly first: string | null; readonly second: string | null },
  {
    readonly fields: VersionDifference["fields"];
    readonly onlyFirst: readonly LegKey[];
    readonly onlySecond: readonly LegKey[];
    readonly moved: readonly LegKey[];
    readonly strength: readonly [StrengthShown, StrengthShown];
    readonly withheld: boolean;
  },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown,
  "look"
> = compareVersionsOfImpl;

/** The version holds no leg, or would hold none: an account of a claim's support has at least one. */
// canon:bs97ph — A conclusion requires a claim and at least one leg
export type VersionLegless = "version_legless";

/** Takes a question, how the member saw it, the version it is derived from, or `null` for the live basis, a name, what
 *  this account is and why it differs, its claim or `null`, the legs it takes from there, their sets of reasons, why
 *  they are grouped otherwise than there, or `null` where they are not, and the mark of a machine's draft; and writes
 *  the version, at `considering`. It is frozen from then on, and a member who would change it writes another. Each leg
 *  comes as it stands there, a hunch as a hunch, and is judged again as cited now. One on what the question holds as a
 *  hunch, or withdrew as one never cleared, is written as a hunch, a letter stated on it coming off. One taken from the
 *  machine's version becomes this member's, its role with it. A leg they may not see is not taken, and `legLeftBehind`
 *  says so. Rung: reversible, since it can be rejected and hidden. */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:jyf156 — A claim is a field of an inquiry, not an object and not a phase
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export const writeVersion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly derivedFrom: string | null;
    readonly name: string;
    readonly description: string;
    readonly claim: string | null;
    readonly legs: readonly string[];
    readonly grounds: readonly GroundAsked[];
    readonly regroupedWhy: string | null;
    readonly drafted: DraftMark | null;
  },
  QuestionJudged & { readonly version: VersionListed },
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | InPublishedCase
  | VersionUnknown
  | VersionUndecided
  | VersionNameRefused
  | VersionLegless
  | LegUncitable
  | VersionsOver
  | GroupingRefused
  | RegroupingUnexplained
  | TextMalformed,
  "authored"
> = writeVersionImpl;

/** The version is in that state already. */
export type VersionUnmoved = "version_unmoved";
/** The question's own conclusion stands on the version, which is reopened first. */
export type VersionConcludedOn = "version_concluded_on";
/** The version is a suggestion no member has decided on, and nothing is made of it until one has:
 *  `acceptSuggestedVersion` or `setAsideSuggestedVersion` decides. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type VersionUndecided = "version_undecided";
/** The version is a suggestion a member set aside, which is final. What it proposes may be proposed again. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type SuggestionSetAside = "suggestion_set_aside";

/** Takes a question, a version, the state it is to be in and why, or `null` where it is to be considered or accepted,
 *  and moves it, back and forth as often as members judge. A project that stands on it stays where it stands. One that
 *  comes back from `rejected`, or is accepted, has its legs judged again as cited now. A suggestion is decided on by
 *  its own acts first. Rung: reversible. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const moveVersion: Op<
  {
    readonly question: string;
    readonly version: string;
    readonly to: Exclude<VersionState, "suggested">;
    readonly reason: string | null;
  },
  QuestionWritten & { readonly version: VersionListed },
  | ActRefused
  | QuestionDivided
  | VersionUnknown
  | VersionUnmoved
  | VersionUndecided
  | SuggestionSetAside
  | VersionConcludedOn
  | LegUncitable
  | TextMalformed,
  "authored"
> = moveVersionImpl;

/** Takes a question, a version and whether it is hidden, and hides it from the list or shows it again. It changes
 *  nothing it says, and nothing that stands on it. Rung: reversible. */
// canon:bce683 — A machine may only add a suggested version
export const hideVersion: Op<
  { readonly question: string; readonly version: string; readonly hidden: boolean },
  QuestionWritten,
  ActRefused | QuestionDivided | VersionUnknown | VersionUnmoved,
  "authored"
> = hideVersionImpl;

// ---- versions the assistant suggests ----

/** A version as the assistant proposes it: the question; the version it is derived from, or `null`; a name; what this
 *  account is and why it differs; its claim, or `null`; and its legs, each with what it rests on, its role, a note, and
 *  whether what it names is limited where the question is not. Said by the assistant, `limited` only marks the leg for
 *  the member, who cites it knowingly by taking the version up. It groups nothing and states no letter. */
// canon:vdg7nx — A suggested version is among the kinds of proposal the machine may make
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export type VersionProposal = {
  readonly question: string;
  readonly derivedFrom: string | null;
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly legs: readonly {
    readonly rests: RestsAsked;
    readonly role: LegRole;
    readonly note: string | null;
    readonly limited: boolean;
  }[];
};

/** Takes a proposed version and holds it as a suggestion, listed among the question's versions at `suggested` and
 *  labeled the machine's, or refuses it whole. One made in a run over a hidden project is seen in that project alone
 *  until a member takes it up. It is apart from the question's document, and nothing rests on it, until a member acts.
 *  Every leg is judged as a member's is. Admitted to a member's session and to the assistant, as every op that receives
 *  work is. */
// canon:bce683 — A machine may only add a suggested version
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const suggestVersion: Op<
  Proposed<VersionProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | QuestionUnknown
  | QuestionDivided
  | VersionUnknown
  | VersionNameRefused
  | VersionLegless
  | VersionsOver
  | TargetRefused
  | LegHeld
  | LegsOver
  | TextMalformed,
  "propose"
> = suggestVersionImpl;

/** The kind of work by which a member has alternative accounts of a question looked for: what is asked is the question.
 *  Taking one up vouches for nothing: a member vouches when they conclude. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const VERSION_WORK: WorkKind<{ readonly question: string }, VersionProposal> = VERSION_WORKImpl;

/** Takes a question, and asks for accounts of its support: the request goes to the member, who may do it or hand it to
 *  the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForVersions: Op<
  { readonly question: string },
  { readonly request: string },
  ActRefused | QuestionDivided | ForeignCode,
  "authored"
> = askForVersionsImpl;

/** Answers the suggested versions no member has decided on that name nothing the call may not see. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openSuggestedVersions: Op<
  OpenProposalsAsked,
  readonly OpenProposal<VersionProposal>[],
  ArgumentsMalformed,
  "look"
> = openSuggestedVersionsImpl;

/** The suggestion is not held, was decided on already, or names something the call may not see; all alike. */
export type SuggestionUnknown = "suggestion_unknown";

/** Takes a suggested version and how it is taken up, and writes it to the question at `accepted`: as proposed, the
 *  version stays the machine's, marked so, accepted by this member; edited or in their own words, it is a version of
 *  this member's. Every leg is judged again as it now stands, and one on what the question holds as a hunch, or
 *  withdrew as one never cleared, is written as a hunch. A document limited since it was suggested is cited knowingly only
 *  where the content taken marks it so. What the machine wrote of it, its notes and its account, is marked as its draft,
 *  and stays marked wherever a member carries it on. The record keeps how it was taken up, and the version is the
 *  team's from then on, without the project its run was over. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
export const acceptSuggestedVersion: Op<
  Acceptance<VersionProposal>,
  QuestionWritten & { readonly version: VersionListed },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SuggestionUnknown
  | QuestionDivided
  | VersionUnknown
  | VersionNameRefused
  | VersionLegless
  | VersionsOver
  | TargetRefused
  | LegHeld
  | LegsOver
  | TextMalformed,
  "authored"
> = acceptSuggestedVersionImpl;

/** Takes a suggested version and why, or `null`, and sets it aside: it is listed at `rejected`, still the machine's, and
 *  is never taken up. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAsideSuggestedVersion: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown,
  "authored"
> = setAsideSuggestedVersionImpl;

// ---- narrowing, and a newer copy ----

/** The leg does not rest on a passage of a document, so it has no part to narrow or to look for elsewhere. */
export type NoPassage = "no_passage";
/** The place is not strictly inside the one the leg cites, or it cannot be told. */
// canon:k73qpv — Narrow
export type NotNarrower = "not_narrower";

/** Which basis an act on one leg writes to. In the live basis the leg is replaced, and what it was stays in the
 *  history. A version is frozen, so another is written beside it, derived from it and alike in all but that leg, by the
 *  name and description given here, at `considering`, its other legs judged again as cited now. */
// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export type LegIn =
  | { readonly in: "live" }
  | {
      readonly in: "version";
      readonly version: string;
      readonly name: string;
      readonly description: string;
    };
/** Why the version beside cannot be written. */
type LegInRefused = VersionUnknown | VersionUndecided | VersionNameRefused | VersionsOver | LegUncitable;

/** A part of a cited passage that may be the one that matters: its place; its words; and what points at it: a mention of
 *  something the question is about, or a passage the assistant or a member marked; `wordsWider`, whether those words are
 *  of a wider place than the part; and what the document's words may be used for, `null` where nothing limits it. It is
 *  worked out as it is asked for, is labeled as the machine's work, and judges nothing. */
// canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type NarrowerPart = {
  readonly place: AsData<Extent>;
  readonly words: string | null;
  readonly because: "mention" | "marked_by_assistant" | "marked_by_member";
  readonly wordsWider: boolean;
  readonly useLimit: UseLimit | null;
};
/** Takes a question, a leg and the version it is in, or `null`, and answers the parts strictly inside its passage that
 *  the record points at, at most 50, whether there are more, and whether the document's text was read, without which
 *  none can be found. */
// canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
// canon:ywz4qr — Specificity is worked for, not merely allowed
export const narrowerParts: Op<
  { readonly question: string; readonly version: string | null; readonly leg: string },
  { readonly parts: readonly NarrowerPart[]; readonly truncated: boolean; readonly textRead: boolean },
  ArgumentsMalformed | QuestionUnknown | VersionUnknown | LegUnknown | NoPassage,
  "look"
> = narrowerPartsImpl;

/** Takes a question, a leg, where it is, and a place strictly inside its passage, and narrows the leg to it. The
 *  narrower leg states no letter and has only what its own words earn; it stays in its set of reasons, and a hunch
 *  stays a hunch. Rung: reversible; no machine narrows. */
// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
// canon:k73qpv — Narrow
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
export const narrowLeg: Op<
  { readonly question: string; readonly leg: string; readonly where: LegIn; readonly place: JsonValue },
  QuestionWritten & { readonly leg: LegShown; readonly version: string | null },
  | ActRefused
  | QuestionDivided
  | LegUnknown
  | NoPassage
  | NotNarrower
  | LegInRefused
  | LegHeld
  | NotCitableNow
  | PlaceRefused
  | TextMalformed,
  "authored"
> = narrowLegImpl;

/** The document is no newer copy of the leg's own that the call may see, nor that document itself read again. */
export type NotANewerCopy = "not_a_newer_copy";
/** Nothing newer was offered for that leg, or it was answered already. */
export type NothingToKeep = "nothing_to_keep";

/** Takes a question, a leg, where it is, a newer copy of its document (or its own document, read again since), the
 *  place there, and whether something limited is cited knowingly, and moves the leg to it: the earlier citation stays
 *  readable, any letter stated comes off, the leg stays in its set of reasons, and a hunch stays a hunch. It closes the
 *  notice of that pairing. Rung: reversible; no machine adopts. */
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
// canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const adoptNewerCopy: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly where: LegIn;
    readonly document: string;
    readonly place: JsonValue | null;
    readonly limited: boolean;
  },
  QuestionWritten & { readonly leg: LegShown; readonly version: string | null },
  | ActRefused
  | QuestionDivided
  | LegUnknown
  | NoPassage
  | NotANewerCopy
  | LegInRefused
  | LegHeld
  | TargetLimited
  | NotCitableNow
  | PlaceRefused
  | TextMalformed,
  "authored"
> = adoptNewerCopyImpl;

/** Takes a question, a leg, the newer copy it was offered, and why, or `null`, and records that the leg stays on what it
 *  cites. It closes the notice of that pairing for good. Rung: reversible. */
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
export const keepCited: Op<
  {
    readonly question: string;
    readonly leg: string;
    readonly document: string;
    readonly reason: string | null;
  },
  QuestionWritten,
  ActRefused | LegUnknown | NoPassage | NothingToKeep | TextMalformed,
  "authored"
> = keepCitedImpl;

// ---- bias statements ----

/** A bias statement recorded with a leg or a claim: the statement; what it did; the project whose lens it was in force
 *  in, `null` for the team's; that lens' fingerprint; who applied it and when. Only a leg of a question limited to that
 *  project names one, so whoever reads it sees the project. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type AppliedHere = {
  readonly statement: StatementRef;
  readonly effect: AppliedStatement["effect"];
  readonly project: Id<string> | null;
  readonly fingerprint: LensFingerprint;
  readonly by: Actor;
  readonly at: Instant;
};
/** The statement is not in force in the lens the leg or the claim is read under, or that cannot be told. */
// canon:6k525y — Whether one statement is in force can be asked, and asking writes nothing
export type StatementNotInForce = "statement_not_in_force";
/** The effect is not one that kind of statement has; or it would raise a letter. */
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
export type EffectMalformed = "effect_malformed";

/** The question has no conclusion of its own that stands. */
export type NotConcluded = "not_concluded";

/** Takes a question, a leg of its live basis, or `null` for the claim of its own conclusion, a statement and what it
 *  does there, or `null` to take it off again, and records it with the leg or the conclusion. A shared question's legs
 *  are every project's, so only a statement in force for the team is recorded here; a statement of one project's lens
 *  is applied by that project to its own reading. The legs of a question limited to a project are read under that
 *  project's lens, and the claim of its own conclusion, as every question's, under the team's. Rung: reversible. */
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const applyStatement: Op<
  {
    readonly question: string;
    readonly leg: string | null;
    readonly statement: { readonly set: string; readonly statement: string };
    readonly effect: AppliedStatement["effect"] | null;
  },
  QuestionWritten & { readonly leg: LegShown | null },
  ActRefused | QuestionDivided | LegUnknown | NotConcluded | StatementNotInForce | EffectMalformed,
  "authored"
> = applyStatementImpl;

/** Takes a question, a version or `null`, and a project or `null` for the team, and answers the statements in force
 *  there that bear on what each leg rests on, with the lens' fingerprint; `null` where no lens is in force. It applies
 *  none. */
// canon:rjh0x2 — How the lens meets evaluation
export const statementsBearing: Op<
  { readonly question: string; readonly version: string | null; readonly project: string | null },
  {
    readonly fingerprint: LensFingerprint;
    readonly legs: readonly { readonly leg: LegKey; readonly bearing: readonly AsData<StatementBearing>[] }[];
  } | null,
  ArgumentsMalformed | QuestionUnknown | VersionUnknown | LensUntold,
  "look"
> = statementsBearingImpl;
/** The lens cannot be read now. */
export type LensUntold = "lens_untold";

// ---- concluding outside any project ----

/** A question's own conclusion, made outside any project: the version it stands on, with its digest; the claim adopted;
 *  what would overturn it, or that none was stated, with who accepted that and when, and the mark of a machine's draft
 *  of it; the statements applied to the claim; the lens it was made under, the team's always; who concluded it and
 *  when; whether the version still states that claim, `null` for a conclusion older than versions; and, worked out at
 *  each reading, what has become of what its legs name, of those the caller may see. It says nothing of any
 *  project's. */
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
// canon:9b0gb8 — Every work product cites the manifest in force when it was made
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type OwnConclusion = {
  readonly version: string;
  readonly digest: Sha256Hex;
  readonly claim: string;
  readonly falsifier: Falsifier;
  readonly drafted: DraftMark | null;
  readonly applied: readonly AppliedHere[];
  readonly lens: LensStamp;
  readonly by: Actor;
  readonly at: Instant;
  readonly adopted: boolean | null;
  readonly conditions: readonly { readonly leg: LegKey; readonly conditions: readonly LegCondition[] }[];
};

/** A question's own conclusion as it was made, without what has become of its legs since, for a package that is
 *  answered within its own transaction: `readQuestion` and `chainOf` say the rest. */
export type ConclusionMade = Omit<OwnConclusion, "conditions">;

/** The version is neither accepted nor the member's own. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
export type VersionNotAccepted = "version_not_accepted";
/** The version states no claim. */
// canon:bs97ph — A conclusion requires a claim and at least one leg
export type ClaimMissing = "claim_missing";
/** The question belongs to a package that concludes it by its own act, as a contradiction's does. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
export type ConcludedElsewhere = "concluded_elsewhere";
/** The conclusion would make the question longer than the record holds of one. The member says in fewer words what would
 *  overturn it, or divides the question. */
export type QuestionOver = "question_over";

/** Takes a question, how the member saw it, the version concluded on, what would overturn it, stated or said to be
 *  absent, and the mark of a machine's draft of that; and concludes the question outside any project, adopting that
 *  version's claim word for word. A version the member wrote themselves is accepted by the same act, its legs judged
 *  again as cited now. No strength, bar, hunch or project stands in the way: what is enough depends on what is to be
 *  done with it. Only a version that has as evidence what the question holds as a hunch is refused (`hunch_uncleared`),
 *  accepted before or not. It moves no project's stance, and no project's conclusion moves it. It never reverts by
 *  itself. Rung: reasoned; no machine concludes. */
// canon:pz65rc — Concluding
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
// canon:zfq540 — Claim and conclusion are never distinguished by how much evidence there is
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export const concludeQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly drafted: DraftMark | null;
  },
  QuestionJudged & { readonly conclusion: OwnConclusion },
  | ActRefused
  | QuestionDivided
  | QuestionAside
  | QuestionMoved
  | ConclusionStands
  | ConcludedElsewhere
  | VersionUnknown
  | VersionNotAccepted
  | ClaimMissing
  | VersionLegless
  | LegUncitable
  | HunchUncleared
  | FalsifierUnaccounted
  | FalsifierMalformed
  | QuestionOver
  | TextMalformed,
  "authored"
> = concludeQuestionImpl;

/** The question is open, and is no finding of a published case or was reopened since it was last published. */
export type NothingToReopen = "nothing_to_reopen";
/** Takes a question, how the member saw it and why, and returns it to work: one concluded, whose own conclusion then no
 *  longer stands; one set aside; or a finding of a published case, whose edition stays as published while the question
 *  may again be reworded, grouped and divided. It says who reopened it, when and why, and flags what rests on it. It
 *  changes no project's stance. One the machine surfaced and nobody took up is asked by the member who reopens it, so
 *  it takes too the persons they mean to name, and warns of them as `takeUpQuestion` does; of any other question it
 *  warns of nobody. Rung: reasoned. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const reopenQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly reason: string;
    readonly acknowledged: readonly string[];
  },
  QuestionJudged,
  ActRefused | QuestionDivided | QuestionMoved | NothingToReopen | PersonUnacknowledged | TextMalformed,
  "authored"
> = reopenQuestionImpl;

// ---- setting aside, and dividing ----

/** A project the member may learn of draws on the question, which is each project's own to set aside; the items name
 *  those projects. Whether a hidden project does is never said, and changes nothing. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
export type DrawnOn = "drawn_on";
/** Another question the member may see rests on it; the items name each. One they may not see is not told of: the act
 *  goes on, and that question is flagged. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type RestedOn = "rested_on";
/** The question is a finding of a published case, whether or not it was reopened since, and whatever became of the
 *  edition: what was published stays so. */
// canon:z7fmf4 — A published finding cannot be set down
export type PublishedFinding = "published_finding";
/** The question is in that state already. */
export type StateUnchanged = "state_unchanged";

/** Takes a question, how the member saw it, whether to defer or dismiss it, and why, and sets it aside for the team as
 *  a question no project draws on. It deletes nothing, and any member may reopen it. A dismissed question is cited by
 *  nothing new. Setting it aside for one project is that project's own act. Rung: reasoned. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:z7fmf4 — A published finding cannot be set down
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
export const setQuestionAside: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly to: "deferred" | "dismissed";
    readonly reason: string;
  },
  QuestionJudged,
  | ActRefused
  | QuestionDivided
  | QuestionMoved
  | StateUnchanged
  | ConclusionStands
  | DrawnOn
  | RestedOn
  | PublishedFinding
  | TextMalformed,
  "authored"
> = setQuestionAsideImpl;

/** One question to come of a division: its words, with the mark of a machine's draft of them, its subjects, and the
 *  legs of the divided question it takes. */
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
export type PartAsked = {
  readonly question: string;
  readonly drafted: DraftMark | null;
  readonly about: readonly SubjectAsked[];
  readonly legs: readonly string[];
};
/** Fewer than two questions are to come of it, or more than 20. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type PartsMiscounted = "parts_miscounted";
/** A question to come of it takes no leg. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export type PartLegless = "part_legless";
/** A live leg is given to none of them, one that cuts against the claim included. A leg the member may not see is
 *  never named: they are told of it by this code alone. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
export type LegUnplaced = "leg_unplaced";

/** Takes a question, how the member saw it, why, the persons they mean to name, and the questions it is really made of
 *  with the legs each takes, and divides it: the questions and the divided one land together or not at all. Each is
 *  open, seen by whom the divided one was, with its asker, and names it and the others; its legs come as they were
 *  cited, a hunch as a hunch, judged again as cited now, and as all needed, for how they belong together is another
 *  matter in another question. A leg may go to more than one. The divided question keeps its versions, records where
 *  every leg went, and is closed for good; a conclusion of its own stands no longer. A machine divides nothing. Rung:
 *  terminal. */
// canon:nk4zry — An inquiry can be divided into two or more
// canon:qrbnq1 — Dividing needs an authored reason, and the parent records where every leg went
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const divideQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly reason: string;
    readonly parts: readonly PartAsked[];
    readonly acknowledged: readonly string[];
  },
  QuestionJudged & { readonly parts: readonly QuestionId[] },
  | ActRefused
  | QuestionDivided
  | QuestionAside
  | QuestionMoved
  | InPublishedCase
  | RestedOn
  | PartsMiscounted
  | PartLegless
  | LegUnknown
  | LegUnplaced
  | LegUncitable
  | SubjectUnknown
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = divideQuestionImpl;

// ---- removing what may not be held ----

/** Something a question holds and shows now that no other act takes away, and so is expunged where it stands: a
 *  version, or a suggested one by its proposal's id, held or set aside; a wait, whole; why the machine surfaced the
 *  question; and, once the question is divided, its words, with those to stand in their place, a leg's note, or the
 *  statement of a set of reasons. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "version"; readonly version: string }
  | { readonly at: "wait"; readonly wait: string }
  | { readonly at: "surfaced_why" }
  | { readonly at: "words"; readonly instead: string }
  | { readonly at: "note"; readonly leg: string }
  | { readonly at: "ground"; readonly label: string };
/** The question holds nothing at a place named, or the call may not see it; the items name each. */
export type NothingThere = "nothing_there";
/** The question is not divided, so its words, notes and sets of reasons can still be changed: they are first, and this
 *  act then removes what they were. */
export type ChangedFirst = "changed_first";

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a question in any state, how the member saw it, what is to go of what it shows now, the ground and why, and
 *  removes that for good, with all that the question holds and shows no longer: every earlier state of its words, notes
 *  and reasons, a divided one's among them. It leaves a tombstone that says which act, on what ground, by whom and
 *  when.
 *
 *  A version goes whole: no read answers it, its name is not given again, and those derived from it stand unchanged and
 *  are answered as derived from none. To that end its name stays held; where the name itself may not be held, the
 *  versions derived from it are named with it, and it goes too. A project that stood on one stands on nothing it can
 *  read, and is told. Under a litigation hold the confidential ground waits, and the other three go on. No published
 *  edition changes. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeFromQuestion: Op<
  {
    readonly question: string;
    readonly seen: string;
    readonly places: readonly ExpungedPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  QuestionJudged,
  | ActRefused
  | QuestionMoved
  | NothingThere
  | ChangedFirst
  | VersionConcludedOn
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromQuestionImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the questions something
 *  was expunged from while a litigation hold covered them, or could not be asked, in order, with the ground, the member
 *  and which of the two it was, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const questionsExpungedUnderHold: (
  inquiries: Inquiries,
  after: QuestionPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: QuestionPosition;
    readonly question: QuestionId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: QuestionPosition | null;
} = questionsExpungedUnderHoldImpl;

// ---- what a question waits for ----

/** A wait's id, opaque. */
export type WaitId = Branded<string, "WaitId">;
/** Where a wait stands: before its day; from the start of that day, in the team's zone, until somebody looks; looked at
 *  since; or ended, because what was awaited came or no longer matters, or the question was concluded, set aside or
 *  divided. */
export type WaitState = "waiting" | "due" | "looked" | "ended";
/** A dated wait as whoever sees the question reads it: what is awaited, from whom, and by which local day; its state;
 *  who set it, and in which project, `null` where there is none or the caller may not learn of it; the last word on it;
 *  and the day on which the caller asked to be reminded of it, their own alone, or `null`. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export type WaitShown = {
  readonly wait: WaitId;
  readonly what: string;
  readonly from: string | null;
  readonly by: string;
  readonly state: WaitState;
  readonly setBy: Actor;
  readonly setIn: Id<string> | null;
  readonly looked: { readonly by: Actor; readonly at: Instant; readonly note: string | null } | null;
  readonly reminder: string | null;
};
/** The day is not a calendar day, `YYYY-MM-DD`, or lies in the past. */
export type DayMalformed = "day_malformed";
/** The question has no such wait. */
export type WaitUnknown = "wait_unknown";
/** The wait has ended. */
export type WaitEnded = "wait_ended";

/** Takes a question, what is awaited, from whom or `null`, the local day by which, and the project it is set in or
 *  `null`, and records the wait. The member who set it is told once, when the day comes. Rung: reversible. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const setWait: Op<
  {
    readonly question: string;
    readonly what: string;
    readonly from: string | null;
    readonly by: string;
    readonly project: string | null;
  },
  { readonly wait: WaitShown },
  ActRefused | QuestionDivided | PositionCode | DayMalformed | TextMalformed,
  "authored"
> = setWaitImpl;
/** Takes a question, a wait, what the member found, and what follows: a new day to wait until, that the wait is over,
 *  or `null` for neither; and records that they looked. Any member who may contribute answers a wait. Rung:
 *  reversible. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
export const answerWait: Op<
  {
    readonly question: string;
    readonly wait: string;
    readonly note: string | null;
    readonly then: { readonly until: string } | { readonly over: true } | null;
  },
  { readonly wait: WaitShown },
  ActRefused | WaitUnknown | WaitEnded | DayMalformed | TextMalformed,
  "authored"
> = answerWaitImpl;
/** Takes a question, a wait and the day on which the caller would be reminded of it, or `null` for no reminder. It is
 *  seen by them alone, changes nothing of the wait, and goes when the wait ends. It needs no capability. On the ground
 *  of the caller's own settings. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const remindMeOfWait: Op<
  { readonly question: string; readonly wait: string; readonly on: string | null },
  { readonly on: string | null },
  ArgumentsMalformed | NotASession | QuestionUnknown | WaitUnknown | WaitEnded | DayMalformed,
  "authored"
> = remindMeOfWaitImpl;

// ---- projects that draw on a question ----

/** What a project makes of a question, as `slice/projects` tells it: whether it draws on it; the version it stands on,
 *  by name and digest, or `null`; and its conclusion that stands, or `null`, with the claim it adopted, `null` once that
 *  claim was expunged. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export type Drawing = {
  readonly draws: boolean;
  readonly stands: { readonly version: string; readonly digest: Sha256Hex } | null;
  readonly concluded: { readonly claim: string | null; readonly by: Actor; readonly at: Instant } | null;
};
/** One change of one project's drawing: the message's own id; the project and question; a number of the project's own
 *  that rises with each change; and the drawing as it stands after it. */
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export type DrawingChanged = {
  readonly message: string;
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly order: number;
  readonly drawing: Drawing;
};
/** The call is not the scheduler's. */
export type NotTheScheduler = "not_the_scheduler";
/** Takes the handle, the context of the scheduler's own call and changes from the projects' feed, and keeps the latest
 *  of each project's drawing on each question, so that no question is read by opening projects. A change given again, or
 *  after a later one, changes nothing, and one that names a question not held is passed over. It is for
 *  `slice/projects` alone. An answer may lag a project's act, and has the same form while it does. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
export const receiveDrawings: (
  inquiries: Inquiries,
  ctx: CallContext,
  changes: readonly DrawingChanged[],
) => Outcome<true, NotTheScheduler> = receiveDrawingsImpl;

/** A project that draws on a question, as the caller may read it: the project; and what it makes of the question,
 *  `null` where they may learn of the project and not read its thinking. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export type DrawingShown = { readonly project: Id<string>; readonly drawing: Omit<Drawing, "draws"> | null };
/** Takes a question, a position (or `null`) and a limit, and answers the projects drawing on it that the caller may
 *  learn of. A project they may not learn of is left out, uncounted, and the answer is the same whether or not one
 *  draws. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:m3nb22 — A count is a disclosure
export const drawingsOf: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  InquiryPage<DrawingShown>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = drawingsOfImpl;

// ---- reading questions ----

/** How a question came to be: a member asked it; the machine surfaced it, in a run or `null`, from what and why, with
 *  the member who took it up and whether they reworded it, or `null`; it was divided from another; or another package
 *  opened it, such as the one that keeps contradictions. An instance or a question the call may not see is left out, the
 *  question divided being `null` then.
 *  The instances are the newest 200 the call may see, and `more` says that it may see others. `run` and `why` are
 *  `null` where the caller may not learn of the project the run was over, and `why` where it was expunged. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:7xjzw9 — A published child names its parent and its siblings
export type QuestionOrigin =
  | { readonly from: "member" }
  | {
      readonly from: "machine";
      readonly run: RunId | null;
      readonly instances: readonly Id<string>[];
      readonly more: boolean;
      readonly why: string | null;
      readonly takenUp: { readonly by: Actor; readonly at: Instant; readonly reworded: boolean } | null;
    }
  | { readonly from: "division"; readonly parent: QuestionId | null; readonly siblings: readonly QuestionId[] }
  | { readonly from: "package"; readonly package: PackageName; readonly of: string };

/** A question as it is listed: its id and words; its state; its origin; its asker; when it was asked or surfaced;
 *  whether it is limited to a project; what it is about; the claim of its own conclusion, or `null`; and whether it is
 *  a finding of a published case. It gives no strength, nor whether what the claim rests on changed: a read of the
 *  question does.
 *
 *  **The asker** is the member whose act asked it: who opened it, by this package or through another; for one the
 *  machine surfaced, who took it up, or, where its project was a member's own private matter, that member whoever takes
 *  it up, and `null` until then; and for one made by dividing another, the asker of that one. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
// canon:5m4str — Question
// canon:9vqw6c — Finding
export type QuestionListed = {
  readonly question: QuestionId;
  readonly words: string;
  readonly state: QuestionState;
  readonly origin: QuestionOrigin;
  readonly askedBy: Actor | null;
  readonly at: Instant;
  readonly limited: boolean;
  readonly about: readonly Subject[];
  readonly claim: string | null;
  readonly published: boolean;
};

/** A question as its page reads it: what a list shows; how it stands (`seen`); the project it was asked in, `null`
 *  where there is none or the caller may not learn of it; the requirement it asks about, `null` likewise; the mark of a
 *  machine's draft on its words; its live basis; whether anyone has said how its legs belong together, and who did
 *  last; its own conclusion; why it was set aside, by whom and when, `by` being `null` where the system deferred it;
 *  the questions it was divided into; its waits; the documents captured for it that somebody set aside, whose asker may
 *  restore them; the editions it is published in, each with whether it was since deleted; the hunches it holds; and
 *  those that were cleared, newest first. A hunch on what the caller may not see is in neither list. */
// canon:vcecev — Question
// canon:b2jv60 — Inquiry
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
export type QuestionShown = QuestionListed & {
  readonly seen: Seen;
  readonly askedIn: Id<string> | null;
  readonly requirement: { readonly norm: Id<"STD">; readonly portion: string | null } | null;
  readonly drafted: DraftMark | null;
  readonly basis: BasisShown;
  readonly structure: { readonly by: Actor; readonly at: Instant } | null;
  readonly conclusion: OwnConclusion | null;
  readonly aside: { readonly by: Actor | null; readonly at: Instant; readonly reason: string } | null;
  readonly dividedInto: readonly QuestionId[];
  readonly waits: readonly WaitShown[];
  readonly documentsAside: readonly AsideAct[];
  readonly publishedIn: readonly {
    readonly case: Id<"CASE">;
    readonly edition: number;
    readonly deleted: boolean;
  }[];
  readonly hunches: readonly LegKey[];
  readonly hunchesCleared: readonly HunchClearedShown[];
};

/** Takes a question, and answers it. */
// canon:vcecev — Question
export const readQuestion: Op<
  { readonly question: string },
  QuestionShown,
  ArgumentsMalformed | QuestionUnknown,
  "look"
> = readQuestionImpl;

/** Takes states or `null` for any, a subject or `null`, a project or `null`, with whether what is asked for is the
 *  questions it draws on or those asked in it, a position (or `null`) and a limit, and answers the questions that meet
 *  all of it, newest first. A project whose thinking the call may not read answers as one that draws on none and in
 *  which none was asked. */
// canon:ceh9dm — A question the viewer may not see is withheld whole from the list
export const questions: Op<
  {
    readonly states: readonly QuestionState[] | null;
    readonly about: SubjectAsked | null;
    readonly project: { readonly project: string; readonly how: "draws" | "asked_in" } | null;
    readonly after: string | null;
    readonly limit: number;
  },
  InquiryPage<QuestionListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = questionsImpl;

/** One act in a question's history: what was done; by whom, `null` for the system; when; why, `null` where the act asks
 *  for no reason; and the leg, the version, the earlier words, the wait or the document it concerns, each `null` where
 *  it concerns none. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
export type QuestionAct = {
  readonly did:
    | "asked"
    | "surfaced"
    | "taken_up"
    | "reworded"
    | "subjects_tied"
    | "made_team_question"
    | "leg_cited"
    | "leg_changed"
    | "leg_withdrawn"
    | "leg_restored"
    | "leg_narrowed"
    | "newer_copy_adopted"
    | "cited_copy_kept"
    | "statement_applied"
    | "hunch_cleared"
    | "legs_grouped"
    | "version_written"
    | "suggestion_taken_up"
    | "suggestion_set_aside"
    | "version_moved"
    | "version_hidden"
    | "concluded"
    | "reopened"
    | "set_aside"
    | "divided"
    | "wait_set"
    | "wait_answered"
    | "document_set_aside"
    | "document_restored"
    | "expunged";
  readonly by: Actor | null;
  readonly at: Instant;
  readonly reason: string | null;
  readonly leg: LegKey | null;
  readonly version: string | null;
  readonly words: string | null;
  readonly wait: WaitId | null;
  readonly document: Id<string> | null;
};
/** Takes a question, a position (or `null`) and a limit, and answers what was done to it, newest first. An act on a
 *  leg, a suggestion or a document the call may not see is left out. A reminder is no act on the question. No act names
 *  the project it was done from. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const questionHistory: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  InquiryPage<QuestionAct>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = questionHistoryImpl;

/** A question's leg that rests on something asked about: the question; the version, `null` for its live basis; the leg;
 *  and whether it still counts as resting there, which one withdrawn, or in a version that is not accepted, does not. */
// canon:75741y — Severing an edge discharges support, never connection
export type RestingLeg = {
  readonly question: QuestionId;
  readonly version: string | null;
  readonly leg: LegKey;
  readonly role: LegRole;
  readonly live: boolean;
};
/** Takes the id of anything a leg may rest on, a position (or `null`) and a limit, and answers the legs that rest on it,
 *  or on any passage of it. A question the call may not see is left out, and so is a leg on what it may not see. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const restingOn: Op<
  { readonly on: string; readonly after: string | null; readonly limit: number },
  InquiryPage<RestingLeg>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = restingOnImpl;

/** The fields a search may ask of a question: its `state`; who it is `asked_by`; when it was `asked`; whether it is
 *  `surfaced` by the machine; whether it has a `claim`; how many `legs` it has that the call may see; and its strength on
 *  `capture` and on `connection`, a letter, `unrated` or `undetermined`, as it stood when last worked out, which says so
 *  and which no reading of strength answers from. The text searched is its words, and the claims and descriptions of its
 *  versions, never a note. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:xndp3h — Strength is derived, never stated
export const INQUIRY_FIND_FIELDS: readonly FindField[] = INQUIRY_FIND_FIELDSImpl;

// ---- what members are told ----

/** What an item about a surfaced question says: that the machine raised it, and that nobody has judged it. */
export type SurfacedCode = "surfaced" | "unjudged";
/** What an item about a cited passage says: that a newer copy of its document, or a new reading of it, no longer holds
 *  it, holds it changed, or cannot be told to hold it, as where its document's text was cleared (`text_cleared`); and
 *  how that was worked out. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export type CitationMovedCode =
  "changed" | "not_found" | "undetermined" | "newer_copy" | "read_again" | "text_cleared" | "by_comparison";
/** What an item about a wait says: that its day has come, or that it is the reminder the member asked for. */
export type WaitDueCode = "due" | "reminder";

/** The kinds of item inquiry puts before members, for the composition root to bind to the catalog. Each is seen only by
 *  who may see the question and all it names.
 *
 *  A Noticed item for each question the machine surfaced, one for all its instances, to all who see it, until a member
 *  takes it up or sets it aside, or it is deferred. A project may set it aside. It offers `takeUpQuestion`, or where
 *  that would open it to the team `takeUpForTeam`, and `setQuestionAside`.
 *
 *  A Noticed item for each pairing of a leg and a newer copy of its document, or its own document's new reading, that
 *  leaves the passage changed, not found or undetermined, to one member, once: who cited it, or, for a leg of a version
 *  taken up as the machine proposed it, who took that up; where they have left the team, the question's asker; and
 *  where the asker has too, every member who sees the question. While the passage stands, nothing is said. Its doors
 *  are `adoptNewerCopy` and `keepCited`. Where its own document's text was cleared the passage is undetermined, and only
 *  `keepCited` is offered; the first reading after is a new pairing, and takes the place of that notice. A leg is of the live basis or of a version neither rejected nor hidden. A
 *  published case is not told of here.
 *
 *  A To-do for each wait whose day has come, to the member who set it alone, once; it leaves by `answerWait`. One for
 *  each reminder, to the member who asked for it alone, once; it leaves by `remindMeOfWait`, with a new day or none, or
 *  with the wait. */
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export const INQUIRY_ITEMS: readonly [ItemKind<SurfacedCode>, ItemKind<CitationMovedCode>, ItemKind<WaitDueCode>] =
  INQUIRY_ITEMSImpl;

/** Takes a question, a leg and the version it is in, or `null`, and answers each notice of a newer copy still open for
 *  it, with how the passage stands there, worked out afresh, or `null` where the two cannot be compared now, as while the
 *  document cited is held out of use. A version hidden or rejected has none open. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export const newerCopiesNoticed: Op<
  { readonly question: string; readonly version: string | null; readonly leg: string },
  readonly { readonly document: Id<string>; readonly survives: Survival | null }[],
  ArgumentsMalformed | NotASession | QuestionUnknown | VersionUnknown | LegUnknown | NoPassage,
  "look"
> = newerCopiesNoticedImpl;

// ---- for the packages above ----

/** A question as another package is given it: its id, words, state and origin; its own conclusion as it was made; what
 *  it is about; and the projects it is limited to that the call sees, or `null`. */
export type Question = {
  readonly id: QuestionId;
  readonly words: string;
  readonly state: QuestionState;
  readonly origin: QuestionOrigin;
  readonly about: readonly Subject[];
  readonly conclusion: ConclusionMade | null;
  readonly limitedTo: readonly Id<string>[] | null;
};
/** Takes the handle, the call's context and an id from outside, and returns the question, or refuses. */
export const questionOf: (inquiries: Inquiries, ctx: CallContext, id: unknown) => Outcome<Question, QuestionUnknown> =
  questionOfImpl;

/** A version as a project that would stand on it is given it: its state; who wrote it; its claim; how many legs it has
 *  that the call may see, and whether any is withheld from it; whether a leg was left behind (`VersionListed`); and the
 *  digest that pins it, by which a project knows that what it stands on is what it read. */
// canon:m3nb22 — A count is a disclosure
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export type VersionStanding = {
  readonly state: VersionState;
  readonly by: Author;
  readonly claim: string | null;
  readonly legs: number;
  readonly withheld: boolean;
  readonly legLeftBehind: boolean;
  readonly digest: Sha256Hex;
};
/** Takes the handle, the call's context, a question and the name of a version, and returns it, or refuses. A suggestion
 *  no member has decided on is answered, and is nothing to stand on. */
export const versionStanding: (
  inquiries: Inquiries,
  ctx: CallContext,
  question: Id<string>,
  version: string,
) => Outcome<VersionStanding, QuestionUnknown | VersionUnknown> = versionStandingImpl;

/** An account of a question as a package that watches it is given it: the version's name and digest, both `null` for
 *  the live basis; whether it is hidden from the list, a matter of display alone; its claim, `null` where it states
 *  none and for the live basis; who wrote it, and when, which for the live basis is the newest act on it that
 *  `questionHistory` answers this call, or the question's opening where that is none; and its legs in order, each
 *  with what it rests on, its role, whether it is a hunch, how a question it rests on read when it was written
 *  (`LegShown.cited`), and whether the call may see what it names. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type BasisHeld = {
  readonly version: string | null;
  readonly digest: Sha256Hex | null;
  readonly hidden: boolean;
  readonly claim: string | null;
  readonly by: Author;
  readonly at: Instant;
  readonly legs: readonly {
    readonly leg: LegKey;
    readonly target: LegTarget;
    readonly role: LegRole;
    readonly hunch: boolean;
    readonly cited: CitedReading | null;
    readonly seen: boolean;
  }[];
};
/** Takes the handle, the call's context, a question, a position (or `null`) and a limit, and returns its live basis and
 *  then every accepted version, oldest first, for the packages that look for what moved under a finding or for claims
 *  that disagree; or refuses. Every leg is there, and whoever answers a caller from this leaves out each one not
 *  `seen`, as with `chainOf`. A question divided is answered like any other. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const basesHeld: (
  inquiries: Inquiries,
  ctx: CallContext,
  question: Id<string>,
  after: string | null,
  limit: number,
) => Outcome<InquiryPage<BasisHeld>, QuestionUnknown | PositionMalformed> = basesHeldImpl;

/** Takes the handle, the open transaction of the package that acts, in the meaning scope, or `null` where the act is in
 *  another, the context of a member's own act, a question and one of its versions the member wrote, and accepts the
 *  version as that member's act, its legs judged again as cited now, so that one act of theirs both accepts and
 *  concludes; or refuses. One already accepted stays so. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
export const acceptOwnVersion: (
  inquiries: Inquiries,
  tx: Transaction | null,
  ctx: CallContext,
  question: Id<string>,
  version: string,
) => Outcome<
  VersionStanding,
  | QuestionUnknown
  | QuestionDivided
  | VersionUnknown
  | VersionNotAccepted
  | LegUncitable
  | NotASession
  | CapabilityMissing,
  OffendingItems
> = acceptOwnVersionImpl;

/** What a reading of a finding's strength is asked for: the question, and its version, `null` for the live basis; the
 *  version each question beneath is read at, where the asker's own choice differs from the question's own conclusion,
 *  as a project's stances do; for whom, since only for the public can an unnamed source lower a letter; and the level
 *  at which a passage's author or attester is credited, by the passage in its document, for a case being prepared. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export type ChainAsked = {
  readonly question: Id<string>;
  readonly version: string | null;
  readonly stands: ReadonlyMap<Id<string>, string>;
  readonly audience: Audience;
  readonly credits: readonly { readonly piece: PieceNamed; readonly level: CreditLevel }[];
};
/** One finding of a chain, resolved: the question and the version read; its legs in the order of its facts, with what
 *  has become of what each names; its sets of reasons; whether they share an origin, by kind and never by what is
 *  shared; and, for one made by dividing another, that one and the others. `seen` says whether the call may see the
 *  question, or what the leg names; a set of reasons is seen where a leg in it is. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:7xjzw9 — A published child names its parent and its siblings
export type FindingResolved = {
  readonly question: QuestionId;
  readonly words: string;
  readonly version: string | null;
  readonly claim: string | null;
  readonly seen: boolean;
  readonly legs: readonly {
    readonly leg: LegKey;
    readonly target: LegTarget;
    readonly by: Author;
    readonly seen: boolean;
    readonly conditions: readonly LegCondition[];
  }[];
  readonly grounds: readonly GroundShown[];
  readonly origins: OriginsShown;
  readonly dividedFrom: { readonly parent: QuestionId; readonly siblings: readonly QuestionId[] } | null;
};
/** A chain: the facts of the finding asked for and of every one it comes to rest on, by the question's id, ready for
 *  `gradeFinding`; each finding resolved, by the same key; the hunches it leans on, each with whether the call may see
 *  it; whether everything it rests on could be read (`whole`); and whether the call may see all of it (`seen`). */
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
export type Chain = {
  readonly facts: ChainFacts;
  readonly findings: ReadonlyMap<string, FindingResolved>;
  readonly hunches: readonly (HunchHeld & { readonly seen: boolean })[];
  readonly whole: boolean;
  readonly seen: boolean;
};
/** Takes the handle, the call's context and what is asked, and returns the chain, each fact read from its owner as
 *  things stand. It is the one place a leg's facts are resolved: `strengthOf` grades what this returns, and a project's
 *  reading under its own lens, a case being prepared and a determination do the same. It is given everything the
 *  question rests on, whatever the call may see, and says of each part whether the call may see it: whoever answers a
 *  caller from it leaves out every part not `seen`, by the rules `StrengthShown` states, and asks no owner again. No
 *  origin it compared is in the answer. */
// canon:xndp3h — Strength is derived, never stated
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
export const chainOf: (
  inquiries: Inquiries,
  ctx: CallContext,
  asked: ChainAsked,
) => Promise<Outcome<Chain, QuestionUnknown | VersionUnknown>> = chainOfImpl;

/** Takes the handle, the call's context, a text and subjects, and returns what `personsNamed` answers, for the packages
 *  whose own words may name a person: an objective, a hypothesis, a note. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const personsNamedIn: (
  inquiries: Inquiries,
  ctx: CallContext,
  text: string,
  subjects: readonly SubjectAsked[],
) => Promise<{ readonly persons: readonly PersonNamed[]; readonly truncated: boolean }> = personsNamedInImpl;

/** Takes the handle and a question, and returns every project that draws on it, hidden ones included, with what each
 *  last told of its drawing (`receiveDrawings`), and since when it has drawn on it without a break, as this copy heard:
 *  one that stopped and draws again does so since then. Internal: it applies no sight, and serves to address what is told to
 *  each project's own members and to find where two projects' conclusions differ. Whoever holds it shows neither a
 *  project, nor what it concluded, nor their number to anybody who may not read them. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
export const projectsDrawing: (
  inquiries: Inquiries,
  question: Id<string>,
) => readonly {
  readonly project: Id<string>;
  readonly drawing: Omit<Drawing, "draws">;
  readonly since: Instant;
}[] = projectsDrawingImpl;

/** A position in the feed of what changed on questions. Positions only increase. */
export type QuestionPosition = Branded<number, "QuestionPosition">;
/** Something that changed on a question which what stands on it, in another scope, must hear of: its words; its state;
 *  its own conclusion; its live basis; its subjects, by which every passage earns its connection; a version's state; or
 *  that a version was expunged, which names none where the name went too, so that whoever stands on a version of the
 *  question reads it again. What a project makes of it is never here, since whoever is told that the question
 *  changed would be told of a hidden project (`drawingsMovedAfter`). */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:m3nb22 — A count is a disclosure
export type QuestionChanged = {
  readonly position: QuestionPosition;
  readonly question: QuestionId;
  readonly what: "words" | "state" | "conclusion" | "basis" | "subjects" | "version" | "version_expunged";
  readonly version: string | null;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the changes since, in
 *  order. Internal: it applies no sight. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const questionsChangedAfter: (
  inquiries: Inquiries,
  after: QuestionPosition | null,
  limit: number,
) => { readonly changes: readonly QuestionChanged[]; readonly next: QuestionPosition | null } =
  questionsChangedAfterImpl;

/** A position in the feed of what projects make of questions. Positions only increase. */
export type DrawingPosition = Branded<number, "DrawingPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the questions of which
 *  some project came to make something else since, in order, and never which project (`projectsDrawing`). Internal: it
 *  applies no sight, and serves to find where two projects' conclusions differ. Whoever holds it tells nobody that a
 *  question is in it. */
// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
// canon:m3nb22 — A count is a disclosure
export const drawingsMovedAfter: (
  inquiries: Inquiries,
  after: DrawingPosition | null,
  limit: number,
) => {
  readonly changes: readonly {
    readonly position: DrawingPosition;
    readonly question: QuestionId;
    readonly at: Instant;
  }[];
  readonly next: DrawingPosition | null;
} = drawingsMovedAfterImpl;

// ---- the record's flag on a question ----

/** A question's flag as it stood when it was read, opaque: another event under it makes another. */
// canon:343836 — A write over a stale base is never silently applied
export type FlagStamp = Branded<string, "FlagStamp">;
/** One event that set the record's flag on a question, or came while it stood: its cause and what it happened to, as
 *  `kernel/record` keeps them; when; for a move of an edition this team published, which edition and what became of it,
 *  and `null` for any other; the legs it reaches the question through, each with its version, one whose grade was read
 *  through the thing among them; and whether the call may see what it happened to. A move of an edition reaches the
 *  legs on that edition alone, and one superseded those on every edition before the new one. No leg is given where none
 *  is reached: every leg on the case names another edition, or none rests on the thing any longer. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export type FlagEvent = CascadeEvent & {
  readonly at: Instant;
  readonly edition: {
    readonly at: EditionRef;
    readonly became: "superseded" | "withdrawn" | "deleted" | "withheld";
  } | null;
  readonly through: readonly Omit<RestingLeg, "question">[];
  readonly seen: boolean;
};
/** A question's flag: its stamp, and every event under it, oldest first. */
export type QuestionFlag = { readonly stamp: FlagStamp; readonly events: readonly FlagEvent[] };
/** Takes the handle, the call's context and a question, and returns the record's flag on it, `null` where none stands,
 *  or refuses. It is for `slice/understanding` alone, which says what each event means for the finding and leaves out
 *  for its own caller every one not `seen`. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const flagOf: (
  inquiries: Inquiries,
  ctx: CallContext,
  question: Id<string>,
) => Outcome<QuestionFlag | null, QuestionUnknown> = flagOfImpl;
/** The question carries no flag any longer, or another event came under it since it was read. */
// canon:343836 — A write over a stale base is never silently applied
export type FlagMoved = "flag_moved";
/** Takes the handle, the open transaction of `slice/understanding`, for which alone it is, the context of a member's
 *  own act, a question, the stamp of the flag they answered whole, and that package's id of their re-evaluation, and
 *  clears the flag by recording the re-evaluation; or refuses. The record's note is that id and never the member's
 *  words, so that they are held, and expunged, in one place. It changes nothing else of the question, and what a member
 *  saw of it (`Seen`) still stands. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const settleFlag: (
  inquiries: Inquiries,
  tx: Transaction,
  ctx: CallContext,
  question: Id<string>,
  stamp: string,
  reevaluation: string,
) => Outcome<true, QuestionUnknown | FlagMoved | NotASession | CapabilityMissing> = settleFlagImpl;

// ---- questions another package opens ----

/** A package's hold on the questions it opens and concludes by its own acts. Held by that package alone. */
export type QuestionOpener = Branded<object, "QuestionOpener">;
/** That package has its hold already. */
export type OpenerBound = "opener_bound";
/** Takes the handle and a package's name, and returns its hold, or refuses. Called by the composition root, at startup,
 *  for each package of the meaning scope that turns something of its own into a question. */
export const bindQuestionOpener: (inquiries: Inquiries, owner: PackageName) => Outcome<QuestionOpener, OpenerBound> =
  bindQuestionOpenerImpl;

/** A leg a question is to be opened with: what it rests on, a passage among them already marked; what the member says
 *  it does to the claim; a note, or `null`, with the mark of a machine's draft of it; and whether something limited is
 *  cited knowingly. It states no letter and is no hunch. */
// canon:npv4r3 — A member draws the legs for a conclusion
export type LegOpened = {
  readonly target: LegTarget;
  readonly role: LegRole;
  readonly note: string | null;
  readonly drafted: DraftMark | null;
  readonly limited: boolean;
};
/** Legs judged fit to open a question with, opaque. */
export type LegsReady = Branded<object, "LegsReady">;
/** Takes a package's hold, the context of a member's own act, the project the question is to be asked in, or `null`,
 *  and its legs in order, and judges each as `citeLeg` would, answering them ready for `openFor` in the same call; or
 *  refuses, the items naming each leg refused by its place from 0. Legs given to `openFor` for another project, by
 *  another package's hold or in another call are a defect, and throw. It writes nothing. It is asked before the package
 *  opens its transaction, since some of what a leg may rest on is read only by waiting for it. */
// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export const readyLegs: (
  opener: QuestionOpener,
  ctx: CallContext,
  project: Id<string> | null,
  legs: readonly LegOpened[],
) => Promise<
  Outcome<
    LegsReady,
    TargetRefused | LegHeld | LegsOver | TextMalformed | PositionCode | NotASession | CapabilityMissing,
    OffendingItems
  >
> = readyLegsImpl;

/** A question another package opens: its words, with the mark of a machine's draft of them, or `null`; the project it
 *  is asked in, or `null`; its subjects; the persons in no public role the member means to name; the package's own name
 *  for what it is about, by which it is found again; whether the machine raises it, to stand at `surfaced`, from what;
 *  the legs it opens with, made ready for the same project, or `null` for none, as for every question the machine
 *  raises; and whether only the package concludes it. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export type OpenedFor = {
  readonly words: string;
  readonly drafted: DraftMark | null;
  readonly project: Id<string> | null;
  readonly about: readonly Subject[];
  readonly acknowledged: readonly string[];
  readonly of: string;
  readonly surfaced: SurfacedFrom | null;
  readonly legs: LegsReady | null;
  readonly concludesItself: boolean;
};
/** Takes a package's hold, its open transaction in the meaning scope, its call's context and the question, and opens
 *  it, or returns the one already opened for the same `of` that the call may see, adding its instances; or refuses. A
 *  question a member's act opens is opened as `openQuestion` opens one, and warns as it does, its legs landing with it,
 *  cited by that member in no set of reasons, or refused where what one names moved since it was made ready, was taken
 *  out of use or was limited to projects with nobody having said so knowingly; one the machine raises is surfaced as
 *  `surfaceQuestion` does. One already opened keeps the legs it has and is given none. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:3k3wbp — A requirement can become a question, one question per requirement
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export const openFor: (
  opener: QuestionOpener,
  tx: Transaction,
  ctx: CallContext,
  asked: OpenedFor,
) => Outcome<
  { readonly question: QuestionId; readonly already: boolean },
  | PositionCode
  | TextMalformed
  | SubjectUnknown
  | PersonUnacknowledged
  | InstanceUnknown
  | LegUncitable
  | NotCitableNow
  | TargetLimited
  | NotASession
  | CapabilityMissing,
  OffendingItems
> = openForImpl;
/** Takes a package's hold, its open transaction, the context of a member's own act, a question it opened to conclude
 *  itself, and what `concludeQuestion` is given; and concludes it as that act does, so that what the package records of
 *  the conclusion lands with it, answering the conclusion and how the question now stands. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
export const concludeFor: (
  opener: QuestionOpener,
  tx: Transaction,
  ctx: CallContext,
  asked: {
    readonly question: Id<string>;
    readonly seen: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly drafted: DraftMark | null;
  },
) => Outcome<
  { readonly seen: Seen; readonly conclusion: ConclusionMade },
  | QuestionUnknown
  | QuestionDivided
  | QuestionAside
  | QuestionMoved
  | ConclusionStands
  | ConcludedElsewhere
  | VersionUnknown
  | VersionNotAccepted
  | ClaimMissing
  | VersionLegless
  | LegUncitable
  | HunchUncleared
  | FalsifierUnaccounted
  | FalsifierMalformed
  | QuestionOver
  | TextMalformed
  | NotASession
  | CapabilityMissing,
  OffendingItems
> = concludeForImpl;

// ---- the slots, and the readers others ask for ----

/** Answers what work over a question serves now, for the order of work alone: no answer here tells it. */
export type WorkOrder = (question: QuestionId) => Serves;
/** A reader of what work serves is already registered. */
export type WorkOrderRegistered = "work_order_registered";
/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, no question serves either, and what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerWorkOrder: (inquiries: Inquiries, order: WorkOrder) => Outcome<true, WorkOrderRegistered> =
  registerWorkOrderImpl;

/** Another team's finding as this team accepted it: whether its acceptance is in force; since when it stands so, `null`
 *  where that cannot be told; the strength its edition froze; and its claim. */
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type AcceptedFinding = {
  readonly inForce: boolean;
  readonly since: Instant | null;
  readonly strength: FrozenStrength;
  readonly claim: string;
};
/** Answers an accepted finding by the other team's id, edition and finding, or `null` where none was accepted or it
 *  cannot be told. */
export type AcceptedFindingReader = (
  target: Extract<LegTarget, { readonly kind: "imported_finding" }>,
) => AcceptedFinding | null;
/** A reader of accepted findings is already registered. */
export type AcceptedFindingsRegistered = "accepted_findings_registered";
/** Takes the handle and the reader the package that keeps other teams' work offers (`slice/import`), and registers it;
 *  there is one. Until it is, no such leg is cited (`acceptance_absent`), and one already held is undetermined. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export const registerAcceptedFindings: (
  inquiries: Inquiries,
  reader: AcceptedFindingReader,
) => Outcome<true, AcceptedFindingsRegistered> = registerAcceptedFindingsImpl;

/** Takes the handle, and returns the reader `slice/content` asks whether a leg cites a passage (`registerCited`): of the
 *  legs of live bases and of versions not rejected, on questions the call may see. */
// canon:m3nb22 — A count is a disclosure
export const citedReader: (inquiries: Inquiries) => CitedReader = citedReaderImpl;
/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the questions seen by somebody outside those projects that a member tied to one
 *  of them, by which their passages earn a connection. A leg is an edge of the record, which reads it for itself; what
 *  the machine only suggested rests on nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (inquiries: Inquiries) => RestingReader = restingReaderImpl;
/** Takes the handle, and returns the reader `intake/interpretation` asks for a question's words (`registerPurposeWords`),
 *  which answers `null` for a project: the composition root joins it with `slice/projects`'. */
export const purposeWordsReader: (inquiries: Inquiries) => PurposeWordsReader = purposeWordsReaderImpl;
/** Takes the handle, and returns the check `kernel/credentials` asks before a run over a question
 *  (`registerQuestionCheck`): whether the member may see it, and it is not limited to a project. A run over a question
 *  consults no project, so work on a limited one is a run over its project. For a run that explores it answers too in
 *  the context of a member who is away, or in the scheduler's where the team is the run's principal. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:388sqf — A run's context kind must match the item it names
// canon:74htc9 — Starting a run over a question never depends on a project the member cannot see
export const questionCheck: (inquiries: Inquiries) => QuestionCheck = questionCheckImpl;
