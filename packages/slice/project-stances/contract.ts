// The contract of `slice/project-stances`: where a project stands on the team's questions. Its members draw on
// questions, stand on one account of each, conclude for the project alone, and look again when something moved; and its
// owners set its bar. And here alone is judged who may read a project's own thinking and who may act in it (`gate`),
// for every package whose work is a project's.
//
// Nothing here is evidence, and nothing here moves a question, a grade, a leg or another project's stance. What a
// question says is `slice/inquiry`'s, its accounts `slice/citing`'s, what they earn `slice/question-reading`'s, and
// what moved under one `slice/reevaluation`'s. What it selected, its milestones, its reports and what its members
// recall are `slice/project-journal`'s; whether the project is open, what it is after and how far it has come
// `slice/projects`'. It lives in a project's scope, so every act and read names the project, and the handle holds none.
//
// Two members of one project may see different parts of the shared record. What the project's own work names (a
// question drawn on, what one rests on) and the call may not see is left out, and the answer says that something is,
// never what, how many or how it stands: whatever it could decide then reads as not told, whether or not it does decide
// it. What nothing of the project's names is answered as if it were not held, and no answer tells of it.
//
// Rule: two acts that meet. An act reads and judges, waits for what must be waited for, and in the transaction that
// writes, which waits for nothing, asks the gate again and reads again the last act on what it changes. So of two acts
// on one stance, or two on the bar, the second is `moved`, while two on two stances never meet. No act writes back a
// text it read before that transaction, so none restores words expunged meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else is told as a fact
// (`RefusalFact` of `kernel/ops`): the `act` that stands where one was moved, the `field` of a text or a day at fault,
// with its `size` and `bound` where it is too long, the `leg`, the kind of demand. What a package beneath told of its
// refusal is passed on whole, `outside` and `heldFor` among it. Nothing in either tells of a thing hidden from the
// caller, and a project that is absent or hidden from them is refused by its code alone.
//
// Rule: words that are gone. Words a member wrote read as expunged where they were; else as withdrawn, where whoever
// gave them took them back; else, for a caller let in by a published case alone, as `source`, where they would tell of
// one (`tellsOfSource`). No item, count or answer reads them any other way.

import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  JoinedReader,
  NotAnOwner,
  NotAParticipant,
  NotASession,
  NotJoined,
  PositionReader,
  ProjectAbsent,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { BundleType, CascadeEvent, RecordHold, ReevaluationFlag } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  AgainstBar,
  AppliedStatement,
  Bar,
  Falsifier,
  FalsifierMalformed,
  FalsifierUnaccounted,
  FrozenStrength,
} from "@civicsmith/slice-basis";
import type { Bias, LensFingerprint, LensStamp, StatementRef, WorkProductSource } from "@civicsmith/slice-bias";
import type {
  Citing,
  ClaimMissing,
  ConcludedElsewhere,
  EffectMalformed,
  HunchUncleared,
  ReasonsWithheld,
  StatementNotInForce,
  VersionLegless,
  VersionNotAccepted,
  WordsAccuse,
} from "@civicsmith/slice-citing";
import type { ProjectsReader } from "@civicsmith/slice-import-lens";
import type {
  Inquiries,
  LegKey,
  QuestionAside,
  QuestionDivided,
  QuestionEarlier,
  QuestionId,
  QuestionOver,
  QuestionState,
  QuestionUnknown,
  VersionUnknown,
} from "@civicsmith/slice-inquiry";
import type { Publication } from "@civicsmith/slice-publication";
import type {
  LegUncitable,
  LegUnknown,
  QuestionReading,
  StrengthShown,
  SupportShown,
} from "@civicsmith/slice-question-reading";
import type { Cause, Reevaluating, Unread } from "@civicsmith/slice-reevaluation";
import type { Time } from "@civicsmith/substrate-time";
import {
  applyInProject as applyInProjectImpl,
  conclude as concludeImpl,
  declareBar as declareBarImpl,
  drawOn as drawOnImpl,
  lookedAgain as lookedAgainImpl,
  PROJECT_STANCES_PACKAGE as PROJECT_STANCES_PACKAGEImpl,
  projectBar as projectBarImpl,
  readStance as readStanceImpl,
  setStance as setStanceImpl,
  stances as stancesImpl,
  standOn as standOnImpl,
  whereEvidenceStands as whereEvidenceStandsImpl,
  withdrawConclusion as withdrawConclusionImpl,
} from "./src/declare.ts";
import { PROJECT_STANCES_TYPES as PROJECT_STANCES_TYPESImpl } from "./src/documents.ts";
import {
  projectChangedAfter as projectChangedAfterImpl,
  projectChangesSeen as projectChangesSeenImpl,
  projectsExpungedUnderHold as projectsExpungedUnderHoldImpl,
} from "./src/feed.ts";
import {
  flagEventsSeen as flagEventsSeenImpl,
  flagLookPurged as flagLookPurgedImpl,
  flagLookSeen as flagLookSeenImpl,
} from "./src/flag-events.ts";
import { lookAtStanceFlag as lookAtStanceFlagImpl, stanceFlags as stanceFlagsImpl } from "./src/flags.ts";
import {
  gate as gateImpl,
  lifeOf as lifeOfImpl,
  registerLife as registerLifeImpl,
  registerOpened as registerOpenedImpl,
  tellsOfSource as tellsOfSourceImpl,
} from "./src/gate.ts";
import { PROJECT_BAR_ID as PROJECT_BAR_IDImpl, STANCE_ID as STANCE_IDImpl } from "./src/ids.ts";
import { PROJECT_STANCES_ITEMS as PROJECT_STANCES_ITEMSImpl } from "./src/items.ts";
import {
  bringStances as bringStancesImpl,
  stancesChangedSince as stancesChangedSinceImpl,
  stancesEmpty as stancesEmptyImpl,
  stanceWords as stanceWordsImpl,
} from "./src/joined.ts";
import { PROJECTS_PAGE_MAX as PROJECTS_PAGE_MAXImpl } from "./src/pages.ts";
import {
  barOf as barOfImpl,
  findingsUnderLens as findingsUnderLensImpl,
  importReader as importReaderImpl,
  stanceOf as stanceOfImpl,
  stancesTaken as stancesTakenImpl,
} from "./src/readers.ts";
import { readingOf as readingOfImpl } from "./src/reads.ts";
import {
  PROJECT_STANCES_READINGS as PROJECT_STANCES_READINGSImpl,
  projectStancesRebuild as projectStancesRebuildImpl,
} from "./src/rebuild.ts";
import { openToAll as openToAllImpl, thingsSeen as thingsSeenImpl } from "./src/seen.ts";
import { stancesNow as stancesNowImpl } from "./src/stances-now.ts";
import { startProjectStances as startProjectStancesImpl } from "./src/start.ts";
import { thinkingOf as thinkingOfImpl } from "./src/thinking.ts";
import {
  askStanceWords as askStanceWordsImpl,
  expungeStanceWords as expungeStanceWordsImpl,
  TEXT_MAX as TEXT_MAXImpl,
} from "./src/words.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, its id kinds and its
 *  dependencies. What a member writes is a bundle's, so that its history, its edges and the week in which it was done
 *  are the record's; the tables hold positions, what was told of a drawing, since when a stance needs a second look,
 *  and when each cascade that a flag told of was set off. A purge of a project clears all of it. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const PROJECT_STANCES_PACKAGE: PackageDeclaration<ProjectScope> = PROJECT_STANCES_PACKAGEImpl;

