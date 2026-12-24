// The contract of `slice/projects`: what one project makes of the shared record. Its members write what they set out to
// establish and what the record must hold for that to be decided; how far the record has come, and what is missing, is
// worked out from it. They draw on the team's questions, stand on one account of each and conclude for the project
// alone; choose the material that bears on the work; set a standard of evidence and dates of their own; keep status
// reports, what they recall and the notes they share. The project's stage is computed, and closing it is its owners'.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or another project's stance. Who may see
// and join a project, who owns it, whether it is hidden or a counsel matter, its kinds of work and its stake are
// `kernel/authority`'s. Aspirations, goals and what the system noticed are `slice/understanding`'s, a step is
// `slice/steps`', a case's draft `slice/case-drafts`'. It lives in a project's scope, so every act and read names the
// project, and the handle holds none.
//
// Rule: who reads. What is here is read by a call that sees the project in full, but for a member's own words that were
// checked, which are given to that member alone (`keepOwnWords`); and written by a member who has joined it. To every
// other caller the project answers as `kernel/authority` has it: a hidden one as an id that names nothing. A member who
// is only invited is given `projectSkeleton` alone.
//
// Rule: what is withheld. Two members of one project may see different parts of the shared record. What the project's
// own work names (a need, a thing waited for, a question drawn on) and the call may not see is left out, and the answer
// says that something is, never what, how many or how it stands: whatever it could decide then reads as not told,
// whether or not it does decide it. What nothing of the project's names, such as a document limited to other projects,
// is answered as if it were not held, here as everywhere in the record, and no answer tells of it. So a screen says of
// progress, of what is missing and of quiet work, to every reader alike, that it is worked out from what that reader
// may see.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PurposeWordsReader } from "@civicsmith/intake-acquisition";
import type { Capturing } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  HiddenReader,
  JoinedReader,
  LifecycleUnchanged,
  NotAnOwner,
  NotAParticipant,
  NotASession,
  NotJoined,
  PauseKind,
  PositionReader,
  ProjectAbsent,
  ProjectReader,
  StakeReader,
} from "@civicsmith/kernel-authority";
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
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
import type { BundleType, CascadeEvent, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  AgainstBar,
  AppliedStatement,
  Axis,
  Bar,
  Falsifier,
  FalsifierMalformed,
  FalsifierUnaccounted,
  FrozenStrength,
} from "@civicsmith/slice-basis";
import type { Bias, LensFingerprint, LensStamp, StatementRef, WorkProductSource } from "@civicsmith/slice-bias";
import type { CaseDraftId, CaseDrafts } from "@civicsmith/slice-case-drafts";
import type { PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { Finding, FocusReader, SelectionUnknown, TeamText } from "@civicsmith/slice-find";
import type { ProjectsReader } from "@civicsmith/slice-import";
import type {
  ClaimMissing,
  ConcludedElsewhere,
  EffectMalformed,
  Inquiries,
  LegKey,
  LegUncitable,
  LegUnknown,
  PersonUnacknowledged,
  QuestionAside,
  QuestionDivided,
  QuestionId,
  QuestionState,
  QuestionUnknown,
  StatementNotInForce,
  VersionLegless,
  VersionNotAccepted,
  VersionUnknown,
} from "@civicsmith/slice-inquiry";
import type {
  InvestigationSource,
  Operating,
  ProjectStandingReader,
  RestingReader,
  SourceNews,
} from "@civicsmith/slice-operations";
import type { PublicRead } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type { ProjectFactsReader } from "@civicsmith/slice-registers";
import type { StepId, StepState, Steps, StepUnknown } from "@civicsmith/slice-steps";
import type { Cause, OpenGapReader, PursuitSource, Understanding, Unread } from "@civicsmith/slice-understanding";
import type { Entities, EntityId, EntityUnknown, RelationKind } from "@civicsmith/substrate-entities";
import type { Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { ProjectConcernsReader } from "@civicsmith/substrate-organisations";
import type {
  ProgressionKey,
  ProgressionUnknown,
  StageReading,
  StageUnknown,
  Time,
  TimelineSource,
} from "@civicsmith/substrate-time";
import {
  barOf as barOfImpl,
  projectChangedAfter as projectChangedAfterImpl,
  projectsExpungedUnderHold as projectsExpungedUnderHoldImpl,
  remindersLeft as remindersLeftImpl,
  showStake as showStakeImpl,
  stanceOf as stanceOfImpl,
  stancesTaken as stancesTakenImpl,
  thinkingOf as thinkingOfImpl,
} from "./src/above.ts";
import { INTERVIEW_QUESTIONS as INTERVIEW_QUESTIONSImpl } from "./src/accounts.ts";
import {
  accounts as accountsImpl,
  applyInProject as applyInProjectImpl,
  caseReadiness as caseReadinessImpl,
  changeSelection as changeSelectionImpl,
  closeProject as closeProjectImpl,
  conclude as concludeImpl,
  declareBar as declareBarImpl,
  draftReport as draftReportImpl,
  drawOn as drawOnImpl,
  expungeFromProject as expungeFromProjectImpl,
  flagsOn as flagsOnImpl,
  gapsOf as gapsOfImpl,
  ifTheyLeave as ifTheyLeaveImpl,
  instancesOf as instancesOfImpl,
  keepInterview as keepInterviewImpl,
  keepOwnWords as keepOwnWordsImpl,
  keepReport as keepReportImpl,
  lookedAgain as lookedAgainImpl,
  lookedAtFlag as lookedAtFlagImpl,
  milestones as milestonesImpl,
  objectiveHistory as objectiveHistoryImpl,
  ownWords as ownWordsImpl,
  PROJECTS_PACKAGE as PROJECTS_PACKAGEImpl,
  progressOf as progressOfImpl,
  projectBar as projectBarImpl,
  projectLife as projectLifeImpl,
  projectSkeleton as projectSkeletonImpl,
  projectStage as projectStageImpl,
  projectWordsKept as projectWordsKeptImpl,
  readProject as readProjectImpl,
  readStance as readStanceImpl,
  recordClaim as recordClaimImpl,
  remindMeOfMilestone as remindMeOfMilestoneImpl,
  reopenProject as reopenProjectImpl,
  reports as reportsImpl,
  selectionHistory as selectionHistoryImpl,
  selection as selectionImpl,
  setCondition as setConditionImpl,
  setMilestone as setMilestoneImpl,
  setStance as setStanceImpl,
  shareNote as shareNoteImpl,
  stances as stancesImpl,
  standOn as standOnImpl,
  startFrom as startFromImpl,
  stateObjective as stateObjectiveImpl,
  takeOffMilestone as takeOffMilestoneImpl,
  tieToClaim as tieToClaimImpl,
  undoSelection as undoSelectionImpl,
  watchWork as watchWorkImpl,
  whereEvidenceStands as whereEvidenceStandsImpl,
  withdrawAccount as withdrawAccountImpl,
  withdrawConclusion as withdrawConclusionImpl,
} from "./src/declare.ts";
import {
  ACCOUNT_ID as ACCOUNT_IDImpl,
  PROJECT_SELECTION_ID as PROJECT_SELECTION_IDImpl,
  PROJECT_WORK_ID as PROJECT_WORK_IDImpl,
  PROJECTS_TYPES as PROJECTS_TYPESImpl,
  STANCE_ID as STANCE_IDImpl,
} from "./src/ids.ts";
import { PROJECTS_ITEMS as PROJECTS_ITEMSImpl } from "./src/items.ts";
import {
  INSTANCES_MAX as INSTANCES_MAXImpl,
  MILESTONE_NEARS_DAYS as MILESTONE_NEARS_DAYSImpl,
  MILESTONES_MAX as MILESTONES_MAXImpl,
  OBJECTIVE_MAX as OBJECTIVE_MAXImpl,
  PROJECTS_PAGE_MAX as PROJECTS_PAGE_MAXImpl,
  SELECTION_MAX as SELECTION_MAXImpl,
  TEXT_MAX as TEXT_MAXImpl,
} from "./src/limits.ts";
import {
  concernsReader as concernsReaderImpl,
  factsReader as factsReaderImpl,
  findingsUnderLens as findingsUnderLensImpl,
  focusReader as focusReaderImpl,
  importReader as importReaderImpl,
  measurements as measurementsImpl,
  objectiveReader as objectiveReaderImpl,
  openGapReader as openGapReaderImpl,
  projectPurposeWords as projectPurposeWordsImpl,
  projectsTeamTexts as projectsTeamTextsImpl,
  projectsTimeline as projectsTimelineImpl,
  restingReader as restingReaderImpl,
  standingReader as standingReaderImpl,
} from "./src/readers.ts";
import { PROJECTS_READINGS as PROJECTS_READINGSImpl } from "./src/readings.ts";
import {
  registerConfidential as registerConfidentialImpl,
  registerEvaluations as registerEvaluationsImpl,
  registerNoneExists as registerNoneExistsImpl,
  registerOpened as registerOpenedImpl,
  registerOwnWordsChecker as registerOwnWordsCheckerImpl,
  startProjects as startProjectsImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. What a member does is written in a bundle, so that its history, its edges and the week in which it was
 *  done are the record's. The words of each act stand in a table of their own, by the act, and in no bundle, so that
 *  removing them leaves no earlier version that holds them. Other tables hold the feed of what was done, positions,
 *  reminders, which news was told, what orders work, and a member's own words that were checked, of which the record so
 *  tells nothing. A purge of a project clears all of it. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const PROJECTS_PACKAGE: PackageDeclaration<ProjectScope> = PROJECTS_PACKAGEImpl;
/** What its rows name, for an export. Everything a member wrote is exported, but for their own words that were checked
 *  (`keepOwnWords`); reminders, positions and what only orders work never are. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PROJECTS_READINGS: OwnerReadings = PROJECTS_READINGSImpl;

/** The id kinds of its four bundle types: `PWORK`, what a project set out to do; `PSEL`, its selection; `STANCE`, its
 *  relationship with one question; `PACCT`, an account a member gave. Each is opaque. None is a kind a leg may name. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
export const PROJECT_WORK_ID: IdKind<"PWORK"> = PROJECT_WORK_IDImpl;
/** As `PROJECT_WORK_ID` says. */
export const PROJECT_SELECTION_ID: IdKind<"PSEL"> = PROJECT_SELECTION_IDImpl;
/** As `PROJECT_WORK_ID` says. */
export const STANCE_ID: IdKind<"STANCE"> = STANCE_IDImpl;
/** As `PROJECT_WORK_ID` says. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export const ACCOUNT_ID: IdKind<"PACCT"> = ACCOUNT_IDImpl;
/** A stance's id. */
export type StanceId = Id<"STANCE">;
/** An account's id: a status report's, an interview's, a shared note's or a claim's. */
export type AccountId = Id<"PACCT">;

/** The bundle types, for the composition root to give to `bindRecordPackage`. Each bundle is created by the first act
 *  that needs it, and every move of a state binds, so a member alone makes it.
 *  - `project_work`, one for each project: `open` to `closed` and back. It holds the objective, the condition, the bar,
 *    the milestones and whether the work is watched, and cites each thing they name.
 *  - `project_selection`, one for each project, with no states but the one: it cites each thing selected.
 *  - `project_stance`, one for each question a project drew on, which it cites, with the version stood on in its
 *    document: `open`, `concluded`, `deferred`, `dismissed`, `left`. From `open` to any; from `concluded` to `open`;
 *    from `deferred` and `dismissed` to `open`, `left` or each other; from `left` to `open`.
 *  - `project_account`: `kept`, or `withdrawn`, which a shared note, a claim and an interview may become. */
// canon:tg3dnr — A project's states
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export const PROJECTS_TYPES: readonly BundleType[] = PROJECTS_TYPESImpl;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Projects = Branded<object, "Projects">;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** The bar the team offers a project that has none, set by its administrators: `null` where they set none, and
 *  `undetermined` where it cannot be read. */
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export type DefaultBarReader = () => Bar | null | "undetermined";

/** What this package is given at startup: its store handle and its hold on the record, neither of which names a project
 *  yet; its holds on ops, the scheduler and items, bound with `PROJECTS_ITEMS`; the handles of the packages it reads or
 *  tells; authority's readers, that of a project's stake among them; the team's default bar; the team's jurisdiction,
 *  in whose zone a day is read; the kinds of lawful demand; the clock and the randomness; and the scheduler's own
 *  context, admitted by the composition root once the whole Durable Object is started. That context sees the whole
 *  record: under it this package reads its own bundles, once it has judged itself who is asking. Nothing a member does
 *  is written under it, and what is read under it is shown to nobody who may not see it. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ProjectsStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly inquiries: Inquiries;
  readonly steps: Steps;
  readonly understanding: Understanding;
  readonly bias: Bias;
  readonly caseDrafts: CaseDrafts;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly operating: Operating;
  readonly finding: Finding;
  readonly capturing: Capturing;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly activeProject: ActiveProjectReader;
  readonly hidden: HiddenReader;
  readonly everyProject: EveryProjectReader;
  readonly stake: StakeReader;
  readonly defaultBar: DefaultBarReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package registers with the scheduler. Each goes through the projects, hidden ones included, a bounded
 *  batch a firing with a position kept for each, writes what it found before it moves that position, leaves nothing a
 *  second run would double, and wants no wake with nothing to do. What has waited longer than a whole cadence goes
 *  first, then a project with an open gap, then one whose work serves an aspiration in force (`slice/understanding`'s
 *  `workServes`), then what has waited longest. None makes a request to an outside host or asks an AI, so none costs a
 *  team more than the reading of its own rows.
 *
 *  They read with sight of everything, so nothing they keep reaches a member as it is: neither a state, a date nor that
 *  it is there. Whatever a member is told is worked out again under that member's own sight. */
// canon:m3nb22 — A count is a disclosure
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ProjectsConsumer =
  /** Tells `slice/inquiry` of each change of a project's drawing on a question (`receiveDrawings`). */
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  | "project-drawings"
  /** Replays into each project's scope every cascade a team-wide scope set off (`kernel/record`'s `cascadesSetOff`), so
   *  that whatever a project keeps that cites the source is flagged, whichever package keeps it: one replay serves them
   *  all. A flag moves nothing by itself. One on a conclusion shows in `LookAgain`, and any other of this package's in
   *  `flagsOn`. */
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  | "project-cascades"
  /** Reads what moved on questions, findings, steps, published cases and watched sources, and keeps for each project
   *  only when a stance came to need a second look, when its work went quiet, and which news is still to be told. What
   *  stands is worked out again at each reading, never taken from here. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  | "project-moves"
  /** Works out each project's gaps again when what its condition reads moved, and once a day besides, and keeps them for
   *  the order of work (`openGapReader`) and as dated measurements (`measurements`). No answer about progress is taken
   *  from what it keeps. */
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  | "project-gaps"
  /** Shows the public door the stake a project that has published declares, once it has changed (`showStake`). */
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  | "project-stakes"
  /** Removes the words of every account that names a document expunged, leaving a tombstone (`expungeFromProject`), on
   *  the ground and by the member of that expunging. On the confidential ground they wait for the release of a
   *  litigation hold, and are told to nobody meanwhile. The claim of a version expunged needs no removing: it is read
   *  from the version, and no copy of it is kept. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  | "project-forgetting";

/** Takes what this package is given; registers with the record the kinds of edge below; registers its consumers and its
 *  producer of items; provides every op below; and returns the handle, or refuses. Called once by the composition root,
 *  at startup, which then gives the readers at the end of this contract to the packages that ask for them.
 *
 *  Every op that looks admits a member's session that sees the project in full, and the assistant in a run over it, but
 *  for those said to admit a session alone (rule: who reads). So an administrator reads a discoverable project they have not joined, and
 *  changes nothing in it. Every authored op admits a session of a member who has joined the project and holds
 *  contribute, but for those said to be an owner's, and for `remindMeOfMilestone` and `withdrawAccount`, which need no
 *  capability. No op here proposes: the assistant proposes a question, a step, a hypothesis or a draft where each is
 *  kept.
 *
 *  Closing a project refuses no act here but to have its work watched: `closeProject` says what it stops.
 *
 *  **Edges.** `draws_on`, from a stance to its question, live until the project leaves it and severed after; `selects`,
 *  from a selection to each thing in it; `measured_by`, from the work to what its condition and milestones name;
 *  `says_found`, from a claim to what was found; `recounts`, from an account to what else it names: what a report rests
 *  on, the question it is on, the step an interview was done as, the steps taken for a claim and the body it is about.
 *  None is a leg or evidence. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:75741y — Severing an edge discharges support, never connection
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export const startProjects: (
  start: ProjectsStart,
) => Outcome<
  Projects,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startProjectsImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const PROJECTS_PAGE_MAX: 200 = PROJECTS_PAGE_MAXImpl;
/** A page of a read: its items; the opaque position to read the next page after, or `null` when nothing more that the
 *  call may see follows; whether something of the project's is left out because it names what the caller may not see in
 *  the shared record, with no count; and whether something is left out because it would tell of a source that a
 *  published case withholds, which a screen labels "Withheld", with that reason. The last is said only to those a
 *  project was opened to (`registerOpened`) (rule: what is withheld). */
// canon:m3nb22 — A count is a disclosure
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type ProjectsPage<T> = {
  readonly items: readonly T[];
  readonly next: string | null;
  readonly withheld: boolean;
  readonly sourceWithheld: boolean;
};
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** Why a caller is not let read a project's own thinking: there is none for them; they take no part in a discoverable
 *  one; or they are invited and have not joined. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
export type NotForYou = ProjectAbsent | NotAParticipant | NotJoined;
/** What a refusal of a joined member's act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | NotForYou;
/** What a refusal of an owner's act begins with. Ownership is enough, with no capability besides. */
// canon:y7gep2 — Authority over a project belongs to its owners
type OwnerRefused = ArgumentsMalformed | NotASession | NotForYou | NotAnOwner;

/** A text is blank, longer than its bound, or not one the record can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** The longest texts, in characters: what the objective says; a milestone's name; a reason, a comment or a note on an
 *  act; a falsifier; one answer of an interview, a claim or a remembered quote; and a status report or a shared note. */
export const TEXT_MAX: {
  readonly objective: 2000;
  readonly name: 200;
  readonly reason: 2000;
  readonly falsifier: 2000;
  readonly answer: 20000;
  readonly account: 100000;
} = TEXT_MAXImpl;
/** A day is not a real one, written `YYYY-MM-DD`. */
export type DayMalformed = "day_malformed";

/** The id of one act in a project, opaque. Every text a member wrote here was written by an act, and is named by it. */
export type ActId = Branded<string, "ActId">;
/** Why words a member wrote are not shown: they were expunged; whoever gave them withdrew them; or they would tell of a
 *  source that a published case withholds, which a screen labels "Withheld", with that reason. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type WordsGone = "expunged" | "withdrawn" | "source";
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone; and the mark of a
 *  machine's draft of them, or `null`. The words are the member's either way. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Written = { readonly act: ActId; readonly drafted: DraftMark | null } & (
  | { readonly words: string; readonly gone: null }
  | { readonly words: null; readonly gone: WordsGone }
);
/** A text as an act is given it: the words, and the mark of a machine's draft of them, or `null`. A member's reason is
 *  given bare, since no machine drafts one. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };
/** What the act replaces or adds to has changed since the member read it (`was`, the act they saw last there, `null`
 *  for none). A read gives that act beside the thing: a stance's and a milestone's as `act`, and what
 *  `ProjectShown.last` gives for the objective, the condition and the bar, one taken away among them. Nothing is
 *  written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type Moved = "moved";
/** A thing named is not held, or the call may not see it; the two answer alike, and the items name each. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type ThingUnknown = "thing_unknown";
/** A list holds more than its bound, or the same thing twice. */
export type TooMany = "too_many";

// ---- closing a project ----

/** Why a project is closed: its matter was resolved; another took its place; or it was abandoned. */
// canon:tg3dnr — A project's states
export type ClosedAs = "resolved" | "superseded" | "abandoned";
/** What was still missing when a project was closed, kept as `gapsOf` gave it to whoever closed it, at most 1,000 gaps,
 *  and given to each reader as far as they may see it: the gaps, a gap that names what the reader may not see left out;
 *  whether there were more; whether any is withheld, from the reader now or from whoever closed it then, whose own sight
 *  is all that was kept; and how the condition stood, which is `undetermined` to a reader who may not see everything it
 *  was read from. They are what remains unknown. */
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
// canon:m3nb22 — A count is a disclosure
export type LeftUnknown = {
  readonly state: ProgressState;
  readonly gaps: readonly Gap[];
  readonly more: boolean;
  readonly withheld: boolean;
};
/** Where a project's life stands: open; or closed, as what, by whom and when, both `null` where authority's own act
 *  closed it and the call may not read its history there; with their words, `null` where they gave none; the project that took its place, `null` for none and for one the caller may not learn of; and what was left
 *  unknown. `left` is `null` only for one abandoned through authority's own act, which reads no gaps; `why` is then
 *  `null` too, and what its owner said is in authority's `projectHistory`.
 *
 *  A project is closed while it is closed here or deactivated there. Both at once, it reads `abandoned`, by the
 *  deactivation. Reactivated by authority's own act, one closed here before still reads closed as it was here;
 *  `reopenProject` ends both. */
// canon:tg3dnr — A project's states
// canon:c8ww8a — Only owners deactivate and reactivate a project
export type Life =
  | { readonly is: "open" }
  | {
      readonly is: "closed";
      readonly as: ClosedAs;
      readonly by: Actor | null;
      readonly at: Instant | null;
      readonly why: Written | null;
      readonly supersededBy: Id<string> | null;
      readonly left: LeftUnknown | null;
    };

/** Takes an open project, what it is closed as, why in the owner's words, or `null`, and, for one superseded, the
 *  project that took its place, which the caller has joined, or `null`; and closes it, keeping beside it the gaps as
 *  they stand. It needs neither a quiet project nor a met condition, and answers what still goes on in it, which
 *  `readProject` tells an owner before.
 *
 *  There is one closed state. `abandoned` is authority's deactivation, which this act makes through authority's own op
 *  once what is kept here is written; the project is closed when that lands, and not before. `resolved` and
 *  `superseded` are kept here. The owner's words are kept here alone and never given to authority, so that they can be
 *  expunged. A project deactivated by authority's own act has kept no gaps, and its watches go on: closed as
 *  `abandoned` by this one, which then calls nothing of authority, both are made good. That is refused,
 *  `lifecycle_unchanged`, once nothing of it is left to do.
 *
 *  What closing stops: the project's sweeps (`standingReader`); the watching of its work, with the watches that stand
 *  for its sake alone; what it is told of a quiet spell, of gaps and of milestones; and the pull of its gaps on the
 *  order of work.
 *
 *  What goes on, each until a member stops it where it is kept: a watch or a named request that a member asked for; a
 *  step under way; and a run of the assistant already begun, which `work` does not tell of. It refuses no member's act
 *  but `watchWork`, deletes nothing, and leaves every stance, date and account as it was; `readProject` says whether
 *  anything was changed since. An owner's act. Rung: reasoned. */
// canon:tg3dnr — A project's states
// canon:c8ww8a — Only owners deactivate and reactivate a project
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export const closeProject: Op<
  {
    readonly project: string;
    readonly as: ClosedAs;
    readonly why: string | null;
    readonly supersededBy: string | null;
  },
  { readonly life: Life; readonly work: WorkGoesOn },
  OwnerRefused | LifecycleUnchanged | ThingUnknown | TextMalformed,
  "authored"
> = closeProjectImpl;
/** Takes a closed project and why, and opens it again, however it was closed, authority's deactivation included. Its
 *  stage is then computed afresh. What was kept of the closing stays in its history. Watching is not set going again by
 *  it. An owner's act. Rung: reasoned. */
// canon:tg3dnr — A project's states
// canon:c8ww8a — Only owners deactivate and reactivate a project
export const reopenProject: Op<
  { readonly project: string; readonly reason: string },
  { readonly life: Life },
  OwnerRefused | LifecycleUnchanged | TextMalformed,
  "authored"
> = reopenProjectImpl;
/** Takes a project, a position (or `null`) and a limit, and answers how it stands and each time it was closed or opened
 *  again, newest first, with who, when, why and what was left unknown. */
// canon:tg3dnr — A project's states
export const projectLife: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  {
    readonly life: Life;
    readonly history: ProjectsPage<
      | Extract<Life, { readonly is: "closed" }>
      | { readonly is: "reopened"; readonly by: Actor; readonly at: Instant; readonly why: Written | null }
    >;
  },
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = projectLifeImpl;

// ---- the stage, and how ready its cases are ----

/** A project's stage. `matured`: it stands concluded on a question, or has published a case. `investigating`: a question
 *  it draws on has evidence cited to it. `forming`: neither. `closed`: its owners' act. */
// canon:tg3dnr — A project's states
export type Stage = "forming" | "investigating" | "matured" | "closed";
/** What a stage not reached would take, by the rule that computes it: a question with a leg; or a question concluded or
 *  a case published, either of which is enough. */
// canon:e7r034 — Project
export type StageNeeds = "question_with_evidence" | "question_concluded_or_case_published";
/** One of the stages in order: whether it was reached, by what the caller may see, and `null` where that does not reach
 *  it and something is withheld from them, or could not be read; what earns it now, a question or a case, `null` where a
 *  later stage was reached without it; since when that earns it, so that a withdrawal moves it; and what one not reached
 *  needs, `null` for one reached, for one that cannot be told and for every one of a closed project. */
// canon:e7r034 — Project
export type StageShown = {
  readonly stage: Exclude<Stage, "closed">;
  readonly reached: boolean | null;
  readonly earnedBy: QuestionId | Id<"CASE"> | null;
  readonly since: Instant | null;
  readonly needs: StageNeeds | null;
};
/** How far a project has come: its stage, or `undetermined` with the furthest that is established; the three computed
 *  stages; its life; and whether a question it draws on, or what one rests on, is withheld from the caller. Then a stage
 *  that nothing they see earns is not told, whether or not it was reached. A closed project's three say how far it had
 *  come, and one abandoned never reads as finished. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
// canon:tg3dnr — A project's states
// canon:1j31gn — An abandoned project never reads as a finished one
// canon:srvcd5 — The three ladders members see, and a closed project's
export type StageRead = {
  readonly stage: Stage | "undetermined";
  readonly atLeast: Exclude<Stage, "closed"> | null;
  readonly stages: readonly StageShown[];
  readonly life: Life;
  readonly withheld: boolean;
};
/** Takes a project, and answers its stage, worked out now from the questions it draws on and what it has published. No
 *  act sets it and nothing keeps it. A question set aside by the project still counts; one it left does not, nor does a
 *  question's own conclusion outside it. */
// canon:tg3dnr — A project's states
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
export const projectStage: Op<{ readonly project: string }, StageRead, ArgumentsMalformed | NotForYou, "look"> =
  projectStageImpl;

/** How ready a case is, by the furthest step met: nothing written; a draft; checked inside the team; fit to be shown
 *  outside; published. */
// canon:dcwvjr — A work product's readiness
export type Readiness = "absent" | "draft" | "internally_checked" | "externally_compliant" | "distributed";
/** Whether a step that rests on recorded evaluations was passed; `not_yet_evaluated` while none is recorded, and never
 *  inferred from a signature or a publication. */
// canon:dcwvjr — A work product's readiness
export type Evaluated = "passed" | "failed" | "not_yet_evaluated";
/** One case of a project: the draft it is written in, or the case published, or both; the furthest step met; the two
 *  that rest on evaluations; and how many editions are published. */
// canon:dcwvjr — A work product's readiness
export type CaseReadiness = {
  readonly draft: CaseDraftId | null;
  readonly case: Id<"CASE"> | null;
  readonly readiness: Exclude<Readiness, "absent">;
  readonly internal: Evaluated;
  readonly external: Evaluated;
  readonly editions: number;
};
/** Takes a project, a position (or `null`) and a limit, and answers each of its cases by its own evidence, and the
 *  furthest any has come, `absent` where it has none. No case's step is another's, and no strength is given for one. A
 *  draft is told to those who have joined alone; `draftsUnread` says that the caller is not told of them. */
// canon:dcwvjr — A work product's readiness
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
export const caseReadiness: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  {
    readonly furthest: Readiness;
    readonly cases: ProjectsPage<CaseReadiness>;
    readonly draftsUnread: boolean;
  },
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = caseReadinessImpl;

// ---- the objective and its condition ----

/** What an objective is about, by which the work is placed: persons, bodies, places or things of the registry; and the
 *  days it covers, open at either end. Neither is a limit on what may be found. */
export type ObjectiveScope = {
  readonly about: readonly EntityId[];
  readonly from: string | null;
  readonly to: string | null;
};
/** The most entries an objective is about, and the most needs of one condition. */
export const OBJECTIVE_MAX: { readonly about: 50; readonly needs: 20 } = OBJECTIVE_MAXImpl;
/** What a project is trying to establish: what it says; what it is about; who last wrote it and when; and why it was
 *  revised, `null` for the first. */
// canon:epy7ft — Objective
export type Objective = {
  readonly statement: Written;
  readonly scope: ObjectiveScope;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
};

/** The name of one need of a condition, given when it is first written and kept while the need stays the same. */
export type NeedKey = Branded<string, "NeedKey">;
/** The amount an instance must come to for a need to count it: bounds, at least one, as exact decimals; the currency;
 *  the kind and phase of the facts counted, `null` for any; and the days their period lies in. Facts that may not be
 *  added together leave the instance undetermined, never out. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
// canon:8ghvb1 — Undetermined is a first-class answer
export type AmountWanted = {
  readonly min: string | null;
  readonly max: string | null;
  readonly currency: string;
  readonly kind: string | null;
  readonly phase: string | null;
  readonly from: string | null;
  readonly to: string | null;
};
/** One thing the record must hold for the matter to be decided, in the record's own terms and never as the answer hoped
 *  for.
 *  - `flow`: that the instances of a declared flow are held whole. Whose: an entity itself, or those that stand in a
 *    relation to it, and of those, `null` for any, the ones of a kind or coming to an amount. Each is to have the
 *    stages named, and its connections a letter at least that given, or any for `null`. What share of them is enough, a
 *    whole number of hundredths from 1 to 100.
 *  - `evidence`: that what bears on a question reaches a letter on capture, on connection, or both. The version the
 *    project stands on is read, or, while it stands on none, the live basis. Whether it was concluded, and what it
 *    claims, is no part of it. */
// canon:k57r2b — Condition
// canon:gxsbf8 — An objective states what would satisfy it in the record's own vocabulary
// canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
// canon:07h1b2 — The objective is the measure throughout, and the evidence decides it
export type Need =
  | {
      readonly needs: "flow";
      readonly progression: ProgressionKey;
      readonly of: EntityId;
      readonly through: RelationKind | null;
      readonly ofKind: string | null;
      readonly amount: AmountWanted | null;
      readonly stages: readonly string[];
      readonly letter: GradeLetter | null;
      readonly share: number;
    }
  | {
      readonly needs: "evidence";
      readonly question: QuestionId;
      readonly capture: Exclude<GradeLetter, "D"> | null;
      readonly connection: GradeLetter | null;
    };
/** A condition as it stands: each need the caller may see, all of which it takes; whether it has one that is withheld
 *  from them; who last wrote it, when and why. */
// canon:k57r2b — Condition
export type Condition = {
  readonly needs: readonly (Need & { readonly key: NeedKey })[];
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written;
};
/** A need is not of its shape: a share or a letter out of range, an amount with no bound, no stage, or an evidence need
 *  that names no letter; the items name each by its place. */
export type NeedMalformed = "need_malformed";

/** Takes a project, what it is to establish, what that is about, why, `null` only for a first, the persons in no public
 *  role the member means to name, and the act that wrote what they read; and writes the objective, earlier ones staying
 *  in its history. A project may be worked in before it has one, and every read says that it has none. It changes no
 *  condition. Rung: reasoned. */
// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:jdbv4c — Officials are investigated in their official acts, and an investigation may concern anyone whose acts bear on a public body's act
export const stateObjective: Op<
  {
    readonly project: string;
    readonly statement: Wording;
    readonly scope: { readonly about: readonly string[]; readonly from: string | null; readonly to: string | null };
    readonly reason: string | null;
    readonly acknowledged: readonly string[];
    readonly was: string | null;
  },
  { readonly objective: Objective },
  ActRefused | Moved | EntityUnknown | PersonUnacknowledged | ReasonMissing | TooMany | DayMalformed | TextMalformed,
  "authored"
> = stateObjectiveImpl;
/** The act replaces something, and no reason is given. */
export type ReasonMissing = "reason_missing";
/** The project has no objective, so nothing can be said to meet it. */
export type ObjectiveMissing = "objective_missing";
/** Takes a project with an objective, its needs, or an empty list to have no condition, why, and the act that wrote the
 *  condition they read, or took it away; and writes the condition, earlier ones staying in its history, answering it
 *  with this act. A need withheld from the member stands as it was, though they send an empty list, and the answer says
 *  that something is withheld; the bound counts only what they give. It says what the record must hold, and no act says
 *  that it does. While the work is watched, the project's watches are made to fit what it now names, in the same act
 *  (`watched`); with no need left, the watching ends with it, and `watched` is `null`. Rung: reasoned. */
// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export const setCondition: Op<
  {
    readonly project: string;
    readonly needs: readonly AsData<Need>[];
    readonly reason: string;
    readonly acknowledged: readonly string[];
    readonly was: string | null;
  },
  {
    readonly condition: Condition | null;
    readonly act: ActId;
    readonly watched: readonly InvestigationSource[] | null;
  },
  | ActRefused
  | Moved
  | ObjectiveMissing
  | NeedMalformed
  | ProgressionUnknown
  | StageUnknown
  | EntityUnknown
  | QuestionUnknown
  | PersonUnacknowledged
  | TooMany
  | TextMalformed,
  "authored"
> = setConditionImpl;
/** Takes a project, a position (or `null`) and a limit, and answers every objective and condition it had, newest first.
 *  A condition with a need on what the caller may not see is given without that need, and the page says so. */
// canon:v93nft — Members write the objective and its condition, and may revise them with a reason
export const objectiveHistory: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<
    | { readonly was: "objective"; readonly objective: Objective }
    | { readonly was: "condition"; readonly condition: Condition }
    | { readonly was: "no_condition"; readonly by: Actor; readonly at: Instant; readonly why: Written }
  >,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = objectiveHistoryImpl;

// ---- progress and the gaps ----

/** Whether a condition is met: `met` and `not_met` from the record; `undetermined`; or `cannot_be_computed`, for want of
 *  an objective or of a condition, which is never told as met, as unmet or as nothing done. */
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
// canon:8ghvb1 — Undetermined is a first-class answer
export type ProgressState = "met" | "not_met" | "undetermined" | "cannot_be_computed";
/** Why progress reads so: there is no objective, or no condition; no instance of the flow is held; some could not be
 *  read or judged, and they would decide it; more are held than one reading takes; or a need is withheld from the
 *  caller. */
export type ProgressWhy =
  "no_objective" | "no_condition" | "nothing_matched" | "some_undetermined" | "cut_short" | "withheld";
/** How one need stands. For a flow: how many instances matched, meet it, fall short and cannot be told, and the share
 *  it takes. For evidence: the letters now, with testimony beside them; on which axes they fall short; and whether
 *  something the question rests on is withheld from the caller, which the letters count, as `slice/inquiry` gives them
 *  to all. */
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:m3nb22 — A count is a disclosure
export type NeedProgress = { readonly key: NeedKey; readonly state: Exclude<ProgressState, "cannot_be_computed"> } & (
  | {
      readonly needs: "flow";
      readonly why: Extract<ProgressWhy, "nothing_matched" | "some_undetermined" | "cut_short"> | null;
      readonly matched: number;
      readonly meeting: number;
      readonly short: number;
      readonly undetermined: number;
      readonly share: number;
    }
  | {
      readonly needs: "evidence";
      readonly question: QuestionId;
      readonly strength: FrozenStrength;
      readonly shortOn: readonly Exclude<Axis, "testimony">[];
      readonly withheld: boolean;
    }
);
/** How far the record has come toward a condition, worked out at the instant given: whether it is met, with why where
 *  that is not told, and each need the caller may see. With a need withheld from them it is `not_met` where one they see
 *  is, and else `undetermined`, `withheld`, however the other stands (rule: what is withheld). */
export type Progress = {
  readonly state: ProgressState;
  readonly why: ProgressWhy | null;
  readonly needs: readonly NeedProgress[];
  readonly at: Instant;
};
/** The most instances one need reads. Past it the need is undetermined, `cut_short`. */
export const INSTANCES_MAX: 1000 = INSTANCES_MAXImpl;
/** Takes a project, and answers how far the record has come, worked out now and kept nowhere. No member's word, no
 *  count of work done and no conclusion enters it. What is held is read under the caller's own sight, so where a
 *  document is limited to other projects two members may read different counts, and neither is told of it: `withheld`
 *  is said only of what the condition itself names. An instance met because a records request was answered that none
 *  exists is counted as meeting, and `instancesOf` says so. */
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:07h1b2 — The objective is the measure throughout, and the evidence decides it
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
// canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const progressOf: Op<{ readonly project: string }, Progress, ArgumentsMalformed | NotForYou, "look"> =
  progressOfImpl;
/** The condition has no need of that name, or it is no flow's. */
export type NeedUnknown = "need_unknown";
/** One instance of a flow as a need reads it: whose; whether it meets it, falls short, or cannot be told; the stages it
 *  lacks, each as the timeline reads it; the stages for which a records request was answered that no such record exists,
 *  with that request; the letter its connections have and the link that sets it; and the amount it comes to with the
 *  facts it was added up from, or why it cannot be. */
// canon:wz8wnr — Set the objective's success condition and read progress and gaps
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
export type InstanceRead = {
  readonly of: EntityId;
  readonly state: "meets" | "short" | "undetermined";
  readonly lacks: readonly StageReading[];
  readonly noneExists: readonly { readonly stage: string; readonly request: Id<string>; readonly at: Instant }[];
  readonly letter: GradeLetter | null;
  readonly weakest: Id<string> | null;
  readonly amount:
    | { readonly total: string; readonly from: readonly MoneyFactId[] }
    | { readonly total: null; readonly why: "not_addable" | "period_undetermined" | "too_many" }
    | null;
};
/** Takes a project, a need of its condition on a flow, a state or `null` for any, a position (or `null`) and a limit,
 *  and answers the instances it reads, those short first. */
// canon:wz8wnr — Set the objective's success condition and read progress and gaps
export const instancesOf: Op<
  {
    readonly project: string;
    readonly need: string;
    readonly state: InstanceRead["state"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ProjectsPage<InstanceRead>,
  ArgumentsMalformed | NotForYou | NeedUnknown | PositionMalformed,
  "look"
> = instancesOfImpl;

/** The name of a gap: the same while the same thing is missing, whoever asks. */
export type GapKey = Branded<string, "GapKey">;
/** Something the condition needs that the record does not yet hold: a stage of one instance, with how it reads; an
 *  instance whose connections are too weak, with the link to strengthen; a question whose evidence falls short, and on
 *  which axes; or that no instance of a flow is held at all. Two short instances are two gaps. */
// canon:erj0js — Gap
// canon:wz8wnr — Set the objective's success condition and read progress and gaps
export type Gap = { readonly gap: GapKey; readonly need: NeedKey } & (
  | {
      readonly lacks: "stage";
      readonly progression: ProgressionKey;
      readonly of: EntityId;
      readonly stage: StageReading;
    }
  | {
      readonly lacks: "connection";
      readonly progression: ProgressionKey;
      readonly of: EntityId;
      readonly has: GradeLetter | null;
      readonly wanted: GradeLetter;
      readonly weakest: Id<string> | null;
    }
  | {
      readonly lacks: "evidence";
      readonly question: QuestionId;
      readonly on: readonly Exclude<Axis, "testimony">[];
    }
  | { readonly lacks: "any_instance"; readonly progression: ProgressionKey; readonly of: EntityId }
);
/** Takes a project, a position (or `null`) and a limit, and answers what is missing, worked out now: the work list. What
 *  cannot be told is no gap, and `progress` says that some could not. What a member adopted into the objective is told
 *  beside them by `slice/understanding`'s `adoptedInto`. */
// canon:erj0js — Gap
// canon:gxsbf8 — An objective states what would satisfy it in the record's own vocabulary
// canon:t2phg0 — From aspiration to finding
export const gapsOf: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  { readonly progress: ProgressState; readonly gaps: ProjectsPage<Gap> },
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = gapsOfImpl;

// ---- the bar ----

/** A project's bar as declared: the letters; who declared it, when and why. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
export type BarDeclared = { readonly bar: Bar; readonly by: Actor; readonly at: Instant; readonly why: Written };
/** The bar is as asked already. */
export type BarUnchanged = "bar_unchanged";
/** Takes a project, its bar, or `null` to withdraw it, why, and the act that declared the bar they read, or withdrew it;
 *  and declares it from now on, answering it with this act. A question is held to it
 *  nowhere but at publication and at an outward act: it stands in the way of no leg, no reading and no conclusion. A
 *  draft in hand reads the new one; a published edition keeps its own. An owner's act; no machine declares one. Rung:
 *  reasoned. */
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
export const declareBar: Op<
  {
    readonly project: string;
    readonly bar: AsData<Bar> | null;
    readonly reason: string;
    readonly was: string | null;
  },
  { readonly bar: BarDeclared | null; readonly act: ActId },
  OwnerRefused | Moved | BarUnchanged | TextMalformed,
  "authored"
> = declareBarImpl;
/** Takes a project, a position (or `null`) and a limit, and answers its bar, `null` for none; the last act on it, `null`
 *  where it never had one; the team's default, which
 *  is offered to an owner to declare and is never taken for the project's own; and each bar it had, newest first, a
 *  withdrawal with `bar` `null`. */
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
// canon:pzvntd — Declare the evidence bar for a project; set the team's default
export const projectBar: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  {
    readonly bar: BarDeclared | null;
    readonly last: ActId | null;
    readonly teamDefault: Bar | null | "undetermined";
    readonly history: ProjectsPage<Omit<BarDeclared, "bar"> & { readonly bar: Bar | null }>;
  },
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = projectBarImpl;

// ---- a project and its questions ----

/** Where a project stands with a question it drew on. `open`: it is working on it. `concluded`. `deferred` and
 *  `dismissed`: set aside by this project alone. `left`: it draws on it no longer. None of them is the question's own
 *  state, and no other project's is moved by it. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:nfybh0 — "Concluded" belongs to a project's relationship with an inquiry
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export type StanceState = "open" | "concluded" | "deferred" | "dismissed" | "left";
/** The version a project stands on: its name, the digest that pins it, who chose it, when and why, `null` where it came
 *  of concluding; and whether it is still accepted and what it was, `null` where that cannot be told. */
// canon:yjgg4b — The life of an inquiry
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export type StandsOn = {
  readonly version: string;
  readonly digest: Sha256Hex;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly holds: boolean | null;
};
/** A bias statement of the lens in force for the project, applied by it to its own reading of a leg or of its claim: the
 *  statement, what it did, the lens' fingerprint, who applied it and when. The question shows nothing of it. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type AppliedInProject = {
  readonly statement: StatementRef;
  readonly effect: AppliedStatement["effect"];
  readonly leg: LegKey | null;
  readonly fingerprint: LensFingerprint;
  readonly by: Actor;
  readonly at: Instant;
};
/** What would overturn a conclusion, as it is kept: stated, or its absence with who accepted it and when; or that it was
 *  stated and its words are gone, and why, which is never taken for an absence. */
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type FalsifierKept = Falsifier | { readonly stated: null; readonly gone: WordsGone };
/** One entry of a project's record of conclusions on a question. It is only ever added to, and the latest is the
 *  project's stance.
 *  - `concluded`: the version adopted; its claim, word for word, `null` once expunged; what would overturn it, or that
 *    none was stated, with who accepted that and when; and a comment, which is no evidence.
 *  - `looked_again`: that a member looked at what had moved and the conclusion stands, with their note.
 *  - `withdrawn`: that it was taken back, and why.
 *  The first two carry the lens they were made under. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
// canon:9b0gb8 — Every work product cites the manifest in force when it was made
export type ConclusionEntry = { readonly act: ActId; readonly by: Actor; readonly at: Instant } & (
  | {
      readonly did: "concluded";
      readonly version: string;
      readonly digest: Sha256Hex;
      readonly claim: string | null;
      readonly falsifier: FalsifierKept;
      readonly falsifierDrafted: DraftMark | null;
      readonly comment: Written | null;
      readonly lens: LensStamp;
    }
  | { readonly did: "looked_again"; readonly note: Written; readonly lens: LensStamp }
  | { readonly did: "withdrawn"; readonly why: Written }
);
/** One act on a stance, as its record keeps it: a conclusion's entry; that the project drew on the question; that it was
 *  set aside, taken up again or left, and why; the version it came to stand on, `null` for none, and why; or a bias
 *  statement applied to a leg or to the claim (`null`), `null` as its effect once taken off. */
// canon:9ms31w — Set a question aside (defer or dismiss) with a reason
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export type StanceEntry =
  | ConclusionEntry
  | ({ readonly act: ActId; readonly by: Actor; readonly at: Instant } & (
      | { readonly did: "drawn_on" }
      | { readonly did: "set"; readonly to: Exclude<StanceState, "concluded">; readonly why: Written }
      | { readonly did: "stood_on"; readonly version: string | null; readonly why: Written }
      | {
          readonly did: "applied";
          readonly statement: StatementRef;
          readonly leg: LegKey | null;
          readonly effect: AppliedStatement["effect"] | null;
        }
    ));

/** Whether a project's stance is to be looked at again, and why: each cause that `slice/understanding` finds on the
 *  version it stands on; that the version is accepted no longer, was expunged, or its question was divided or set
 *  aside by the team; that its question was superseded, withdrawn or removed, by the record's own flag on the stance,
 *  which cites nothing else, so that a flag tells of nothing the caller may not see; what could not be read; and whether
 *  something the version rests on is withheld from the caller, which is said whether or not anything became of it, a
 *  cause they may not see being no cause here. What was looked at since is not among them until it moves again. With
 *  both lists empty and nothing withheld, everything was read and nothing moved. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export type LookAgain = {
  readonly causes: readonly (
    | { readonly is: "finding"; readonly cause: Cause }
    | {
        readonly is:
          | "version_not_accepted"
          | "version_expunged"
          | "question_divided"
          | "question_set_aside"
          | "flagged";
        readonly at: Instant | null;
      }
  )[];
  readonly unread: readonly (Unread | "question" | "version")[];
  readonly withheld: boolean;
};

/** A project's relationship with one question, as it is listed: the stance's id; the last act on it, whatever it was,
 *  which the next one names (`Moved`); the question, its words and its own state; where the project stands; the version
 *  it stands on, or `null`; its conclusion that stands, or `null`; why it was set aside or left, by whom and when, or
 *  `null`; whether there is something to look at again, `null` where that could not be told, or where nothing is that
 *  the caller may see and something is withheld from them; and since when the project draws on it and who drew it. */
// canon:343836 — A write over a stale base is never silently applied
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export type StanceListed = {
  readonly stance: StanceId;
  readonly act: ActId;
  readonly question: QuestionId;
  readonly words: string;
  readonly questionState: QuestionState;
  readonly state: StanceState;
  readonly stands: StandsOn | null;
  readonly conclusion: Extract<ConclusionEntry, { readonly did: "concluded" }> | null;
  readonly aside: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly lookAgain: boolean | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** The project does not draw on the question, or not any more. A question the call may not see answers
 *  `question_unknown`. */
export type NotDrawnOn = "not_drawn_on";
/** The project stands concluded on the question: it withdraws that first. */
// canon:frcdtw — A conclusion never reverts by itself; reopening is a member's act with a name and a date
export type StanceConcluded = "stance_concluded";
/** The stance is so already. */
export type StanceUnchanged = "stance_unchanged";
/** The project set the question aside: it is taken up again first. */
export type StanceAside = "stance_aside";

/** Takes a project and a question the member may see, and has the project draw on it, or draw again on one it left. One
 *  it draws on already is answered as it stands. It copies nothing, asks nobody's leave and is told to no other project
 *  but as `slice/inquiry`'s `drawingsOf` has it. A question asked within a project is drawn on by this act too, which
 *  the screen makes with the asking. Rung: reversible. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:gs4p67 — A project does not own a line of inquiry
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export const drawOn: Op<
  { readonly project: string; readonly question: string },
  { readonly stance: StanceListed; readonly already: boolean },
  ActRefused | QuestionUnknown | QuestionDivided | QuestionAside,
  "authored"
> = drawOnImpl;
/** Takes a project, a question it draws on, whether the project defers it, dismisses it, takes it up again or leaves
 *  it, why, and the last act on the stance they saw; and records it for this project alone. Set aside, the question
 *  stays among the project's; left, it does not, and its record stays readable. The question, its evidence and every
 *  other project's stance are as they were. A milestone that waits for it reads stuck. Rung: reasoned. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
// canon:9ms31w — Set a question aside (defer or dismiss) with a reason
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export const setStance: Op<
  {
    readonly project: string;
    readonly question: string;
    readonly to: "open" | "deferred" | "dismissed" | "left";
    readonly reason: string;
    readonly was: string;
  },
  { readonly stance: StanceListed },
  ActRefused | QuestionUnknown | NotDrawnOn | Moved | StanceConcluded | StanceUnchanged | TextMalformed,
  "authored"
> = setStanceImpl;
/** Takes a project, a question it draws on, an accepted version of it, or `null` to stand on none, why, and the last act
 *  on the stance they saw; and has the project stand on it. It writes nothing on the question. Rung: reversible. */
// canon:yjgg4b — The life of an inquiry
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const standOn: Op<
  {
    readonly project: string;
    readonly question: string;
    readonly version: string | null;
    readonly reason: string;
    readonly was: string;
  },
  { readonly stance: StanceListed },
  | ActRefused
  | QuestionUnknown
  | QuestionDivided
  | NotDrawnOn
  | Moved
  | StanceConcluded
  | StanceAside
  | StanceUnchanged
  | VersionUnknown
  | VersionNotAccepted
  | TextMalformed,
  "authored"
> = standOnImpl;
/** Takes a project, a question it draws on, the version concluded on, what would overturn it, stated or said to be
 *  absent, with the mark of a machine's draft of that, a comment or `null`, and the last act on the stance they saw;
 *  and concludes for the project, which adopts that version's claim word for word and stands on it from then on. A
 *  version the member wrote themselves is accepted by the same act. Concluding again, on the same version or another,
 *  adds an entry, and is how a project judges anew under another lens.
 *
 *  Nothing is weighed against it: no strength, bar, hunch, gap or other project's conclusion. The question is not
 *  moved, nor its own conclusion. The version is read, and its digest kept, before the entry is written: accepted by
 *  this act and then cut short, it stays accepted, and the act is made again. Rung: reasoned; no machine concludes. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
// canon:2k0v3e — A check that needs another scope's state reads it before the commit and records what it relied on
export const conclude: Op<
  {
    readonly project: string;
    readonly question: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly falsifierDrafted: DraftMark | null;
    readonly comment: Wording | null;
    readonly was: string;
  },
  { readonly stance: StanceListed },
  | ActRefused
  | QuestionUnknown
  | QuestionDivided
  | NotDrawnOn
  | Moved
  | StanceAside
  | ConcludedElsewhere
  | VersionUnknown
  | VersionNotAccepted
  | ClaimMissing
  | VersionLegless
  | LegUncitable
  | FalsifierUnaccounted
  | FalsifierMalformed
  | TextMalformed,
  "authored"
> = concludeImpl;
/** The project has no conclusion on the question that stands. */
export type NotConcludedHere = "not_concluded_here";
/** Takes a project, a question it stands concluded on, why, and the last act on the stance they saw; and takes the
 *  conclusion back. The project goes on standing on the version. What was published stays as it was signed. Rung:
 *  reasoned. */
// canon:0cca4v — Withdraw a project's conclusion
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export const withdrawConclusion: Op<
  { readonly project: string; readonly question: string; readonly reason: string; readonly was: string },
  { readonly stance: StanceListed },
  ActRefused | QuestionUnknown | NotDrawnOn | Moved | NotConcludedHere | TextMalformed,
  "authored"
> = withdrawConclusionImpl;
/** Takes a project, a question it stands concluded on, what the member found on looking again, and the last act on the
 *  stance they saw; and records that the conclusion stands, closing every cause this project's stance has until it
 *  moves again, and the record's flag on the stance. It closes nothing on the question itself, whose re-evaluation is
 *  the team's (`slice/understanding`). Rung: reasoned. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const lookedAgain: Op<
  { readonly project: string; readonly question: string; readonly note: Wording; readonly was: string },
  { readonly stance: StanceListed },
  ActRefused | QuestionUnknown | NotDrawnOn | Moved | NotConcludedHere | TextMalformed,
  "authored"
> = lookedAgainImpl;
/** Takes a project, a question it draws on, a leg of the version it stands on, or `null` for the claim it adopted, a
 *  statement in force in the project's lens and what it does there, or `null` to take it off, and the last act on the
 *  stance they saw; and records it with this project's reading alone, answering the stance and what is applied. It may
 *  lower a letter or leave a leg out, never raise one. Rung: reversible. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export const applyInProject: Op<
  {
    readonly project: string;
    readonly question: string;
    readonly leg: string | null;
    readonly statement: { readonly set: string; readonly statement: string };
    readonly effect: AppliedStatement["effect"] | null;
    readonly was: string;
  },
  { readonly stance: StanceListed; readonly applied: readonly AppliedInProject[] },
  | ActRefused
  | QuestionUnknown
  | NotDrawnOn
  | Moved
  | LegUnknown
  | NotConcludedHere
  | StatementNotInForce
  | EffectMalformed,
  "authored"
> = applyInProjectImpl;

/** A question as the project reads it: the version read, or `null` for the live basis; its strength on each axis, with
 *  the project's own stance taken on each question beneath, and its lens applied; how that stands to the bar; how many
 *  legs support the claim and how many cut against it, of those the caller may see; the statements applied; and
 *  whether something it rests on is withheld from the caller, or could not be read. */
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:xndp3h — Strength is derived, never stated
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
export type ProjectReading = {
  readonly version: string | null;
  readonly strength: FrozenStrength;
  readonly against: AgainstBar;
  readonly supports: number;
  readonly cutsAgainst: number;
  readonly applied: readonly AppliedInProject[];
  readonly withheld: boolean;
  readonly whole: boolean;
};
/** Takes a project, states or `null` for every one but `left`, a position (or `null`) and a limit, and answers its
 *  questions, the last changed first. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
export const stances: Op<
  {
    readonly project: string;
    readonly states: readonly StanceState[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ProjectsPage<StanceListed>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = stancesImpl;
/** Takes a project and a question it draws on or drew on, a position (or `null`) and a limit, and answers the stance,
 *  the question as the project reads it, what is to be looked at again, and its record, newest first: every
 *  act on it. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const readStance: Op<
  { readonly project: string; readonly question: string; readonly after: string | null; readonly limit: number },
  {
    readonly stance: StanceListed;
    readonly reading: ProjectReading;
    readonly lookAgain: LookAgain;
    readonly record: ProjectsPage<StanceEntry>;
  },
  ArgumentsMalformed | NotForYou | QuestionUnknown | NotDrawnOn | PositionMalformed,
  "look"
> = readStanceImpl;
/** Takes a project, a position (or `null`) and a limit, and answers where the evidence stands: each question it draws on
 *  and has not left, with the question as the project reads it, and its legs for and against told alike. They come in
 *  the order drawn, which says nothing of weight. No figure joins one question to another. */
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:apbm80 — Finds that cut against what members expect are shown as prominently as those that support it
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export const whereEvidenceStands: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<StanceListed & { readonly reading: ProjectReading }>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = whereEvidenceStandsImpl;

// ---- what else moved under a project's work ----

/** A flag the record set on something of the project's because what that cites was superseded, withdrawn, changed or
 *  removed: on its work (what its condition and milestones name), on its selection, on one account, or on a stance that
 *  does not stand concluded, one that does being `LookAgain`'s; each thing that moved, how and when, of what the caller
 *  may see; the last instant among those shown; and whether the flag has another cause, which is withheld from the
 *  caller. It says what is to be looked at, and moves nothing. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tnxf4b — The removal of cited material is never silent
export type FlagShown = {
  readonly on: "work" | "selection" | AccountId | StanceId;
  readonly moved: readonly {
    readonly source: Id<string>;
    readonly cause: CascadeEvent["cause"];
    readonly at: Instant;
  }[];
  readonly last: Instant;
  readonly withheld: boolean;
};
/** Takes a project, a position (or `null`) and a limit, and answers the flags that stand on it, a flag of whose causes
 *  the caller may see none left out, and the page saying so. */
// canon:tnxf4b — The removal of cited material is never silent
export const flagsOn: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<FlagShown>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = flagsOnImpl;
/** Nothing of that name in the project is flagged. */
export type NotFlaggedHere = "not_flagged_here";
/** The flag has a cause withheld from the caller, as `flagsOn` said: a member who may see them all clears it. */
export type CauseWithheld = "cause_withheld";
/** Takes a project, what is flagged (`FlagShown`'s `on`), what the member found on looking, and the last instant they
 *  were shown (`FlagShown`'s `last`); and records that it was looked at, which clears the flag until something moves
 *  again. What they would change they change by its own act: this one changes nothing else. A stance that stands
 *  concluded is looked at by `lookedAgain`, and refused here. Rung: reasoned. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const lookedAtFlag: Op<
  { readonly project: string; readonly on: string; readonly note: Wording; readonly seen: string },
  { readonly cleared: true },
  ActRefused | NotFlaggedHere | StanceConcluded | CauseWithheld | Moved | TextMalformed,
  "authored"
> = lookedAtFlagImpl;

// ---- the selection ----

/** Something a project selected: a document, a finding or question, an entry of the registry, a fact or any other thing
 *  the record holds, by its id; or a passage. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export type Selected = { readonly record: Id<string> } | { readonly piece: PieceNamed };
/** A thing selected as an op is given it, unchecked. */
export type SelectedAsked = { readonly record: string } | { readonly piece: PieceAsked };
/** The most things one selection holds, and the most one act adds or removes. */
export const SELECTION_MAX: { readonly held: 5000; readonly atOnce: 500 } = SELECTION_MAXImpl;
/** A held set of `slice/find`'s changed since the member saw it, or that cannot be told, and they did not say to go on.
 *  Nothing is selected. */
export type SetMoved = "set_moved";
/** One change of a selection: what was added and what was removed, of what the caller may see; by whom, when, and why,
 *  or `null`; and the change it undid, or `null`. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export type SelectionChange = {
  readonly act: ActId;
  readonly added: readonly Selected[];
  readonly removed: readonly Selected[];
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly undid: ActId | null;
};
/** Takes a project; things to add, named one by one or as a set `slice/find` holds, with whether to go on though that
 *  set has moved; things to remove; and why, or `null`; and changes what the project selected. It holds each by
 *  reference. What is there already, or not there, is passed over. That something was selected is told nowhere outside
 *  the project, nor to whoever brought it in. Admitted to any joined member who holds contribute. Rung: reversible. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:jgrw4q — Content is team-wide; a project holds the content that bears on its objective by reference
// canon:fycvfs — A project's interest in material is a property of the project
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
export const changeSelection: Op<
  {
    readonly project: string;
    readonly add: readonly SelectedAsked[] | { readonly held: string; readonly thoughMoved: boolean };
    readonly remove: readonly SelectedAsked[];
    readonly why: string | null;
  },
  { readonly change: SelectionChange | null },
  ActRefused | ThingUnknown | SelectionUnknown | SetMoved | TooMany | TextMalformed,
  "authored"
> = changeSelectionImpl;
/** There is no such change, or nothing of it is left to undo. */
export type NothingToUndo = "nothing_to_undo";
/** Takes a project and a change of its selection, and undoes it by a change of its own: what it added goes and what it
 *  removed comes back, as far as nobody changed the same thing since. Rung: reversible. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export const undoSelection: Op<
  { readonly project: string; readonly change: string },
  { readonly change: SelectionChange },
  ActRefused | NothingToUndo | TooMany,
  "authored"
> = undoSelectionImpl;
/** Takes a project, a position (or `null`) and a limit, and answers what it selected, the newest first, with who chose
 *  each and when. A thing the record holds no longer is given with `gone`. */
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export const selection: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<{
    readonly selected: Selected;
    readonly by: Actor;
    readonly at: Instant;
    readonly gone: boolean;
  }>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = selectionImpl;
/** Takes a project, a position (or `null`) and a limit, and answers each change of its selection, newest first. */
// canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
export const selectionHistory: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<SelectionChange>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = selectionHistoryImpl;

/** Takes a project the caller was invited to and has not joined, or sees in full, a position (or `null`) and a limit,
 *  and answers what an invited member may see of it here: the questions it draws on, by their words, and the documents
 *  it selected, one of which it selected a passage among them, each once, of those the caller may see in the shared
 *  record. It gives no passage, no stance, no selection of anything else, no objective and no name of a member, and says
 *  of nothing that it was left out. The actions the project initiates, the skeleton's third part, are `slice/action`'s
 *  to answer. Admitted to a session alone. */
// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const projectSkeleton: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  {
    readonly items: readonly (
      | { readonly question: QuestionId; readonly words: string }
      | { readonly document: Id<string> }
    )[];
    readonly next: string | null;
  },
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | PositionMalformed,
  "look"
> = projectSkeletonImpl;

// ---- milestones ----

/** A milestone's name within its project, given when it is set. */
export type MilestoneKey = Branded<string, "MilestoneKey">;
/** Something a milestone waits for. */
// canon:twv1mv — Milestone
export type WaitsFor = { readonly question: QuestionId } | { readonly step: StepId };
/** Something a milestone waits for, unchecked. */
export type WaitsForAsked = { readonly question: string } | { readonly step: string };
/** The most milestones of a project that stand at once, and the most things one waits for. */
export const MILESTONES_MAX: { readonly standing: 100; readonly items: 100 } = MILESTONES_MAXImpl;
/** How many local days before its day a milestone reads `nearing`. */
export const MILESTONE_NEARS_DAYS: 7 = MILESTONE_NEARS_DAYSImpl;
/** How one thing waited for stands: done; not yet; or stuck, since the project deferred, dismissed or left the question,
 *  or the step was set aside or deleted. A question is done once this project stands concluded on it, and a step once it
 *  has ended, whatever came of it. */
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
export type WaitsForShown = WaitsFor & { readonly stands: "done" | "not_yet" | "stuck" };
/** A milestone: its name; the last act on it, which the next one names (`Moved`); what the project calls it, its day;
 *  what it waits for, of what the caller may see; how it stands; how its day looks; who set it and when; what was taken
 *  off it, by whom, when and why, of what the caller may see; and whether something it waits for, or that was taken off,
 *  is withheld from the caller. It is `stuck` where anything shown is; else `undetermined` where something is withheld,
 *  however that stands; else `met` when all is done, and `open` when not. Its day reads `overdue` only while something
 *  shown is not done, and `looks` is `null` once it is met, or its day is past and nothing shown is left to do. It is
 *  the project's own date and says nothing of any public body. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
// canon:twv1mv — Milestone
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export type Milestone = {
  readonly milestone: MilestoneKey;
  readonly act: ActId;
  readonly name: Written;
  readonly day: string;
  readonly waitsFor: readonly WaitsForShown[];
  readonly stands: "met" | "open" | "stuck" | "undetermined";
  readonly looks: "ahead" | "nearing" | "overdue" | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly takenOff: readonly {
    readonly item: WaitsFor;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written;
  }[];
  readonly remindMe: string | null;
  readonly withheld: boolean;
};
/** The project has no milestone of that name. */
export type MilestoneUnknown = "milestone_unknown";
/** A milestone waits for nothing, or nothing would be left for it to wait for. */
export type WaitsForNothing = "waits_for_nothing";
/** Takes a project, a milestone it revises or `null` for a new one, what to call it, its day, what it waits for, why,
 *  `null` only for a new one, and the act they saw last on it; and sets it. It waits for questions the project draws on
 *  and steps the member may see. Whatever it waited for that the new list leaves out is taken off, on the record, with
 *  that reason (`takenOff`), as `takeOffMilestone` does; what is withheld from the member stays, and the bound counts
 *  only what they give. Rung: reversible. */
// canon:twv1mv — Milestone
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export const setMilestone: Op<
  {
    readonly project: string;
    readonly milestone: string | null;
    readonly name: Wording;
    readonly day: string;
    readonly waitsFor: readonly WaitsForAsked[];
    readonly reason: string | null;
    readonly was: string | null;
  },
  { readonly milestone: Milestone },
  | ActRefused
  | MilestoneUnknown
  | Moved
  | ReasonMissing
  | QuestionUnknown
  | NotDrawnOn
  | StepUnknown
  | WaitsForNothing
  | TooMany
  | DayMalformed
  | TextMalformed,
  "authored"
> = setMilestoneImpl;
/** Takes a project, a milestone, something it waits for, or `null` for the whole milestone, why, and the act they saw
 *  last on it; and takes it off, on the record. What is left decides how the milestone stands, and what was taken off
 *  stays beside it, so that one met without it says so. Its last item is not taken off but with the milestone. Rung:
 *  reasoned. */
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export const takeOffMilestone: Op<
  {
    readonly project: string;
    readonly milestone: string;
    readonly item: WaitsForAsked | null;
    readonly reason: string;
    readonly was: string;
  },
  { readonly milestone: Milestone | null },
  ActRefused | MilestoneUnknown | Moved | ThingUnknown | WaitsForNothing | TextMalformed,
  "authored"
> = takeOffMilestoneImpl;
/** Takes a project, a milestone and the day on which the caller would be reminded of it, or `null` for none. It is seen
 *  by them alone while they are in the project, and ends when they leave it: the owners are then told once which
 *  milestones had one (`remindersLeft`). It needs no capability. */
export const remindMeOfMilestone: Op<
  { readonly project: string; readonly milestone: string; readonly on: string | null },
  { readonly milestone: Milestone },
  ArgumentsMalformed | NotASession | NotForYou | MilestoneUnknown | DayMalformed,
  "authored"
> = remindMeOfMilestoneImpl;
/** Takes a project, a position (or `null`) and a limit, and answers its milestones, those that stand first and by their
 *  day, then those taken off. */
// canon:twv1mv — Milestone
export const milestones: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<Milestone>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = milestonesImpl;

// ---- status reports ----

/** One line of a report's draft, as facts for words to be bound to: what happened or waits, what it is about, by whom,
 *  who is named only as the author of an act, and when. */
// canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export type ReportLine = {
  readonly says:
    | "step_ended"
    | "step_under_way"
    | "step_waits"
    | "found"
    | "leg_added"
    | "question_drawn_on"
    | "concluded"
    | "withdrawn"
    | "set_aside"
    | "question_waits"
    | "milestone_open"
    | "milestone_met"
    | "milestone_stuck"
    | "gap";
  readonly about: Id<string>;
  readonly by: Actor | null;
  readonly at: Instant | null;
};
/** Takes a project, a question it draws on or `null` for all its work, a position (or `null`) and a limit, and answers a
 *  draft worked out from the record since the last report kept for the same: what was done, what was found, what waits
 *  and what is missing, each line naming what it rests on. No AI makes it, and nothing is kept. It counts, ranks and
 *  compares no member. */
// canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
// canon:e2q1k0 — Status report
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export const draftReport: Op<
  {
    readonly project: string;
    readonly question: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  { readonly since: Instant | null; readonly progress: ProgressState; readonly lines: ProjectsPage<ReportLine> },
  ArgumentsMalformed | NotForYou | QuestionUnknown | NotDrawnOn | PositionMalformed,
  "look"
> = draftReportImpl;
/** A status report as a member kept it: on the project, or on one of its questions; its words, which are never changed;
 *  what it rests on, of what the caller may see, each with whether the record holds it no longer; whether anything it
 *  rests on is withheld from them; the report it corrects, or `null`, and those that correct it; by whom and when. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:e2q1k0 — Status report
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export type StatusReport = {
  readonly report: AccountId;
  readonly question: QuestionId | null;
  readonly text: Written;
  readonly rests: readonly { readonly record: Id<string>; readonly gone: boolean }[];
  readonly withheld: boolean;
  readonly corrects: AccountId | null;
  readonly correctedBy: readonly AccountId[];
  readonly by: Actor;
  readonly at: Instant;
};
/** No account of that kind has the id in this project. */
export type AccountUnknown = "account_unknown";
/** Takes a project, a question or `null`, the report's words, what it rests on, and the report it corrects or `null`;
 *  and keeps it as the member's dated account. None is ever asked for, due or reminded of, and none is published. Rung:
 *  reversible. */
// canon:e2q1k0 — Status report
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export const keepReport: Op<
  {
    readonly project: string;
    readonly question: string | null;
    readonly text: Wording;
    readonly rests: readonly string[];
    readonly corrects: string | null;
  },
  { readonly report: StatusReport },
  ActRefused | QuestionUnknown | NotDrawnOn | AccountUnknown | ThingUnknown | TooMany | TextMalformed,
  "authored"
> = keepReportImpl;
/** Takes a project, a question or `null` for all, a position (or `null`) and a limit, and answers the reports kept,
 *  newest first. */
// canon:e2q1k0 — Status report
export const reports: Op<
  {
    readonly project: string;
    readonly question: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ProjectsPage<StatusReport>,
  ArgumentsMalformed | NotForYou | QuestionUnknown | PositionMalformed,
  "look"
> = reportsImpl;

// ---- what members recall: the interview, claims to find, shared notes ----

/** The questions of the intake interview, in order: what happened; which public body, and where; since when; what was
 *  promised or expected, and by whom; what the member already has; and what they want to come of it. A member who fills
 *  in the page and one who speaks with the assistant are asked these and no others. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
export const INTERVIEW_QUESTIONS: readonly [
  "what_happened",
  "which_body_and_where",
  "since_when",
  "what_was_promised",
  "what_you_have",
  "what_you_want",
] = INTERVIEW_QUESTIONSImpl;
/** One of them. */
export type InterviewQuestion = (typeof INTERVIEW_QUESTIONS)[number];
/** An interview as a member kept it: their answers, each in their own words, one not given left out; the step it was
 *  done as, or `null`; the one it corrects, and whether it was withdrawn since. It is narrative: it says where to look,
 *  and is never evidence, a leg or what a public body said. What the member saw or heard firsthand is evidence once they
 *  record it as testimony, by `slice/content`'s `recordObservation`, which a screen offers beside such an answer; the
 *  observation is then what a leg cites, and may be tied to a claim as what was found. */
// canon:9xnnhg — What a member saw or heard firsthand may be recorded as testimony
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
export type Interview = {
  readonly interview: AccountId;
  readonly is: "as_recalled";
  readonly answers: readonly { readonly to: InterviewQuestion; readonly answer: Written }[];
  readonly step: StepId | null;
  readonly corrects: AccountId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant } | null;
};
/** Takes a project, the member's answers, which they have checked, the step it was done as or `null`, the interview it
 *  corrects or `null`, and the persons in no public role they mean to name; and keeps it. Nothing is made a question, a
 *  step or an objective by it. Rung: reversible. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const keepInterview: Op<
  {
    readonly project: string;
    readonly answers: readonly { readonly to: InterviewQuestion; readonly answer: Wording }[];
    readonly step: string | null;
    readonly corrects: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly interview: Interview },
  ActRefused | StepUnknown | AccountUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = keepInterviewImpl;

/** A private note a member shared with the project: its words as they were then, `null` once withdrawn or expunged; that
 *  it is narrative; who shared it and when; and who withdrew it and when, or `null`. A change of the author's own note
 *  never reaches it. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export type SharedNote = {
  readonly note: AccountId;
  readonly is: "narrative";
  readonly text: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant } | null;
};
/** The caller keeps no note of that name. */
export type NoteUnknown = "note_unknown";
/** Takes a project, one of the caller's own private notes and the persons in no public role they mean to name; and keeps
 *  a copy for the project's members to read, saying that it was shared. It is never evidence and never published. The
 *  note itself stays as private as it was. Rung: reversible. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const shareNote: Op<
  { readonly project: string; readonly note: string; readonly acknowledged: readonly string[] },
  { readonly shared: SharedNote },
  ActRefused | NoteUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = shareNoteImpl;
/** The account is another member's, who alone may withdraw it, still here or not; or is of a kind nobody withdraws. */
export type NotYoursToWithdraw = "not_yours_to_withdraw";
/** The account was withdrawn already. */
export type WithdrawnAlready = "withdrawn_already";
/** Takes a project and a shared note, an interview or a claim, and withdraws it: its words are shown to nobody from then
 *  on, nor are they in any claim quoted from it, whoever recorded that, which stands without them; and the project's
 *  record says that it was given and withdrawn, by whom and when. Its author alone may: no owner and no administrator
 *  does, and once the author has left the team or the project nobody does. It needs no capability. Withdrawing destroys
 *  nothing: what may not be held is expunged (`expungeFromProject`), whoever wrote it. Rung: reversible, since its author may give it again. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
export const withdrawAccount: Op<
  { readonly project: string; readonly account: string },
  { readonly withdrawn: { readonly by: Actor; readonly at: Instant } },
  ArgumentsMalformed | NotASession | NotForYou | AccountUnknown | NotYoursToWithdraw | WithdrawnAlready,
  "authored"
> = withdrawAccountImpl;

/** A claim in what a member recalls, about what a public body said or did: its words, in the member's own; the
 *  interview or shared note it is quoted from, or `null`, whose words they then stay, gone when those go; which body,
 *  or `null`; and how it stands. `as_recalled` until a member ties what was found, whatever a step came upon: then
 *  whether anyone has looked, by the steps taken to find it, and what they found at the last. `found`: what the record
 *  holds of it, `null` where the caller may not see that, by whom it was tied and when; the claim stays the member's
 *  words, and what is found speaks for itself. */
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
// canon:2gckj4 — In an answer, each baseline names what it rests on, and whether anyone has looked
export type RecalledClaim = {
  readonly claim: AccountId;
  readonly text: Written;
  readonly from: AccountId | null;
  readonly body: EntityId | null;
  readonly steps: readonly { readonly step: StepId; readonly state: StepState }[];
  readonly stands:
    | { readonly is: "as_recalled"; readonly looked: "not_yet" | "looking" | "looked_not_found" }
    | { readonly is: "found"; readonly found: Selected | null; readonly by: Actor; readonly at: Instant };
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: { readonly by: Actor; readonly at: Instant } | null;
};
/** The words are not in the account they are said to be from, or that was withdrawn or expunged and holds none. */
export type NotInAccount = "not_in_account";
/** Takes a project, a claim in the member's words, the account it is quoted from or `null`, the body it is about or
 *  `null`, and the persons in no public role they mean to name; and keeps it as something to find. Words quoted from an
 *  account are given with it, and stay under its author's say (`withdrawAccount`). Rung: reversible. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const recordClaim: Op<
  {
    readonly project: string;
    readonly text: Wording;
    readonly from: string | null;
    readonly body: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly claim: RecalledClaim },
  ActRefused | AccountUnknown | NotInAccount | EntityUnknown | PersonUnacknowledged | TextMalformed,
  "authored"
> = recordClaimImpl;
/** Takes a project, a claim, and a step taken to find it, or what was found, or `null` to say that it is not found after
 *  all; and ties it. It judges nothing of the claim and makes nothing evidence. Rung: reversible. */
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const tieToClaim: Op<
  {
    readonly project: string;
    readonly claim: string;
    readonly tie: { readonly step: string } | { readonly found: SelectedAsked | null };
  },
  { readonly claim: RecalledClaim },
  ActRefused | AccountUnknown | StepUnknown | ThingUnknown,
  "authored"
> = tieToClaimImpl;
/** Takes a project, the kinds asked for or `null` for all, a position (or `null`) and a limit, and answers what its
 *  members recalled and shared, newest first, one withdrawn without its words. */
// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
export const accounts: Op<
  {
    readonly project: string;
    readonly kinds: readonly ("interview" | "shared_note" | "claim")[] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  ProjectsPage<Interview | SharedNote | RecalledClaim>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = accountsImpl;

// ---- a member's own words, checked and kept for them alone ----

/** What the member says of one sentence of their own words, named by its words exactly as the text has them, unchecked:
 *  how it is stated, and what it cites, in the form that the package which checks them takes (`slice/filings`'
 *  `SentenceMark`). */
export type OwnMark = {
  readonly sentence: string;
  readonly as: OwnSentence["as"];
  readonly cites: readonly JsonValue[];
};
/** One sentence of a member's own words with its check: its words; how the member states it; what it cites, as the
 *  package that checks them reads it; what the record does not bear out in it or contradicts, each by its code with the
 *  words it is of, or `null`; and how the claim or position in it stands to the record. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnSentence = {
  readonly words: string;
  readonly as: "fact" | "opinion" | "question" | "own_doing";
  readonly cites: readonly JsonValue[];
  readonly faults: readonly { readonly code: string; readonly said: string | null }[];
  readonly stands: "supported" | "not_supported" | "contradicted";
};
/** The project is not a hidden one of the caller's own, in which nobody else takes part. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type NotOwnHidden = "not_own_hidden";
/** Nothing here can check the words (`registerOwnWordsChecker`), so they are not kept. */
export type OwnWordsUnchecked = "own_words_unchecked";
/** Words a member keeps with their check: the act that kept them; the words, their language and the check, `null` once
 *  expunged; and when. The check is as it stood then, and is never made again by itself. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnWords = {
  readonly act: ActId;
  readonly kept: {
    readonly words: string;
    readonly language: string;
    readonly sentences: readonly OwnSentence[];
  } | null;
  readonly at: Instant;
};
/** Takes the caller's own hidden project, words of their own, what they say of each sentence and the language, a tag;
 *  has the words checked against the record, and keeps the two together. A check is never taken from the caller. The
 *  words are at most `TEXT_MAX.account` long; a mark or a language that the checking refuses is refused by its own code.
 *
 *  They are the member's and never the team's act. They are read by `ownWords` alone, by their writer alone, also once
 *  somebody else joins the project or it is made discoverable or opened (`registerOpened`), and by nobody once the
 *  writer has left it. No case, search, export, feed, item, count or other read of this package holds or tells of them.
 *  What may not be held is removed by `expungeFromProject`. Rung: reversible: it commits nobody to anything. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const keepOwnWords: Op<
  {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly OwnMark[];
    readonly language: string;
  },
  { readonly own: OwnWords },
  ActRefused | NotOwnHidden | OwnWordsUnchecked | TextMalformed | ForeignCode,
  "authored"
> = keepOwnWordsImpl;
/** Takes a project, a position (or `null`) and a limit, and answers the caller's own words kept there, newest first.
 *  That somebody else kept any is told to nobody. Admitted to a session alone. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const ownWords: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  { readonly items: readonly OwnWords[]; readonly next: string | null },
  ArgumentsMalformed | NotASession | NotForYou | PositionMalformed,
  "look"
> = ownWordsImpl;

// ---- watching, and when the work goes quiet ----

/** Whether a project's work is watched: since when and by whom it was asked; and each source its condition names now,
 *  with the watch that stands for it or why none does, as `slice/operations` answered at the last act. A source that
 *  came to be named since, by the record and no act, has none yet (`not_yet`), and its owners are offered it by
 *  operations' `proposedWatches` until a member watches afresh. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
export type Watched = {
  readonly by: Actor;
  readonly at: Instant;
  readonly sources: readonly (InvestigationSource | { readonly document: Id<string>; readonly why: "not_yet" })[];
  readonly more: boolean;
};
/** It is watched already with every source it names, or, to stop, is not watched. */
export type WatchUnchanged = "watch_unchanged";
/** Takes a project with a condition, whether its work is watched or no longer, and why; and makes the project's watches
 *  fit in the same act (`slice/operations`' `watchInvestigation`). Asked again while it is watched, it takes in the
 *  sources named since. What the watches bring is told once for each look, and decides nothing. A closed project is not
 *  watched until it is opened again.
 *
 *  Whoever asks stands behind the watches it sets up. When they leave the team those pause, each a To-do, until another
 *  member takes it over there; the work stays watched. Rung: reversible. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const watchWork: Op<
  { readonly project: string; readonly watched: boolean; readonly reason: string },
  { readonly watched: Watched | null },
  ActRefused | ProjectClosed | ObjectiveMissing | ConditionMissing | WatchUnchanged | TextMalformed,
  "authored"
> = watchWorkImpl;
/** The project is closed, and closing it ended the watching of its work. */
export type ProjectClosed = "project_closed";
/** The project has no condition, so its objective names no source. */
export type ConditionMissing = "condition_missing";

/** What goes on in a project: `open`, that a step of the project or of a question it draws on is planned or under way;
 *  `awaited`, that a step or a question waits for something; `fetches`, that a watch, a named request or a sweep of the
 *  project's is in force and runs, `null` where that cannot be read; and since when there is no step open and nothing
 *  awaited, `null` while there is, and for a project in which no step was ever taken. It is what the caller may see.
 *  `withheld` says that a question or a step of the project's is withheld from them, whatever becomes of it, and
 *  `null`, since whether the work is quiet cannot be told (rule: what is withheld). */
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type WorkGoesOn = {
  readonly open: boolean;
  readonly awaited: boolean;
  readonly fetches: boolean | null;
  readonly quietSince: Instant | null;
  readonly withheld: boolean;
};

// ---- the project's page ----

/** What a project comes to, for its page: its objective and condition, or `null` for each it has not; how far the record
 *  has come; its bar, `null` for none; the last act on each of the three, one that took it away among them, `null` where
 *  there never was one, which the next act on it names (`Moved`); its stage and life; whether anything here was changed
 *  since it was closed; what goes on; whether it is watched; whether a flag the caller may see stands on it (`flagsOn`);
 *  how many of its questions stand where, of those the caller may see; and whether any is withheld from them. Its name,
 *  owners, sight, kinds of work and stake are `kernel/authority`'s, its lens `slice/bias`', its aspirations
 *  `slice/understanding`'s and its plans `slice/plans`'. */
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:e7r034 — Project
export type ProjectShown = {
  readonly objective: Objective | null;
  readonly condition: Condition | null;
  readonly progress: Progress;
  readonly bar: BarDeclared | null;
  readonly last: {
    readonly objective: ActId | null;
    readonly condition: ActId | null;
    readonly bar: ActId | null;
  };
  readonly stage: StageRead;
  readonly changedSinceClosed: boolean;
  readonly work: WorkGoesOn;
  readonly watched: Watched | null;
  readonly flagged: boolean;
  readonly questions: Readonly<Record<StanceState, number>>;
  readonly withheld: boolean;
};
/** Takes a project, and answers it. The evidence is `whereEvidenceStands`', and what is missing `gapsOf`'s: a page shows
 *  the three together. */
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:m3nb22 — A count is a disclosure
export const readProject: Op<{ readonly project: string }, ProjectShown, ArgumentsMalformed | NotForYou, "look"> =
  readProjectImpl;

// ---- starting from another project ----

/** The project already holds something of its own, so nothing is brought into it. */
export type NotEmpty = "not_empty";
/** Takes a project the caller owns and in which nothing was written yet, one they have joined, and why, and brings into
 *  the first what the second set out to do: its objective, condition and bar, its selection, the questions it draws on
 *  with the version it stands on, and its milestones. It is the second half of a fork, after authority's `forkProject`,
 *  and all of it is written as the caller's own act: a text that began as a machine's draft keeps the mark that says so,
 *  and the caller's own reason, given here, is the reason of each act that needs one. No reason that anybody gave in the
 *  other project is brought.
 *
 *  Not brought: a conclusion, since each project concludes for itself; what was set aside or left; reports, interviews,
 *  claims and shared notes, which are other members' words, given to that project alone; reminders and the watch. What
 *  the caller may not see is not brought, and the answer says that something was not. The first project's record names
 *  the second only to whoever may learn of it, and the second is told nothing. Given again after an interruption it
 *  goes on where it stopped. An owner's act of the first. Rung: reversible. */
// canon:qywyxp — A joined participant with create-projects may fork a project
// canon:8q1yq0 — A fork does not disclose the original
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:5th8tp — Fork a project
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
export const startFrom: Op<
  { readonly project: string; readonly from: string; readonly reason: string },
  { readonly brought: true; readonly withheld: boolean },
  OwnerRefused | ThingUnknown | NotEmpty | TextMalformed,
  "authored"
> = startFromImpl;

// ---- when a member leaves ----

/** What a project is left with if a member goes, from it or from the team: whether they are its only active owner; how
 *  many accounts of theirs still stand that they alone may withdraw, and nobody could once they are gone; which of the project's watches, named
 *  requests and sweeps present as them, a request under the kind `watch`, as authority names the two; and how many
 *  pieces of confidential material limited to this project they alone can open, as a count, for them to hand to another
 *  of its members first. The last two are `null` where they cannot be read, which is said and never taken for none.
 *
 *  Leaving the team pauses each of those that present as them, until another member takes it over
 *  (`slice/operations`' `takeOverAct`). Leaving the project alone pauses none: each goes on presenting as them, who are
 *  still a member of the team, until another takes it over by the same act. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:2v5tcg — A project always has an owner
export type IfTheyLeave = {
  readonly onlyOwner: boolean;
  readonly accounts: number;
  readonly behind: readonly { readonly kind: PauseKind; readonly ref: Id<string> }[] | null;
  readonly confidential: number | null;
};
/** The member has not joined the project. */
export type MemberNotJoined = "member_not_joined";
/** Takes a project and a member who has joined it, or `null` for the caller, and answers what it is left with if they
 *  go. It stops nobody from leaving and nobody from removing them.
 *
 *  Nothing kept here changes when a member leaves the team or the project. What they wrote stays, under their handle;
 *  a conclusion, a bar, a milestone or a closing of theirs stands until somebody still there changes it. Their reminders
 *  end (`remindersLeft`). What only they could withdraw, nobody does from then on. No item here is told to owners alone, so a
 *  project with no active owner is told all that another is. Admitted to the member themself, and to an owner of the
 *  project about another, in a session. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:r8gy5z — Only an owner removes a participant
export const ifTheyLeave: Op<
  { readonly project: string; readonly member: string | null },
  IfTheyLeave,
  ArgumentsMalformed | NotASession | NotForYou | NotAnOwner | MemberNotJoined,
  "look"
> = ifTheyLeaveImpl;

// ---- what members are told ----

/** What an item about a milestone says: that its day has passed with something still to do; that something it waits for
 *  is stuck besides; or that it is the reminder the member asked for. */
export type MilestoneCode = "overdue" | "overdue_and_stuck" | "reminder";
/** What an item about quiet work says: that nothing is left to do, with how the condition stands. */
export type QuietCode = "met" | "not_met" | "undetermined" | "cannot_be_computed";
/** What an item about a stance says: what kind of thing moved under it; and that this is worked out from the record. */
export type StanceMovedCode = "finding_moved" | "version_moved" | "question_moved" | "flagged" | "worked_out_from";
/** What an item about a watched source says. */
export type WatchedCode = SourceNews["news"];
/** What an item about gaps says: what is missing; and that this is read from the record against the condition. */
export type GapCode = Gap["lacks"] | "read_against_condition";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is told
 *  only to members who have joined the project, in their own queue, and is told no more once the project is closed, but
 *  for a reminder and a stance that a published case rests on.
 *
 *  Each is worked out under its reader's own sight when it is answered: that it is there, its code, its instances and
 *  its dates are what that reader's own `progressOf`, `gapsOf`, `readStance`, `milestones` and `readProject` say. So
 *  one that rests on what a reader may not see is not there for them, and nothing tells them that it is for a
 *  colleague.
 *
 *  *A milestone overdue,* a Status item, once for each day set, to all who have joined. It offers `setMilestone` and
 *  `takeOffMilestone`, and leaves once the milestone is met, moved or taken off.
 *
 *  *A reminder of a milestone,* a To-do, to the member who asked for it alone, once. It leaves by
 *  `remindMeOfMilestone`.
 *
 *  *The work has gone quiet,* a Noticed item, once for each time it does, to all who have joined: what the evidence
 *  comes to against the condition. Its doors are `watchWork`, `closeProject`, `stateObjective` and `setCondition`, and
 *  where the condition is met, the drafting of a case. The project may set it aside, and nothing more is asked in that
 *  spell. A project in which no step was ever taken is never told that it has gone quiet.
 *
 *  *A conclusion to look at again,* a Noticed item, one for each stance with every cause as an instance, to all who
 *  have joined, the member who concluded first. Its doors are `lookedAgain`, `conclude` and `withdrawConclusion`. The
 *  project cannot set it aside; each member may mute it. Whoever has the question's own notice from
 *  `slice/understanding` has this beside it, since one judges the evidence and the other the project's conclusion.
 *
 *  *Something new at a watched source,* a Noticed item, once for each look that found it, to all who have joined. It
 *  says nothing of what the change means.
 *
 *  *What the condition still needs,* a Noticed item, one for each need, every gap of it an instance, to all who have
 *  joined. It offers `slice/inquiry`'s `openQuestion` and `slice/steps`' `planStep`; the project may set it aside, and
 *  it comes back when a gap is added. */
// canon:twv1mv — Milestone
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:y4pt33 — Triage proposals and gaps
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:rj5yxh — Civicsmith sends no email
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:m3nb22 — A count is a disclosure
export const PROJECTS_ITEMS: readonly [
  milestoneOverdue: ItemKind<Exclude<MilestoneCode, "reminder">>,
  milestoneReminder: ItemKind<Extract<MilestoneCode, "reminder">>,
  wentQuiet: ItemKind<QuietCode>,
  stanceMoved: ItemKind<StanceMovedCode>,
  watchedNews: ItemKind<WatchedCode>,
  gapsLeft: ItemKind<GapCode>,
] = PROJECTS_ITEMSImpl;

// ---- every text kept, and removing what may not be held ----

/** One text a member wrote in a project: on what; the words, with the act that wrote them; by whom and when; and
 *  whether it still stands, or was replaced, taken back or withdrawn since. A withdrawn account's words are not given
 *  here either, and can still be expunged by its act. */
export type WordsKept = {
  readonly on:
    | "objective"
    | "condition"
    | "bar"
    | "life"
    | "stance"
    | "conclusion"
    | "selection"
    | "milestone"
    | "report"
    | "interview"
    | "shared_note"
    | "claim"
    | "watch"
    | "flag";
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};
/** Takes a project, a position (or `null`) and a limit, and answers every text its members wrote in it, those replaced
 *  among them, newest first, so that whoever finds words that may not be held can name the act to expunge. A member's
 *  own words that were checked are not here: `ownWords` gives them, with their acts, to that member alone. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const projectWordsKept: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<WordsKept>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = projectWordsKeptImpl;
/** An act named wrote no words that are still held in this project; the items name each. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes a project, the acts whose words are to go, the ground and why; and removes those words for good wherever this
 *  package keeps them, a claim quoted from them among it, in every version of what holds them, leaving that the act was
 *  done, by whom and when, and a tombstone. The act of another member's own words (`keepOwnWords`) answers as one that
 *  names nothing. Whatever the words were part of stands as it did: a conclusion whose claim
 *  went is still one. The claim a project adopted is its question's own words, and is expunged there. Why the member
 *  expunges is asked and not kept, since nobody could read or expunge it; who, when and on what ground are. Under a litigation hold the confidential ground waits, and the other three go on. A published
 *  edition does not change, and what an owner said to authority's own `deactivateProject` is authority's, out of its
 *  reach. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeFromProject: Op<
  {
    readonly project: string;
    readonly acts: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromProjectImpl;

// ---- the slots higher packages fill ----

/** Checks words a member wrote, for the project given, by the rules `slice/filings`' `checkOwnWords` has, and answers
 *  every sentence of them in order; or refuses, `not_own_hidden` or a code of its own. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export type OwnWordsChecker = (
  ctx: CallContext,
  asked: {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly OwnMark[];
    readonly language: string;
  },
) => Promise<Outcome<readonly OwnSentence[], NotOwnHidden | ForeignCode>>;
/** Takes the handle and the checker `slice/filings` offers, and registers it; there is one. Until it is, no member's own
 *  words are kept. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const registerOwnWordsChecker: (projects: Projects, checker: OwnWordsChecker) => Outcome<true, SlotFilled> =
  registerOwnWordsCheckerImpl;

/** Answers what evaluations of one case are recorded, `null` where that cannot be read, which reads as not yet
 *  evaluated. It is asked for a draft before it has a case's id. */
// canon:dcwvjr — A work product's readiness
export type EvaluationReader = (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId | null; readonly case: Id<"CASE"> | null },
) => { readonly internal: Evaluated; readonly external: Evaluated } | null;
/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";
/** Takes the handle and the reader of the package that runs the evaluations of a case, and registers it; there is one.
 *  Until it is, no case is told as checked. */
// canon:dcwvjr — A work product's readiness
export const registerEvaluations: (projects: Projects, reader: EvaluationReader) => Outcome<true, SlotFilled> =
  registerEvaluationsImpl;

/** Answers the records requests, of those the call may see, that were answered that no record exists for a stage of an
 *  entity's flow, the first answered first; or `null` where they cannot be read. */
// canon:jh2h1e — A gap closes when a records request for it was answered that no such record exists, and progress says so
export type NoneExistsReader = (
  ctx: CallContext,
  asked: { readonly progression: ProgressionKey; readonly of: EntityId; readonly stage: string },
) => readonly { readonly request: Id<string>; readonly at: Instant }[] | null;
/** Takes the handle and the reader `slice/action` offers, and registers it; there is one. Until it is, a stage is met by
 *  what is placed in it alone. */
export const registerNoneExists: (projects: Projects, reader: NoneExistsReader) => Outcome<true, SlotFilled> =
  registerNoneExistsImpl;

/** How far the publisher of a project's case opened the rest of its thinking: kept closed, to the team, or to the
 *  public. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export type OpenedTo = "closed" | "team" | "public";
/** Answers how far a project's thinking was opened, `closed` for one that published nothing, and whether what an act
 *  wrote, or a thing the record holds, would tell of a source that the published case withholds: `true` too for one
 *  nobody has judged, as one written since. With a case being composed, whose text can't be taken back, it is given that
 *  case's own withheld materials too, by digest, and answers `true` of what nobody has judged against them; for a read of
 *  the project there are none. It answers `null` where it cannot be read, which is taken as closed. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type OpenedReader = (project: Id<string>) => {
  readonly to: OpenedTo;
  readonly tellsOfSource: (what: ActId | Id<string>, composing: readonly Sha256Hex[]) => boolean;
} | null;
/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, every
 *  project's thinking is closed. Once it answers `team` or `public` of a project, every op here that looks admits any
 *  member's session to that project, but for `projectSkeleton`, `ifTheyLeave` and a milestone's reminders; it admits
 *  nobody to an act. What would tell of a source is then withheld from whoever takes no part in the project, and said to
 *  be, with that reason: words as `gone` (`source`), and anything else as its page's `sourceWithheld`. What its members
 *  recalled and shared, and their reports, are read by the team with the rest, and what is withdrawn later is gone for
 *  all. Nobody outside the team reads anything here: what is opened to the public is taken from `thinkingOf`. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const registerOpened: (projects: Projects, reader: OpenedReader) => Outcome<true, SlotFilled> =
  registerOpenedImpl;

/** Answers how many pieces of confidential material limited to a project a member alone can open further, or `null`
 *  where it cannot be read. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type ConfidentialReader = (project: Id<string>, member: Actor) => number | null;
/** Takes the handle and the reader of the package that keeps who limited what, and registers it; there is one. Until it
 *  is, `ifTheyLeave` says that the count cannot be told. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const registerConfidential: (projects: Projects, reader: ConfidentialReader) => Outcome<true, SlotFilled> =
  registerConfidentialImpl;

// ---- for the packages below ----

/** Takes the handle, and returns the reader of a project's selection that `slice/find` starts a search in
 *  (`registerFocus`): what the project selected, a passage by its document; the questions it draws on and has not left;
 *  and what its objective is about. Each is one the call may see, once. `null` where the call does not see the project
 *  in full. It says what is looked at first, and never what may be seen. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:sj96jq — The focus decides what is shown first, never what a member may see
export const focusReader: (projects: Projects) => FocusReader = focusReaderImpl;
/** Takes the handle, and returns the types of what is written here as a search is told of them, for the composition root
 *  to give to `slice/find` (`registerTeamText`): the objective, milestones' names, reports on the whole project, interviews, claims and shared
 *  notes. A search finds each only in its project. What was withdrawn or expunged is found by none, and neither is what
 *  names a thing by an id a colleague may not see: that something is selected or waited for is not said. Nothing of a
 *  stance, and no report on one question, is found: a colleague may not see the question, and a search asks only whether
 *  they see the project. The claim a project adopted is found with its question, whose own package declares it. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const projectsTeamTexts: (projects: Projects) => readonly TeamText[] = projectsTeamTextsImpl;
/** Takes the handle, and returns whether a project is open, closed or deactivated, which `slice/operations` asks before
 *  a sweep runs (`registerProjectStanding`): `deactivated` for one closed as abandoned, whatever was closed here
 *  besides, `closed` for any other closed here, and `null` for an id that names no project or where it cannot be read,
 *  so that nothing runs. It asks no caller, and whoever holds it tells the answer only to one who sees the project. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
// canon:tg3dnr — A project's states
export const standingReader: (projects: Projects) => ProjectStandingReader = standingReaderImpl;
/** Takes the handle, and returns the reader of the documents a live objective rests on (`slice/operations`'
 *  `registerRestingSources`, for `objective`): those placed in the instances its condition reads, and those the evidence
 *  it asks for rests on, of every open project that has one. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const restingReader: (projects: Projects) => RestingReader = restingReaderImpl;
/** Takes the handle, and returns what `slice/import` asks of a project (`registerProjects`): its declared bar, or for
 *  no project the team's default, which here alone stands without being declared; and a question as the project reads
 *  it. */
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
export const importReader: (projects: Projects) => ProjectsReader = importReaderImpl;
/** Takes the handle, and returns what a project concerns, for the check of members' ties (`substrate/organisations`'
 *  `registerProjectConcerns`): the entities its objective, its condition and its questions are about and those it
 *  selected; the money facts it selected and those its condition's amounts read; and whether it has published. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export const concernsReader: (projects: Projects) => ProjectConcernsReader = concernsReaderImpl;
/** Takes the handle, and returns what a register's filter is filled in from (`slice/registers`' `registerProjectFacts`):
 *  what the objective and questions are about, the days the objective covers, and the names of the places among them. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const factsReader: (projects: Projects) => ProjectFactsReader = factsReaderImpl;
/** Takes the handle, and returns whether work serves an open gap (`slice/understanding`'s `registerOpenGaps`): work on a
 *  question a condition asks evidence of; on a document of an instance that falls short; or
 *  on an entity such an instance follows. For `null` it is of any open project. It answers from what `project-gaps`
 *  last kept, orders work alone, and is told to nobody. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const openGapReader: (projects: Projects) => OpenGapReader = openGapReaderImpl;
/** Takes the handle, and returns the measurements of the pursuit record (`slice/understanding`'s
 *  `registerPursuitSource`): each time a project's progress came to stand otherwise, dated, with no figure, for whoever
 *  may read that project's thinking and see everything both readings were worked out from. To any other it is left out
 *  whole, unsaid, since its date alone would tell that something they may not see had moved. */
// canon:m3nb22 — A count is a disclosure
// canon:z0917b — Pursuit record
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const measurements: (projects: Projects) => PursuitSource = measurementsImpl;
/** Takes the handle, and returns the words a project states itself in (`intake/acquisition`'s `registerPurposeWords`):
 *  its objective, and what it is about, by name. It answers `null` for a question: the composition root joins it with
 *  `slice/inquiry`'s. */
export const projectPurposeWords: (projects: Projects) => PurposeWordsReader = projectPurposeWordsImpl;
/** Takes the handle, and returns whether a call may see an objective, for looks made because of one (`slice/looks`'
 *  `registerAuthority`, for `objective`): the act named is the project's work, by its `PWORK` id. */
// canon:7senfn — Authority, for a look
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const objectiveReader: (projects: Projects) => ActReader = objectiveReaderImpl;
/** Takes the handle, and returns the findings a project made under its lens (`slice/bias`' `registerWorkProducts`): each
 *  entry of a record of conclusions that concluded or looked again, a later one on the same question re-making the one
 *  before. One since withdrawn, left or set aside owes nothing more. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:psnfrw — Work product
export const findingsUnderLens: (projects: Projects) => WorkProductSource = findingsUnderLensImpl;
/** Takes the handle, and returns the projects' lane of the timeline (`substrate/time`'s `registerTimelineSource`): for
 *  entities, each conclusion on a question about one of them and each milestone of a project about one, on its day,
 *  among what the team did, for a call that may read the project. A milestone's day is never beside a public body's
 *  own. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export const projectsTimeline: (projects: Projects) => TimelineSource = projectsTimelineImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context, a project and a question from outside, and returns the project's stance on it,
 *  with its conclusion that stands and its reading, or refuses. A case, a determination and a plan take a finding from
 *  here: it is a project's only while `conclusion` is given. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export const stanceOf: (
  projects: Projects,
  ctx: CallContext,
  project: unknown,
  question: unknown,
) => Promise<
  Outcome<
    { readonly stance: StanceListed; readonly reading: ProjectReading; readonly lookAgain: LookAgain },
    NotForYou | QuestionUnknown | NotDrawnOn
  >
> = stanceOfImpl;
/** Takes the handle, the call's context and a project, and returns the version it stands on for every question where it
 *  stands on one, by which `slice/inquiry`'s `chainOf` reads what lies beneath a finding as the project does. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const stancesTaken: (
  projects: Projects,
  ctx: CallContext,
  project: Id<string>,
) => Outcome<ReadonlyMap<Id<string>, string>, NotForYou> = stancesTakenImpl;
/** Takes the handle, the call's context and a project, and returns its bar as declared, `null` for none: what refuses a
 *  load-bearing finding at publication, and a plan's step at an outward act. The team's default is never answered. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export const barOf: (
  projects: Projects,
  ctx: CallContext,
  project: Id<string>,
) => Outcome<BarDeclared | null, NotForYou> = barOfImpl;

/** The project has published nothing, so nothing of its stake is shown. */
export type NothingPublished = "nothing_published";
/** The stake cannot be read now. Nothing is changed. */
export type StakeUnread = "stake_unread";
/** Takes the handle and a project, reads the stake declared in its matter from `kernel/authority`, and has the public
 *  door show it beside the team's own (`slice/public-read`'s `showMatterStake`), or that there is none. The package that
 *  signs a case calls it in the turn of a project's first publication, so that no reader meets the case without it; a
 *  later change is shown by `project-stakes`. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export const showStake: (projects: Projects, project: Id<string>) => Outcome<true, NothingPublished | StakeUnread> =
  showStakeImpl;

/** One thing of a project's thinking as it is opened to the public: a question it drew on, with where the project
 *  stands; or one act on it, what was ruled out, concluded, taken back or noted and why; or, in place of either, that
 *  it is withheld, with why. It is never a status report, a shared note, an interview or a claim that a member
 *  recalled: the first two are never published, and a case carries no recollection. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
// canon:pkg7an — A case carries no recollection, context or human-interest account, however relevant
export type ThinkingOpened = StanceListed | StanceEntry | { readonly withheld: "source" | "limited_material" };
/** Takes the handle, a project, the materials whose source the case being composed withholds, by digest and never left
 *  out, a position (or `null`) and a limit, and returns what its thinking holds, oldest first, as it may be opened in
 *  that case: nothing that a source or a limit keeps back, and in its place that something is. Members are
 *  named by their handles, for which whoever gives it out puts the credit each has in the case. Internal: it applies no
 *  sight, and is for the package that prepares a case, which gives it out only on the publisher's choice of `public`. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const thinkingOf: (
  projects: Projects,
  project: Id<string>,
  withheld: readonly Sha256Hex[],
  after: string | null,
  limit: number,
) => { readonly items: readonly ThinkingOpened[]; readonly next: string | null } = thinkingOfImpl;

/** Takes the handle, a project and a member who has left it, or the team, and returns the milestones of which they had
 *  asked to be reminded when they left, for `slice/plans`, which tells the project's owners once which dated items
 *  routed their to-dos to somebody who left. It is empty for one who is still there, whose reminders are theirs alone.
 *  Internal: it applies no sight. */
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
export const remindersLeft: (projects: Projects, project: Id<string>, member: Actor) => readonly MilestoneKey[] =
  remindersLeftImpl;

/** A position in one project's feed of what was done here. Positions only increase. */
export type ProjectPosition = Branded<number, "ProjectPosition">;
/** Something done in a project: what; by whom; when; and the question it concerns, or `null`. */
export type ProjectChanged = {
  readonly position: ProjectPosition;
  readonly did:
    | "objective_stated"
    | "condition_set"
    | "bar_declared"
    | "drawn_on"
    | "stance_set"
    | "stood_on"
    | "concluded"
    | "looked_again"
    | "withdrawn"
    | "selection_changed"
    | "milestone_changed"
    | "account_kept"
    | "account_withdrawn"
    | "statement_applied"
    | "flag_looked_at"
    | "watched"
    | "closed"
    | "reopened"
    | "expunged";
  readonly question: QuestionId | null;
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns what was done
 *  in it since, in order: for the packages above, whose drafts, plans and determinations rest on a stance or a bar.
 *  Internal: it applies no sight. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const projectChangedAfter: (
  projects: Projects,
  project: Id<string>,
  after: ProjectPosition | null,
  limit: number,
) => { readonly changes: readonly ProjectChanged[]; readonly next: ProjectPosition | null } = projectChangedAfterImpl;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  there that went on while a litigation hold covered the project, or could not be asked, in order, for the package that
 *  keeps the holds, which tells the hold's placer and the administrators. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const projectsExpungedUnderHold: (
  projects: Projects,
  project: Id<string>,
  after: ProjectPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ProjectPosition;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ProjectPosition | null;
} = projectsExpungedUnderHoldImpl;
