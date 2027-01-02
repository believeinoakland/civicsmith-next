// The contract of `slice/projects`: a project as a whole. Its members write what they set out to establish and what the
// record must hold for that to be decided; how far the record has come, and what is missing, is worked out from it. The
// project's stage is computed, and closing it is its owners'. The work can be watched, and when nothing is left to do
// its members are told once. Here too are the project's page, its start from another project, and every text kept in
// it, with the one act by which any of them is removed.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or a stance. Who may read a project's own
// thinking, how it stands on a question and its bar are `slice/project-stances`'; its selection, its milestones, its
// reports and what its members recall `slice/project-journal`'. Who may see and join a project, who owns it, whether it
// is hidden or a counsel matter, its kinds of work and its stake are `kernel/authority`'s. Aspirations and goals are
// `slice/aspirations`', what the system noticed `slice/understanding`'s, a step is `slice/steps`', a case's draft
// `slice/case-drafts`'. It lives in a project's scope, so every act and read names the project, and the handle holds
// none.
//
// Every act and read asks the gate (`gate` of `slice/project-stances`) and judges nothing of it again, and every read,
// count and refusal asks `thingsSeen` there of each thing the work names.
//
// Two members of one project may see different parts of the shared record. What the project's own work names (a need, a
// question drawn on) and the call may not see is left out, and the answer says that something is, never what, how many
// or how it stands: whatever it could decide then reads as not told, whether or not it does decide it. What nothing of
// the project's names, such as a document limited to other projects, is answered as if it were not held, here as
// everywhere in the record, and no answer tells of it. So a screen says of progress, of what is missing and of quiet
// work, to every reader alike, that it is worked out from what that reader may see.
//
// Rule: one act of three packages. `lookedAtFlag`, `startFrom` and `expungeFromProject` reach what the other two
// packages of a project's keep, by the holds that this one alone is given. Each package writes its own part in its own
// commits, and no commit spans two. All that can refuse is asked of all three first. A stop between two leaves what was
// written, and the same act repeated passes over it and goes on: the mark that `startFrom` is under way is written
// first and closed last.
//
// Rule: one page of three packages. `flagsOn` and `wordsKept` ask each of the three for its part and give them in one
// order. The position names a place in each of them, always, and is opaque: it tells neither where a part ended nor
// that anything was passed over.
//
// Rule: two acts that meet. An act reads and judges, waits for what must be waited for, and in the transaction that
// writes, which waits for nothing, asks the gate again and reads again the last act on what it changes. The objective,
// the condition, the life and the watching are each judged by its own last act, though one document holds them all. A
// closing refuses no act that meets it, and `changedSinceClosed` tells of it. No act writes back a text it read before
// that transaction, so none restores words expunged meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else is told as a fact
// (`RefusalFact` of `kernel/ops`): the `act` that stands where one was moved, a need by its `position` in the list
// given with the `field` at fault, the `progression` and the `stage`, a text's `size` and `bound`, the kind of demand.
// What a package beneath told of its refusal is passed on whole. Nothing in either tells of a thing hidden from the
// caller.
//
// The bound of a page is `PROJECTS_PAGE_MAX`, and those of a text `TEXT_MAX`, of `slice/project-stances`.
//
// It passes on five types of the other two packages, for the packages that took them from here when there was one:
// `DemandKindReader`, `LookAgain`, `OpenedReader` and `OpenedTo` of `slice/project-stances`, and `InterviewQuestion`
// of `slice/project-journal`. Each goes once no package takes it from here, and whoever is written now takes it from
// its own package.