/** What this package's rows name, for an export. Everything a member wrote here goes with a copy of either kind, with
 *  the record's own tables. Of this package's one leaves, and says nothing that a check follows: when each cascade
 *  that a flag told of was set off, without which nobody could be told of it. Every other holds a position, or what is
 *  worked out again. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PROJECT_STANCES_READINGS: OwnerReadings = PROJECT_STANCES_READINGSImpl;

/** The id kinds of its two bundle types: `PBAR`, a project's bar; `STANCE`, its relationship with one question. Each is
 *  opaque, and none is a kind a leg may name. */
// canon:dcw5xt — An id carries no count and is never issued again
export const PROJECT_BAR_ID: IdKind<"PBAR"> = PROJECT_BAR_IDImpl;
/** As `PROJECT_BAR_ID` says. */
export const STANCE_ID: IdKind<"STANCE"> = STANCE_IDImpl;
/** A stance's id. */
export type StanceId = Id<"STANCE">;

/** The bundle types, for the composition root to give to `bindRecordPackage`. Each bundle is created by the first act
 *  that needs it, and every move of a state binds, so a member alone makes it.
 *  - `project_bar`, one for each project that ever declared one, with no states but the one. It cites nothing.
 *  - `project_stance`, one for each question a project drew on, which it cites, with the version stood on in its
 *    document: `open`, `concluded`, `deferred`, `dismissed`, `left`. From `open` to any; from `concluded` to `open`;
 *    from `deferred` and `dismissed` to `open`, `left` or each other; from `left` to `open`. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:97q32s — A member authors every transition that binds
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export const PROJECT_STANCES_TYPES: readonly BundleType[] = PROJECT_STANCES_TYPESImpl;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type ProjectStances = Branded<object, "ProjectStances">;

/** The hold by which `slice/projects` makes one act and one page of what the three packages of a project keep, and says
 *  whether a project is open. The composition root gives it to that package and to no other. */
export type StancesForProjects = Branded<object, "StancesForProjects">;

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
 *  yet; its holds on ops, the scheduler and items, bound with `PROJECT_STANCES_ITEMS`; the handles of the packages it
 *  reads or tells; authority's readers; the team's default bar; the kinds of lawful demand; the clock and the
 *  randomness; and the scheduler's own context, admitted by the composition root once the whole Durable Object is
 *  started, by which this package reads what no caller's own sight can decide: whether a thing is withheld or held no
 *  longer (`thingsSeen`), its own documents, whose showing `gate` judges, and what may be opened to the public
 *  (`thinkingOf`); and in whose name its tables are made again in a copy put back. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ProjectStancesStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly time: Time;
  readonly citing: Citing;
  readonly reevaluating: Reevaluating;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly everyProject: EveryProjectReader;
  readonly defaultBar: DefaultBarReader;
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
 *  first, then by what work on the question serves (`servesNow` of `slice/inquiry`), then what has waited longest. None
 *  asks an outside host or an AI, so none costs a team more than the reading of its own rows. None expunges anything.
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
export type ProjectStancesConsumer =
  /** Tells `slice/inquiry` of each change of a project's drawing on a question (`receiveDrawings`), that the claim it
   *  adopted was expunged among them, and, once a round through every project left none untold, that all are
   *  (`drawingsAllTold`). */
  // canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
  // canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
  | "project-drawings"
  /** Replays into each project's scope every cascade a team-wide scope set off (`kernel/record`'s `cascadesSetOff`), so
   *  that whatever a project keeps that cites the source is flagged, whichever package keeps it: one replay serves them
   *  all, and may be made twice. With each bundle flagged it keeps when the cascade was set off, by which
   *  `flagEventsSeen` answers who is told, and keeps it once the flag is gone (`flagLookSeen`). A flag moves
   *  nothing by itself. One on a conclusion shows in `LookAgain`, and any other in `flagsOn` of `slice/projects`. */
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
  | "project-cascades"
  /** Reads what moved on questions and findings (`questionsChangedAfter`, `reevaluationChangedAfter`), and keeps for
   *  each stance only since when it needs a second look. Told that a version was expunged, and not which, it reads
   *  again the one stood on. Whether a cause stands is worked out again at each reading, never taken from here. Once a
   *  day it also reads the record's flags on stances. Where nothing is left under one but events that a look settled and
   *  those that nobody can be told of any more, as once what they were on was purged, it clears the flag by a
   *  re-evaluation that says so, since no member is shown it and none could look. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  | "project-stances-moved";

/** Takes what this package is given; registers with the record the kind of edge below; says to `slice/inquiry` that it
 *  tells of drawings (`drawingsWillBeTold`); registers its consumers and its producer of items; provides every op
 *  below; and returns the handle, with the hold for `slice/projects`, or refuses. Called once by the composition root,
 *  at startup, before the other two packages of a project's, which then gives the readers at the end of this contract
 *  to the packages that ask for them.
 *
 *  Every op that looks admits whoever the gate lets read, but for those said to admit a session alone. Every authored
 *  op admits whom the gate lets act and who holds contribute, but for those said to be an owner's. No op here proposes:
 *  the assistant proposes a question, an account or a step where each is kept. None is refused because the project is
 *  closed.
 *
 *  **The edge** `draws_on`, from a stance to its question, live until the project leaves it and severed after. It is
 *  neither a leg nor evidence. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
// canon:75741y — Severing an edge discharges support, never connection
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export const startProjectStances: (
  start: ProjectStancesStart,
) => Outcome<
  { readonly stances: ProjectStances; readonly joining: StancesForProjects },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startProjectStancesImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: in every
 *  project each drawing is to be told anew, with a number no lower than any given before, since it is worked out from
 *  the stance's entries, which came back, and from what an expunging took from the latest; the feed below goes on past
 *  its last position; the other consumers read from the start; and what was kept of the cascades under a flag stays as
 *  it came back. Until `project-drawings` has told them all, `slice/inquiry` sets no question aside. The composition
 *  root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const projectStancesRebuild: (stances: ProjectStances) => OwnerRebuild = projectStancesRebuildImpl;

/** The most items one page of a read holds, here, in `slice/project-journal` and in `slice/projects`. A larger limit is
 *  read as this one, and one that is no positive whole number as 1. */
export const PROJECTS_PAGE_MAX: 200 = PROJECTS_PAGE_MAXImpl;
/** A page of a read: its items; the opaque position to read the next page after, or `null` when nothing more that the
 *  call may see follows; whether something of the project's is left out because it names what the caller may not see in
 *  the shared record, with no count; and whether something is left out because it would tell of a source that a
 *  published case withholds, which a screen labels "Withheld", with that reason. The last is said only to those the
 *  gate lets in as `opened`. The position tells of nothing that was left out, neither that it was nor how much. */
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

