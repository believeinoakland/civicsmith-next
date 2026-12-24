// The contract of `slice/understanding`: what a member judges from. A hunch is held here as a hypothesis, beside what
// bears for and against it. When something a finding rests on moves, the findings it reaches are named, and a member
// records that they looked again. What the team is trying to achieve is kept as aspirations and goals, with what
// pursuing them taught. What the system noticed and nobody asked for arrives here as a proposal, which a member adopts,
// makes a question, defers or sets aside. A member's private notes are here too.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion. A leg marked as a hunch,
// and its clearing, are `slice/inquiry`'s, as is the notice that a cited passage has a newer copy. A conflict and its
// two sides are `slice/contradiction`'s. An objective, its condition, its progress and its gaps are `slice/projects`',
// as is a note shared with a project. It lives in the meaning scope.
//
// What is held on a question is seen by whoever sees the question. What was made in a hidden project, or for one, is
// seen only by whoever sees that project's thinking, for as long as it is hidden. Whatever names something the call may
// not see is left out whole. In every item that takes a context, what the call may not see answers exactly as what does
// not exist, and is in no list and no count. A private note is its author's alone.

import type { Capturing, RestingReader } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  HiddenReader,
  JoinedReader,
  NotAnAdministrator,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectAbsent,
  ProjectFence,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { DimensionHold, FindField, Grade, SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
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
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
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
import type { Axis, FrozenStrength, LegRole, LegTarget } from "@civicsmith/slice-basis";
import type { Serves } from "@civicsmith/slice-bias";
import type { Contents, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { CandidateId, Contradictions } from "@civicsmith/slice-contradiction";
import type { Docket, FilingId } from "@civicsmith/slice-docket";
import type { Importing } from "@civicsmith/slice-import";
import type {
  FlagEvent,
  Inquiries,
  LegKey,
  PersonUnacknowledged,
  QuestionDivided,
  QuestionId,
  QuestionOpener,
  QuestionUnknown,
  SubjectAsked,
  SubjectUnknown,
} from "@civicsmith/slice-inquiry";
import type { EditionRef, Publication } from "@civicsmith/slice-publication";
import type { Steps } from "@civicsmith/slice-steps";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { ProgressionKey, Time } from "@civicsmith/substrate-time";
import { adoptedInto as adoptedIntoImpl } from "./src/deciding.ts";
import {
  askForHypotheses as askForHypothesesImpl,
  askOfNoticed as askOfNoticedImpl,
  aspirations as aspirationsImpl,
  closeGoal as closeGoalImpl,
  contacts as contactsImpl,
  decideNoticed as decideNoticedImpl,
  declareAspiration as declareAspirationImpl,
  declareGoal as declareGoalImpl,
  deleteNote as deleteNoteImpl,
  departFromAspiration as departFromAspirationImpl,
  expungeWords as expungeWordsImpl,
  goals as goalsImpl,
  HYPOTHESIS_WORK as HYPOTHESIS_WORKImpl,
  holdHypothesis as holdHypothesisImpl,
  hypotheses as hypothesesImpl,
  judgeContact as judgeContactImpl,
  linkObjective as linkObjectiveImpl,
  noteBecame as noteBecameImpl,
  notes as notesImpl,
  noticedDecisions as noticedDecisionsImpl,
  noticedFindings as noticedFindingsImpl,
  openHypothesisProposals as openHypothesisProposalsImpl,
  proposeHypothesis as proposeHypothesisImpl,
  pursuit as pursuitImpl,
  reachedFrom as reachedFromImpl,
  readAspiration as readAspirationImpl,
  readGoal as readGoalImpl,
  readHypothesis as readHypothesisImpl,
  readHypothesisProposal as readHypothesisProposalImpl,
  readNoticed as readNoticedImpl,
  recordDeadEnd as recordDeadEndImpl,
  recordReevaluation as recordReevaluationImpl,
  reevaluationOf as reevaluationOfImpl,
  reevaluations as reevaluationsImpl,
  retireAspiration as retireAspirationImpl,
  reviseAspiration as reviseAspirationImpl,
  reviseGoal as reviseGoalImpl,
  reviseHypothesis as reviseHypothesisImpl,
  reviseNote as reviseNoteImpl,
  sayBearing as sayBearingImpl,
  setHypothesisAside as setHypothesisAsideImpl,
  surfaceNoticed as surfaceNoticedImpl,
  takeUpHypothesisForTeam as takeUpHypothesisForTeamImpl,
  takeUpHypothesis as takeUpHypothesisImpl,
  UNDERSTANDING_PACKAGE as UNDERSTANDING_PACKAGEImpl,
  weighSideBySide as weighSideBySideImpl,
  withdrawHypothesis as withdrawHypothesisImpl,
  wordsKept as wordsKeptImpl,
  writeNote as writeNoteImpl,
} from "./src/declare.ts";
import { HYPOTHESIS_FIND_FIELDS as HYPOTHESIS_FIND_FIELDSImpl } from "./src/dimension.ts";
import { understandingExpungedUnderHold as understandingExpungedUnderHoldImpl } from "./src/expunge.ts";
import { understandingChangedAfter as understandingChangedAfterImpl } from "./src/feeds.ts";
import { goalOf as goalOfImpl } from "./src/goals.ts";
import { hypothesisOf as hypothesisOfImpl } from "./src/hypotheses.ts";
import {
  ASPIRATION_ID as ASPIRATION_IDImpl,
  GOAL_ID as GOAL_IDImpl,
  HYPOTHESIS_ID as HYPOTHESIS_IDImpl,
  isHypothesis as isHypothesisImpl,
} from "./src/ids.ts";
import { UNDERSTANDING_ITEMS as UNDERSTANDING_ITEMSImpl } from "./src/items.ts";
import {
  ABOUT_MAX as ABOUT_MAXImpl,
  AIMS_MAX as AIMS_MAXImpl,
  FALSE_ALARMS_MAX as FALSE_ALARMS_MAXImpl,
  SIDE_BY_SIDE_MAX as SIDE_BY_SIDE_MAXImpl,
  TEXT_MAX as TEXT_MAXImpl,
  UNDERSTANDING_PAGE_MAX as UNDERSTANDING_PAGE_MAXImpl,
  UNJUDGED_DAYS as UNJUDGED_DAYSImpl,
} from "./src/limits.ts";
import { noteToShare as noteToShareImpl } from "./src/notes.ts";
import {
  UNDERSTANDING_READINGS as UNDERSTANDING_READINGSImpl,
  UNDERSTANDING_REBUILD as UNDERSTANDING_REBUILDImpl,
} from "./src/readings.ts";
import { causesOn as causesOnImpl } from "./src/reevaluating.ts";
import { restingReader as restingReaderImpl } from "./src/resting.ts";
import { servesMine as servesMineImpl, workServes as workServesImpl } from "./src/serving.ts";
import {
  registerFalseAlarms as registerFalseAlarmsImpl,
  registerNoticedSource as registerNoticedSourceImpl,
  registerOpenGaps as registerOpenGapsImpl,
  registerPursuitSource as registerPursuitSourceImpl,
  startUnderstanding as startUnderstandingImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Everything here is rows and no bundle, only ever added to, but for private notes. A purge of a
 *  question clears what is held on it, and a purge of a project what was decided or declared in it; a hypothesis held
 *  in a project that was purged is seen by nobody from then on, and `understanding-orphans` removes it. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const UNDERSTANDING_PACKAGE: PackageDeclaration<MeaningScope> = UNDERSTANDING_PACKAGEImpl;
/** What this package's rows name, for an export. Hypotheses, bearings, re-evaluations, aspirations, goals and
 *  decisions are exported, a hidden project's marked with it. Private notes, proposals not yet taken up, and the run
 *  a proposal came from never are. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const UNDERSTANDING_READINGS: OwnerReadings = UNDERSTANDING_READINGSImpl;

/** What is done over this package's tables once a team's copy is put back: nothing, since how far each feed was read
 *  never leaves, so that `understanding-moves` works its own tables out again from the start of each. */
export const UNDERSTANDING_REBUILD: OwnerRebuild = UNDERSTANDING_REBUILDImpl;

/** A hypothesis' id kind: prefix `HYP`, opaque, so that no gap tells of one held in a hidden project. It is
 *  registered with the record as a kind of row. It is no kind a leg may name, and every package that keeps facts
 *  refuses it by its form (`isHypothesis`). */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export const HYPOTHESIS_ID: IdKind<"HYP"> = HYPOTHESIS_IDImpl;
/** A hypothesis' id. */
export type HypothesisId = Id<"HYP">;
/** An aspiration's id kind: prefix `ASP`, opaque, registered with the record as a kind of row. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ASPIRATION_ID: IdKind<"ASP"> = ASPIRATION_IDImpl;
/** An aspiration's id. */
export type AspirationId = Id<"ASP">;
/** A goal's id kind: prefix `GOAL`, opaque, registered with the record as a kind of row. */
// canon:dcw5xt — An id carries no count and is never issued again
export const GOAL_ID: IdKind<"GOAL"> = GOAL_IDImpl;
/** A goal's id. */
export type GoalId = Id<"GOAL">;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Understanding = Branded<object, "Understanding">;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler, work, bound
 *  with `HYPOTHESIS_WORK`, items, bound with `UNDERSTANDING_ITEMS`, and the registry of dimensions; its hold on the
 *  questions it opens; the handles of the packages it reads; authority's readers, with whether a project is hidden; the
 *  kinds of lawful demand; the team's zone, in which a day asked of a search is read, `null` where none is stated; a
 *  context that sees the whole record, under which nothing is written and what is read is shown to nobody who may not
 *  see it; the clock and the randomness. What the substrate noticed is read through its ops. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type UnderstandingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly dimension: DimensionHold;
  readonly opener: QuestionOpener;
  readonly inquiries: Inquiries;
  readonly contradictions: Contradictions;
  readonly steps: Steps;
  readonly publication: Publication;
  readonly docket: Docket;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly organisations: Organisations;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly zone: () => string | null;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with the record the resolvers of its three kinds of row; registers its
 *  dimension, its producer of items and its consumers; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, which then registers `isHypothesis` with each package that keeps
 *  facts, and gives `workServes` to each that orders work.
 *
 *  Every op that looks admits a member's session and the assistant, but for `notes`, which a session alone may call.
 *  Every authored op admits a session of a member who holds contribute, but for those on a member's own notes and own
 *  aspirations, which any member's session may call. The two that propose are said below. None admits a caller with
 *  no credential.
 *
 *  **Dimension.** Its record type is a hypothesis, answered to a search by `HYPOTHESIS_FIND_FIELDS`. Its one
 *  relationship kind is a hunch: a hypothesis that stands and joins two things joins them for a walk made in its
 *  question, by a call that may see it, with no grade; a passage stands for its document. In any other walk it
 *  answers none, and a path through one is a lead.
 *
 *  **Consumers.** Each takes a bounded batch a firing, keeps its own position, writes what it found before it moves
 *  that position, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first, then
 *  by what the work serves. None asks an outside host or an AI, so none costs a team more than the reading of its own
 *  rows.
 *  - `understanding-moves` reads the feeds of what a finding may rest on, and keeps which findings each move reaches
 *    and when, for the item that tells of it. Whether a cause stands is worked out at each reading, and never taken
 *    from here. Where something under a published finding moved, it reads that finding's strength again.
 *  - `understanding-orphans` removes what was held in a project since purged, and what a document expunged left here.
 *
 *  **A document expunged** (`intake/capture`'s `documentsGone`): `understanding-orphans` removes, on its ground and in
 *  the name of the member who expunged it, the words of every hypothesis, bearing and proposal that names the document
 *  or a passage of it, of every re-evaluation of a cause it was the target of, and of every decision on something
 *  noticed that rests on it, with what the finding said, since any may repeat it; leaving a tombstone for each. A
 *  proposal still open closes, as `expungeWords` has it. From the moment the document is gone nobody is answered any
 *  of those words. Where it was confidential and a litigation hold stands by then, the removal waits for the hold's
 *  release. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export const startUnderstanding: (
  start: UnderstandingStart,
) => Outcome<
  Understanding,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startUnderstandingImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const UNDERSTANDING_PAGE_MAX: 200 = UNDERSTANDING_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. It says nothing of what it passed over. In every list here told by date, newest or oldest
 *  first, what has no date comes before all that has one, in an order that is the same at every reading. */
// canon:m3nb22 — A count is a disclosure
export type UnderstandingPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** A text is blank, longer than its bound, or not one the record can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** The longest texts, in characters: what a hypothesis, an aspiration or a goal says; why, and any other note a
 *  member adds to an act; and a private note. */
export const TEXT_MAX: { readonly statement: 4000; readonly reason: 2000; readonly note: 100000 } = TEXT_MAXImpl;

/** The id of one act, opaque. Every text a member wrote here, but for a private note, was written by an act, and is
 *  named by it. */
export type ActId = Branded<string, "ActId">;
/** Something a member wrote: the act that wrote it; the words, `null` once they are expunged; and the mark of a
 *  machine's draft of them, or `null`. The words are the member's either way. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Written = { readonly act: ActId; readonly words: string | null; readonly drafted: DraftMark | null };
/** A text as an act is given it: the words, and the mark of a machine's draft of them, or `null`. An act of several
 *  texts is given a mark for each. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };
/** What the act replaces has changed since the member read it (`was`). Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type Moved = "moved";

/** What a refusal of a member's own act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing;

/** Something a hypothesis is about, or that bears on one: a thing the record holds, by its id; or a passage. */
export type Matter = { readonly record: Id<string> } | { readonly piece: PieceNamed };
/** A thing named as an op is given it, unchecked. */
export type MatterAsked = { readonly record: string } | { readonly piece: PieceAsked };
/** A thing named is not held, or the call may not see it, which are not told apart; or it is itself a hypothesis, a
 *  conflict, an aspiration or a goal, none of which another is about. The items name each. */
export type MatterUnknown = "matter_unknown";

// ---- hypotheses ----

/** What a member supposes: that one thing led to another; that two are the same; that two are connected; that
 *  something, such as money, went from one to the other; or anything else, such as that money went to somebody, from
 *  whom is not known. */
export type HypothesisKind = "cause" | "identity" | "relation" | "flow" | "other";
/** The two things a hypothesis joins, in order: what led to what, or from where to where. For an identity or a
 *  relation the order says nothing. */
// canon:3ms3r3 — While open, a hunch links the evidence it joins
export type Joined<M> = { readonly from: M; readonly to: M };
/** The most other things one hypothesis is about. */
export const ABOUT_MAX: 50 = ABOUT_MAXImpl;

/** Where a hypothesis stands: it is held; or it was withdrawn, and stays readable as that. */
export type HypothesisState = "held" | "withdrawn";

/** A hypothesis as it is read: that it is one, which every surface says; the question it is held in; who holds it;
 *  what kind it is and what it says; the two things it joins, or `null`; what else it is about; where it stands; when
 *  it was first held and last changed; where it came from the system, the proposal it was, by which
 *  `readHypothesisProposal` says how it was worked out, and how it was taken up, or `null`; what noticed
 *  finding it was held from, `null` for none and for one the call may not see alike; and the project it is kept to
 *  because that is hidden now, or `null`. It has no grade, no strength and no likelihood, and none is ever worked out
 *  for it. */
// canon:d5tz2f — Hypothesis
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:4jb800 — A member's hypothesized cause is a labeled hypothesis, and reaches publication only as an evidenced cause
export type Hypothesis = {
  readonly hypothesis: HypothesisId;
  readonly is: "hypothesis";
  readonly question: QuestionId;
  readonly by: Actor;
  readonly kind: HypothesisKind;
  readonly statement: Written;
  readonly joins: Joined<Matter> | null;
  readonly about: readonly Matter[];
  readonly state: HypothesisState;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly fromSystem: { readonly proposal: WorkProposalId; readonly taken: Uptake<never>["uptake"] } | null;
  readonly fromFinding: NoticedKey | null;
  readonly keptTo: Id<string> | null;
};

/** No hypothesis has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type HypothesisUnknown = "hypothesis_unknown";
/** The kind is any but `other`, which joins two different things, and two were not given. */
export type EndsMissing = "ends_missing";
/** More things are named than `ABOUT_MAX`. */
export type AboutOver = "about_over";

/** What a member states of a hypothesis: its kind and words; the two things it joins, or `null`; what else it is
 *  about; and the persons in no public role they mean to name. */
export type HypothesisSaid = {
  readonly kind: HypothesisKind;
  readonly statement: Wording;
  readonly joins: Joined<MatterAsked> | null;
  readonly about: readonly MatterAsked[];
  readonly acknowledged: readonly string[];
};

/** Takes a question; the project the member is working in, or `null`; what they suppose; and the noticed finding
 *  they hold it from, or `null`; and holds it as theirs. It needs no evidence and asks for none. Only those who see
 *  everything it names, or named in any earlier form, see it. While the project named is hidden, only those who see
 *  its thinking see the hypothesis, whoever sees the question; naming one needs the member to have joined it. A
 *  supposed cause is a hypothesis like any other: it writes no relation between events, and reaches a published case
 *  only as evidence shows it. Rung: reversible. */
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
// canon:0d4fj5 — Only a member holds a hypothesis
// canon:zmem1h — Reasoning is free and the gate is at the act
// canon:4jb800 — A member's hypothesized cause is a labeled hypothesis, and reaches publication only as an evidenced cause
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export const holdHypothesis: Op<
  HypothesisSaid & {
    readonly question: string;
    readonly project: string | null;
    readonly fromFinding: string | null;
  },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | PositionCode
  | QuestionUnknown
  | QuestionDivided
  | NoticedUnknown
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = holdHypothesisImpl;

/** The hypothesis is another member's. A member who thinks otherwise holds one of their own. */
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
export type NotTheHolder = "not_the_holder";
/** The hypothesis was withdrawn. One like it is held anew. */
export type HypothesisWithdrawn = "hypothesis_withdrawn";

/** Takes a hypothesis the member holds, what they suppose now, why, and the act that wrote the words they read; and
 *  appends the revision, the earlier ones staying in its history. What was said to bear on it stays, each marked as
 *  said before the change. A revision that drops what somebody may not see does not open it to them: one like it is
 *  held anew. Rung: reversible. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const reviseHypothesis: Op<
  HypothesisSaid & {
    readonly hypothesis: string;
    readonly reason: Wording;
    readonly was: string;
  },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | HypothesisUnknown
  | NotTheHolder
  | HypothesisWithdrawn
  | Moved
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = reviseHypothesisImpl;
/** Takes a hypothesis and why, and withdraws it: it stays readable, joins nothing any more, and says who withdrew it.
 *  It is its holder's act; once the holder has left the team, that of any contributing member who sees it. Rung:
 *  reversible. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const withdrawHypothesis: Op<
  { readonly hypothesis: string; readonly reason: Wording },
  { readonly hypothesis: Hypothesis },
  ActRefused | HypothesisUnknown | NotTheHolder | HypothesisWithdrawn | TextMalformed,
  "authored"
> = withdrawHypothesisImpl;

/** Takes a question, whether those withdrawn are asked for too, a position (or `null`) and a limit, and answers the
 *  hypotheses members hold in it, the oldest first. The system's are never among them (`openHypothesisProposals`). */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:0d4fj5 — Only a member holds a hypothesis
export const hypotheses: Op<
  { readonly question: string; readonly withdrawn: boolean; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Hypothesis>,
  ArgumentsMalformed | QuestionUnknown | PositionMalformed,
  "look"
> = hypothesesImpl;
/** One thing done on a hypothesis: which; by whom; when; why, which for its first holding is why it was opened to the
 *  team (`takeUpHypothesisForTeam`), or `null`; and what it said from then on, `null` where the act changed none of
 *  it. */
export type HypothesisAct = {
  readonly did: "held" | "revised" | "withdrawn";
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly said: {
    readonly kind: HypothesisKind;
    readonly statement: Written;
    readonly joins: Joined<Matter> | null;
    readonly about: readonly Matter[];
  } | null;
};
/** Takes a hypothesis, a position (or `null`) and a limit, and answers it with all that was done on it, newest
 *  first, to its first holding. None is ever left out, since whoever sees a hypothesis sees everything any form of
 *  it named. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const readHypothesis: Op<
  { readonly hypothesis: string; readonly after: string | null; readonly limit: number },
  { readonly hypothesis: Hypothesis; readonly history: UnderstandingPage<HypothesisAct> },
  ArgumentsMalformed | HypothesisUnknown | PositionMalformed,
  "look"
> = readHypothesisImpl;

/** The fields a search may ask of a hypothesis: its `kind`; its `state`; who it is `held_by`; when it was `held`; and
 *  the `question` it is held in. The text searched is what it says. Every answer says that it is a hypothesis. */
// canon:3ms3r3 — While open, a hunch links the evidence it joins
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const HYPOTHESIS_FIND_FIELDS: readonly FindField[] = HYPOTHESIS_FIND_FIELDSImpl;

// ---- what bears for and against ----

/** How something bears on a hypothesis, in a member's judgment: it speaks for it; against it; or it would be there
 *  either way, and so tells nothing between this one and another. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
export type Bears = "for" | "against" | "neither";
/** What is weighed: a leg of the question the hypothesis is held in; or something the record holds that is no leg. */
export type Weighed = { readonly leg: LegKey } | Matter;
/** What is weighed, named as an op is given it, unchecked. */
export type WeighedAsked = { readonly leg: string } | MatterAsked;
/** One member's judgment of how one thing bears on one hypothesis: what bears; how; who said so, when and why, `null`
 *  where they gave no reason; and whether the hypothesis was revised since. */
export type Bearing = {
  readonly hypothesis: HypothesisId;
  readonly weighed: Weighed;
  readonly bears: Bears;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly beforeRevision: boolean;
};
/** The question holds no such leg, or the call may not see it; the items name it. */
export type LegUnknown = "leg_unknown";
/** Takes a hypothesis that is held, what bears on it, how, or `null` to take the member's own judgment back, and
 *  why, or `null`; and records it as theirs, in place of what they said of the same pair before, which stays in the
 *  record (`wordsKept`). Each member's stands beside the others'. It is no leg, gives nothing a role and moves no
 *  strength. Rung: reversible. */
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
// canon:7016j9 — Six forms present a contradiction, one per purpose
export const sayBearing: Op<
  {
    readonly hypothesis: string;
    readonly weighed: WeighedAsked;
    readonly bears: Bears | null;
    readonly why: Wording | null;
  },
  { readonly bearing: Bearing | null },
  ActRefused | HypothesisUnknown | HypothesisWithdrawn | LegUnknown | MatterUnknown | TextMalformed,
  "authored"
> = sayBearingImpl;
/** The most hypotheses set side by side at once. */
export const SIDE_BY_SIDE_MAX: 20 = SIDE_BY_SIDE_MAXImpl;
/** More hypotheses are named than `SIDE_BY_SIDE_MAX`, or fewer than one. */
export type SideBySideMiscounted = "side_by_side_miscounted";
/** Takes hypotheses of one question, a position (or `null`) and a limit, and answers them side by side: the
 *  hypotheses, and for each thing weighed, a row: the thing; for a leg its role in the question; and every judgment
 *  of how it bears on each. Every leg of the question's live basis has a row, judged or not, so that what nobody
 *  weighed is seen. It gives no sum, no rank and no likeliest: which holds is for a member to conclude, on the
 *  evidence.
 *
 *  The legs come first, in the order they were cited, then the rest in the order first weighed; within a row, the
 *  judgments go by the hypotheses as they were named, then the oldest first. Nothing else moves a row or a judgment:
 *  not what a leg does to the question, nor how anything was judged to bear, nor that nobody weighed it. */
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
export const weighSideBySide: Op<
  {
    readonly question: string;
    readonly hypotheses: readonly string[];
    readonly after: string | null;
    readonly limit: number;
  },
  { readonly hypotheses: readonly Hypothesis[] } & UnderstandingPage<{
    readonly weighed: Weighed;
    readonly role: LegRole | null;
    readonly bearings: readonly Bearing[];
  }>,
  ArgumentsMalformed | QuestionUnknown | HypothesisUnknown | SideBySideMiscounted | PositionMalformed,
  "look"
> = weighSideBySideImpl;

// ---- the system's own hypotheses ----

/** What is proposed as a hypothesis: the question; the project a member proposes it from, which they have joined, or
 *  `null`; what it supposes; how it was worked out, in the proposer's words; and each thing it was worked out from,
 *  with what that contributes. The assistant names no project, since its run says it, and one it names is refused as
 *  malformed. It has no place for how likely, important or suspicious anything is. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
export type HypothesisProposal = {
  readonly question: string;
  readonly project: string | null;
  readonly kind: HypothesisKind;
  readonly statement: string;
  readonly joins: Joined<MatterAsked> | null;
  readonly about: readonly MatterAsked[];
  readonly how: string;
  readonly from: readonly { readonly matter: MatterAsked; readonly contributes: string }[];
};
/** The largest share of false alarms an AI may have been measured at for its hypotheses to be held. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export const FALSE_ALARMS_MAX: "0.20" = FALSE_ALARMS_MAXImpl;
/** Answers the share of false alarms measured for the AI of a run at proposing hypotheses, as an exact decimal, or
 *  `null` where it was not measured or cannot be told. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type FalseAlarmReader = (run: RunId) => string | null;
/** A reader of what was measured is already registered. */
export type FalseAlarmsRegistered = "false_alarms_registered";
/** Takes the handle and the reader the package that runs the assistant offers (`slice/assistant`), and registers it;
 *  there is one. Until it is, no hypothesis of the assistant's is held. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const registerFalseAlarms: (
  understanding: Understanding,
  reader: FalseAlarmReader,
) => Outcome<true, FalseAlarmsRegistered> = registerFalseAlarmsImpl;
/** The AI of the run was not measured at this, or was above `FALSE_ALARMS_MAX`, or the assistant calls outside any run,
 *  so that it cannot be told. Nothing is held. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type Unmeasured = "unmeasured";

/** Takes a proposal and holds it apart, as the system's where the assistant sent it, and as a member's where one did
 *  in their own session. It is nobody's hypothesis, joins nothing and is in no walk, until a member takes it up. One
 *  made in a run over a hidden project, or by a member from one, is kept to that project: while it is hidden, only
 *  those who see its thinking see the proposal, and only `takeUpHypothesisForTeam` opens it. Admitted to a member's
 *  session and to the assistant. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeHypothesis: Op<
  Proposed<HypothesisProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | PositionCode
  | QuestionUnknown
  | QuestionDivided
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | TextMalformed
  | Unmeasured,
  "propose"
> = proposeHypothesisImpl;
/** The kind of work by which hypotheses on a question are asked for. Taking one up vouches for nothing. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const HYPOTHESIS_WORK: WorkKind<{ readonly question: string }, HypothesisProposal> = HYPOTHESIS_WORKImpl;
/** Takes a question, and asks what might explain what it holds: the request goes to the member, who may do it or hand
 *  it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForHypotheses: Op<
  { readonly question: string },
  { readonly request: string },
  ActRefused | QuestionUnknown | QuestionDivided | ForeignCode,
  "authored"
> = askForHypothesesImpl;
/** A proposed hypothesis as it is shown, under a heading of its own: as it was proposed; for the assistant's, the share
 *  of false alarms measured when it was held, `null` for a member's; and the project it is kept to because that is
 *  hidden now, or `null`. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type HypothesisProposed = OpenProposal<HypothesisProposal> & {
  readonly falseAlarms: string | null;
  readonly keptTo: Id<string> | null;
};
/** Takes a question, or `null` for any, and what is asked of open proposals, and answers those no member has decided
 *  on. One that names anything the call may not see is left out. One the team sees that was taken up for a hidden
 *  project is still open to whoever may not see that project's thinking, who may take it up or set it aside themselves:
 *  that it was decided on would tell of the project. */
// canon:m3nb22 — A count is a disclosure
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export const openHypothesisProposals: Op<
  OpenProposalsAsked & { readonly question: string | null },
  readonly HypothesisProposed[],
  ArgumentsMalformed | QuestionUnknown,
  "look"
> = openHypothesisProposalsImpl;
/** The proposal is not held, or names something the call may not see; or, to an act, was decided on already, as far as
 *  the call may see; all alike. */
export type ProposalUnknown = "proposal_unknown";
/** What became of a proposal: taken up, how, as which hypothesis, by whom and when; or set aside. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type ProposalDecided =
  | {
      readonly did: "taken_up";
      readonly taken: Uptake<never>["uptake"];
      readonly hypothesis: HypothesisId;
      readonly by: Actor;
      readonly at: Instant;
    }
  | { readonly did: "set_aside"; readonly aside: ProposalSetAside };
/** Takes a proposal, open or decided on, and answers it as it was proposed, with how it was worked out, from what and
 *  what each part contributed, `null` once its words were expunged; and what was decided of it, of what the call may
 *  see, the oldest first: none while it is open, as it is to a call that may not see the hypothesis it was taken up as;
 *  and more than one only where it was taken up so too. */
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const readHypothesisProposal: Op<
  { readonly proposal: string },
  { readonly proposed: HypothesisProposed | null; readonly decided: readonly ProposalDecided[] },
  ArgumentsMalformed | ProposalUnknown,
  "look"
> = readHypothesisProposalImpl;
/** What a member states in place of a proposal's words, edited or their own: its kind and words; the two things it
 *  joins, or `null`; and what else it is about. The question stays the proposal's, as does how it was worked out. */
export type HypothesisTaken = {
  readonly kind: HypothesisKind;
  readonly statement: string;
  readonly joins: Joined<MatterAsked> | null;
  readonly about: readonly MatterAsked[];
};
/** The proposal is kept to a hidden project, and another, or none, is named: taking it up would show it outside the
 *  project. `takeUpHypothesisForTeam` does that. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type ProposalKept = "proposal_kept";
/** The proposal is kept to no project, so there is nothing to open: `takeUpHypothesis` takes it up. */
export type ProposalNotKept = "proposal_not_kept";
/** Takes a proposal, how it is taken up, the project the member is working in, or `null`, and the persons in no
 *  public role they mean to name; and holds it as the member's own, as `holdHypothesis` does, noted as having come
 *  from the system where it did. Rung: reversible. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const takeUpHypothesis: Op<
  Acceptance<HypothesisTaken> & { readonly project: string | null; readonly acknowledged: readonly string[] },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | PositionCode
  | ProposalUnknown
  | ProposalKept
  | QuestionDivided
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = takeUpHypothesisImpl;
/** Takes a proposal kept to a hidden project, how it is taken up, why, and the persons in no public role the member
 *  means to name; and holds it as the member's own, seen by whoever sees the question and everything it names, and
 *  saying nothing of the project. Who may see the proposal may. Rung: reasoned; it can never be undone. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export const takeUpHypothesisForTeam: Op<
  Acceptance<HypothesisTaken> & { readonly reason: Wording; readonly acknowledged: readonly string[] },
  { readonly hypothesis: Hypothesis },
  | ActRefused
  | ProposalUnknown
  | ProposalNotKept
  | QuestionDivided
  | EndsMissing
  | MatterUnknown
  | AboutOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = takeUpHypothesisForTeamImpl;
/** Takes a proposal and why, or `null`, and sets it aside for good. It is kept, with the reason
 *  (`readHypothesisProposal`). Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setHypothesisAside: Op<SettingAside, ProposalSetAside, ActRefused | ProposalUnknown, "authored"> =
  setHypothesisAsideImpl;

// ---- a member's private notes ----

/** A private note's name, unique among its author's own and of no kind the record knows, so that nothing can cite it.
 *  It tells nothing of how many notes anybody keeps. */
// canon:m3nb22 — A count is a disclosure
export type NoteId = Branded<string, "NoteId">;
/** A private note: its name; its text as it stands; when it was written and last changed; and what its author made
 *  from it, by id, each with when. */
export type Note = {
  readonly note: NoteId;
  readonly text: string;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly became: readonly { readonly made: Id<string>; readonly at: Instant }[];
};
/** The caller keeps no note of that name; another member's answers alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type NoteUnknown = "note_unknown";
/** Takes a text, and keeps it as a note that only its author ever reads: no other member, no administrator, no
 *  assistant and no export; and, once they have left, nobody. It is never cited, published, counted or searched. It
 *  does not say whether the member kept one before, since a deleted one leaves no sign: that a member was told once what
 *  a court can reach, where the team chose so, is for whoever tells them to keep, before they write. Rung: reversible. */
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const writeNote: Op<
  { readonly text: string },
  { readonly note: Note },
  ArgumentsMalformed | NotASession | TextMalformed,
  "authored"
> = writeNoteImpl;
/** Takes one of the caller's notes, its new text and the instant of the change they read, and replaces the text. The
 *  earlier text is kept nowhere. Rung: reversible. */
export const reviseNote: Op<
  { readonly note: string; readonly text: string; readonly was: string },
  { readonly note: Note },
  ArgumentsMalformed | NotASession | NoteUnknown | Moved | TextMalformed,
  "authored"
> = reviseNoteImpl;
/** Takes one of the caller's notes and removes it for good, leaving no sign that it was kept. What was made from it
 *  stays. Rung: terminal. */
export const deleteNote: Op<
  { readonly note: string },
  { readonly deleted: true },
  ArgumentsMalformed | NotASession | NoteUnknown,
  "authored"
> = deleteNoteImpl;
/** What is said to have been made is not held, or the call may not see it. */
export type MadeUnknown = "made_unknown";
/** Takes one of the caller's notes and something they made from it by its owner's own act (an observation, a
 *  hypothesis, a question), and keeps on the note that they did. The thing made says nothing of a note. Rung:
 *  reversible. */
export const noteBecame: Op<
  { readonly note: string; readonly made: string },
  { readonly note: Note },
  ArgumentsMalformed | NotASession | NoteUnknown | MadeUnknown,
  "authored"
> = noteBecameImpl;
/** Takes a position (or `null`) and a limit, and answers the caller's own notes, newest first. */
export const notes: Op<
  { readonly after: string | null; readonly limit: number },
  UnderstandingPage<Note>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = notesImpl;
/** Takes the handle, the context of the author's own session and a note, and returns its text as it stands, or
 *  refuses. It is for `slice/projects`, which copies a note into a project at its author's act; the copy is the
 *  project's, and what becomes of it is that package's. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const noteToShare: (
  understanding: Understanding,
  ctx: CallContext,
  note: unknown,
) => Outcome<{ readonly text: string }, NoteUnknown> = noteToShareImpl;

// ---- what a finding rests on has moved ----

/** The id of a cause, opaque: the same move of the same thing under the same question has the same id at every
 *  reading, and a later move has another. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export type CauseId = Branded<string, "CauseId">;

/** Why a finding is to be looked at again: what became of something it rests on, or of itself, a closed list. What a
 *  newer copy of a cited document, or a new reading of it, changes is no cause here: `slice/inquiry` tells whoever
 *  cited it, and says it of the leg. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type Cause = {
  readonly cause: CauseId;
  /** The legs through which it is reached, each with the version it is in, `null` for the live basis; none where the
   *  cause is about the finding itself. */
  readonly through: readonly { readonly leg: LegKey; readonly version: string | null; readonly role: LegRole }[];
  /** What moved, or `null` where the cause is about the finding itself. */
  readonly target: AsData<LegTarget> | null;
  /** When it moved, or `null` where its owner cannot tell. */
  readonly since: Instant | null;
} & (
  | {
      readonly why: /** The question it rests on was deferred or dismissed. */
        | "set_aside"
        /** That question was reopened. */
        | "reopened"
        /** That question was concluded again, on another account. */
        | "concluded_anew"
        /** The document was taken out of use. */
        | "out_of_use"
        /** What was cited was removed or expunged. */
        | "gone"
        /** The member whose account it was took it back. */
        | "account_withdrawn"
        /** Its publisher, or the record, said something new of the source, or who the source is became firmer. */
        | "source_moved"
        /** A note on what was cited was answered with a change of substance. */
        | "annotated"
        /** An event it rests on is now placed at another time. */
        | "date_moved"
        /** A participant of such an event was resolved to somebody else. */
        | "participant_corrected"
        /** Another law, policy or standard took the place of the one cited, as a correction of it does too. */
        | "norm_superseded"
        /** The obligation was revised since. */
        | "obligation_revised"
        /** The obligation was withdrawn. */
        | "obligation_withdrawn"
        /** The occurrence of the obligation stands otherwise than when it was cited, as one overdue that was then met. */
        | "occurrence_moved"
        /** An input of the calculation changed. */
        | "calculation_stale"
        /** The connection no longer derives. */
        | "underived"
        /** The acceptance of another team's finding is no longer in force. */
        | "acceptance_ended"
        /** A member flagged an issue in another team's case, and the flag is open. It is told only where the call may
         *  see a leg that cites that case's edition; to any other the flag is not there, standing or closed. */
        // canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
        | "flagged";
    }
  /** The question it rests on reads weaker on an axis than when the leg was cited, and a member has acted on that
   *  question since: changed its basis, concluded it again, or recorded a re-evaluation of it. Until one has, what moved
   *  beneath that question is its own to look at first. A letter that can no longer be told reads weaker than one that
   *  could. */
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  // canon:byg757 — A cascade goes one hop
  | {
      readonly why: "rests_on_weaker";
      readonly axis: Axis;
      readonly cited: AsData<FrozenStrength[Axis]>;
      readonly now: AsData<FrozenStrength[Axis]>;
    }
  /** A published case it cites, the team's own or another's, has a later edition, which `latest` names. */
  // canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
  | { readonly why: "later_edition"; readonly cited: number; readonly latest: number }
  /** The edition cited was withdrawn, an order withholds it or what it says of that finding, or it was deleted for
   *  cause. */
  // canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  | { readonly why: "edition_withdrawn" | "edition_withheld" | "edition_deleted"; readonly cited: number }
  /** The record flagged the question for something that is none of the other causes: another edition of a case it cites
   *  moved, what moved was under a leg withdrawn since, or it has gone back since. It is told so that a member can
   *  close it, since nothing else clears the record's flag; only where the call may see what it happened to; and of the
   *  question alone, so `causesOn` leaves it out. */
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  | { readonly why: "record_flagged"; readonly event: Pick<FlagEvent, "cause" | "source" | "edition"> }
  /** A side of a conflict that it rests on was found wrong: in which conflict, by whom and why, `null` where those
   *  words were expunged; or, where a member's own session may not see the other side, only that it was, with the
   *  project of theirs that is told of it. */
  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  | { readonly why: "found_wrong"; readonly candidate: CandidateId; readonly by: Actor; readonly reason: string | null }
  | { readonly why: "found_wrong_unseen"; readonly project: Id<string> }
  /** The finding is published, and its strength on an axis now reads weaker than the edition froze it. Both are
   *  named, and neither is altered. What is read is the accepted account that states the claim the edition published, as
   *  the team reads it: how the edition credited each account isn't told, so that one that lost strength only as the
   *  public reads it is not here. */
  // canon:pjbq25 — A published finding that now reads weaker than its edition carries that as a cause
  | {
      readonly why: "weakened";
      readonly edition: EditionRef;
      readonly axis: Axis;
      readonly frozen: AsData<FrozenStrength[Axis]>;
      readonly now: AsData<FrozenStrength[Axis]>;
    }
  /** The finding is published, and what somebody outside answered to that edition contests it, by the word of the
   *  member who filed it: which filing. It stands while the filing is marked as contesting, and only where the call may
   *  see the filing; to any other such a cause is not there, standing or closed. */
  // canon:3r4djs — How responses are found and placed after publication
  | { readonly why: "contested"; readonly edition: EditionRef; readonly filing: FilingId }
  /** The finding is published, and a conflict it does not disclose was found since: which, where the call may see both
   *  sides; or, where it may not see the other, only that there is one, with the project of theirs that rests on this
   *  side. */
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  | { readonly why: "conflict_found"; readonly edition: EditionRef; readonly candidate: CandidateId }
  | { readonly why: "conflict_found_unseen"; readonly edition: EditionRef; readonly project: Id<string> }
);
/** Why a cause stands, as its code alone. The two that end in `_unseen` are told as `slice/contradiction` tells
 *  them: to the session of a member taking part in the project named, and to nobody else, the assistant included. To
 *  any other call such a cause is not there, standing or closed. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:m3nb22 — A count is a disclosure
export type CauseCode = Cause["why"];

/** A cause a member closed: with who, when and what they noted. It stays closed until what it is about moves again. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export type CauseClosed = {
  readonly cause: Cause;
  readonly by: Actor;
  readonly at: Instant;
  readonly note: Written;
};
/** Something under a finding that could not be read, so that whether it moved is undetermined: the leg, and what it
 *  names. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export type Unread = { readonly leg: LegKey; readonly target: AsData<LegTarget> };
/** What is to be looked at again in one question: the causes that stand, the newest first; and what could not be
 *  read. With both empty, everything the call may see was read, and none of the causes here stands. That says
 *  nothing of a cited passage that a newer copy or a new reading of its document changed or lost: `slice/inquiry`
 *  tells of those, and whoever says from this that a finding is unaffected asks it too. A cause reached only through
 *  what the call may not see, a later norm it may not see among them, is left out, unsaid. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:zj8j2j — The obligation is derived on read from facts about the target
export type Reevaluation = {
  readonly question: QuestionId;
  readonly causes: readonly Cause[];
  readonly unread: readonly Unread[];
};

/** Takes a question that was not divided, and answers what of it is to be looked at again, worked out now from what
 *  each of its legs names, one step down and no further; and the causes closed, newest first, at most 200. It covers
 *  the live basis and every accepted version. A re-evaluation that closed anything the call may not be told of is left
 *  out whole, since its note may speak of it. It changes nothing. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:d2jny2 — Re-evaluate findings when what they rest on changes
export const reevaluationOf: Op<
  { readonly question: string },
  Reevaluation & { readonly closed: readonly CauseClosed[] },
  ArgumentsMalformed | QuestionUnknown | QuestionDivided,
  "look"
> = reevaluationOfImpl;
/** Takes a project whose drawings are asked for, or `null` for any, a position (or `null`) and a limit, and answers
 *  the findings with a cause that stands or something unread, the newest move first. A finding here is a question
 *  concluded on its own, one published, or one that a project the call may learn of has concluded on. A project it may
 *  not learn of is refused as one that names nothing, never answered as one where nothing moved. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const reevaluations: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Reevaluation>,
  ArgumentsMalformed | ProjectAbsent | PositionMalformed,
  "look"
> = reevaluationsImpl;
/** Takes the id of anything a leg may rest on, a position (or `null`) and a limit, and answers the questions that
 *  rest on it, each with the causes that come from it alone: which findings its moves reach, and how. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const reachedFrom: Op<
  { readonly target: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Reevaluation>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = reachedFromImpl;

/** A cause named does not stand on the question: it never did, it was closed, what it is about moved again since, or
 *  the call may not see it. The items name each. */
export type CauseUnknown = "cause_unknown";
/** Takes a question, the causes the member looked at, at least one, and what they found, and records it as their
 *  re-evaluation: each cause is closed for the team until what it is about moves again. It moves nothing else: no leg
 *  is pointed elsewhere, no strength changes and no conclusion is withdrawn; where one should, the member does that
 *  by its own act. The record's own flag on the question is cleared with the last cause that set it. Any contributing
 *  member who sees the question may. Rung: reasoned. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const recordReevaluation: Op<
  { readonly question: string; readonly causes: readonly string[]; readonly note: Wording },
  { readonly closed: readonly CauseId[] },
  ActRefused | QuestionUnknown | QuestionDivided | CauseUnknown | TextMalformed,
  "authored"
> = recordReevaluationImpl;

// ---- aspirations ----

/** Whose an aspiration is: the team's; a project's; or one member's own. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export type AspirationScope =
  | { readonly of: "team" }
  | { readonly of: "project"; readonly project: Id<string> }
  | { readonly of: "member"; readonly member: Actor };
/** Where an aspiration stands. It moves once, and is never finished. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
// canon:p2w4va — Aspiration
export type AspirationState = "held" | "retired";
/** An aspiration: whose it is; what it says; the persons, bodies, places and other entries, and the progressions, it
 *  directs work at; where it stands; who declared it and when; when it last changed; and, once retired, what it
 *  taught, by whom and when. It has no progress, no rank and no end date. A project's is seen by whoever may learn of
 *  the project; the team's and each member's own by every member. */
// canon:p2w4va — Aspiration
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
// canon:20q875 — A member's aspiration is not a declared bias
export type Aspiration = {
  readonly aspiration: AspirationId;
  readonly scope: AspirationScope;
  readonly statement: Written;
  readonly entities: readonly EntityId[];
  readonly progressions: readonly ProgressionKey[];
  readonly state: AspirationState;
  readonly by: Actor;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly retired: { readonly taught: Written; readonly by: Actor; readonly at: Instant } | null;
};
/** No aspiration has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type AspirationUnknown = "aspiration_unknown";
/** The aspiration was retired. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export type AspirationRetired = "aspiration_retired";
/** The aspiration is another member's own. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
export type NotYourAspiration = "not_your_aspiration";
/** An entry or a progression named is not held; the items name each. */
export type AimUnknown = "aim_unknown";
/** The most entries, and the most progressions, one aspiration names. */
export const AIMS_MAX: 50 = AIMS_MAXImpl;
/** More are named than `AIMS_MAX`. */
export type AimsOver = "aims_over";

/** Why a member may not declare, revise or retire an aspiration: the team's is an administrator's; a project's, a
 *  contributing member's who has joined it; a member's own, theirs alone. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export type NotTheirsToDeclare = NotAnAdministrator | CapabilityMissing | PositionCode | NotYourAspiration;

/** Takes whose it is, what it says, the entries and progressions it directs work at, and the persons in no public
 *  role the member means to name; and declares it. A member declares
 *  their own for themself alone, and every other member can read it. It sets which work goes first, and never what is
 *  recorded, kept or shown. Rung: reversible. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:vzyb13 — Aspirations set priority and never filter evidence
export const declareAspiration: Op<
  {
    readonly scope:
      | { readonly of: "team" }
      | { readonly of: "project"; readonly project: string }
      | { readonly of: "me" };
    readonly statement: Wording;
    readonly entities: readonly string[];
    readonly progressions: readonly string[];
    readonly acknowledged: readonly string[];
  },
  { readonly aspiration: Aspiration },
  ArgumentsMalformed | NotASession | NotTheirsToDeclare | AimUnknown | AimsOver | PersonUnacknowledged | TextMalformed,
  "authored"
> = declareAspirationImpl;
/** Takes an aspiration, what it says and directs work at now, why, the persons they mean to name, and the act that
 *  wrote the words they read; and revises it, the earlier ones staying in the pursuit record. Rung: reversible. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const reviseAspiration: Op<
  {
    readonly aspiration: string;
    readonly statement: Wording;
    readonly entities: readonly string[];
    readonly progressions: readonly string[];
    readonly reason: Wording;
    readonly acknowledged: readonly string[];
    readonly was: string;
  },
  { readonly aspiration: Aspiration },
  | ArgumentsMalformed
  | NotASession
  | NotTheirsToDeclare
  | AspirationUnknown
  | AspirationRetired
  | Moved
  | AimUnknown
  | AimsOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = reviseAspirationImpl;
/** Takes an aspiration and what pursuing it taught, and retires it for good. It and its pursuit record stay readable,
 *  and its goals stay as they are. Rung: terminal. */
// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const retireAspiration: Op<
  { readonly aspiration: string; readonly taught: Wording },
  { readonly aspiration: Aspiration },
  ArgumentsMalformed | NotASession | NotTheirsToDeclare | AspirationUnknown | AspirationRetired | TextMalformed,
  "authored"
> = retireAspirationImpl;

/** A project's departure from an aspiration of the team's: which; why; by whom and when. It is a statement about the
 *  project's work, shown wherever its aspirations are. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
export type Departure = {
  readonly aspiration: Aspiration;
  readonly why: Written;
  readonly by: Actor;
  readonly at: Instant;
};
/** The aspiration is not the team's, so no project holds it unasked. */
export type NotTheTeams = "not_the_teams";
/** The project already departs from it, or, for its return, does not. */
export type DepartureUnchanged = "departure_unchanged";
/** Takes a project the member has joined, an aspiration of the team's that is held, whether the project departs from
 *  it or holds it again, and why; and records it. A departure is told only to whoever may learn of the project. Rung:
 *  reasoned. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export const departFromAspiration: Op<
  { readonly project: string; readonly aspiration: string; readonly departs: boolean; readonly reason: Wording },
  { readonly departs: boolean },
  ActRefused | PositionCode | AspirationUnknown | AspirationRetired | NotTheTeams | DepartureUnchanged | TextMalformed,
  "authored"
> = departFromAspirationImpl;

/** Takes a project the call may learn of, or `null`, whether those retired are asked for too, a position (or `null`)
 *  and a limit, and answers what is in force: the team's, less what the project departs from; the project's own; and
 *  the caller's own; with the project's departures. With `members`, those of every member are answered too. They come
 *  in the order declared, which says nothing of precedence: none overrides another. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export const aspirations: Op<
  {
    readonly project: string | null;
    readonly members: boolean;
    readonly retired: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<Aspiration> & { readonly departures: readonly Departure[] },
  ArgumentsMalformed | ProjectAbsent | PositionMalformed,
  "look"
> = aspirationsImpl;

/** Takes an aspiration, held or retired, and answers it. What it said before is in its pursuit record. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const readAspiration: Op<
  { readonly aspiration: string },
  { readonly aspiration: Aspiration },
  ArgumentsMalformed | AspirationUnknown,
  "look"
> = readAspirationImpl;

/** Two aspirations in force that meet: which; what they share, that is, the entries and the progressions both direct
 *  work at, and the projects, of those the call may see, in which they put different questions first; and each
 *  member's judgment, where one gave any, of whether the two contradict. Meeting is all the system says. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export type Contact = {
  readonly a: Aspiration;
  readonly b: Aspiration;
  readonly entities: readonly EntityId[];
  readonly progressions: readonly ProgressionKey[];
  readonly orderedDifferently: readonly Id<string>[];
  readonly judged: readonly {
    readonly contradict: boolean;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written | null;
  }[];
};
/** Takes an aspiration or `null` for any, a position (or `null`) and a limit, and answers the pairs that meet and
 *  that the call may see both of. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
export const contacts: Op<
  { readonly aspiration: string | null; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Contact>,
  ArgumentsMalformed | AspirationUnknown | PositionMalformed,
  "look"
> = contactsImpl;
/** The two do not meet, or not any more. */
export type NoContact = "no_contact";
/** Takes two aspirations that meet, whether they contradict, or `null` to take the member's own judgment back, and
 *  why, or `null`; and records it as theirs, beside any other member's. It changes neither. Rung: reversible. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
// canon:yhmvfc — A contradiction between aspirations is a different construct, and its rule is never carried over to claims
export const judgeContact: Op<
  { readonly a: string; readonly b: string; readonly contradict: boolean | null; readonly why: Wording | null },
  { readonly contact: Contact },
  ActRefused | AspirationUnknown | NoContact | TextMalformed,
  "authored"
> = judgeContactImpl;

// ---- goals ----

/** Where a goal stands. It moves once. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
// canon:2ymgp9 — Goal
export type GoalState = "open" | "closed";
/** A goal: what it says; what bounds it, in the member's words, by which it will be known to be over; the aspiration
 *  it is pursued under, or `null` for none and for one the call may not see alike; the projects whose objectives a
 *  member said it breaks into, of those the call may learn of, with who said so, when and why; who declared it and
 *  when; when its own words last changed or it was closed; and, once closed, why, by whom and when. An objective
 *  linked or taken off moves no date of the goal's and has its own, so that one of a hidden project leaves every
 *  answer to an outsider as it was. It has no progress of its own: its objectives do. Every member sees every goal. */
// canon:m3nb22 — A count is a disclosure
// canon:2ymgp9 — Goal
// canon:rzh4br — A member declares a goal
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export type Goal = {
  readonly goal: GoalId;
  readonly statement: Written;
  readonly bounds: Written;
  readonly under: AspirationId | null;
  readonly objectives: readonly {
    readonly project: Id<string>;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written | null;
  }[];
  readonly state: GoalState;
  readonly by: Actor;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly closed: { readonly why: Written; readonly by: Actor; readonly at: Instant } | null;
};
/** No goal has the id. */
export type GoalUnknown = "goal_unknown";
/** The goal was closed. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export type GoalClosed = "goal_closed";
/** Takes what the goal is, what bounds it, the aspiration it is pursued under, or `null`, and the persons in no
 *  public role the member means to name; and declares it, for every member to see. Rung: reversible. */
// canon:rzh4br — A member declares a goal
// canon:jhz2m3 — Aspirations, goals and objectives are three different things, never conflated
export const declareGoal: Op<
  {
    readonly statement: Wording;
    readonly bounds: Wording;
    readonly under: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly goal: Goal },
  ActRefused | AspirationUnknown | AspirationRetired | PersonUnacknowledged | TextMalformed,
  "authored"
> = declareGoalImpl;
/** Takes a goal, what it is and what bounds it now, why, the persons they mean to name, and the act that wrote the
 *  statement they read; and revises it, the earlier words staying in the record (`wordsKept`). Any contributing
 *  member may. Rung: reversible. */
export const reviseGoal: Op<
  {
    readonly goal: string;
    readonly statement: Wording;
    readonly bounds: Wording;
    readonly reason: Wording;
    readonly acknowledged: readonly string[];
    readonly was: string;
  },
  { readonly goal: Goal },
  ActRefused | GoalUnknown | GoalClosed | Moved | PersonUnacknowledged | TextMalformed,
  "authored"
> = reviseGoalImpl;
/** The project's objective already serves the goal, or, to take it off, does not. */
export type LinkUnchanged = "link_unchanged";
/** Takes an open goal, a project the member has joined, whether its objective serves the goal or no longer does, and
 *  why, or `null`; and records it as their claim, with the date. A project that is hidden is named on the goal only
 *  to those who may learn of it. Rung: reversible. */
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export const linkObjective: Op<
  { readonly goal: string; readonly project: string; readonly serves: boolean; readonly why: Wording | null },
  { readonly goal: Goal },
  ActRefused | PositionCode | GoalUnknown | GoalClosed | LinkUnchanged | TextMalformed,
  "authored"
> = linkObjectiveImpl;
/** Takes a goal and why, and closes it for good. It stays readable, with its objectives. Any contributing member may.
 *  Rung: terminal. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export const closeGoal: Op<
  { readonly goal: string; readonly reason: Wording },
  { readonly goal: Goal },
  ActRefused | GoalUnknown | GoalClosed | TextMalformed,
  "authored"
> = closeGoalImpl;
/** Takes a goal, open or closed, and answers it. What it said before is in `wordsKept`. */
// canon:2ymgp9 — Goal
export const readGoal: Op<
  { readonly goal: string },
  { readonly goal: Goal },
  ArgumentsMalformed | GoalUnknown,
  "look"
> = readGoalImpl;
/** Takes an aspiration they are pursued under or `null` for any, a state or `null` for either, a position (or `null`)
 *  and a limit, and answers the goals, newest first. */
export const goals: Op<
  {
    readonly under: string | null;
    readonly state: GoalState | null;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<Goal>,
  ArgumentsMalformed | AspirationUnknown | PositionMalformed,
  "look"
> = goalsImpl;

// ---- what pursuing an aspiration left ----

/** Takes an aspiration, held or retired, the project it was pursued in, or `null`, and what was tried and why it went
 *  nowhere; and keeps it as a dead end, dated and by name, never to be removed but by expunging. One of a hidden
 *  project is seen by those who see its thinking. A dead end of a member's own aspiration is that member's to record.
 *  Rung: reversible. */
// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const recordDeadEnd: Op<
  { readonly aspiration: string; readonly project: string | null; readonly note: Wording },
  { readonly entry: PursuitEntry },
  ActRefused | PositionCode | AspirationUnknown | NotYourAspiration | TextMalformed,
  "authored"
> = recordDeadEndImpl;
/** One thing an aspiration's pursuit left: what; when; by whom, `null` for the system; in which project, `null` for
 *  one done outside any and never for one that is withheld; and the words or the thing it is about. The first kinds
 *  are this package's; the rest are told by the packages that keep them (`registerPursuitSource`). */
// canon:z0917b — Pursuit record
export type PursuitEntry = {
  readonly at: Instant;
  readonly by: Actor | null;
  readonly project: Id<string> | null;
} & (
  | { readonly what: "declared" | "revised" | "retired"; readonly said: Written; readonly why: Written | null }
  | { readonly what: "dead_end"; readonly note: Written }
  | { readonly what: "goal_opened" | "goal_closed"; readonly goal: GoalId }
  | { readonly what: "objective_linked" | "objective_unlinked"; readonly goal: GoalId }
  | { readonly what: "finding_adopted" | "finding_deferred" | "finding_set_aside"; readonly finding: NoticedKey }
  | { readonly what: "request_made" | "measured"; readonly of: Id<string>; readonly source: string }
);
/** Takes an aspiration, a position (or `null`) and a limit, and answers what its pursuit left, newest first, and
 *  which of the packages that tell of it could not be read. What was adopted, deferred, requested or measured is in
 *  it where the project's objective serves a goal under the aspiration. It gives no figure of how far anything has
 *  come.
 *
 *  An entry is given whole or left out whole, unsaid. What a project adopted, deferred or set aside, and a dead end
 *  it met, is given only to those who may read that project's thinking, whether it is hidden or not; that its
 *  objective was linked or taken off, to those who may learn of it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
// canon:z0917b — Pursuit record
export const pursuit: Op<
  { readonly aspiration: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<PursuitEntry> & { readonly unread: readonly string[] },
  ArgumentsMalformed | AspirationUnknown | PositionMalformed,
  "look"
> = pursuitImpl;
/** Answers what a package keeps of the pursuit of an aspiration: requests made or measurements taken, by projects
 *  whose objectives serve its goals, under the call's own sight, newest first; or `null` where it cannot be read. */
// canon:z0917b — Pursuit record
export type PursuitSource = (
  ctx: CallContext,
  asked: {
    readonly aspiration: AspirationId;
    readonly projects: readonly Id<string>[];
    readonly before: Instant | null;
    readonly limit: number;
  },
) => Promise<readonly Extract<PursuitEntry, { readonly what: "request_made" | "measured" }>[] | null>;
/** A source of that name is already registered. */
export type SourceTaken = "source_taken";
/** Takes the handle, a name and a source, and registers it: `slice/action` for the requests, `slice/projects` for the
 *  measurements. Until one is, its entries are absent, and `pursuit` names it nowhere. */
// canon:z0917b — Pursuit record
export const registerPursuitSource: (
  understanding: Understanding,
  name: string,
  source: PursuitSource,
) => Outcome<true, SourceTaken> = registerPursuitSourceImpl;

// ---- what the system noticed and nobody asked for ----

/** A noticed finding's key, opaque: what one check, at one version, found for one project or for none. It stays the
 *  same as instances join or leave. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export type NoticedKey = Branded<string, "NoticedKey">;
/** Where a noticed finding comes from: a detector over money; an interest check over people and bodies; one of the
 *  machine's patterns; an obligation overdue; or a source another package registered. A stage of a progression that
 *  is overdue is not here: `substrate/time` tells of it and keeps the decision on it. Nor is what was noticed of a
 *  member's own declared tie, which that member and administrators alone may see and no project decides on:
 *  `substrate/organisations` answers it (`tieMatches`), and tells it. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export type NoticedSource =
  "money_detector" | "interest_check" | "pattern" | "overdue_obligation" | { readonly registered: string };
/** One thing a check found: what it is about, `null` for a pattern over many facts; what it was worked out from; and
 *  when it was found, `null` where its owner does not say. */
export type NoticedInstance = {
  readonly subject: Id<string> | null;
  readonly rests: readonly Id<string>[];
  readonly at: Instant | null;
};
/** What was decided of a noticed finding, by one project or outside any: adopted into the project's objective; made a
 *  question; deferred; or set aside; by whom, when and why; the question it became, or `null`; and whether more was
 *  found since, which puts it before members again with this beside it. */
// canon:19phqh — Discovery loop
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export type NoticedDecision = {
  readonly did: "adopted" | "asked" | "deferred" | "set_aside";
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly question: QuestionId | null;
  readonly foundSince: boolean;
};
/** A finding nobody asked for, as a proposal and never an assertion: its key; where it comes from, and which check
 *  at which version, or, for something overdue, which obligation, by its id, with no version, each overdue
 *  occurrence of it being an instance; the project the check ran for, or `null`; what it found alike, at most 200,
 *  the newest first, and whether there is more; how it was derived, for something overdue the days it was counted
 *  between and by what rule, and out of what it counts; the share of false
 *  alarms its check was measured at, `null` for one that is a plain derivation; its grade, `null` for a signal,
 *  which carries none; the level it looked at; and the last decision of the project asked for, or `null`. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type NoticedFinding = {
  readonly finding: NoticedKey;
  readonly source: NoticedSource;
  readonly check: string;
  readonly version: number | null;
  readonly project: Id<string> | null;
  readonly instances: readonly NoticedInstance[];
  readonly more: boolean;
  readonly derivation: string;
  readonly denominator: string | null;
  readonly falseAlarms: string | null;
  readonly grade: AsData<Grade> | null;
  readonly level: SearchLevel | null;
  readonly decision: NoticedDecision | null;
};
/** Nothing noticed has the key now, or the call may not see it; the two answer alike. What was decided of it while it
 *  was noticed is still read (`noticedDecisions`). */
export type NoticedUnknown = "noticed_unknown";
/** Which are asked for: those no member decided on, or on which more was found since; or those last decided so. */
export type NoticedState = "open" | NoticedDecision["did"];
/** Takes a project the caller has joined, or `null` for what belongs to none, the states asked for or `null` for
 *  any, a position (or `null`) and a limit, and answers what was noticed, by its newest instance, the newest first:
 *  with a project, what was noticed for it, and of what belongs to none what that project has decided on; and which
 *  sources could not be read, so that an empty answer is never taken for nothing noticed. Nothing says which of them
 *  serves a goal or cuts against one, and none is moved or left out for it. Only what may be shown at its measured
 *  false-alarm rate is here. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:srb8az — A finding that cuts against a goal takes the same path, with the same prominence, as one that supports it
// canon:kgchn4 — A goal may direct what is sought, and never filters what is recorded, kept or shown
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:153tbg — A closed gate never stops a consumer from running; it only keeps the results from being shown
export const noticedFindings: Op<
  {
    readonly project: string | null;
    readonly states: readonly NoticedState[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<NoticedFinding> & { readonly unread: readonly NoticedSource[] },
  ArgumentsMalformed | PositionCode | PositionMalformed,
  "look"
> = noticedFindingsImpl;

/** The source could not be read, so that whether anything noticed has the key is not known. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export type NoticedUnread = "noticed_unread";
/** Takes a noticed finding's key, or the name a question's origin gives for the finding it was made from; the project
 *  whose decision is asked for, which the caller has joined, or `null` for the one made outside any; a position (or
 *  `null`) and a limit; and answers the finding, and all its instances, a page at a time, the newest first. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export const readNoticed: Op<
  {
    readonly finding: string;
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  { readonly finding: NoticedFinding; readonly instances: UnderstandingPage<NoticedInstance> },
  ArgumentsMalformed | PositionCode | NoticedUnknown | NoticedUnread | PositionMalformed,
  "look"
> = readNoticedImpl;
/** One decision on something noticed, as it is kept: the finding's key, source, check and version, and the project
 *  it was noticed for, or `null`; what it said when it was decided on, `null` once a document it rested on was
 *  removed, and while its check may not be shown at its measured false-alarm rate; whether it is noticed now, is no
 *  longer, or its source cannot be read; the decision; and whether that is the project's last on it. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export type NoticedDecided = Pick<NoticedFinding, "finding" | "source" | "check" | "version" | "project"> & {
  readonly said: Pick<
    NoticedFinding,
    "instances" | "more" | "derivation" | "denominator" | "falseAlarms" | "grade" | "level"
  > | null;
  readonly now: "noticed" | "no_longer" | "unread";
  readonly decision: NoticedDecision;
  readonly last: boolean;
};
/** Takes a project the caller has joined, or `null` for what was decided outside any, a finding's key or `null` for
 *  every finding, a position (or `null`) and a limit, and answers every decision made there, earlier ones too,
 *  newest first. A decision stays here whatever becomes of its check: switched off, run again and finding nothing,
 *  or replaced by a new version. A key nothing was decided on answers none. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const noticedDecisions: Op<
  {
    readonly project: string | null;
    readonly finding: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<NoticedDecided>,
  ArgumentsMalformed | PositionCode | PositionMalformed,
  "look"
> = noticedDecisionsImpl;

/** The finding is adopted, which is into a project's objective, and no project is named. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
export type ProjectMissing = "project_missing";
/** The finding was noticed for a project, and another, or none, is named as deciding on it. */
export type ForAnotherProject = "for_another_project";
/** The finding is deferred or set aside, and no reason is given. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export type ReasonMissing = "reason_missing";
/** Takes a noticed finding, the project deciding, or `null` outside any, what is decided and why, or `null`; and
 *  records it as the member's, for that project alone: what another decided stands, and none is told of it. Adopting
 *  it into the project's objective needs no reason; deferring it and setting it aside do. A later decision may be
 *  another, the earlier staying in the record (`noticedDecisions`), as does what the finding said when it was
 *  decided. Nothing noticed becomes evidence by any of them. Rung: reversible. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:bwp4zd — Setting a finding aside is recorded with its reason
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const decideNoticed: Op<
  {
    readonly finding: string;
    readonly project: string | null;
    readonly decide: "adopted" | "deferred" | "set_aside";
    readonly reason: Wording | null;
  },
  { readonly decision: NoticedDecision },
  ActRefused | PositionCode | NoticedUnknown | ProjectMissing | ForAnotherProject | ReasonMissing | TextMalformed,
  "authored"
> = decideNoticedImpl;
/** Takes a noticed finding, the question's words, what it is about, the project deciding, or `null` outside any, and
 *  the persons in no public role they mean to name; and opens the question, asked in that project, as
 *  `slice/inquiry`'s `openQuestion` does, with no leg. The finding is then decided as `asked`, by that project or
 *  outside any, as `decideNoticed` records it.
 *
 *  The question is the team's, and its origin gives an opaque name, by which `readNoticed` finds the instances for
 *  whoever may see them, and which tells of no project: neither the check's nor the one that asked. Where a question
 *  was already made of the finding in the same project, or outside any where none is named, that the member may see,
 *  that one is answered with `already`, and nothing given is written; the member who wants their own words asks by
 *  `openQuestion`. What any other project asked of the same finding or check is neither answered nor told of, and a
 *  second question stands beside it. Rung: reversible. */
// canon:19phqh — Discovery loop
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const askOfNoticed: Op<
  {
    readonly finding: string;
    readonly words: Wording;
    readonly about: readonly SubjectAsked[];
    readonly project: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly question: QuestionId; readonly already: boolean },
  | ActRefused
  | PositionCode
  | NoticedUnknown
  | ForAnotherProject
  | SubjectUnknown
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = askOfNoticedImpl;
/** The assistant calls outside any run. */
export type OutsideARun = "outside_a_run";
/** Takes a finding noticed for the project the run is over, or for none, a question in the assistant's words and
 *  what it is about, and surfaces the question in the run, marked as the machine's, one for all the instances, as
 *  `slice/inquiry`'s `surfaceQuestion` does. A finding noticed for any other project is unknown to it. It decides
 *  nothing of the finding. Admitted to the assistant alone, in a run. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export const surfaceNoticed: Op<
  { readonly finding: string; readonly words: string; readonly about: readonly SubjectAsked[] },
  { readonly question: QuestionId; readonly already: boolean },
  ArgumentsMalformed | OutsideARun | NoticedUnknown | SubjectUnknown | TextMalformed,
  "propose"
> = surfaceNoticedImpl;

/** What a package above offers as noticed, each answer under the call's own sight, and `null` where it cannot be read:
 *  what its checks found for a project, or for none, that the call may see all of, each check once, or one check at one
 *  version where `only` names it; and every instance of one check, a page at a time, the newest first. */
export type NoticedReader = {
  readonly findings: (
    ctx: CallContext,
    asked: {
      readonly project: Id<string> | null;
      readonly only: { readonly check: string; readonly version: number | null } | null;
      readonly after: string | null;
      readonly limit: number;
    },
  ) => Promise<UnderstandingPage<Omit<NoticedFinding, "finding" | "source" | "decision">> | null>;
  readonly instances: (
    ctx: CallContext,
    asked: {
      readonly project: Id<string> | null;
      readonly check: string;
      readonly version: number | null;
      readonly after: string | null;
      readonly limit: number;
    },
  ) => Promise<UnderstandingPage<NoticedInstance> | null>;
};
/** Takes the handle, a name and a reader, and registers a further source of what was noticed, for a package above
 *  this one. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
export const registerNoticedSource: (
  understanding: Understanding,
  name: string,
  reader: NoticedReader,
) => Outcome<true, SourceTaken> = registerNoticedSourceImpl;

// ---- what members are told ----

/** What an item about a finding to be looked at again says: which cause stands; or that one has stood for
 *  `UNJUDGED_DAYS` with nobody recording that they looked. */
export type FindingMovedCode = CauseCode | "nobody_looked";
/** After how many days a cause nobody closed says that nobody has looked. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export const UNJUDGED_DAYS: 30 = UNJUDGED_DAYSImpl;
/** What an item about something noticed says: from what kind of source it comes; and how it was derived. */
export type NoticedCode =
  | "money_detector"
  | "interest_check"
  | "pattern"
  | "overdue_obligation"
  | "registered"
  | "by_derivation"
  | "date_untold";
/** What an item about a hypothesis of the system's says: what kind it is; and that it was worked out from what the
 *  record holds. */
export type HypothesisOfferedCode = HypothesisKind | "worked_out_from";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each names
 *  only what whoever reads it may see.
 *
 *  *A finding to be looked at again*, a Noticed item, one for each finding with every cause as an instance, so that
 *  ten moves are one item: to whoever is told of finds on the question (`slice/steps`' `toldOfFinds`), and to the
 *  member who concluded it on its own, or, where nobody has, asked it; to every member who sees it once that one has
 *  left. Its door is `recordReevaluation`. No project sets it aside, since only a recorded re-evaluation clears it;
 *  each member may mute it.
 *
 *  *A published finding to be looked at again*, a Noticed item to the owners of the project that published it, and
 *  to nobody else: it now reads weaker, a conflict was found since, or something it rests on moved. The edition
 *  stays as it was signed. The same door.
 *
 *  *Something noticed*, a Noticed item, the machine's, one for each check and project with all it found as
 *  instances: to those who have joined the project, and where it is of none, to every member who may see it. Its
 *  doors are `decideNoticed`, `askOfNoticed` and `holdHypothesis`. It is told until that project decides, or, where
 *  it is of none, until a member decides outside any project, and again once more is found. What one project decides
 *  of something of none leaves it with the rest, who are not told; that project's own members no longer have it. It
 *  leaves too when its check no longer finds it, and what was decided stays (`noticedDecisions`).
 *
 *  *A hypothesis of the system's*, a Noticed item, the machine's: to whoever is told of finds on the question. Its
 *  doors are `takeUpHypothesis`, `takeUpHypothesisForTeam` and `setHypothesisAside`. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:92rbqw — A flag older than the policy age is a surfaced finding
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
// canon:csg1xb — Noticed item, To-do and Status item
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const UNDERSTANDING_ITEMS: readonly [
  findingMoved: ItemKind<FindingMovedCode>,
  publishedMoved: ItemKind<FindingMovedCode>,
  noticed: ItemKind<NoticedCode>,
  hypothesisOffered: ItemKind<HypothesisOfferedCode>,
] = UNDERSTANDING_ITEMSImpl;

// ---- every text kept, and removing what may not be held ----

/** One text a member wrote here: on what kind of act; which of its texts; the words, with the act that wrote them; by
 *  whom and when; and whether it still stands, or was replaced or taken back since. */
export type WordsKept = {
  readonly on:
    | "hypothesis"
    | "bearing"
    | "reevaluation"
    | "aspiration"
    | "departure"
    | "contact"
    | "dead_end"
    | "goal"
    | "objective_link";
  readonly text: "statement" | "bounds" | "why" | "taught" | "note";
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};
/** No question, hypothesis, aspiration or goal has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ThingUnknown = "thing_unknown";
/** Takes the id of a question, a hypothesis, an aspiration or a goal, a position (or `null`) and a limit, and
 *  answers every text members wrote on it here, the replaced and the taken back among them, newest first: on a
 *  question, its re-evaluations; on a hypothesis, its own and what was said to bear on it; on an aspiration, its
 *  own, the departures from it, the judgments of its contacts and its dead ends; on a goal, its own and its links.
 *  By it whoever finds words that may not be held names the act to expunge. A text is given only where the call
 *  would see the act it belongs to, and is left out unsaid otherwise. Those of decisions on something noticed are in
 *  `noticedDecisions`, and those of a proposal in `readHypothesisProposal`. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const wordsKept: Op<
  { readonly of: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<WordsKept>,
  ArgumentsMalformed | ThingUnknown | PositionMalformed,
  "look"
> = wordsKeptImpl;

/** An act or a proposal named wrote no words that are still held, or the call may not see them; the items name each. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes the acts whose words are to go, and proposals, open or decided on, the ground and why; and removes those
 *  words for good wherever they show, leaving that the act was done, by whom and when, and a tombstone. A proposal
 *  loses with its words the reason it was set aside with, and one still open closes: nobody takes it up or sets it
 *  aside. The same words go too from every other text on the same thing, and from the proposal a hypothesis was taken
 *  from, or the hypotheses taken from a proposal. The reason is asked and not kept: no read could show it, nor any act
 *  remove it. A hypothesis, an aspiration or a goal whose present words went has none until it is revised. While any
 *  litigation hold stands the confidential ground waits, and the other three go on. A private note is no part of
 *  this: its author deletes it. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeWords: Op<
  {
    readonly acts: readonly string[];
    readonly proposals: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeWordsImpl;

// ---- for the packages below ----

/** Takes an id and returns whether it is a hypothesis', by its form alone. It reads no row, so it answers in any
 *  scope and at any time, and tells nobody whether one is held. The composition root registers it as the test of
 *  hypotheses (`registerHypothesisTest`) with time, ties, money, organisations, obligations and analysis, each of
 *  which refuses by it. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
// canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
// canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
export const isHypothesis: (id: Id<string>) => boolean = isHypothesisImpl;

/** Takes the handle, and returns the reader `intake/capture` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the hypotheses held that name one, or a passage of one, and that somebody outside
 *  every one of those projects may see. A fact read from a document, or a question that cites it, is told of by its own
 *  owner. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (understanding: Understanding) => RestingReader = restingReaderImpl;

/** Answers whether work on a question, a document or anything else serves an open gap of a project's objective: of the
 *  project named, or, for `null`, of any. An act or a follow named by its own id is over nothing it can judge, and
 *  serves a gap only where the project named has one open that it was made for. */
export type OpenGapReader = (over: Id<string>, project: Id<string> | null) => boolean;
/** A reader of open gaps is already registered. */
export type OpenGapsRegistered = "open_gaps_registered";
/** Takes the handle and the reader the package that keeps objectives offers (`slice/projects`), and registers it;
 *  there is one. Until it is, no work serves a gap. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerOpenGaps: (
  understanding: Understanding,
  reader: OpenGapReader,
) => Outcome<true, OpenGapsRegistered> = registerOpenGapsImpl;
/** Takes the handle, what work is over and the project it is for, or `null` where the asker names none, and returns
 *  what it serves now: an open gap first; else an aspiration in force, where the work is over an entry it names, a
 *  question about one, or a document placed in a progression it names; else neither. With a project, the gaps are
 *  that project's, and the aspirations the team's, less those it departed from, and its own. With `null`, they are
 *  the team's and any project's, of those that draw on it where the work is over a question. Which one is not said,
 *  since none ranks above another; a member's own never counts.
 *
 *  The composition root gives it, in each one's own shape, to every package that asks for an order of work: over a
 *  question to inquiry and steps, over a document to acquisition, over a watch's or a request's document to operations
 *  and over the body, standard, entity or policy followed to following, for each as well as over the act itself, the
 *  stronger answer standing, and as asked to bias. Internal: it applies no sight, orders work alone, and is told to
 *  nobody. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:vzyb13 — Aspirations set priority and never filter evidence
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export const workServes: (understanding: Understanding, over: Id<string>, project: Id<string> | null) => Serves =
  workServesImpl;
/** Takes the handle, the call's context and ids, and returns those over which work serves the caller's own
 *  aspirations, for whoever orders that member's own list. It moves things up and leaves nothing out. */
// canon:vzyb13 — Aspirations set priority and never filter evidence
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export const servesMine: (
  understanding: Understanding,
  ctx: CallContext,
  over: readonly Id<string>[],
) => ReadonlySet<Id<string>> = servesMineImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns the hypothesis, or refuses. */
export const hypothesisOf: (
  understanding: Understanding,
  ctx: CallContext,
  id: unknown,
) => Outcome<Hypothesis, HypothesisUnknown> = hypothesisOfImpl;
/** Takes the handle, the call's context and an id from outside, and returns the goal, or refuses. */
export const goalOf: (understanding: Understanding, ctx: CallContext, id: unknown) => Outcome<Goal, GoalUnknown> =
  goalOfImpl;
/** Takes the handle, the call's context, a question and one of its versions, or `null` for its live basis, and
 *  returns what of that alone is to be looked at again, as `reevaluationOf` answers it. It is for `slice/projects`,
 *  whose stance is on one version, and for whoever prepares a case or acts on a finding. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const causesOn: (
  understanding: Understanding,
  ctx: CallContext,
  question: Id<string>,
  version: string | null,
) => Promise<Outcome<Reevaluation, QuestionUnknown | QuestionDivided>> = causesOnImpl;
/** Takes the handle, the call's context, a project from outside, a position (or `null`) and a limit, and returns
 *  what was adopted into its objective and stands adopted, each as `noticedDecisions` answers it, so that one whose
 *  source is silent or cannot be read is here and says so; or refuses, for a caller who has not joined it as that op
 *  does. It is for `slice/projects` to show beside its gaps. */
// canon:t2phg0 — From aspiration to finding
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export const adoptedInto: (
  understanding: Understanding,
  ctx: CallContext,
  project: unknown,
  after: string | null,
  limit: number,
) => Promise<Outcome<UnderstandingPage<NoticedDecided>, PositionCode | PositionMalformed>> = adoptedIntoImpl;

/** A position in the feed of what was done here. Positions only increase. */
export type UnderstandingPosition = Branded<number, "UnderstandingPosition">;
/** Something that happened here: a finding moved, or was looked at again; or a member did something on a hypothesis,
 *  an aspiration, a goal or something noticed. With by whom, `null` for the system; when; the project it was done in,
 *  hidden or not, or `null`; the question it concerns, or `null`; and which thing of this package's, or `null`.
 *  Nothing of a private note is ever in it. */
export type UnderstandingChanged = {
  readonly position: UnderstandingPosition;
  readonly did:
    | "finding_moved"
    | "reevaluated"
    | "hypothesis_changed"
    | "bearing_said"
    | "aspiration_changed"
    | "contact_judged"
    | "goal_changed"
    | "noticed_decided";
  readonly by: Actor | null;
  readonly at: Instant;
  readonly project: Id<string> | null;
  readonly question: QuestionId | null;
  readonly of: HypothesisId | AspirationId | GoalId | null;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order: for `slice/projects`, whose stance may rest on what moved; for a check held over a finding; and for whoever
 *  counts the weeks in which a project's members worked. Internal: it applies no sight, and names hidden projects. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const understandingChangedAfter: (
  understanding: Understanding,
  after: UnderstandingPosition | null,
  limit: number,
) => { readonly changes: readonly UnderstandingChanged[]; readonly next: UnderstandingPosition | null } =
  understandingChangedAfterImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here
 *  that went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds,
 *  which tells the hold's placer and the administrators. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const understandingExpungedUnderHold: (
  understanding: Understanding,
  after: UnderstandingPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: UnderstandingPosition;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: UnderstandingPosition | null;
} = understandingExpungedUnderHoldImpl;