import type { Capturing } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { PurposeWordsReader } from "@civicsmith/intake-interpretation";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  LifecycleReader,
  LifecycleUnchanged,
  NotAnOwner,
  NotASession,
  ProjectFence,
  ProjectReader,
  StakeReader,
  StakeWatcher,
} from "@civicsmith/kernel-authority";
import type { Branded, GradeLetter, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { ActReader } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Aspiring, OpenGapReader, PursuitSource } from "@civicsmith/slice-aspirations";
import type { Axis, FrozenStrength } from "@civicsmith/slice-basis";
import type { CaseDraftId, CaseDrafts } from "@civicsmith/slice-case-drafts";
import type { FocusReader, TeamText } from "@civicsmith/slice-find";
import type { Inquiries, PersonUnacknowledged, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { InvestigationSource, Operating, RestingReader, SourceNews } from "@civicsmith/slice-operations";
import type { AccountId, JournalForProjects, ProjectJournal } from "@civicsmith/slice-project-journal";
import type {
  ActId,
  BarDeclared,
  CauseWithheld,
  DayMalformed,
  DemandKindReader,
  DemandKindUnlisted,
  FlagStands,
  KeptWords,
  Moved,
  NotBrought,
  NotDrawnOn,
  NotFlaggedHere,
  NotForYou,
  NothingThere,
  PositionMalformed,
  ProjectStances,
  ProjectsPage,
  ReasonMissing,
  SlotFilled,
  StanceConcluded,
  StanceId,
  StanceState,
  StancesForProjects,
  TextMalformed,
  ThingUnknown,
  TooMany,
  Wording,
  WordsNamed,
  Written,
} from "@civicsmith/slice-project-stances";
import type { PublicRead } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { ProjectFactsReader } from "@civicsmith/slice-register-imports";
import type { ProjectStandingReader, StandingActs } from "@civicsmith/slice-standing-acts";
import type { Steps } from "@civicsmith/slice-steps";
import type { NoticedDecided, Understanding } from "@civicsmith/slice-understanding";
import type {
  Calendar,
  ProgressionKey,
  ProgressionUnknown,
  StageReading,
  StageUnknown,
} from "@civicsmith/substrate-calendar";
import type { Entities, EntityId, EntityUnknown, RelationKind } from "@civicsmith/substrate-entities";
import type { Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { Summable } from "@civicsmith/substrate-money-sums";
import type { ProjectConcernsReader } from "@civicsmith/substrate-organisations";
import type { Ties } from "@civicsmith/substrate-ties";
import type { Time } from "@civicsmith/substrate-time";
import {
  caseReadiness as caseReadinessImpl,
  closeProject as closeProjectImpl,
  draftReport as draftReportImpl,
  expungeFromProject as expungeFromProjectImpl,
  flagsOn as flagsOnImpl,
  gapsOf as gapsOfImpl,
  instancesOf as instancesOfImpl,
  lookedAtFlag as lookedAtFlagImpl,
  objectiveHistory as objectiveHistoryImpl,
  PROJECT_WORK_ID as PROJECT_WORK_IDImpl,
  PROJECTS_PACKAGE as PROJECTS_PACKAGEImpl,
  PROJECTS_TYPES as PROJECTS_TYPESImpl,
  progressOf as progressOfImpl,
  projectLife as projectLifeImpl,
  projectStage as projectStageImpl,
  readProject as readProjectImpl,
  reopenProject as reopenProjectImpl,
  setCondition as setConditionImpl,
  startFrom as startFromImpl,
  stateObjective as stateObjectiveImpl,
  watchWork as watchWorkImpl,
  wordsKept as wordsKeptImpl,
} from "./src/declare.ts";
import {
  PROJECTS_READINGS as PROJECTS_READINGSImpl,
  projectsRebuild as projectsRebuildImpl,
  projectWorkExpungedUnderHold as projectWorkExpungedUnderHoldImpl,
  workChangedAfter as workChangedAfterImpl,
} from "./src/feed.ts";
import { INSTANCES_MAX as INSTANCES_MAXImpl } from "./src/flows.ts";
import { PROJECTS_ITEMS as PROJECTS_ITEMSImpl } from "./src/items.ts";
import { OBJECTIVE_MAX as OBJECTIVE_MAXImpl } from "./src/objective.ts";
import {
  concernsReader as concernsReaderImpl,
  factsReader as factsReaderImpl,
  focusReader as focusReaderImpl,
  measurements as measurementsImpl,
  objectiveReader as objectiveReaderImpl,
  openGapReader as openGapReaderImpl,
  PROJECTS_TEAM_TEXTS as PROJECTS_TEAM_TEXTSImpl,
  projectPurposeWords as projectPurposeWordsImpl,
  restingReader as restingReaderImpl,
  standingReader as standingReaderImpl,
} from "./src/readers.ts";
import { showStake as showStakeImpl, stakeWatcher as stakeWatcherImpl } from "./src/stake.ts";
import {
  registerEvaluations as registerEvaluationsImpl,
  registerNoneExists as registerNoneExistsImpl,
  startProjects as startProjectsImpl,
} from "./src/start.ts";

export type { InterviewQuestion } from "@civicsmith/slice-project-journal";
export type {
  DemandKindReader,
  LookAgain,
  OpenedReader,
  OpenedTo,
} from "@civicsmith/slice-project-stances";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. What a member writes is a bundle's, so that its history, its edges and the week in which it was done
 *  are the record's; the tables hold positions, which news was told, and what orders work. A purge of a project clears
 *  all of it. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const PROJECTS_PACKAGE: PackageDeclaration<ProjectScope> = PROJECTS_PACKAGEImpl;
/** What its rows name, for an export. What members wrote here goes with a copy of either kind, with the record's own
 *  tables, and with it whether the project was still being started from another. Of this package's own tables only the
 *  dated measurements go (`measurements`), since nothing makes them again; the gaps kept, which news was told and
 *  positions never leave. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PROJECTS_READINGS: OwnerReadings = PROJECTS_READINGSImpl;

/** The id kind of its one bundle type: `PWORK`, what a project set out to do. It is opaque, and no kind a leg may name.
 */
// canon:dcw5xt — An id carries no count and is never issued again
export const PROJECT_WORK_ID: IdKind<"PWORK"> = PROJECT_WORK_IDImpl;

/** The bundle type, for the composition root to give to `bindRecordPackage`: `project_work`, one for each project,
 *  `open` to `closed` and back. It is created by the first act that needs it, and every move of its state binds, so a
 *  member alone makes it. It holds the objective, the condition, each closing, whether the work is watched and which
 *  project it was begun from, and cites each question the condition names. What else the two name is an entity, which
 *  never goes, so that no edge need lead to one. */
// canon:tg3dnr — A project's states
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
export const PROJECTS_TYPES: readonly BundleType[] = PROJECTS_TYPESImpl;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Projects = Branded<object, "Projects">;

/** What this package is given at startup: its store handle and its hold on the record, neither of which names a project
 *  yet; its holds on ops, the scheduler and items, bound with `PROJECTS_ITEMS`; the handles of the other two packages
 *  of a project's, with the holds they give to this one alone; the handles of the packages it reads or tells;
 *  authority's readers, by which it is told who deactivated a project and when, and what stake it declares; the kinds
 *  of lawful demand; the clock and the randomness; and the scheduler's own context, admitted by the composition root
 *  once the whole Durable Object is started, by which this package reads what no caller's own sight can decide: its own
 *  documents, whose showing the gate judges, and which sources a condition names; and in whose name its tables are made
 *  again in a copy put back. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ProjectsStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly stances: ProjectStances;
  readonly stancesJoining: StancesForProjects;
  readonly journal: ProjectJournal;
  readonly journalJoining: JournalForProjects;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly steps: Steps;
  readonly understanding: Understanding;
  readonly aspiring: Aspiring;
  readonly caseDrafts: CaseDrafts;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly operating: Operating;
  readonly acts: StandingActs;
  readonly capturing: Capturing;
  readonly entities: Entities;
  readonly calendar: Calendar;
  readonly money: Money;
  readonly ties: Ties;
  readonly time: Time;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly fence: ProjectFence;
  readonly lifecycle: LifecycleReader;
  readonly stake: StakeReader;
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
 *  first, then a project with an open gap, then one whose work serves an aspiration in force (`workServes` of
 *  `slice/aspirations`), then what has waited longest. None makes a request to an outside host or asks an AI, so none
 *  costs a team more than the reading of its own rows. None expunges, concludes or closes anything.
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
  /** Reads what moved on steps, on what questions wait for, on watched sources, in the stages of flows, in amounts, in
   *  what documents name and in the connections derived from that (`stepsChangedAfter`, `questionsChangedAfter`,
   *  `newsAfter`, `stagesChangedAfter`, `factsChangedAfter`, `resolutionsChangedAfter`, `derivationsMade`), the last
   *  three at most 500 changes a firing, and keeps for each project only when its work went quiet, which news is still to
   *  be told, and that its gaps are to be worked out again. What stands is worked out again at each reading, never taken
   *  from here. Once a day it clears a flag on a project's work under which a purge left nothing that anybody could look
   *  at. */
  // canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  | "project-moves"
  /** Works out each project's gaps again when its objective, its condition or a question that this reads moved; when a
   *  stage of an instance that it reads did, by what is placed there, taken out or discharged, or by its flow declared
   *  anew; when a money fact that an amount it asks for may count was recorded or withdrawn; and when a document came to
   *  name otherwise an entity through which its evidence earns a letter on connection, or connections were derived
   *  through one. Of very many changes at once it does so once they are all read.
   *
   *  And once a day besides. By that alone it meets whatever else a gap follows from: a day gone by; how an item placed
   *  stands (its day, its status, its letter, an event merged, that the record holds it no more); what else moves the
   *  letters that evidence earns, with no act on its question; an answer that no such record exists (`NoneExistsReader`);
   *  whether the norm that a flow is stated by is in force; the local calendar; a relation declared or withdrawn; what
   *  members say of facts that may be one figure; and the fiscal year, the team's or a body's, by which the period of a
   *  fact is placed. In that alone what the four readers below answer may be a day behind, and each says that it answers
   *  from what was last read or found. What a member is told of progress is never behind.
   *
   *  It keeps the gaps for the order of work (`openGapReader`), with the documents
   *  they were read from (`restingReader`), and as dated measurements (`measurements`); and whom a relation leads its
   *  amounts to (`concernsReader`). No answer about progress is taken from what it keeps. */
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  | "project-gaps"
  /** Shows the public door the stake a project that has published declares, once it has changed (`showStake`): as it is
   *  told (`stakeWatcher`), and where that was lost by the instant the stake was last declared. */
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  | "project-stakes";

/** Takes what this package is given; registers with the record the kinds of edge below; registers its consumers and its
 *  producer of items; provides every op below; says to `slice/project-stances` whether a project is open
 *  (`registerLife`); and returns the handle, or refuses. Called once by the composition root, at startup, after the
 *  other two packages of a project's, which then gives the readers at the end of this contract to the packages that ask
 *  for them.
 *
 *  Every op that looks admits whoever the gate lets read. Every authored op admits whom the gate lets act and who holds
 *  contribute, but for those said to be an owner's, which need no capability. No op here proposes: the assistant
 *  proposes a question, a step, a hypothesis or a draft where each is kept.
 *
 *  Closing a project refuses no act here but to have its work watched: `closeProject` says what it stops.
 *
 *  **The edge** `measured_by`, from the work to a question its condition names, is severed once it names it no longer. It
 *  is neither a leg nor evidence. */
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

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: every
 *  project's gaps are to be worked out anew, and until they are `openGapReader` answers as if none were open and
 *  `restingReader` `null`; no news and no quiet spell from before the copy is told again; and the feed below goes on
 *  past its last position. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const projectsRebuild: (projects: Projects) => OwnerRebuild = projectsRebuildImpl;
/** What a refusal of a joined member's act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | NotForYou;
/** What a refusal of an owner's act begins with. Ownership is enough, with no capability besides. */
// canon:y7gep2 — Authority over a project belongs to its owners
type OwnerRefused = ArgumentsMalformed | NotASession | NotForYou | NotAnOwner;

// ---- closing a project ----

// A project's life, of two facts, each with one holder: how it was closed here, and whether `kernel/authority` holds it
// active, with who said so last and when (`lifecycleReader`).
//
//   closed here                      authority    reads        what leads on
//   no                               active       open         `closeProject`
//   resolved, superseded             active       closed so    `reopenProject`; authority's own deactivation
//   abandoned, not landed            active       open, and    the act repeated, which lands it; another closing
//                                                 watched
//                                                 as before
//   any or no                        deactivated  abandoned    `reopenProject`; authority's reactivation, which leaves
//                                                              one resolved or superseded standing
//   abandoned, landed                active       open         the same as no; the closing stays in the history
//   reopened, not landed             deactivated  abandoned    the act repeated, which lands it
//
// Closing goes in this order: the gaps are worked out; the closing is written here; for one abandoned, authority is
// called; and the project's watches end last, so that none ends in a project that stays open. Stopped before that, the
// project is closed and its watches still stand, which `readProject` says, until the act is repeated. Reopening is
// written here first, and authority is called last. Each step repeated changes nothing. Whether a deactivation is the
// one a closing here asked for is told by who made it and when: a closing that never landed lends its words and its
// gaps to nobody else's.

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
/** Where a project's life stands: open; or closed, as what, by whom, when, with their words, `null` where they gave
 *  none; the project that took its place, `null` for none and for one the caller may not learn of; and what was left
 *  unknown. For one abandoned, by whom and when is who deactivated it (`LifecycleReader`). `left` is `null` only for
 *  one abandoned through authority's own act, which reads no gaps; `why` is then `null` too, and what its owner said is
 *  in authority's `projectHistory`.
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
      readonly by: Actor;
      readonly at: Instant;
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
 *  once what is kept here is written; the project is closed when that lands, and not before, and until then its work is
 *  watched as it was. `resolved` and `superseded` are kept here. The owner's words are kept here alone and never given
 *  to authority, so that they can be expunged. A project deactivated by authority's own act has kept no gaps, and its
 *  watches stand, though none for its work's sake runs meanwhile: closed as `abandoned` by this one, which then calls
 *  nothing of authority, both are made good. That is refused, `lifecycle_unchanged`, once nothing of it is left to do.
 *
 *  What closing stops: the project's sweeps (`standingReader`); the watching of its work, with the watches that stand
 *  for its sake alone; what it is told of a quiet spell, of gaps, of milestones overdue, and of conclusions to look at
 *  again that no published case rests on; and the pull of its gaps on the order of work.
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
 *  again by an act of here, newest first, with who, when, why and what was left unknown. An act that never reached
 *  authority closed and opened nothing, and is not told. What authority's own acts did, with nothing kept beside them,
 *  is told by its `projectHistory`. By that history alone it can be known of an act cut off as it reached authority that
 *  it did, once authority went on: such a one is told to those who may read it, and to everybody once an owner next
 *  closes or opens the project. */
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
 *  that rest on evaluations; how many editions are published; and the numbers of those withdrawn since, left out where
 *  none was: a case of which each was withdrawn is still `distributed`, and whoever shows it says that it is withdrawn. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:dcwvjr — A work product's readiness
export type CaseReadiness = {
  readonly draft: CaseDraftId | null;
  readonly case: Id<"CASE"> | null;
  readonly readiness: Exclude<Readiness, "absent">;
  readonly internal: Evaluated;
  readonly external: Evaluated;
  readonly editions: number;
  readonly withdrawn?: readonly number[];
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

/** Answers what evaluations of one case are recorded, `null` where that cannot be read, which reads as not yet
 *  evaluated. It is asked for a draft before it has a case's id. */
// canon:dcwvjr — A work product's readiness
export type EvaluationReader = (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId | null; readonly case: Id<"CASE"> | null },
) => { readonly internal: Evaluated; readonly external: Evaluated } | null;
/** Takes the handle and the reader of the package that runs the evaluations of a case, and registers it; there is one.
 *  Until it is, no case is told as checked. */
// canon:dcwvjr — A work product's readiness
export const registerEvaluations: (projects: Projects, reader: EvaluationReader) => Outcome<true, SlotFilled> =
  registerEvaluationsImpl;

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

/** The name of one need of a condition, given when it is first written and kept while the need stays the same: while it
 *  says the same, however its amounts are written and its stages ordered. */
export type NeedKey = Branded<string, "NeedKey">;
/** The amount an instance must come to for a need to count it: bounds, at least one, as exact decimals; the currency;
 *  the kind and phase of the facts counted, `null` for any; and the days their period lies in. What an instance comes
 *  to is added up from the standing facts that concern the entity followed, or an event placed in the instance, of
 *  those the call may see, as `summable` of `substrate/money-sums` counts them. Facts that may not be added together,
 *  of which it isn't settled what counts, or that rest on words that weren't found to have them, leave the instance
 *  undetermined, never out. */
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
 *    relation to it, and of those, `null` for any, the ones of a kind or coming to an amount. Each is to hold the
 *    stages named: present; skipped with the document that makes that lawful, or owing nothing
 *    (`InstanceRead.discharged`); or answered, to a records request, that there is no such record (`NoneExistsReader`).
 *    Its connections are to have a letter at least that given, or any for `null`. What share of them is enough, a whole
 *    number of hundredths from 1 to 100.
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
 *  condition. An entity that nothing the member may see names (`entitySeen` of `substrate/entities`) is refused as
 *  `entity_unknown`, since they could not be shown it again. Rung: reasoned. */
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
/** The project has no objective, so nothing can be said to meet it. */
export type ObjectiveMissing = "objective_missing";
/** Takes a project with an objective, its needs, or an empty list to have no condition, why, and the act that wrote the
 *  condition they read, or took it away; and writes the condition, earlier ones staying in its history, answering it
 *  with this act. A need withheld from the member stands as it was, though they send an empty list, and the answer says
 *  that something is withheld; the bound counts only what they give. But a need on what nobody may be told of any more
 *  (`untold` of `ThingSeen`), or on an entity that nothing held names now, goes, since nobody could take it out else. A
 *  question that was dismissed for the team is refused as `question_unknown`, unless the condition names it already,
 *  and an entity that nothing the member may see names as `entity_unknown`. It says what the record must hold, and no
 *  act says that it does. While the work is watched, the project's watches are made to fit what it now names, in the same act
 *  (`watched`); a source watched already that the member may not see stays watched, and is not told of; with no need
 *  left, the watching ends with it, and `watched` is `null`. Rung: reasoned. */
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

// How a stage that a need names reads (`StageReading`), and what it does to the instance.
//
//   present                                                          held
//   skipped, with the document that makes it lawful                  held, and told in `discharged`
//   owes nothing, since what it follows didn't happen                held, and told in `discharged`
//   not yet due, overdue, missing, skipped without such a document   lacking, or held once a records request was
//                                                                    answered that there is none (`noneExists`)
//   undetermined                                                     undetermined, or held by the same answer
//
// An instance whose amount is known to lie outside the bounds is no instance of the need, as one of another kind is
// none. Any other falls short where a stage is lacking or its connections are weaker than asked; else it is
// undetermined where any of these, or its amount, can't be told; else it meets the need. A need is met where the
// instances that meet it, times a hundred, are at least the share times all that matched; not met where they would
// not be though every undetermined one met it; and undetermined between. With none matched it is not met, and that
// is a gap.

/** Whether a condition is met: `met` and `not_met` from the record; `undetermined`; or `cannot_be_computed`, for want of
 *  an objective or of a condition, which is never told as met, as unmet or as nothing done. */
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
// canon:8ghvb1 — Undetermined is a first-class answer
export type ProgressState = "met" | "not_met" | "undetermined" | "cannot_be_computed";
/** Why progress reads so: there is no objective, or no condition; no instance the need asks for is held; some could
 *  not be read or judged, and they would decide it; more are held than one reading takes; or a need is withheld from
 *  the caller. */
export type ProgressWhy =
  "no_objective" | "no_condition" | "nothing_matched" | "some_undetermined" | "cut_short" | "withheld";
/** How one need stands. For a flow: how many instances matched, meet it, fall short and cannot be told, and the share
 *  it takes. For evidence: the letters now, with testimony beside them; on which axes they fall short; and whether
 *  something the question rests on is withheld from the caller, which the letters count, as `readingOf` of
 *  `slice/project-stances` gives them to all. `removed` is told of every instance that was
 *  read, as `InstanceRead` tells it of one, those left out by their amount among them, which no list has; and of
 *  evidence, as `readingOf` of `slice/project-stances` tells it of the question as the project reads it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
// canon:m3nb22 — A count is a disclosure
export type NeedProgress = {
  readonly key: NeedKey;
  readonly state: Exclude<ProgressState, "cannot_be_computed">;
  readonly removed: readonly RemovedNote[];
} & (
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
 *  is, and else `undetermined`, `withheld`, however the other stands. */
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
 *  lacks, each as the timeline reads it; the stages for which a records request was answered that no such record
 *  exists, with that request; the stages held with no record in them, since the skip is lawful or nothing was owed,
 *  each as the timeline reads it (`discharged`); the letter its connections have and the item whose link sets it, of
 *  those the caller may see (`Instance.weakest` of `substrate/calendar`); and the amount it comes to with the facts it
 *  was added up from, or why it cannot be. `unfound`, there only where there is one: those of `from` whose amount, or
 *  year or day, wasn't found in the words cited, or that of the figure it was read from (`inText` and `beneath` of
 *  `substrate/money`). The total then rests on what members entered, and neither meets the need nor puts the instance
 *  outside it. Where a sum would leave one out by a year or day that wasn't found, whether it belongs to it can't be told
 *  (`period_undetermined`). Where its amounts may not be added together, `apart` has what `summable`
 *  of `substrate/money-sums` answers of those the caller may see: each axis that differs with the values found, the facts
 *  whose periods overlap, and a longer period over which they could be added, which a member asks for by the days of the
 *  need; it is `null` where nothing refuses the sum and it only can't be told. `removed` is what the caller is told went,
 *  with a passage of a letter, or a document, removed since, of what the instance is judged by, and the day: of each stage the need names,
 *  whatever it reads (`StageReading`); and where an amount is asked, of the money facts of whose instance it is, of how
 *  settled a source says one is, and of which state one figure (`moneyOf` of `substrate/money`, `Summable` of
 *  `substrate/money-sums`). It then stands as it does by what is left. It is empty for anybody else, and nothing that is
 *  kept has it, a closing's gaps neither. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:wz8wnr — Set the objective's success condition and read progress and gaps
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:7t12ha — A skipped stage is a finding only without an exception document
export type InstanceRead = {
  readonly of: EntityId;
  readonly state: "meets" | "short" | "undetermined";
  readonly lacks: readonly StageReading[];
  readonly noneExists: readonly { readonly stage: string; readonly request: Id<string>; readonly at: Instant }[];
  readonly discharged: readonly StageReading[];
  readonly letter: GradeLetter | null;
  readonly weakest: Id<string> | null;
  readonly amount:
    | { readonly total: string; readonly from: readonly MoneyFactId[]; readonly unfound?: readonly MoneyFactId[] }
    | {
        readonly total: null;
        readonly why: "not_addable" | "period_undetermined" | "too_many";
        readonly apart: Pick<
          Extract<Summable, { readonly summable: false }>,
          "differs" | "overlapping" | "suggested"
        > | null;
      }
    | null;
  readonly removed: readonly RemovedNote[];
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

/** The name of a gap: the same while the same thing is missing, whoever asks and whatever need asks for it. */
export type GapKey = Branded<string, "GapKey">;
/** Something the condition needs that the record does not yet hold: a stage of one instance, with how it reads; an
 *  instance whose connections are too weak, with the link to strengthen; a question whose evidence falls short, and on
 *  which axes; or that no instance a need asks for is held at all. Two short instances are two gaps. */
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
/** Takes a project, a position (or `null`) and a limit, and answers what is missing, worked out now: the work list.
 *  What cannot be told is no gap, and `progress` says that some could not. Beside them, with the first page alone,
 *  stands what members adopted into the objective of what the system noticed and is still adopted (`adoptedInto` of
 *  `slice/understanding`), the newest first, at most `PROJECTS_PAGE_MAX`, with whether there is more; `null` on a later
 *  page and for whoever hasn't joined the project, since it is told to nobody else. `removed` is what `NeedProgress`
 *  tells of every need, on each page: that nothing is missing, or that something is, is by what is left. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:erj0js — Gap
// canon:gxsbf8 — An objective states what would satisfy it in the record's own vocabulary
// canon:t2phg0 — From aspiration to finding
export const gapsOf: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  {
    readonly progress: ProgressState;
    readonly gaps: ProjectsPage<Gap>;
    readonly adopted: { readonly findings: readonly NoticedDecided[]; readonly more: boolean } | null;
    readonly removed: readonly RemovedNote[];
  },
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = gapsOfImpl;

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

// ---- the draft of a report ----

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
/** Takes a project, a question it draws on or `null` for all its work, a position (or `null`) and a limit, and answers
 *  a draft worked out from the record since the last report kept for the same: what was done, what was found, what
 *  waits and what is missing, each line naming what it rests on. No AI makes it, and nothing is kept. Where a line
 *  would be on something withheld from the caller there is none, and the page says that something is. It counts, ranks
 *  and compares no member. */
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

// ---- watching, and when the work goes quiet ----

// Watching is asked for, and ends by `watchWork`, by a condition with no need left, or by the project's closing, which
// its opening again doesn't undo. The watches are stood up before it is noted here, and stopped before that is taken
// off; whoever wrote reads the condition again after it, and where it is another by then fits the watches to that one.
//
// A quiet spell begins once no step is open and nothing is awaited. Its name is the instant it began, as its reader
// sees it. It ends with the next step or wait, or is set aside; the next spell is told once more, and one in a project
// closed or never begun is not told.

/** Whether a project's work is watched: since when and by whom it was asked; and each source its condition names now,
 *  with the watch that stands for it or why none does. What `slice/operations` answered at the last act held for
 *  whoever did it alone, so at each read it is asked anew, in the reader's own call, whether they may see the document
 *  and the watch (`readWatch`). A source watched by a watch they may not see is told as watched, with no id (`watch`
 *  as `null`); and one they may not see is left out, as one not held is, with neither its id nor why no watch stands.
 *  A source that came to be named since, by the record and no act, has none yet (`not_yet`), and its owners are
 *  offered it by operations' `proposedWatches` until a member watches afresh. */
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
 *  sources named since, and leaves standing one that the member may not see. What the watches bring is told once for
 *  each look, and decides nothing. A closed project is not watched until it is opened again.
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
 *  awaited, `null` while there is, and for a project in which no step was ever taken: the last instant at which a step
 *  ended or was set aside, or a wait on a question ended (`StepListed.ended`, `WaitShown.ended`). A wait that somebody
 *  looked at and nobody ended is still awaited. It is what the caller may see. `withheld` says that a question or a
 *  step of the project's is withheld from them, whatever becomes of it, and `quietSince` is then `null`, since whether
 *  the work is quiet cannot be told. */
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

/** What a project comes to, for its page: its objective and condition, or `null` for each it has not; how far the
 *  record has come; its bar, `null` for none; the last act on each of the three, one that took it away among them,
 *  `null` where there never was one, which the next act on it names (`Moved` of `slice/project-stances`); its stage and
 *  life; whether anything here was changed since it was closed; what goes on; whether it is watched; whether a flag the
 *  caller may see stands on it (`flagsOn`); the project its work was begun from (`startFrom`), which is given only
 *  where that one too is in the caller's sight, as `projectOrigin` of `kernel/authority` gives a clone's, and is `null`
 *  alike for none and for any other, so that it never tells that there is one; how many of its questions stand where,
 *  of those the caller may see; and whether any is withheld from them. Its name, owners, sight, kinds of work and stake
 *  are `kernel/authority`'s, its lens `slice/bias`', its aspirations `slice/aspirations`' and its plans `slice/plans`'.
 */
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:e7r034 — Project
// canon:8q1yq0 — A fork does not disclose the original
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
  readonly begunFrom: Id<string> | null;
  readonly questions: Readonly<Record<StanceState, number>>;
  readonly withheld: boolean;
};
/** Takes a project, and answers it. The evidence is `whereEvidenceStands`' of `slice/project-stances`, and what is
 *  missing `gapsOf`'s: a page shows the three together. */
// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:m3nb22 — A count is a disclosure
export const readProject: Op<{ readonly project: string }, ProjectShown, ArgumentsMalformed | NotForYou, "look"> =
  readProjectImpl;

// ---- what else moved under a project's work ----

/** A flag the record set on something of the project's because what that cites was superseded, withdrawn, changed or
 *  removed: on its work (what its objective and condition name), on its selection, on its milestones, on one account,
 *  or on a stance that does not stand concluded, one that does being `LookAgain`'s; with what moved (`FlagStands` of
 *  `slice/project-stances`). It says what is to be looked at, and moves nothing. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tnxf4b — The removal of cited material is never silent
export type FlagShown = { readonly on: "work" | "selection" | "milestones" | AccountId | StanceId } & FlagStands;
/** Takes a project, a position (or `null`) and a limit, and answers the flags that stand on it, a flag whose every
 *  cause is withheld from the caller left out, and the page saying so (rule: one page of three packages). An act on a
 *  question, an event's moved date, a corrected participant or a withdrawn event of which the caller may not be told (`flagEventsSeen` of
 *  `slice/project-stances`) is in no flag, and nothing says that one is left out. */
// canon:tnxf4b — The removal of cited material is never silent
export const flagsOn: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<FlagShown>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = flagsOnImpl;
/** Takes a project, what is flagged (`FlagShown`'s `on`), what the member found on looking, and the stamp of what they
 *  were shown (`FlagShown`'s `stamp`); and records that it was looked at, or refuses, `moved`, where they would be told
 *  now of anything that isn't in that stamp. What they were shown is told no more until something moves again, which is
 *  all that `cleared` says: what they may not be told of (`flagEventsSeen` of `slice/project-stances`) refuses nobody,
 *  keeps the flag for whoever may, and is said to nobody else. A cause that is withheld (`FlagStands`) refuses it. What
 *  they would change they change by its own act: this one changes nothing else, and is written by the
 *  package that keeps what is flagged, which clears no flag of the other two's. A stance that stands concluded is
 *  looked at by `lookedAgain` of `slice/project-stances`, and refused here. Rung: reasoned. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const lookedAtFlag: Op<
  { readonly project: string; readonly on: string; readonly note: Wording; readonly seen: string },
  { readonly cleared: true },
  ActRefused | NotFlaggedHere | StanceConcluded | CauseWithheld | Moved | TextMalformed,
  "authored"
> = lookedAtFlagImpl;

// ---- starting from another project ----

// A project begun from another: nothing written yet; under way, with the project it is begun from; done. `startFrom`
// notes that it is under way before it brings anything, then has `slice/project-stances` bring its part
// (`bringStances`) and `slice/project-journal` its own (`bringJournal`), brings the objective and the condition, and
// notes last that it is done. While it is under way only the same project goes on, and any other is `not_empty`. What
// members wrote meanwhile is admitted, and is not written over.

/** The project already holds something of its own, so nothing is brought into it. */
export type NotEmpty = "not_empty";
/** Takes a project the caller owns and in which nothing was written yet, one they have joined, and why, and brings into
 *  the first what the second set out to do: its objective, condition and bar, its selection, the questions it draws on
 *  with the version it stands on, and its milestones. It is the second half of a fork, after authority's `forkProject`,
 *  and all of it is written as the caller's own act: a text that began as a machine's draft keeps the mark that says
 *  so, and the caller's own reason, given here, is the reason of each act that needs one. No reason that anybody gave
 *  in the other project is brought.
 *
 *  Not brought: a conclusion, since each project concludes for itself; what was set aside or left; reports,
 *  interviews, claims and shared notes, which are other members' words, given to that project alone; reminders and the
 *  watch. What members wrote in the first meanwhile is not written over, and what that leaves no room for is not
 *  brought, which the answer says (`noRoom`). What the caller may not see is not brought either, and the answer says
 *  that something was not (`withheld`). What they see and can't take along is said by its kind (`stayed`): a milestone
 *  all of whose things waited for stay behind, for one. What only those who joined the second project can see is
 *  brought as anything else is, and stays limited as it was: a step taken in it that a milestone waits for, and a
 *  question, a document or anything else limited to it. Another member of the first who may not see it reads there
 *  that something is withheld, never what, how much, or where it came from. The caller sees it, since they joined the
 *  second. Which project it was begun from `readProject` says, to whoever sees that one too
 *  (`ProjectShown.begunFrom`), whether or not the first is its fork. The second is told nothing. Given again after an
 *  interruption it goes on where it stopped. An owner's act of the first. Rung: reversible. */
// canon:qywyxp — A joined participant with create-projects may fork a project
// canon:8q1yq0 — A fork does not disclose the original
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:5th8tp — Fork a project
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
export const startFrom: Op<
  { readonly project: string; readonly from: string; readonly reason: string },
  { readonly brought: true } & NotBrought,
  OwnerRefused | ThingUnknown | NotEmpty | TextMalformed,
  "authored"
> = startFromImpl;

// ---- every text kept, and removing what may not be held ----

/** One text a member wrote in a project (`KeptWords` of `slice/project-stances`), whichever of the three packages keeps
 *  it. A withdrawn account's words are not given here either, and can still be expunged by its act. */
export type WordsKept = KeptWords<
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
  | "flag"
>;
/** Takes a project, a position (or `null`) and a limit, and answers every text its members wrote in it, in this package
 *  and the other two (rule: one page of three packages), those replaced among them, newest first, so that whoever finds
 *  words that may not be held can name the act to expunge. A member's own words that were checked are not here:
 *  `ownWords` of `slice/project-journal` gives them, with their acts, to that member alone. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const wordsKept: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ProjectsPage<WordsKept>,
  ArgumentsMalformed | NotForYou | PositionMalformed,
  "look"
> = wordsKeptImpl;
/** Takes a project, the acts whose words are to go, or else the id of something purged, the ground and why; and removes
 *  those words for good wherever this package and the other two keep them, a claim quoted from them among it, in every
 *  version of what holds them, leaving that the act was done, by whom and when, and a tombstone. The act of another
 *  member's own words (`keepOwnWords` of `slice/project-journal`) answers as one that names nothing. No machine does
 *  this: where a document, or a version of a question, is removed elsewhere, what names it here is flagged, and its
 *  words stand until a member removes them.
 *
 *  Every hold is asked, of everything the acts wrote, before anything goes; then one thing goes after another, a
 *  quotation before what it quotes. A hold that came meanwhile stops it there, and what went before is gone. Given
 *  again, it passes over what is gone already and goes on.
 *
 *  Whatever the words were part of stands as it did: a conclusion whose claim went is still one. What a litigation
 *  hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the
 *  other three go on. A published edition does not change by it: what must
 *  be destroyed in one is destroyed as `slice/publication` has it; and what an owner said to authority's own
 *  `deactivateProject` is authority's, out of its reach. It asks for the password. The reason is kept where nothing can
 *  cut it later, so one that begins with a web address is `text_malformed`. Rung: terminal; it can never be undone.
 *
 *  By something purged go the words that are withheld from every member since: those of the stance on a question, of a
 *  report on it, and of whatever else is on that thing alone. Nobody can be shown them, so the thing is named instead.
 *  The answer is `not_said` whatever it did, the one answer for an id that was purged, is held, is hidden from the
 *  caller or names nothing: that there was nothing there, or that a hold keeps the words, is not told. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeFromProject: Op<
  {
    readonly project: string;
    readonly what: AsData<WordsNamed>;
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true | "not_said" },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromProjectImpl;

// ---- what members are told ----

/** What an item about quiet work says: that nothing is left to do, with how the condition stands. */
export type QuietCode = "met" | "not_met" | "undetermined" | "cannot_be_computed";
/** What an item about a watched source says. */
export type WatchedCode = SourceNews["news"];
/** What an item about gaps says: what is missing; and that this is read from the record against the condition. */
export type GapCode = Gap["lacks"] | "read_against_condition";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is told
 *  only to members who have joined the project, in their own queue, and is told no more once the project is closed.
 *
 *  Each is worked out under its reader's own sight when it is answered: that it is there, its code, its instances and
 *  its dates are what that reader's own `progressOf`, `gapsOf` and `readProject` say. So one that rests on what a
 *  reader may not see is not there for them, and nothing tells them that it is for a colleague.
 *
 *  *The work has gone quiet,* a Noticed item, once for each time it does, to all who have joined: what the evidence
 *  comes to against the condition. Its doors are `watchWork`, `closeProject`, `stateObjective` and `setCondition`, and
 *  where the condition is met, the drafting of a case. The project may set it aside, and nothing more is asked in that
 *  spell. A project in which no step was ever taken is never told that it has gone quiet.
 *
 *  *Something new at a watched source,* a Noticed item, once for each look that found it, to all who have joined. It
 *  says nothing of what the change means.
 *
 *  *What the condition still needs,* a Noticed item, one for each need, every gap of it an instance, to all who have
 *  joined. It offers `slice/inquiry`'s `openQuestion` and `slice/steps`' `planStep`; the project may set it aside, and
 *  it comes back when a gap is added. */
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:y4pt33 — Triage proposals and gaps
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:rj5yxh — Civicsmith sends no email
// canon:m3nb22 — A count is a disclosure
export const PROJECTS_ITEMS: readonly [
  wentQuiet: ItemKind<QuietCode>,
  watchedNews: ItemKind<WatchedCode>,
  gapsLeft: ItemKind<GapCode>,
] = PROJECTS_ITEMSImpl;

// ---- for the packages below ----

/** Takes the handle, and returns the reader of a project's selection that `slice/find` starts a search in
 *  (`registerFocus`): what the project selected, a passage by its document; the questions it draws on and has not left;
 *  and what its objective is about. Each is one the call may see, once. `null` where the gate doesn't let the call read
 *  the project. It says what is looked at first, and never what may be seen. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
// canon:sj96jq — The focus decides what is shown first, never what a member may see
export const focusReader: (projects: Projects) => FocusReader = focusReaderImpl;
/** The type of what is written here as a search is told of it, for the composition root to give to `slice/find`
 *  (`registerTeamText`): the objective's words. A search finds them only in their project. What was expunged is not
 *  found, and neither is whom or what the objective is about, since a colleague may not see an entity it names. Nothing
 *  of a stance is found, there or here; the claim a project adopted is found with its question, whose own package
 *  declares it. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const PROJECTS_TEAM_TEXTS: readonly TeamText[] = PROJECTS_TEAM_TEXTSImpl;
/** Takes the handle, and returns whether a project is open, closed or deactivated, which `slice/standing-acts` asks
 *  before a sweep runs, or a watch that stands for the sake of its work (`registerProjectStanding`): `deactivated` for
 *  one closed as abandoned, whatever was closed here besides, `closed` for any other closed here, and `null` for an id
 *  that names no project or where it cannot be read, so that nothing runs. It asks no caller, and whoever holds it
 *  tells the answer only to one who sees the project. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
// canon:tg3dnr — A project's states
export const standingReader: (projects: Projects) => ProjectStandingReader = standingReaderImpl;
/** Takes the handle, and returns the reader of the documents a live objective rests on (`slice/operations`'
 *  `registerRestingSources`, for `objective`): those placed in the instances its condition reads, and those the
 *  evidence it asks for rests on, of every open project that has one, as `project-gaps` last read them; `null` until it
 *  has read every one. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const restingReader: (projects: Projects) => RestingReader = restingReaderImpl;
/** Takes the handle, and returns what a project concerns, for the check of members' ties (`substrate/organisations`'
 *  `registerProjectConcerns`): the entities its objective, its condition and its questions are about and those it
 *  selected; the money facts it selected and those that concern an entity whom an amount of its condition is asked of,
 *  of what the call may see; and whether it has published. Those whom a relation leads to (`Need.through`) are as
 *  `project-gaps` last followed it, once at least for each condition, and while the project is open once a day. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export const concernsReader: (projects: Projects) => ProjectConcernsReader = concernsReaderImpl;
/** Takes the handle, and returns what a register's filter is filled in from (`registerProjectFacts` of
 *  `slice/register-imports`): what the objective and questions are about, the days the objective covers, and the names
 *  of the places among them. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const factsReader: (projects: Projects) => ProjectFactsReader = factsReaderImpl;
/** Takes the handle, and returns whether work serves an open gap (`registerOpenGaps` of `slice/aspirations`): work on a
 *  question a condition asks evidence of; on a document of an instance that falls short; or on an entity such an
 *  instance follows. For `null` it is of any open project. It answers from what `project-gaps` last kept, orders work
 *  alone, and is told to nobody. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const openGapReader: (projects: Projects) => OpenGapReader = openGapReaderImpl;
/** Takes the handle, and returns the measurements of the pursuit record (`registerPursuitSource` of
 *  `slice/aspirations`): each time `project-gaps` found that a project's progress had come to stand otherwise, dated
 *  by when it found it, so that a change undone between two of its readings is in none; with no figure, of the projects
 *  asked, before the instant asked, none of one instant parted from another, for whoever the gate lets read that
 *  project and see everything both readings were worked out from. To any other it is left out whole, unsaid, since its
 *  date alone would tell that something they may not see had moved. */
// canon:m3nb22 — A count is a disclosure
// canon:z0917b — Pursuit record
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const measurements: (projects: Projects) => PursuitSource = measurementsImpl;
/** Takes the handle, and returns the words a project states itself in (`registerPurposeWords` of
 *  `intake/interpretation`): its objective, and what it is about, by name. It answers `null` for a question: the
 *  composition root joins it with `slice/inquiry`'s. */
export const projectPurposeWords: (projects: Projects) => PurposeWordsReader = projectPurposeWordsImpl;
/** Takes the handle, and returns whether a call may see an objective, for looks made because of one (`slice/looks`'
 *  `registerAuthority`, for `objective`): the act named is the project's work, by its `PWORK` id. */
// canon:7senfn — Authority, for a look
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const objectiveReader: (projects: Projects) => ActReader = objectiveReaderImpl;

/** Takes the handle, and returns what is told of a project whose stake was just declared or cleared
 *  (`kernel/authority`'s `registerStakeWatcher`): it shows it as `showStake` does, and leaves alone a project that has
 *  published nothing. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stakeWatcher: (projects: Projects) => StakeWatcher = stakeWatcherImpl;

// ---- for the packages above ----

/** The project has published nothing, so nothing of its stake is shown. */
export type NothingPublished = "nothing_published";
/** The stake cannot be read now, as of a project that authority doesn't hold. Nothing is changed. */
export type StakeUnread = "stake_unread";
/** Takes the handle and a project, reads the stake declared in its matter from `kernel/authority`, and has the public
 *  door show it beside the team's own (`slice/public-read`'s `showMatterStake`), or that there is none. The package that
 *  signs a case calls it in the turn of a project's first publication, so that no reader meets the case without it; a
 *  later change is shown by `project-stakes`. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export const showStake: (projects: Projects, project: Id<string>) => Outcome<true, NothingPublished | StakeUnread> =
  showStakeImpl;

/** A position in one project's feed of what was done here. Positions only increase. */
export type ProjectWorkPosition = Branded<number, "ProjectWorkPosition">;

/** Something done in a project here: what; by whom; and when. */
export type ProjectWorkChanged = {
  readonly position: ProjectWorkPosition;
  readonly did:
    | "objective_stated"
    | "condition_set"
    | "begun_from_another"
    | "flag_looked_at"
    | "watched"
    | "closed"
    | "reopened"
    | "expunged";
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns what was done
 *  here in it since, in order: for a package above whose work rests on it, as a plan on the project's objective or its
 *  life. That authority's own act closed or opened it is told by authority. Internal: it applies no sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const workChangedAfter: (
  projects: Projects,
  project: Id<string>,
  after: ProjectWorkPosition | null,
  limit: number,
) => { readonly changes: readonly ProjectWorkChanged[]; readonly next: ProjectWorkPosition | null } =
  workChangedAfterImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  of words kept here in it that went on while a litigation hold covered them, or could not be asked, in order, for the
 *  package that keeps the holds, which tells the hold's placer and the administrators. `over` is what the hold was
 *  asked of, by which its placers are found: the project. One act that removed words of several of a project's packages
 *  stands in the feed of each. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const projectWorkExpungedUnderHold: (
  projects: Projects,
  project: Id<string>,
  after: ProjectWorkPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ProjectWorkPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ProjectWorkPosition | null;
} = projectWorkExpungedUnderHoldImpl;