// ---- who may read a project, and who may act in it ----

// Who the gate lets in, the first line that fits answering. `why` is what every act refuses the caller with who may
// read and not act. The capability to contribute is no part of it: each act that asks it says so.
//
//   the caller                                               reads             may act, or why not
//   an id that names no project; no credential               project_absent
//   the scheduler's class, for its own housekeeping          sees              not_a_session
//   an assistant, of the project its run is over             part              not_a_session
//   an assistant, of any other; the operator's class         project_absent
//   a member, in their own session:
//     joined, an owner among them                            part              yes
//     an administrator or the founder, where discoverable    sees              not_a_participant, or not_joined
//     where a published case opened it to the team           opened            not_a_participant, or not_joined
//     invited and not joined                                 not_joined
//     anybody else, one who left among them:
//       where it is discoverable                             not_a_participant
//       where it is hidden                                   project_absent
//   a member away, for what is read for them                 as their session  not_a_session
//
// `not_joined` is why for one who was invited. Whether the project is open or closed changes nothing here.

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

/** What the gate answers of a project the call may read: the project; how the caller reads it; and whether they may act
 *  in it, and as its owner, or why not.
 *  - `part`: they have joined it, or work for one who has.
 *  - `sees`: their sight holds it in full, though they take no part in it.
 *  - `opened`: a published case alone lets them in (`registerOpened`). What would tell of a source that the case
 *    withholds is kept from them, and from nobody else that the gate lets in. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type ProjectGate = {
  readonly project: Id<string>;
  readonly reads: "part" | "sees" | "opened";
  readonly acts:
    | { readonly may: true; readonly owns: boolean }
    | { readonly may: false; readonly why: NotASession | NotAParticipant | NotJoined };
};

/** Takes the handle, the call's context and a project as given from outside, and returns how the caller may read its
 *  own thinking and whether they may act in it, or refuses. It is the one judge of both: every op and reader of a
 *  project's own work, here and in the packages above, asks it and judges neither again, and an act asks it once more
 *  in the transaction that writes, where the caller's place is read as it is then. A project that is absent and one
 *  that is hidden from the caller answer the same, field by field.
 *
 *  It joins the call's sight, the caller's place (`PositionReader`) and how far a published case opened the project,
 *  and waits for nothing. That a caller may read the project says nothing of a thing its work names: `thingsSeen` does.
 *  A package beneath, whose work a project's thinking bears on, judges by authority's readers, so what it keeps is not
 *  opened by a published case. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export const gate: (stances: ProjectStances, ctx: CallContext, project: unknown) => Outcome<ProjectGate, NotForYou> =
  gateImpl;
/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";

/** How far the publisher of a project's case opened the rest of its thinking: kept closed, to the team, or to the
 *  public. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export type OpenedTo = "closed" | "team" | "public";
/** Answers how far a project's thinking was opened, `closed` for one that published nothing, and whether what an act
 *  wrote, of any package that keeps a project's work, or a thing the record holds, would tell of a source that the
 *  published case withholds: `true` too for one nobody has judged, as one written since. With a case being composed,
 *  whose text can't be taken back, it is given that case's own withheld materials too, by digest, and answers `true`
 *  of what nobody has judged against them; for a read of the project there are none. It answers `null` where it cannot
 *  be read, which is taken as closed. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type OpenedReader = (project: Id<string>) => {
  readonly to: OpenedTo;
  readonly tellsOfSource: (what: string, composing: readonly Sha256Hex[]) => boolean;
} | null;
/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, every
 *  project's thinking is closed. Once it answers `team` or `public` of a project, the gate lets any member's session
 *  read it (`opened`), and nobody act in it. It opens here the bar and the stances with their record; in
 *  `slice/project-journal` the selection, the milestones, the reports and what members recalled and shared; and in
 *  `slice/projects` all that looks. It opens neither `projectSkeleton`, `ifTheyLeave`, a milestone's reminders nor a
 *  member's own words that were checked, that member's among them who has left; no draft of a case; and nothing that a
 *  package beneath keeps of the project, such as a step taken in it. What would tell of a source is then withheld from
 *  whoever it let in, and said to be, with that reason: words as `gone` (`source`), and anything else as its page's
 *  `sourceWithheld`. What its members recalled and shared, and their reports, are read by the team with the rest, and
 *  what is withdrawn later is gone for all. Nobody outside the team reads anything here: what is opened to the public
 *  is taken from `thinkingOf`. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const registerOpened: (stances: ProjectStances, reader: OpenedReader) => Outcome<true, SlotFilled> =
  registerOpenedImpl;

/** Takes the handle, a project, an act or a thing the record holds, and the withheld materials of a case being
 *  composed, by digest, none for any other read, and answers whether the act's words, or the thing, would tell of a
 *  source. The act is named by its id, whichever package keeps it, this one or one above. It answers as the reader of
 *  `registerOpened` answers, and `true` where there is none or it can't be read. Whoever shows something of a project
 *  to a caller the gate lets in as `opened` asks it, and of nobody else. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const tellsOfSource: (
  stances: ProjectStances,
  project: Id<string>,
  what: string,
  composing: readonly Sha256Hex[],
) => boolean = tellsOfSourceImpl;

/** How a thing that a project's work names stands to a call.
 *  - `seen`: it is held, and the call may see it.
 *  - `gone`: it is held no longer, and the call could see it as it went: it is given by its id, and said to be gone.
 *  - `withheld`: it is held and the call may not see it, or it is gone and the call could not see it as it went: it is
 *    left out, and the answer says that something is.
 *  - `untold`: it is held no longer, and nobody may be told of it, since a purge cleared it, or can be, since it is a
 *    row, whose going the record doesn't keep, so that none can say who could see it. It is left out, and the answer
 *    says that something is, from every reader alike. But a flag that has it for a cause says to all of them that it
 *    has such a one, and any who may act clears it, since nobody could else (`FlagStands`). */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type ThingSeen = "seen" | "gone" | "withheld" | "untold";

/** Takes the handle, the call's context and the ids of things that a project's work names, of any kind the shared
 *  record holds, and answers how each stands to the call, in the order given. Every read, count, flag, item and refusal
 *  that names such a thing, in the three packages of a project's, asks it, so that no two of them answer otherwise.
 *
 *  What is held is asked of its owner (`heldAndVisible` of `kernel/record`); a question that still stands in an AI's
 *  words is withheld from whoever may not be told them (`questionSeen` of `slice/inquiry`). Of a bundle held no
 *  longer the record still says to whom it was limited, in a team's copy put back too (`wholeRestriction`), and whether a purge cleared
 *  it (`purgedBundle`). In a copy put back that last is told by the record having nothing at all of a bundle, neither
 *  itself nor that it was deleted: what a project's work names was held when it was named. So such an id is `untold`
 *  too, one that never named anything among them, and an act given it refuses it as unknown. A passage is seen as its
 *  document is. It waits for nothing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const thingsSeen: (
  stances: ProjectStances,
  ctx: CallContext,
  things: readonly Id<string>[],
) => readonly ThingSeen[] = thingsSeenImpl;

/** Takes the handle and a thing the record holds, and answers whether every member may see it, so that what names it
 *  may be told outside the project and the team: `false` for one limited to projects now, or as it went; for a
 *  question that still stands in the words an AI raised it in; for a row,
 *  held or not, whose owner says who sees it of a caller alone, so that its documents are asked in its place; and for
 *  one purged. It asks no caller. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const openToAll: (stances: ProjectStances, thing: Id<string>) => boolean = openToAllImpl;

// ---- shared by the acts ----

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
/** The act replaces something, and no reason is given. */
export type ReasonMissing = "reason_missing";

/** The id of one act in a project, opaque. Every text a member wrote here was written by an act, and is named by it.
 *  The three packages of a project's know from it which of them keeps those words, and it tells nobody anything. */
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
 *  `ProjectShown.last` of `slice/projects` gives for the objective, the condition and the bar, one taken away among
 *  them. Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type Moved = "moved";
/** A thing named is not held, or the call may not see it; the two answer alike, and the items name each. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type ThingUnknown = "thing_unknown";
/** A list holds more than its bound, or the same thing twice; a fact names the `bound`, or the items what is twice
 *  there. */
export type TooMany = "too_many";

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

// A stance. Every row writes one entry, moves the last act (`Moved`) and has `slice/inquiry` told how the drawing then
// stands. An act is refused from any other state, but for `drawOn` on a question drawn on already, which answers the
// stance as it stands and writes nothing.
//
// The number told with a drawing rises with each entry; and once more where an expunging, there or here, took the claim
// or the version's name from the latest, which is then told anew.
//
//   from                        act                  to             with it
//   none, left                  drawOn               open           no version and no statement of before
//   open, deferred, dismissed   setStance            another of them
//   open, deferred, dismissed   setStance            left           the edge to the question is severed
//   open                        standOn              open           the version, by name and digest
//   open, concluded             conclude             concluded      the version; the lens; the causes shown settled;
//                                                                   on another version, statements on the claim end
//   concluded                   lookedAgain          concluded      the lens; the causes shown are settled
//   concluded                   withdrawConclusion   open           the version stays; statements on the claim end
//   any but left                applyInProject       the same       a statement on a leg, or on the claim where it
//                                                                   stands concluded
//
// `setStance` and `standOn` are refused `stance_concluded` where it stands concluded, `standOn` and `conclude`
// `stance_aside` where it is deferred or dismissed, and every act but `drawOn` `not_drawn_on` where it was left.
//
// A cause to look again is worked out at each reading, and stands until a `lookedAgain` or a `conclude` that was shown
// it (`LookStamp`). When the same thing moves again it is another cause. One that could not be read is never taken as
// nothing, and is settled by nothing; one withheld from the member who looked stays for whoever sees it.
//
// A statement applied belongs to a leg or to the claim, and counts until somebody takes it off or the project leaves
// the question, though the lens has moved since, which is bias debt. One on a leg counts on every version stood on that
// has the leg; where the version has none such it counts for nothing, and is told as that (`idle`). One on the claim
// ends too with the conclusion's withdrawal, and with a conclusion on another version, whose claim is another;
// concluded again on the same version, it stays.

/** Where a project stands with a question it drew on. `open`: it is working on it. `concluded`. `deferred` and
 *  `dismissed`: set aside by this project alone. `left`: it draws on it no longer. None of them is the question's own
 *  state, and no other project's is moved by it. */
// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:nfybh0 — "Concluded" belongs to a project's relationship with an inquiry
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export type StanceState = "open" | "concluded" | "deferred" | "dismissed" | "left";
/** The version a project stands on: its name, or its digest in that place once the name was expunged here
 *  (`expungeStanceWords`); the digest that pins it; who chose it, when and why, `null` where it came of concluding; and
 *  whether it is still accepted and what it was, `null` where that cannot be told. */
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
 *  - `concluded`: the version adopted; its claim, word for word, read at each reading from `slice/citing`, which holds
 *    it (`versionStanding`), and `null` once it was expunged there; what would overturn it, or that none was stated,
 *    with who accepted that and when; and a comment, which is no evidence.
 *  - `looked_again`: that a member looked at what had moved and the conclusion stands, with their note.
 *  - `withdrawn`: that it was taken back, and why. The first two carry the lens they were made under. */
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

/** What a member was shown to look at again, opaque: the causes of one `LookAgain`, by their names. It tells nothing of
 *  a cause that was withheld. */
export type LookStamp = Branded<string, "LookStamp">;

/** Whether a project's stance is to be looked at again, and why: each cause that `slice/reevaluation` finds on the
 *  version it stands on (`causesOn`); that the version is accepted no longer, was expunged, or its question was divided
 *  or set aside by the team; that its question was superseded, withdrawn or removed, by the record's own flag on the
 *  stance, `flagged`, `at` the last of what the caller is told of under it (`flagEventsSeen`), an act on the question
 *  that they may not be told of being no cause here and said by nothing in this; what could not be read; and whether
 *  something the version rests on is withheld from the caller, which is said whether or not anything became of it, a
 *  cause they may not see being no cause here; and the stamp of all this, which the member gives back as they look
 *  again. What was looked at since is not among them until it moves again. With both lists empty and nothing withheld,
 *  everything was read and none of these causes stands. That says nothing of a cited passage that a newer copy or a new
 *  reading of its document changed or lost: `slice/citing` tells whoever cited it, and answers a member who asks at the
 *  citation (`newerCopiesNoticed`), which nothing here asks as a page is drawn. So no screen, and no package above,
 *  says from this alone that a conclusion is unaffected. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:zj8j2j — The obligation is derived on read from facts about the target
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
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
  readonly stamp: LookStamp;
};

/** A project's relationship with one question, as it is listed: the stance's id; the last act on it, whatever it was,
 *  which the next one names (`Moved`); the question, its words and its own state; where the project stands; the version
 *  it stands on, or `null`; its conclusion that stands, or `null`; why it was set aside or left, by whom and when, or
 *  `null`; whether there is something to look at again, `null` where that could not be told, or where nothing is that
 *  the caller may see and something is withheld from them, `false` saying no more than an empty `LookAgain` does; and
 *  since when the project draws on it and who drew it. */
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
 *  but as `drawingsOf` of `slice/question-reading` has it. A question asked within a project is drawn on by this act
 *  alone: asking it doesn't, so a screen offers this beside the question once it is asked. Rung: reversible. */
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
 *  other project's stance are as they were. A milestone that waits for it reads stuck (`Milestone` of
 *  `slice/project-journal`). Rung: reasoned. */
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
/** Takes a project, a question it draws on, an accepted version of it, or `null` to stand on none, why, and the last
 *  act on the stance they saw; and has the project stand on it. It writes nothing on the question. A version that has
 *  as evidence what the question now holds as a hunch is refused, `hunch_uncleared`. Rung: reversible. */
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
  | HunchUncleared
  | TextMalformed,
  "authored"
> = standOnImpl;
/** Takes a project, a question it draws on, the version concluded on, what would overturn it, stated or said to be
 *  absent, with the mark of a machine's draft of that, a comment or `null`, whether
 *  something limited that the version cites is cited knowingly, the stamp of what they were shown to look at again (`LookAgain`), or `null` where they
 *  were shown nothing, and the last act on the stance they saw; and concludes for the project, which adopts that
 *  version's claim word for word and stands on it from then on. A version the member wrote themselves is accepted by
 *  the same act (`acceptOwnVersion` of `slice/citing`, whose refusals are passed on as they are). Concluding again, on
 *  the same version or another, adds an entry, and is how a project judges anew under another lens. On another version
 *  it ends the statements applied to the claim of before (`applyInProject`), which may be applied again to this one. It
 *  settles the causes they were shown, and any other stays to be looked at.
 *
 *  Nothing is weighed against it: no strength, bar, hunch, gap or other project's conclusion. The answer tells beside
 *  the stance whether anything for it counts (`ProjectReading.support`), since a finding with nothing that does can't
 *  stand in a case. A version that has as
 *  evidence what is now held as a hunch is refused, and so are words that say that somebody broke a rule or followed it, in the
 *  version, in what would overturn it or in the comment (`judgeConclusionWords` of `slice/citing`), before a version of
 *  the member's own is accepted. Whether a rule was followed is asked of no member: Civicsmith states it in a
 *  determination. `againstOffice` is read by nobody and kept nowhere: it may be left out, and goes once nothing sends
 *  it. The question is not moved, nor its own conclusion. The version is
 *  read, and its digest kept, before the entry is written: accepted by this act and then cut short, it stays accepted,
 *  and the act is made again. Rung: reversible, `withdrawConclusion` undoing it; no machine concludes. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
// canon:2k0v3e — A check that needs another scope's state reads it before the commit and records what it relied on
export const conclude: Op<
  {
    readonly project: string;
    readonly question: string;
    readonly version: string;
    readonly falsifier: { readonly stated: string } | { readonly none: true };
    readonly falsifierDrafted: DraftMark | null;
    readonly againstOffice?: unknown;
    readonly comment: Wording | null;
    readonly limited: boolean;
    readonly seen: string | null;
    readonly was: string;
  },
  { readonly stance: StanceListed; readonly support: SupportShown },
  | ActRefused
  | QuestionUnknown
  | QuestionDivided
  | QuestionEarlier
  | NotDrawnOn
  | Moved
  | StanceAside
  | ConcludedElsewhere
  | VersionUnknown
  | VersionNotAccepted
  | ClaimMissing
  | VersionLegless
  | LegUncitable
  | HunchUncleared
  | QuestionOver
  | FalsifierUnaccounted
  | FalsifierMalformed
  | WordsAccuse
  | ReasonsWithheld
  | TextMalformed,
  "authored"
> = concludeImpl;
/** The project has no conclusion on the question that stands. */
export type NotConcludedHere = "not_concluded_here";
/** Takes a project, a question it stands concluded on, why, and the last act on the stance they saw; and takes the
 *  conclusion back. The project goes on standing on the version, and what it applied to the claim ends with the
 *  conclusion. What was published stays as it was signed. Rung: reasoned. */
// canon:0cca4v — Withdraw a project's conclusion
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export const withdrawConclusion: Op<
  { readonly project: string; readonly question: string; readonly reason: string; readonly was: string },
  { readonly stance: StanceListed },
  ActRefused | QuestionUnknown | NotDrawnOn | Moved | NotConcludedHere | TextMalformed,
  "authored"
> = withdrawConclusionImpl;
/** Takes a project, a question it stands concluded on, what the member found on looking again, the stamp of what they
 *  were shown (`LookAgain`), and the last act on the stance they saw; and records that the conclusion stands, closing
 *  every cause they were shown until it moves again. Where one that they would be shown now is not among those, it is
 *  refused, `moved`, and nothing is closed; one withheld from them is neither, and stays for whoever sees it. The
 *  record's flag on the stance is cleared with it, once everything under it was looked at by a member who was shown it
 *  or can be told to nobody any more. It closes nothing on the question itself, whose re-evaluation is the
 *  team's (`slice/reevaluation`). Rung: reasoned. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const lookedAgain: Op<
  {
    readonly project: string;
    readonly question: string;
    readonly note: Wording;
    readonly seen: string;
    readonly was: string;
  },
  { readonly stance: StanceListed },
  ActRefused | QuestionUnknown | NotDrawnOn | Moved | NotConcludedHere | TextMalformed,
  "authored"
> = lookedAgainImpl;
/** Takes a project, a question it draws on, a leg of the version it stands on, or `null` for the claim it adopted, a
 *  statement in force in the project's lens and what it does there, or `null` to take off one applied there before, and
 *  the last act on the stance they saw; and records it with this project's reading alone, answering the stance and what
 *  is applied. What is applied to a leg counts until it is taken off or the project leaves the question, on every
 *  version stood on that has the leg; to the claim, until it is taken off, the conclusion is withdrawn or the project
 *  concludes on another version. Either counts though the lens has moved since, which is bias debt. Whatever is applied
 *  can be taken off: one in force no longer, and one that counts for nothing, since the version has no such leg
 *  (`ProjectReading.idle`); where it isn't applied, that is `stance_unchanged`. It may lower a letter or leave a leg
 *  out, never raise one. Rung: reversible. */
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
  | StanceUnchanged
  | LegUnknown
  | NotConcludedHere
  | StatementNotInForce
  | EffectMalformed,
  "authored"
> = applyInProjectImpl;

/** A question as the project reads it: the version read, or `null` for the live basis; its strength on each axis, with
 *  the project's own stance taken on each question beneath, and its lens applied, which counts everything it rests on,
 *  whoever reads it; how that stands to the bar; whether anything for it counts, by the same reading (`support`), which
 *  can't be told where the version can't be read; how many legs support the claim and how many cut against it, of those
 *  the caller may see; the statements applied that count; those that count for nothing, since the version read has no
 *  such leg (`idle`); whether something it rests on is withheld from the caller, or could not be read; and what the
 *  caller is told went of all it was read through (`removed`, as `StrengthShown` of `slice/question-reading` has it),
 *  less what would tell of a source that a published case withholds from them. That is one call's, and kept nowhere. */
// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
// canon:tnxf4b — The removal of cited material is never silent
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:xndp3h — Strength is derived, never stated
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
export type ProjectReading = {
  readonly version: string | null;
  readonly strength: FrozenStrength;
  readonly against: AgainstBar;
  readonly support: SupportShown;
  readonly supports: number;
  readonly cutsAgainst: number;
  readonly applied: readonly AppliedInProject[];
  readonly idle: readonly AppliedInProject[];
  readonly withheld: boolean;
  readonly whole: boolean;
  readonly removed: readonly RemovedNote[];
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
 *  act on it. `axes` says of `reading.strength`, axis by axis, what `strengthOf` of `slice/question-reading` says of the
 *  team's: the leg that sets it, and what each leg carries, with the project's lens and its stances beneath. A leg kept
 *  from the caller is left out, and `reading.withheld` says so. It is `null` where the version can't be read. */
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const readStance: Op<
  { readonly project: string; readonly question: string; readonly after: string | null; readonly limit: number },
  {
    readonly stance: StanceListed;
    readonly reading: ProjectReading;
    readonly axes: StrengthShown["axes"] | null;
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

// ---- what members are told ----

/** What an item about a stance says: what kind of thing moved under it; and that this is worked out from the record. */
export type StanceMovedCode = "finding_moved" | "version_moved" | "question_moved" | "flagged" | "worked_out_from";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is told
 *  only to members who have joined the project, in their own queue. It is worked out under its reader's own sight when
 *  it is answered: that it is there, its code, its instances and its dates are what that reader's own `readStance`
 *  says. So one that rests on what a reader may not see is not there for them, and nothing tells them that it is for a
 *  colleague.
 *
 *  *A conclusion to look at again,* a Noticed item, one for each stance with every cause as an instance, to all who
 *  have joined, the member who concluded first. Its doors are `lookedAgain`, `conclude` and `withdrawConclusion`. The
 *  project cannot set it aside; each member may mute it. Whoever has the question's own notice from
 *  `slice/reevaluation` has this beside it, since one judges the evidence and the other the project's conclusion. Once
 *  the project is closed, or while that can't be told (`lifeOf`), it is told only of a stance that a published case
 *  rests on. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:rj5yxh — Civicsmith sends no email
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:m3nb22 — A count is a disclosure
export const PROJECT_STANCES_ITEMS: readonly [stanceMoved: ItemKind<StanceMovedCode>] = PROJECT_STANCES_ITEMSImpl;

// ---- whether the project is open ----

/** Answers whether a project is open; `closed`, however it came to be; or `null` where that can't be read. It asks no
 *  caller and applies no sight, and waits for nothing. */
// canon:tg3dnr — A project's states
export type LifeReader = (project: Id<string>) => "open" | "closed" | null;

/** Takes the hold of `slice/projects` and its reader, and registers it; there is one. Until it is, and wherever it
 *  answers `null`, nobody is told anything that a closed project isn't told, here and in `slice/project-journal`; no
 *  act and no read is refused or changed for it. */
// canon:tg3dnr — A project's states
export const registerLife: (joining: StancesForProjects, reader: LifeReader) => Outcome<true, SlotFilled> =
  registerLifeImpl;

/** Takes the handle and a project, and returns what that reader answers, `null` while there is none: for
 *  `slice/project-journal`, whose items end as those here do. Internal: whoever asks shows it to nobody. */
export const lifeOf: (stances: ProjectStances, project: Id<string>) => "open" | "closed" | null = lifeOfImpl;

// ---- for `slice/project-journal` and `slice/projects` ----

/** Where a project stands on one question it drew on, from its stance as it stands: the last act; its state; the
 *  version it stands on, by name and digest, or `null`; its conclusion that stands, with the act that made it, or
 *  `null`; every conclusion it ever came to there, that one among them, oldest first, each with when it was taken back
 *  or replaced by the next, or `null`; and since when the project draws on it, without a break. */
// canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
export type StanceNow = {
  readonly stance: StanceId;
  readonly question: QuestionId;
  readonly act: ActId;
  readonly state: StanceState;
  readonly stands: { readonly version: string; readonly digest: Sha256Hex } | null;
  readonly concluded: { readonly act: ActId; readonly by: Actor; readonly at: Instant } | null;
  readonly everConcluded: readonly {
    readonly act: ActId;
    readonly by: Actor;
    readonly at: Instant;
    readonly until: Instant | null;
  }[];
  readonly since: Instant;
};

/** Takes the handle, a project and questions, or `null` for every one it ever drew on, and returns where it stands on
 *  each, in the order drawn; one it never drew on is left out. It is for `slice/project-journal` and `slice/projects`:
 *  what a milestone waits for, the stage, the counts of a page, what the team concluded and when; and for
 *  `slice/determinations`, for the project's own answer to a question. Internal: it applies no sight, so whoever tells
 *  of one has asked the gate of the project and `thingsSeen` of the question. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const stancesNow: (
  stances: ProjectStances,
  project: Id<string>,
  questions: readonly Id<string>[] | null,
) => readonly StanceNow[] = stancesNowImpl;

/** Takes the handle, the call's context, a project the caller may read and a question, drawn on or not, and returns it
 *  as the project reads it: on the version it stands on, or on the live basis where it stands on none; or refuses. It
 *  is for what a project's condition asks of the evidence on a question. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:xndp3h — Strength is derived, never stated
export const readingOf: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
  question: Id<string>,
) => Promise<Outcome<ProjectReading, NotForYou | QuestionUnknown>> = readingOfImpl;
/** An act named wrote no words in this project that the caller may have removed. A fact names each `act`. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

// ---- one act and one page of three packages, for `slice/projects` alone ----

/** What stands under a flag the record set: each thing that moved, how and when, of what the caller may see; the last
 *  instant among those and the untold; whether it has a cause that `thingsSeen` answers as `untold`, which every reader
 *  is told alike, without what it was, and which keeps nobody from clearing the flag; and whether it has one that is
 *  `withheld` from the caller, which does; and the stamp of all they are told of, opaque, which a member gives back as
 *  they look, since something may come to be told to them later that moved before the last they saw. What
 *  `flagEventsSeen` answers as `withheld` or `nobody`'s is in none of these. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tnxf4b — The removal of cited material is never silent
export type FlagStands = {
  readonly moved: readonly {
    readonly source: Id<string>;
    readonly cause: CascadeEvent["cause"];
    readonly at: Instant;
  }[];
  readonly last: Instant;
  readonly untold: boolean;
  readonly withheld: boolean;
  readonly stamp: string;
};
/** One event under the record's flag on something a project keeps: its name, opaque, by which a look settles it, and
 *  which another event never has; the event and when it came under the flag; and whether the call may be told of it. An
 *  act on a question, an event's moved date, a corrected participant and a withdrawn event are judged by the cascade set off
 *  (`isFlagEventTold` of `slice/question-reading`): `seen`; `withheld`, of which the call is told neither that it moved
 *  nor when, nor that anything is withheld, and which keeps the flag for whoever sees it; or `nobody`, where no call can
 *  be told any more, which holds no flag back. Anything else is `not_asked`: whether its source may be named is the
 *  asker's to judge (`thingsSeen`). */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
// canon:cqpe2q — A cascade flags every direct dependent
export type FlagEventSeen = {
  readonly name: string;
  readonly at: Instant;
  readonly event: CascadeEvent;
  readonly seen: "seen" | "withheld" | "nobody" | "not_asked";
};
/** Takes the handle, the call's context, a project the caller may read and the record's flag on a bundle of that
 *  project's, whichever package keeps it (`flagOn` of `kernel/record`), and returns every event under it, oldest first,
 *  two that were replayed at one instant being two. It is for the packages of a project's own work, each of which tells
 *  of its flags and has a member's look settle, by name, the events they were told of, and clears the flag once every
 *  event was settled or is `nobody`'s. Internal: whoever asks shows none that is `withheld` or `nobody`'s, nor takes an
 *  instant, a count or a refusal from one. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const flagEventsSeen: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
  flag: ReevaluationFlag,
) => readonly FlagEventSeen[] = flagEventsSeenImpl;
/** Whether a call may be told that a member looked at a flag: `seen`, as it may of one of the events that the look
 *  settled and of what that was of; `withheld`, as it may of none, and others may; or `nobody`, as no call can any more. */
export type FlagLookSeen = "seen" | "withheld" | "nobody";
/** Takes the handle, the call's context, a project the caller may read, a bundle of that project's and the names of
 *  what one look at its flag settled (`FlagEventSeen`), and answers whether the call may be told of that look, whether
 *  or not the flag still stands. It is judged as things stand now. It is for the packages of a project's own work, each
 *  of which gives the words of such a look: one not `seen` is left out unsaid, with who looked and when, and replaces
 *  nothing that the caller is told of. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const flagLookSeen: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
  bundle: Id<string>,
  settled: readonly string[],
) => FlagLookSeen = flagLookSeenImpl;
/** Takes the handle, a project, a bundle of that project's, the names of what one look at its flag settled and the id of a
 *  thing, and answers whether the words of that look are withheld from every member since the thing was purged: nobody can
 *  be told of the look any more, and the thing is what an event it settled happened to, or a paper or other thing that who
 *  was told of it turned on. Once the question itself was purged, its own id alone finds them. It is for a removal
 *  alone, by which each package of a project's own work finds the words of its looks (`WordsNamed`). */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const flagLookPurged: (
  stances: ProjectStances,
  project: Id<string>,
  bundle: Id<string>,
  settled: readonly string[],
  purged: Id<string>,
) => boolean = flagLookPurgedImpl;
/** Nothing of that name in the project is flagged. */
export type NotFlaggedHere = "not_flagged_here";
/** The flag has a cause withheld from the caller, as `flagsOn` of `slice/projects` said: a member from whom none is
 *  withheld clears it. */
export type CauseWithheld = "cause_withheld";

/** Takes the hold, the call's context, a project the caller may read, a position (or `null`) and a limit, and returns
 *  the flags on what this package keeps: on each stance that does not stand concluded, one that does being
 *  `LookAgain`'s; and of each, what nobody looked at yet. One on a question withheld from the caller is left out, and
 *  `withheld` says so, or `sourceWithheld` where it would tell of a source, as on a `ProjectsPage`. One under which
 *  nothing stands that the caller may be told of (`flagEventsSeen`) is left out unsaid. */
// canon:tnxf4b — The removal of cited material is never silent
export const stanceFlags: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly flags: readonly (FlagStands & { readonly on: StanceId })[];
  readonly next: string | null;
  readonly withheld: boolean;
  readonly sourceWithheld: boolean;
} = stanceFlagsImpl;

/** Takes the hold, the context of a member's own act, a project, one of those flags, what they found and the stamp
 *  they were shown (`FlagStands`), and records it, as `lookedAtFlag` of `slice/projects` promises of this package's; or
 *  refuses, `moved`, where they would be told now of anything that is not in that stamp. What they were shown is told
 *  no more, and the record's flag is cleared once everything under it was looked at so or can be told to nobody any
 *  more. `cleared` says the first alone, and that something else stands is told only to whoever sees it. It clears
 *  no other package's flag. The record's own note is a fixed sentence and never the member's words, which are kept
 *  here, where they can be expunged. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const lookAtStanceFlag: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  on: StanceId,
  note: Wording,
  seen: string,
) => Outcome<
  { readonly cleared: true },
  | NotForYou
  | NotASession
  | CapabilityMissing
  | NotFlaggedHere
  | StanceConcluded
  | CauseWithheld
  | Moved
  | TextMalformed,
  OffendingItems
> = lookAtStanceFlagImpl;

/** One text a member wrote in a project: on what; the words, with the act that wrote them; by whom and when; and
 *  whether it still stands, or was replaced, taken back or withdrawn since. */
export type KeptWords<On extends string> = {
  readonly on: On;
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};

/** Takes the hold, the call's context, a project the caller may read, a position (or `null`) and a limit, and returns
 *  every text members wrote in what this package keeps, those replaced among them, newest first. A text on a question
 *  that is withheld from the caller is left out, and `withheld` says so, or `sourceWithheld` where it would tell of a
 *  source, as on a `ProjectsPage`. What was written on looking at a flag of which they aren't told is left out unsaid
 *  (`flagLookSeen`). */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const stanceWords: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  after: string | null,
  limit: number,
) => {
  readonly words: readonly KeptWords<"bar" | "stance" | "conclusion" | "flag">[];
  readonly next: string | null;
  readonly withheld: boolean;
  readonly sourceWithheld: boolean;
} = stanceWordsImpl;

/** Which words are to be expunged: those that acts wrote; or those that are withheld from every member since something
 *  they are on was purged, by that thing's id. A look at a flag is on what it settled, as `flagLookPurged` says; once a question among that was purged too, what its acts were on is known no longer, and the question's
 *  id alone finds the words. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export type WordsNamed = { readonly acts: readonly string[] } | { readonly purged: string };

/** Which words asked for one of the three packages of a project's has, by the acts that wrote them: those it holds, and
 *  those it held until they were expunged. An act named and in neither is another package's, or a look at a
 *  flag that others alone may be told of (`flagLookSeen`), or names nothing. */
export type WordsAsked = { readonly held: readonly ActId[]; readonly gone: readonly ActId[] };

/** Takes the hold, the context of a member's own act, a project, which words and a ground, and answers which of them
 *  this package holds, or held, having asked the litigation hold of each bundle that has them; or refuses. It removes
 *  nothing. `slice/projects` asks this of each package before any removes a word. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askStanceWords: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  words: WordsNamed,
  ground: ExpungeGround,
) => Promise<Outcome<WordsAsked, HoldInPlace | HoldUnknown, OffendingItems>> = askStanceWordsImpl;

/** Takes the same with why, and the acts answered as held, and removes their words, one bundle after another in every
 *  version, asking the hold again of each in the turn that removes, and leaving a tombstone with what it answered; or
 *  stops at the first bundle under a hold that has come since, what went before it being gone. An act whose words are
 *  gone is passed over. The name of a version that was itself expunged counts as words of each act that named it, since
 *  it may be what could not be held: the digest then stands in its place. The act of expunging is recorded in each
 *  bundle it reached, with its reason. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungeStanceWords: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  acts: readonly ActId[],
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>> = expungeStanceWordsImpl;

/** Takes the hold and a project, and answers whether nothing was ever written in what this package keeps of it. */
export const stancesEmpty: (joining: StancesForProjects, project: Id<string>) => boolean = stancesEmptyImpl;

/** Takes the hold, a project and an instant, and answers whether an act was done here after it. A look at a flag is
 *  none, since it changes nothing, and not everybody may be told of it. */
export const stancesChangedSince: (joining: StancesForProjects, project: Id<string>, since: Instant) => boolean =
  stancesChangedSinceImpl;

/** What the caller sees in the one project and can't take along to the other, by its kind alone: the version stood on
 *  of a question that is brought, which nobody may stand on now; a milestone, since nothing it waits for came along;
 *  something that a milestone brought waits for there; something in the selection, or a need of the condition, that is
 *  held no longer or can't be named in another project. */
export type StayedBehind = "version" | "milestone" | "waits_for" | "selected" | "need";
/** What was not brought from one project into another: `withheld`, something the caller may not see;
 *  `noRoom`, something for which a bound left no room, by what members wrote meanwhile; `stayed`, each kind of thing
 *  that stayed behind for want of anything to bring, once. What is never brought is in none of the three. */
// canon:8q1yq0 — A fork does not disclose the original
export type NotBrought = {
  readonly withheld: boolean;
  readonly noRoom: boolean;
  readonly stayed: readonly StayedBehind[];
};

/** Takes the hold, the context of an owner's own act, a project, another they have joined, and why, and brings from the
 *  second into the first its bar and the questions it draws on, each with the version it stands on, all as the caller's
 *  own acts and for their reason; and answers what was not brought, `noRoom` never, since neither has a bound. It is a
 *  part of `startFrom` of `slice/projects`, which says what is brought and what isn't: a question that the second
 *  left or set aside is not. One set aside that the caller may not see is told as `withheld` all the same.
 *
 *  The bar and each stance are written one after another. Given again it passes over a bar that anybody declared or
 *  withdrew since, and a question already drawn on or left since, so it goes on where it stopped and writes over
 *  nothing. A version that is accepted no longer, or has as evidence what is now a hunch, is not stood on: the question
 *  is brought without it, and the answer says so (`stayed`, `version`). */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:8q1yq0 — A fork does not disclose the original
export const bringStances: (
  joining: StancesForProjects,
  ctx: CallContext,
  project: Id<string>,
  from: Id<string>,
  reason: string,
) => Promise<Outcome<NotBrought, NotForYou | NotAnOwner | NotASession, OffendingItems>> = bringStancesImpl;

// ---- for the packages below ----

/** Takes the handle, and returns what `slice/import-lens` asks of a project (`registerProjects`), until when no
 *  imported finding can be paired: its declared bar, or for no project the team's default, which here alone stands
 *  without being declared; and a question as the project reads it. */
// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
export const importReader: (stances: ProjectStances) => ProjectsReader = importReaderImpl;
/** Takes the handle, and returns the findings a project made under its lens (`slice/bias`' `registerWorkProducts`):
 *  each entry of a record of conclusions that concluded or looked again, a later one on the same question re-making the
 *  one before, in the order they were made. The position it gives names a place in each project's own record, so one
 *  made later, in whichever project and though in the same instant, is always found after those given already. A caller
 *  sees one whom the gate lets read the project and who may see the question. One since withdrawn, left or set aside
 *  owes nothing more. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:psnfrw — Work product
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const findingsUnderLens: (stances: ProjectStances) => WorkProductSource = findingsUnderLensImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context, a project and a question from outside, and returns the project's stance on it,
 *  with its conclusion that stands and its reading, or refuses. A case, a determination and a plan take a finding from
 *  here: it is a project's only while `conclusion` is given. Whether a passage it cites still stands in a newer copy is
 *  asked of `slice/citing` (`LookAgain`). */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:xzzwvq — Each finding's own strength is shown beside the project's bar
export const stanceOf: (
  stances: ProjectStances,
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
 *  stands on one, by which `slice/question-reading`'s `chainOf` reads what lies beneath a finding as the project does.
 *  One it left is not among them. It names questions whether or not the call may see them, since the reading counts
 *  them all: it is given to that reading, and shown to nobody. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const stancesTaken: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
) => Outcome<ReadonlyMap<Id<string>, string>, NotForYou> = stancesTakenImpl;
/** Takes the handle, the call's context and a project, and returns its bar as declared, `null` for none: what refuses a
 *  load-bearing finding at publication, and a plan's step at an outward act. The team's default is never answered. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
export const barOf: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
) => Outcome<BarDeclared | null, NotForYou> = barOfImpl;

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
 *  that case: nothing that a source or a limit keeps back (`tellsOfSource`, `openToAll`), and in its place that
 *  something is. It is all of a project's thinking that is ever public: neither its objective, its selection, its bar
 *  nor its milestones are in it. Members are named by their handles, for which whoever gives it out puts the credit
 *  each has in the case. Internal: it applies no sight, and is for the package that prepares a case, which gives it out
 *  only on the publisher's choice of `public`. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const thinkingOf: (
  stances: ProjectStances,
  project: Id<string>,
  withheld: readonly Sha256Hex[],
  after: string | null,
  limit: number,
) => { readonly items: readonly ThinkingOpened[]; readonly next: string | null } = thinkingOfImpl;

/** A position in one project's feed of what was done here, in this package alone. Positions only increase. */
export type ProjectPosition = Branded<number, "ProjectPosition">;
/** Something done in a project: what; by whom; when; and the question it concerns, or `null`. */
export type ProjectChanged = {
  readonly position: ProjectPosition;
  readonly did:
    | "bar_declared"
    | "drawn_on"
    | "stance_set"
    | "stood_on"
    | "concluded"
    | "looked_again"
    | "withdrawn"
    | "statement_applied"
    | "flag_looked_at"
    | "expunged";
  readonly question: QuestionId | null;
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns what was done
 *  here in it since, in order: for the packages above, whose drafts, plans and determinations rest on a stance or a
 *  bar. What was done with its selection, milestones and accounts, and with its objective and its life,
 *  `journalChangedAfter` of `slice/project-journal` and `workChangedAfter` of `slice/projects` give. Internal: it
 *  applies no sight (`projectChangesSeen`). */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const projectChangedAfter: (
  stances: ProjectStances,
  project: Id<string>,
  after: ProjectPosition | null,
  limit: number,
) => { readonly changes: readonly ProjectChanged[]; readonly next: ProjectPosition | null } = projectChangedAfterImpl;
/** Whether a call may be told of changes here, each by its position, as `flagLookSeen` has it: of a look, by what it
 *  settled, and `withheld` too where that isn't known; anything else is `seen`. Internal. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const projectChangesSeen: (
  stances: ProjectStances,
  ctx: CallContext,
  project: Id<string>,
  positions: readonly ProjectPosition[],
) => readonly FlagLookSeen[] = projectChangesSeenImpl;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  of words kept here in it that went on while a litigation hold covered the project, or could not be asked, in order,
 *  for the package that keeps the holds, which tells the hold's placer and the administrators. `over` is what the hold
 *  was asked of, by which its placers are found: the project. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const projectsExpungedUnderHold: (
  stances: ProjectStances,
  project: Id<string>,
  after: ProjectPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ProjectPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ProjectPosition | null;
} = projectsExpungedUnderHoldImpl;
