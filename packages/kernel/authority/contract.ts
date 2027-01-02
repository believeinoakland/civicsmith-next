// The contract of `kernel/authority`: projects, who takes part in them, and the sight every call carries. Authority's
// acts and reads are ops; other packages reach them only through `call` with the handles below. Its tables live in the
// head. Who the members are and what each may do is `kernel/members`', which authority asks at each use, in the same
// turn; items of that contract are passed on at the end of this one, for whoever needs both.
//
// Rule: words beside an act. What a member writes beside an act (a reason, a comment, a stake) is kept with it, and may
// be expunged by `expungeWords`, which leaves the act, who did it and when. Beside the words an answer gives `words`: their
// name while they are held, by which they are expunged; `"expunged"` once they were, and the words then read `null`; and
// `null` where the entry was written with none. The reasons of the votes on who owns the project have no such name:
// they are expunged together (`WordsItem`).
//
// Rule: what waits. A reader of what waits answers for the caller of a call, synchronously, from the record as it stands
// at every call, and its answer is never kept. Only a member's own signed-in session is answered: any other caller (an
// assistant, the scheduler's and the operator's classes, a member away) is given an empty list, for nothing waits for
// them. It is taken with authority's hold, for the package that makes each member's feed.

import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  AlreadyEndorsed,
  AlreadyVoted,
  ArgumentsMalformed,
  BallotTally,
  CapabilityMissing,
  DemandKindUnlisted,
  MemberAbsent,
  MemberFacts,
  MemberInactive,
  MembersAsked,
  NotAnAdministrator,
  NotASession,
  NothingToExpunge,
  Remark,
  RemovalVoteOpen,
  WordsExpunged,
} from "@civicsmith/kernel-members";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  SightProducer,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HeadScope,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { authorityWordsExpungedUnderHold as authorityWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  agreeOwner as agreeOwnerImpl,
  answerRequest as answerRequestImpl,
  askToLeave as askToLeaveImpl,
  createProject as createProjectImpl,
  deactivateProject as deactivateProjectImpl,
  declareKindsOfWork as declareKindsOfWorkImpl,
  declareStake as declareStakeImpl,
  directory as directoryImpl,
  expungeWords as expungeWordsImpl,
  forkProject as forkProjectImpl,
  inviteToProject as inviteToProjectImpl,
  joinProject as joinProjectImpl,
  joinRequests as joinRequestsImpl,
  leaveAsOwner as leaveAsOwnerImpl,
  ownProjects as ownProjectsImpl,
  participants as participantsImpl,
  projectHistory as projectHistoryImpl,
  projectMarks as projectMarksImpl,
  projectOrigin as projectOriginImpl,
  projectStanding as projectStandingImpl,
  reactivateProject as reactivateProjectImpl,
  removeParticipant as removeParticipantImpl,
  requestToJoin as requestToJoinImpl,
  rescueProject as rescueProjectImpl,
  roster as rosterImpl,
  setCounselMatter as setCounselMatterImpl,
  setProjectSight as setProjectSightImpl,
  voteOwnerRemoval as voteOwnerRemovalImpl,
  withdrawRequest as withdrawRequestImpl,
} from "./src/handles.ts";
import {
  registerStakeCopied as registerStakeCopiedImpl,
  registerStakeWatcher as registerStakeWatcherImpl,
  stakeReader as stakeReaderImpl,
} from "./src/marks.ts";
import {
  invitationsWaitingReader as invitationsWaitingReaderImpl,
  ownerAdditionBallotsReader as ownerAdditionBallotsReaderImpl,
  ownerlessProjectsReader as ownerlessProjectsReaderImpl,
  ownerRemovalBallotsReader as ownerRemovalBallotsReaderImpl,
  requestsAnsweredReader as requestsAnsweredReaderImpl,
  requestsWaitingReader as requestsWaitingReaderImpl,
} from "./src/participation.ts";
import {
  activeProjectReader as activeProjectReaderImpl,
  counselMatterReader as counselMatterReaderImpl,
  everyProjectReader as everyProjectReaderImpl,
  hiddenReader as hiddenReaderImpl,
  joinedReader as joinedReaderImpl,
  joinedSinceReader as joinedSinceReaderImpl,
  lastJoinedReader as lastJoinedReaderImpl,
  lifecycleReader as lifecycleReaderImpl,
  materialForAi as materialForAiImpl,
  ownMatterReader as ownMatterReaderImpl,
  positionReader as positionReaderImpl,
  projectFence as projectFenceImpl,
  projectLister as projectListerImpl,
  projectReader as projectReaderImpl,
} from "./src/readers.ts";
import { registerKeepAway as registerKeepAwayImpl, startAuthority as startAuthorityImpl } from "./src/start.ts";
import {
  AUTHORITY_PACKAGE as AUTHORITY_PACKAGEImpl,
  AUTHORITY_READINGS as AUTHORITY_READINGSImpl,
  PROJECT_ID as PROJECT_IDImpl,
} from "./src/tables.ts";

// ---- ids and names ----

/** The prefix of a project's id. */
export type ProjectPrefix = "PROJ";

/** A project's id: drawn at random, carrying no count, never issued again. */
// canon:dcw5xt — An id carries no count and is never issued again
export type ProjectId = Id<ProjectPrefix>;

/** The kind of a project's id, opaque in form and without a slug. The system assigns every project's id. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:67dsks — The system assigns a project's id
export const PROJECT_ID: IdKind<ProjectPrefix> = PROJECT_IDImpl;

/** A project's name, as its creator wrote it. */
export type ProjectName = Branded<string, "ProjectName">;

/** The name of what a member wrote beside an act (rule: words beside an act). It is opaque, and stands only with the
 *  project it was answered of. A later request has a name of its own: an old name never stands for newer words. */
export type WordsId = Branded<string, "WordsId">;

// ---- capabilities, positions and sight settings ----

/** Every member may see the project's existence and name, in the directory. */
export type Discoverable = "discoverable";

/** The uninvited cannot see the project at all. */
export type Hidden = "hidden";

/** A project's one sight setting. */
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export type ProjectSight = Discoverable | Hidden;

/** A member's position in a project, from none to owner. */
// canon:xchknf — A member's position in a project
export type Position = "uninvited" | "invited" | "joined" | "owner";

// ---- refusal codes shared by the ops ----

/** The project names nothing, or names a project the caller cannot see; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type ProjectAbsent = "project_absent";

/** The caller sees the discoverable project but takes no part in it. */
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export type NotAParticipant = "not_a_participant";

/** The caller is invited to the project and has not joined. */
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
export type NotJoined = "not_joined";

/** The caller is not an owner of the project. */
export type NotAnOwner = "not_an_owner";

/** Sight is asked before position: what an act on a project refuses before its own checks. */
// canon:4f53bk — Sight is asked before position
// canon:9vkpjy — Every act on a project checks the actor's own position
export type PositionCode = ProjectAbsent | NotAParticipant | NotJoined | NotAnOwner;

// ---- binding and the seams ----

/** What authority declares to the store and to ops: its name, the head scope, its tables, the project's id kind and
 *  its dependencies. The composition root binds it once to each. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AUTHORITY_PACKAGE: PackageDeclaration<HeadScope> = AUTHORITY_PACKAGEImpl;

/** What authority's rows name, for an export: no file, text or history, stated for each table whose rows travel. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AUTHORITY_READINGS: OwnerReadings = AUTHORITY_READINGSImpl;

/** Authority's hold for the composition root: where the seam below is registered. Held by the composition root alone. */
export type AuthorityRoot = Branded<object, "AuthorityRoot">;

/** The member is not a member: the resolved caller acts for an actor no member holds. */
export type SightMemberAbsent = "sight_member_absent";

/** The member the caller acts for is deactivated: deactivation ends access on the next call. */
// canon:szpcqh — A member is never deleted
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export type SightMemberInactive = "sight_member_inactive";

/** The caller is the assistant, and no reader of what is kept from AI is registered. */
export type KeepAwayUnready = "keep_away_unready";

/** The caller is the assistant, and what is kept from AI could not be read. */
export type KeepAwayUnreadable = "keep_away_unreadable";

/** The caller is the assistant, and the team keeps its material away from AI: no assistant is used in it, whoever's
 *  account pays. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:50n2r8 — Keep-away binds every account
export type TeamKeptAway = "team_kept_away";

/** The codes the sight producer refuses with. */
export type SightCode = SightMemberAbsent | SightMemberInactive | KeepAwayUnready | KeepAwayUnreadable | TeamKeptAway;

/** What starting authority gives the composition root: its hold, and the sight producer to register with ops. The
 *  producer gives a member, in their own session or away, the projects the member has joined or owns, and whether the
 *  member administers, refusing one deactivated and a handle no member holds; an administrator's or the founder's sight
 *  also holds every discoverable project, those of them that they haven't joined as only read (`readsOnly`); an
 *  assistant's credential sees at most one project, the one its run is over, and that only while the member it acts for
 *  has joined it and it is not kept from AI, and nothing limited to that project and to another that is; one whose run
 *  is over a question, one that has no run, and one minted for the team (acting for no member, its `actsFor` `null`)
 *  see no project, and so reach only the team-wide record that no project fences; none carries a skeleton or
 *  administers, whatever its member does; a caller with no credential sees no project; the scheduler's class sees every
 *  project, hidden ones included, with no skeleton, and does not administer; the operator's class sees every project,
 *  with no skeleton, and does not administer, its custodial acts being admitted by class. The skeleton list holds the
 *  projects the member is invited to and has not joined, and none already in the projects list. Every assistant is
 *  refused while the team is kept from AI, and while what is kept away has no reader or cannot be read. Sight is read
 *  from the record as it stands when the call starts. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:86wenk — An AI credential sees no more than the one it acts for
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:15nf6d — The assistant is a named non-member, and its credential holds no capabilities
// canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
export type AuthorityStarted = { readonly root: AuthorityRoot; readonly sight: SightProducer<SightCode> };

/** Takes authority's store handle, its ops hold, the clock, the randomness the names of its entries are drawn from,
 *  and what it asks of the members, which `startMembers` gives; provides every op below, and returns the hold and the
 *  sight producer, or refuses as `provideOp` does. Called once, at startup. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startAuthority: (
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  members: MembersAsked,
) => Outcome<AuthorityStarted, OpNotOwned | OpNameTaken | DryRunMismatch> = startAuthorityImpl;

/** What is kept from AI now: whether the whole team's material is, and the projects whose own material is, which covers
 *  what is limited to any of them and not opened to the team. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type KeepAway = { readonly team: boolean; readonly projects: readonly ProjectId[] };

/** Answers what is kept from AI as it stands now, or `null` when it cannot be read. Asked at the start of every call of
 *  the assistant's class, in the head, and never kept between calls. */
export type KeepAwayReader = () => KeepAway | null;

/** A reader of what is kept from AI is already registered. */
export type KeepAwayRegistered = "keep_away_registered";

/** Takes authority's hold and the reader of what is kept from AI, and registers it; there is one, filled by the package
 *  that owns the setting. Until it is registered every assistant is refused `keep_away_unready`. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export const registerKeepAway: (root: AuthorityRoot, reader: KeepAwayReader) => Outcome<true, KeepAwayRegistered> =
  registerKeepAwayImpl;

/** The material is limited to projects, one of which keeps its material from AI. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type MaterialKeptAway = "material_kept_away";

/** Answers whether material may be given to an AI as things stand now, or refuses: it takes the projects the material
 *  belongs to, the one it is recorded under or every one its sight is limited to, and none for material the whole team
 *  sees. For whoever gives an AI something it read in another call than the assistant's, which carries no limit of its
 *  own. The projects must be every one: a member's or an assistant's call is shown only those of a restriction it sees
 *  (`kernel/record`'s `BundleView.restrictedTo`), and with one left out this answers `true` for material that project
 *  keeps from AI. They are read in a call that sees every project, the scheduler's. Read at every use, never kept. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:50n2r8 — Keep-away binds every account
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type MaterialForAi = (
  projects: readonly Id<string>[],
) => Outcome<true, KeepAwayUnready | KeepAwayUnreadable | TeamKeptAway | MaterialKeptAway>;

/** Takes authority's hold, and returns the reader of whether material may be given to an AI, for the composition root
 *  to give the packages that send any. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export const materialForAi: (root: AuthorityRoot) => MaterialForAi = materialForAiImpl;

// ---- readers for other packages ----

// Each reader below is synchronous, reads the record as it stands at every call and is never kept between calls. The
// composition root takes it with authority's hold and gives it to the packages that need it.

/** The caller may learn of the project. */
export type FenceOpen = "open";

/** The caller may not learn of the project, or the id names none; the two answer alike. */
export type FenceFenced = "fenced";

/** Answers whether what names a project, or was made in one, may be shown to the call's caller: `open` when the call's
 *  sight holds the project in full, or the project is discoverable; `fenced` for every other project, a hidden one the
 *  caller is only invited to among them, and for an id that names no project. To a caller with no credential every
 *  project is fenced, and to an assistant every project kept from AI is, though it be discoverable, as is every project
 *  while what is kept cannot be read. An open project is one the caller may learn of, never one whose own thinking they
 *  may read: that is the call's sight. */
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export type ProjectFence = (ctx: CallContext, project: Id<string>) => FenceOpen | FenceFenced;

/** Takes authority's hold, and returns the project fence. */
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export const projectFence: (root: AuthorityRoot) => ProjectFence = projectFenceImpl;

/** A project's owners in order of handle: every one, and those among them who are active members, whom an item for the
 *  owners is addressed to. */
// canon:vabm8t — The rescue needs every owner inactive, never just one
export type ProjectOwners = { readonly owners: readonly Actor[]; readonly active: readonly Actor[] };

/** Answers a project's owners, or `null` when the id names no project. It asks no caller and judges no sight: whoever
 *  holds it uses the answer to check an act or to address an item, and shows it to nobody. It fits `kernel/record`'s
 *  `ProjectReader`, which authority does not import. */
// canon:8xk4ea — Ownership is a set of joined participants
export type ProjectReader = (project: Id<string>) => ProjectOwners | null;

/** Takes authority's hold, and returns the reader of a project's owners. */
// canon:8xk4ea — Ownership is a set of joined participants
export const projectReader: (root: AuthorityRoot) => ProjectReader = projectReaderImpl;

/** Answers the position of the call's caller in a project as participation, never as sight, or `null` when the caller
 *  cannot see the project or the id names none: a member's own session has the position it holds, so an administrator
 *  or the founder who sees a project they never joined is `uninvited`; an assistant is `joined` in the project its run
 *  is over, while the call's sight holds it, and `null` for every other; a member away has the position that member
 *  holds, for what is read for them; the scheduler's and the operator's classes take part in nothing, and are
 *  `uninvited` in every project; any other caller has `null`. */
// canon:xchknf — A member's position in a project
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type PositionReader = (ctx: CallContext, project: Id<string>) => Position | null;

/** Takes authority's hold, and returns the reader of the caller's position, for the packages that gate an act on
 *  having joined a project. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export const positionReader: (root: AuthorityRoot) => PositionReader = positionReaderImpl;

/** The call is not of the scheduler's class. */
export type NotTheScheduler = "not_the_scheduler";

/** A page of every project, hidden and closed ones included, in order of id, each with whether it is active: the limit
 *  applied, whether more follow, and the id to read after (`null` for an empty page). */
export type ProjectPage = {
  readonly projects: readonly { readonly project: ProjectId; readonly active: boolean }[];
  readonly limit: number;
  readonly more: boolean;
  readonly after: ProjectId | null;
};

/** Takes the call's context, the project to read after (or `null` for the start) and a limit, and answers a page of
 *  every project, of at most 500 whatever limit is given; or refuses a call of any class but the scheduler's. A limit
 *  that is not a whole number of at least 1 is a defect and throws. Ids are drawn at random, so a project created while
 *  the pages are read may be missed until they are read again from the start. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
// canon:m3nb22 — A count is a disclosure
export type ProjectLister = (
  ctx: CallContext,
  after: ProjectId | null,
  limit: number,
) => Outcome<ProjectPage, NotTheScheduler>;

/** Takes authority's hold, and returns the lister of every project, for the housekeeping that reaches each. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export const projectLister: (root: AuthorityRoot) => ProjectLister = projectListerImpl;

/** Answers the id of every project held, hidden and closed ones included, in order of id. It asks no caller, so that a
 *  consumer asked for its wake, which is given no call, can reach each project; `ProjectLister` pages through them for
 *  a call of the scheduler's class. Whoever holds it does the team's own housekeeping by the answer, and shows neither
 *  an id nor their count to anybody. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
// canon:m3nb22 — A count is a disclosure
export type EveryProjectReader = () => readonly ProjectId[];

/** Takes authority's hold, and returns the reader of every project's id, for housekeeping done outside a call. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export const everyProjectReader: (root: AuthorityRoot) => EveryProjectReader = everyProjectReaderImpl;

/** Answers whether a project's material is to be treated as a counsel matter's: `false` only for a project that is held
 *  and is not marked as one, so an id that names no project answers `true`. It asks no caller and judges no sight:
 *  whoever holds it withholds by the answer, and never tells it to a caller who cannot see the project. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselMatterReader = (project: Id<string>) => boolean;

/** Takes authority's hold, and returns the reader of a project's counsel mark. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const counselMatterReader: (root: AuthorityRoot) => CounselMatterReader = counselMatterReaderImpl;

/** Answers whether an active member has joined a project, or owns it: `false` for one only invited, for one who takes no
 *  part, administrators included, for a member deactivated, and where the project or the member does not exist. It asks
 *  no caller and judges no sight: whoever holds it uses the answer to check work that goes on for a member with no
 *  session of theirs, and tells it to nobody. For the caller's own position ask `PositionReader`. */
// canon:xchknf — A member's position in a project
export type JoinedReader = (project: Id<string>, member: Actor) => boolean;

/** Takes authority's hold, and returns the reader of whether a member has joined a project. */
// canon:xchknf — A member's position in a project
export const joinedReader: (root: AuthorityRoot) => JoinedReader = joinedReaderImpl;

/** Answers since when an active member has been joined to a project, or has owned it, without a break: one who was
 *  removed, or left, and joined again is joined since the later time. `null` wherever `JoinedReader` answers `false`; a
 *  deactivation in between is no break, for it takes nobody out of a project. So what must end when a member leaves ends
 *  though nobody looked before they were back. It asks no caller and judges no sight: whoever holds it tells the answer
 *  to nobody. */
// canon:xchknf — A member's position in a project
export type JoinedSinceReader = (project: Id<string>, member: Actor) => Instant | null;

/** Takes authority's hold, and returns the reader of since when a member has been joined to a project. */
// canon:xchknf — A member's position in a project
export const joinedSinceReader: (root: AuthorityRoot) => JoinedSinceReader = joinedSinceReaderImpl;

/** Answers since when a member was last joined to a project, or owned it, without a break, whether or not they still are:
 *  of one who is in it, deactivated or not, since when they have been; of one who is out, since when they had been as they
 *  last left or were removed. An invitation since, or one taken back, changes nothing. `null` for one who never joined, for
 *  one who last left before authority kept that time, and where the project does not exist. So whoever keeps something
 *  with the time that `JoinedSinceReader` answered tells what ended as the member last left the project, or was removed
 *  from it, from what ended the time before. A deactivation is no such leaving: one who left the team twice, and the
 *  project never, has one time throughout. It asks no caller and judges no sight: whoever holds it
 *  tells the answer to nobody. */
// canon:xchknf — A member's position in a project
export type LastJoinedReader = (project: Id<string>, member: Actor) => Instant | null;

/** Takes authority's hold, and returns the reader of since when a member was last joined to a project. */
// canon:xchknf — A member's position in a project
export const lastJoinedReader: (root: AuthorityRoot) => LastJoinedReader = lastJoinedReaderImpl;

/** Whether a project is hidden now, and the instant it was last made hidden, by an owner's setting or by its creation,
 *  or `null` where it never was. Setting a hidden project hidden again does not move the instant, and it stays once the
 *  project is made discoverable again, so what must end when a project is hidden ends though nobody looked meanwhile. */
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
// canon:fywx56 — With no setting, a project is hidden
export type ProjectHiding = { readonly hidden: boolean; readonly lastHidden: Instant | null };

/** Answers a project's hiding, or `null` when the id names no project, which its holder treats as hidden. It asks no
 *  caller and judges no sight: whoever holds it withholds by the answer, and tells it to nobody. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type HiddenReader = (project: Id<string>) => ProjectHiding | null;

/** Takes authority's hold, and returns the reader of whether a project is hidden and when it last was made so. */
// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export const hiddenReader: (root: AuthorityRoot) => HiddenReader = hiddenReaderImpl;

/** Answers whether a project is active: `false` once its owners deactivated it, until they reactivate it, and for an id
 *  that names no project, so that nothing goes on for one. It asks no caller and judges no sight: whoever holds it
 *  stops or refuses by the answer work no session is behind, and tells it only to a caller who sees the project. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type ActiveProjectReader = (project: Id<string>) => boolean;

/** Takes authority's hold, and returns the reader of whether a project is active. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export const activeProjectReader: (root: AuthorityRoot) => ActiveProjectReader = activeProjectReaderImpl;

/** Answers whether a project is a member's own matter: hidden now, and joined by nobody but its creator, ever. One who
 *  joined and has left counts, and one who was invited and never joined does not. `true` too for an id that names no
 *  project, so that what is kept to one is never opened to the team on this answer. It asks no caller and judges no
 *  sight: whoever holds it keeps by the answer what is asked in such a project there, and tells it to nobody. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export type OwnMatterReader = (project: Id<string>) => boolean;

/** Takes authority's hold, and returns the reader of whether a project is a member's own matter, for the package that
 *  owns questions. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export const ownMatterReader: (root: AuthorityRoot) => OwnMatterReader = ownMatterReaderImpl;

/** The team's stake in a project's matter as it is declared now, `null` for none beyond its usual one, and the instant
 *  it was last declared or cleared, `null` where it never was. Who declared it is `projectMarks`' to say, to whoever
 *  sees the project. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type StakeDeclared = { readonly stake: Stake | null; readonly since: Instant | null };

/** Answers a project's stake, or `null` when the id names no project. It asks no caller and judges no sight: whoever
 *  holds it shows a stake beside what the project has published, or tells it to a caller who sees the project, and to
 *  nobody else. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type StakeReader = (project: Id<string>) => StakeDeclared | null;

/** Takes authority's hold, and returns the reader of the stake a project declares. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stakeReader: (root: AuthorityRoot) => StakeReader = stakeReaderImpl;

/** Told of a project whose stake was just declared or cleared, once that is committed; the stake is read from
 *  `StakeReader`. */
export type StakeWatcher = (project: Id<string>) => Promise<void>;

/** A watcher of stakes is already registered. */
export type StakeWatcherRegistered = "stake_watcher_registered";

/** Takes authority's hold and the watcher of stakes, and registers it; there is one, filled by the package that shows
 *  the public what a project that has published declares. The act that declares a stake waits for it, and stands
 *  whatever comes of it: a word that fails is not sent again, so the watcher also compares `since` in its own time. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const registerStakeWatcher: (
  root: AuthorityRoot,
  watcher: StakeWatcher,
) => Outcome<true, StakeWatcherRegistered> = registerStakeWatcherImpl;

/** Whether a project is active, and who last closed or reopened it and when: `null` both for one that was never
 *  closed, and is active. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export type ProjectLifecycle =
  | { readonly active: true; readonly by: null; readonly at: null }
  | { readonly active: boolean; readonly by: Actor; readonly at: Instant };

/** Answers a project's lifecycle, or `null` when the id names no project. It asks no caller and judges no sight:
 *  whoever holds it checks by the answer, and tells it only to a caller who sees the project in full, since a
 *  discoverable project shows no state to those outside it. Whether work goes on for a project is
 *  `ActiveProjectReader`'s to answer. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
export type LifecycleReader = (project: Id<string>) => ProjectLifecycle | null;

/** Takes authority's hold, and returns the reader of who last closed or reopened a project, for the package that keeps
 *  what a project was closed with. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export const lifecycleReader: (root: AuthorityRoot) => LifecycleReader = lifecycleReaderImpl;

// ---- the administrators' roster ----

/** One member on the administrators' roster: their facts with the cover, who invited them and how, and the projects
 *  the reading administrator can see in full. */
// canon:qqr8d8 — An administrator's roster lists only projects they can see in full
// canon:dbway1 — Joins by website or link are listed for the administrators
export type RosterEntry = MemberFacts & {
  readonly invitedBy: Actor | null;
  readonly through: "invitation" | "website" | "join_link" | "claim" | null;
  readonly projects: readonly ProjectId[];
};

/** Takes nothing, and answers the roster, the only place cover and handle appear together. Admitted to an
 *  administrator's session. */
// canon:0p9vnr — Names and the roster
export const roster: Op<
  Record<never, never>,
  readonly RosterEntry[],
  NotASession | NotAnAdministrator,
  "look"
> = rosterImpl;

// ---- projects: creation, sight and lifecycle ----

/** The name, compared as a member sees it, is held by another project in some state; nothing more is said. */
// canon:d1tthf — Name uniqueness is the one thing sight yields to
// canon:srj10k — Project names are compared as a member would see them
export type NameTaken = "name_taken";

/** The act was given a project id, which only the system assigns; answered alike whether it exists or not. */
// canon:67dsks — The system assigns a project's id
export type IdSupplied = "id_supplied";

/** The project is, or would be, a counsel matter, which stays hidden while it is one. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselMatterHidden = "counsel_matter_hidden";

/** Takes a name, a sight setting or `null`, and optionally the reason the project is a counsel matter, with no id;
 *  creates the project with the caller its sole first owner, hidden when no setting is given, and marked a counsel
 *  matter from the start when a reason is; and answers the assigned id. Admitted to a session holding
 *  create-projects. Rung: reversible: its owner closes it by `deactivateProject`, and its name stays taken. */
// canon:fp47h3 — The creator of a project is its sole first owner
// canon:vdfebq — A project's name is unique across the copy, in every state
// canon:b7323f — Name uniqueness is enforced where the record is written
// canon:fywx56 — With no setting, a project is hidden
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const createProject: Op<
  { readonly name: ProjectName; readonly sight: ProjectSight | null; readonly counselMatter?: Remark | null },
  { readonly project: ProjectId },
  ArgumentsMalformed | IdSupplied | NotASession | CapabilityMissing | CounselMatterHidden | NameTaken,
  "authored"
> = createProjectImpl;

/** The project to fork is a counsel matter, so its clone is one too, and the caller gave no reason for marking it. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselReasonMissing = "counsel_reason_missing";

/** Takes a project the caller has joined, a new name, a sight setting or `null`, and the reason the clone is a counsel
 *  matter, which is optional unless the original is one; makes a clone with the caller its sole owner, no other
 *  participant, hidden when no setting is given, and a record of where it came from that discloses the original to
 *  nobody who could not see it; and answers the clone's id. The clone of a counsel matter is one too, until the mark is
 *  lifted; its marks read as those of a project created a counsel matter, with the reason in the caller's own words,
 *  and it takes no other mark of the original's. Admitted to a session holding create-projects. Rung: reversible, as
 *  `createProject`'s is. */
// canon:qywyxp — A joined participant with create-projects may fork a project
// canon:8q1yq0 — A fork does not disclose the original
// canon:fywx56 — With no setting, a project is hidden
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const forkProject: Op<
  {
    readonly project: ProjectId;
    readonly name: ProjectName;
    readonly sight: ProjectSight | null;
    readonly counselMatter?: Remark | null;
  },
  { readonly project: ProjectId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProjectAbsent
  | NotAParticipant
  | NotJoined
  | CounselMatterHidden
  | CounselReasonMissing
  | NameTaken,
  "authored"
> = forkProjectImpl;

/** Takes a project, a sight setting and an optional reason, and records the setting as the owner's act, kept as a
 *  history; setting it hidden lapses every open request to join, and a counsel matter is not set discoverable. Admitted
 *  to an owner's session. Rung: reversible: the same act sets it back, and who asked to join may ask again. */
// canon:16csfn — Only an owner sets a project's sight, as a recorded act
// canon:tzf9fq — Setting a project hidden lapses every open request
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const setProjectSight: Op<
  { readonly project: ProjectId; readonly sight: ProjectSight; readonly reason: Remark | null },
  { readonly project: ProjectId; readonly sight: ProjectSight },
  ArgumentsMalformed | NotASession | PositionCode | CounselMatterHidden,
  "authored"
> = setProjectSightImpl;

/** The project is already in the state asked for. */
export type LifecycleUnchanged = "lifecycle_unchanged";

/** Takes a project and an optional reason, and closes it as abandoned, recorded in its history. Admitted to an owner's
 *  session. Rung: reversible: `reactivateProject` reopens it. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export const deactivateProject: Op<
  { readonly project: ProjectId; readonly reason: Remark | null },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | PositionCode | LifecycleUnchanged,
  "authored"
> = deactivateProjectImpl;

/** Takes a deactivated project and reopens it, recorded in its history. Admitted to an owner's session. Rung:
 *  reversible: `deactivateProject` closes it again. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export const reactivateProject: Op<
  { readonly project: ProjectId },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | PositionCode | LifecycleUnchanged,
  "authored"
> = reactivateProjectImpl;

// ---- projects: the counsel mark, kinds of work and stake ----

/** What a project declares is already so; nothing was written. */
export type MarkUnchanged = "mark_unchanged";

/** The project is discoverable, so administrators outside it see it in full; its owners set it hidden before it is
 *  marked a counsel matter. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:cpep47 — Administrators and the founder see every discoverable project in full
export type ProjectDiscoverable = "project_discoverable";

/** Takes a project, whether it is a counsel matter and a reason, and marks it as one or lifts the mark, from now on;
 *  every setting is kept. Only a hidden project is marked. Admitted to a joined member's session: to mark, whatever
 *  capabilities they hold; to lift the mark, which opens the project to being shown and published, holding contribute. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:a1sssq — An invited member sees the skeleton; a joined one works
export const setCounselMatter: Op<
  { readonly project: ProjectId; readonly counselMatter: boolean; readonly reason: Remark },
  { readonly project: ProjectId; readonly counselMatter: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProjectAbsent
  | NotAParticipant
  | NotJoined
  | ProjectDiscoverable
  | MarkUnchanged,
  "authored"
> = setCounselMatterImpl;

/** The kinds of work a project may declare. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
export type KindOfWork = "reporting" | "fixing" | "legal" | "oversight" | "other";

/** Takes a project and the kinds of work it does, an empty list declaring none; declares them in place of any before,
 *  each once and in the order of the type; and answers them. They gate, filter and order nothing. Admitted to an
 *  owner's session. Rung: reversible: the same act declares others, or none. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
// canon:6cqbcc — Declare the project's kind of work
export const declareKindsOfWork: Op<
  { readonly project: ProjectId; readonly kinds: readonly KindOfWork[] },
  { readonly project: ProjectId; readonly kinds: readonly KindOfWork[] },
  ArgumentsMalformed | NotASession | PositionCode | MarkUnchanged,
  "authored"
> = declareKindsOfWorkImpl;

/** What the team has at stake in a project's matter beyond its usual stake, in its members' own words: one line of 1 to
 *  1,000 characters, counted and judged as a `Remark`'s are. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type Stake = Branded<string, "Stake">;

/** Takes a project and the team's stake in its matter, or `null` for none beyond its usual one, and declares it in
 *  place of any before. It is read at the act that sends or publishes, and changes nothing already sent or published.
 *  Admitted to the session of a joined member who holds contribute. Rung: reversible: the same act declares another,
 *  or none. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:a1sssq — An invited member sees the skeleton; a joined one works
export const declareStake: Op<
  { readonly project: ProjectId; readonly stake: Stake | null },
  { readonly project: ProjectId; readonly stake: Stake | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | ProjectAbsent | NotAParticipant | NotJoined | MarkUnchanged,
  "authored"
> = declareStakeImpl;

/** A member marked the project a counsel matter, when it was created or since, or lifted the mark, with the reason
 *  (rule: words beside an act). */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselMatterEntry = {
  readonly kind: "counsel_matter";
  readonly counselMatter: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly words: WordsId | WordsExpunged;
};

/** An owner declared the project's kinds of work. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
export type KindsOfWorkEntry = {
  readonly kind: "kinds_of_work";
  readonly kinds: readonly KindOfWork[];
  readonly by: Actor;
  readonly at: Instant;
};

/** A member declared the team's stake in the project's matter, or cleared it. The stake is itself the member's words
 *  (rule: words beside an act): one expunged reads `null`, and where it was the latest the project declares none. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type StakeEntry = {
  readonly kind: "stake";
  readonly stake: Stake | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly words: WordsId | WordsExpunged | null;
};

/** What a project declares of itself now, and every change to it, oldest first. */
export type ProjectMarks = {
  readonly project: ProjectId;
  readonly counselMatter: boolean;
  readonly kinds: readonly KindOfWork[];
  readonly stake: Stake | null;
  readonly history: readonly (CounselMatterEntry | KindsOfWorkEntry | StakeEntry)[];
};

/** Takes a project, and answers its marks to a caller who sees it in full: a joined participant, an administrator or
 *  the founder where it is discoverable, and an assistant whose run is over it. Admitted to a member's session and to
 *  the assistant's class, which is told a project outside its sight is absent. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
// canon:7cvd5p — The skeleton excludes the project's own content and participants
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export const projectMarks: Op<
  { readonly project: ProjectId },
  ProjectMarks,
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | NotJoined,
  "look"
> = projectMarksImpl;

// ---- projects: participation ----

/** The member already takes part in the project, or is invited to it. */
export type AlreadyParticipant = "already_participant";

/** Takes a project and a member's handle, and invites the member, who joins only by their own act. Admitted to an
 *  owner's session. */
// canon:mf30tq — Only owners invite to a project, by handle
// canon:zjxah4 — Administrators do not touch project participation
export const inviteToProject: Op<
  { readonly project: ProjectId; readonly member: Actor },
  { readonly project: ProjectId; readonly member: Actor },
  ArgumentsMalformed | NotASession | PositionCode | MemberAbsent | MemberInactive | AlreadyParticipant,
  "authored"
> = inviteToProjectImpl;

/** An invitation to a project that a member has not answered, as they are told of it: the project and its name, who
 *  invited them, whether of themself or by granting their request to join, and when. */
export type InvitationWaiting = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly by: Actor;
  readonly at: Instant;
};

/** Answers the invitations to projects that the caller has not answered, the oldest first, each of which `joinProject`
 *  answers: a closed project's among them, since its invited members may join it, and nothing here says that it is
 *  closed. Of the project's participants it names whoever invited the caller, and nobody else (rule: what waits). */
// canon:s2acrc — An invited member joins by their own act
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export type InvitationsWaitingReader = (ctx: CallContext) => readonly InvitationWaiting[];

/** Takes authority's hold, and returns the reader of the invitations that wait for the caller. */
export const invitationsWaitingReader: (root: AuthorityRoot) => InvitationsWaitingReader = invitationsWaitingReaderImpl;

/** The caller is not invited to the project. */
export type NotInvited = "not_invited";

/** Takes a project the caller is invited to, and joins it. Admitted to a member's session. */
// canon:s2acrc — An invited member joins by their own act
export const joinProject: Op<
  { readonly project: ProjectId },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | NotInvited,
  "authored"
> = joinProjectImpl;

/** Takes a project the caller has joined and a short comment, and records the request to leave, which `participants`
 *  shows the owners; it removes nobody. Admitted to a member's session. */
// canon:kt2a2j — A joined member may ask to leave
export const askToLeave: Op<
  { readonly project: ProjectId; readonly comment: Remark },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | NotJoined,
  "authored"
> = askToLeaveImpl;

/** The member is an owner; ownership is removed by the owners' vote. */
export type IsOwner = "is_owner";

/** The member takes no part in the project; or, where an owner is named, the member holds no ownership of it. */
export type NotInProject = "not_in_project";

/** Takes a project, a participant who is not an owner and an optional comment, and removes them; the removal and the
 *  comment stay readable to every participant. Admitted to an owner's session. */
// canon:r8gy5z — Only an owner removes a participant
export const removeParticipant: Op<
  { readonly project: ProjectId; readonly member: Actor; readonly comment: Remark | null },
  { readonly project: ProjectId; readonly member: Actor },
  ArgumentsMalformed | NotASession | PositionCode | NotInProject | IsOwner,
  "authored"
> = removeParticipantImpl;

// ---- projects: ownership ----

/** The member has not joined the project. */
export type CandidateNotJoined = "candidate_not_joined";

/** An ownership change's standing: the owners who must still agree or vote, the count needed, and whether it took
 *  effect. */
export type OwnershipStanding = {
  readonly outstanding: readonly Actor[];
  readonly needed: number;
  readonly done: boolean;
};

/** Takes a project, a joined participant and a reason, and records the caller's agreement to make them an owner; the
 *  sole owner adds a second alone, and every later addition takes the agreement of every existing owner. The deciders
 *  and the first agreement's reason, or the first still held where one was expunged, are recorded. One who agreed already
 *  carries an addition every owner has agreed to by agreeing again; the reason given then is recorded only where no
 *  earlier one is still held. Admitted to an owner's session. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
// canon:8xk4ea — Ownership is a set of joined participants
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
export const agreeOwner: Op<
  { readonly project: ProjectId; readonly member: Actor; readonly reason: Remark },
  OwnershipStanding,
  ArgumentsMalformed | NotASession | PositionCode | CandidateNotJoined | AlreadyEndorsed,
  "authored"
> = agreeOwnerImpl;

/** A participant proposed as an owner of a project, whom not every owner has agreed to: the project and its name; the
 *  participant; whose agreement is the first that counts, and when it was given. An owner who is deactivated still has to
 *  agree, and is counted in the tally's `needed`. `agreeOwner` acts on it. Of the owners' reasons it says nothing. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type OwnerAdditionBallot = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly tally: BallotTally;
};

/** Answers the participants proposed as owners, of each project the caller owns, the oldest first, to every owner alike;
 *  and nobody else is told of them, whoever is proposed and an administrator included (rule: what waits). One waits for
 *  the caller where its tally's `awaited` names them. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
export type OwnerAdditionBallotsReader = (ctx: CallContext) => readonly OwnerAdditionBallot[];

/** Takes authority's hold, and returns the reader of the participants proposed as owners. */
export const ownerAdditionBallotsReader: (root: AuthorityRoot) => OwnerAdditionBallotsReader =
  ownerAdditionBallotsReaderImpl;

/** Takes a project, one of its owners and a reason, and records the caller's vote to remove that ownership; it takes
 *  effect once more than half of all owners have voted for it, the one concerned counted and voting like any other, a
 *  tie not removing; so of two owners both must. Only the votes of owners as they stand count. A project's last owner
 *  can't be removed. The person stays a participant, and the deciders and the reason are recorded. One who voted already
 *  carries a removal that has its majority by voting again; the reason given then is recorded only where no voter's
 *  earlier one is still held. While the vote is open every owner is told of it, with the reason of the first vote that
 *  counts (`OwnerRemovalBallot`). Admitted to an owner's session. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:1yhsmv — Removing ownership leaves the person a participant
// canon:vykhy2 — The last owner may not leave
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
export const voteOwnerRemoval: Op<
  { readonly project: ProjectId; readonly member: Actor; readonly reason: Remark },
  OwnershipStanding,
  ArgumentsMalformed | NotASession | PositionCode | NotInProject | LastOwner | AlreadyVoted,
  "authored"
> = voteOwnerRemovalImpl;

/** A vote under way to remove an owner of a project: the project and its name; the owner, who is among those who may act;
 *  whose vote is the first that counts, when it was cast, and the reason given with it, which is `null` once it was
 *  expunged. An owner who is deactivated is still one of the owners whose majority the tally's `needed` is.
 *  `voteOwnerRemoval` acts on it. That others gave reasons too it doesn't say. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type OwnerRemovalBallot = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly tally: BallotTally;
};

/** Answers the open votes to remove an owner, of each project the caller owns, the oldest first, to every owner alike,
 *  whoever faces one included; and nobody else is told of them, an administrator neither (rule: what waits). A vote
 *  waits for the caller where its tally's `awaited` names them. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
export type OwnerRemovalBallotsReader = (ctx: CallContext) => readonly OwnerRemovalBallot[];

/** Takes authority's hold, and returns the reader of the open votes to remove an owner. */
export const ownerRemovalBallotsReader: (root: AuthorityRoot) => OwnerRemovalBallotsReader =
  ownerRemovalBallotsReaderImpl;

/** The caller is the project's last owner, and must transfer ownership first, to leave or to stop being one. */
// canon:vykhy2 — The last owner may not leave
export type LastOwner = "last_owner";

/** Takes a project the caller owns, and leaves it. Admitted to an owner's session. */
// canon:vykhy2 — The last owner may not leave
export const leaveAsOwner: Op<
  { readonly project: ProjectId },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | PositionCode | LastOwner,
  "authored"
> = leaveAsOwnerImpl;

/** Not every owner of the project is inactive. */
// canon:vabm8t — The rescue needs every owner inactive, never just one
export type OwnersActive = "owners_active";

/** The project is a member's own hidden project, which is never rescued: it is hidden, and nobody but its creator has
 *  ever joined it (an invitation never accepted does not count). Once anyone else has joined, it is shared work, and
 *  rescued like any project whose owners are all inactive. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
export type RescueBarred = "rescue_barred";

/** Takes a project whose every owner is inactive, an active member and a reason, and adds that member as an owner,
 *  replacing nobody and leaving the sight setting as it is; recorded with the administrator, the new owner and the
 *  reason, and readable by every participant. Admitted to an administrator's session. */
// canon:wpe044 — An administrator may add one owner when every owner is inactive
// canon:vabm8t — The rescue needs every owner inactive, never just one
export const rescueProject: Op<
  { readonly project: ProjectId; readonly member: Actor; readonly reason: Remark },
  { readonly project: ProjectId; readonly member: Actor },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | ProjectAbsent
  | MemberAbsent
  | MemberInactive
  | OwnersActive
  | RescueBarred,
  "authored"
> = rescueProjectImpl;

/** A project none of whose owners is active, its name, and since when: the instant its last active owner was
 *  deactivated, left or was removed as an owner. */
export type OwnerlessProject = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly since: Instant;
};

/** Answers the projects none of whose owners is active, in order of id: to a member those they have joined, and to an
 *  administrator every one, a hidden one included, of which they may know the name and the owners. A member's own hidden
 *  project is never among them, since nobody may rescue it. A closed project is, and nothing here says that it is closed.
 *  For an administrator each is one that `rescueProject` may be made on (rule: what waits). */
// canon:wpe044 — An administrator may add one owner when every owner is inactive
// canon:vabm8t — The rescue needs every owner inactive, never just one
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export type OwnerlessProjectsReader = (ctx: CallContext) => readonly OwnerlessProject[];

/** Takes authority's hold, and returns the reader of the projects with no active owner. */
export const ownerlessProjectsReader: (root: AuthorityRoot) => OwnerlessProjectsReader = ownerlessProjectsReaderImpl;

// ---- projects: requests to join ----

/** The caller already has an open request to this project. */
export type RequestOpen = "request_open";

/** No open request of that member to that project. */
export type RequestAbsent = "request_absent";

/** Takes a discoverable project the caller is not in and an optional short comment, and records a request to join.
 *  Admitted to a member's session. */
// canon:cecz6q — A member may ask to join a discoverable project
// canon:nsxcqf — A project whose owners are all inactive still records requests
export const requestToJoin: Op<
  { readonly project: ProjectId; readonly comment: Remark | null },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | ProjectAbsent | AlreadyParticipant | RequestOpen,
  "authored"
> = requestToJoinImpl;

/** Takes a project, and withdraws the caller's open request to it. Admitted to a member's session. */
// canon:v1bks5 — A requester may withdraw, and ask again
export const withdrawRequest: Op<
  { readonly project: ProjectId },
  { readonly project: ProjectId },
  ArgumentsMalformed | NotASession | ProjectAbsent | RequestAbsent,
  "authored"
> = withdrawRequestImpl;

/** Grant: the requester is invited, never joined. */
export type Grant = "grant";

/** Decline. */
export type Decline = "decline";

/** Takes a project, a requester, a grant or a decline and an optional comment, and answers the request; a grant is an
 *  invitation. Admitted to an owner's session; administrators answer none. */
// canon:ekw4sp — An owner grants or declines a request; administrators answer none
// canon:qq5bb0 — A grant is refused when the requester is inactive or already a participant
// canon:q00jv7 — Requests and their answers are recorded and never edited
export const answerRequest: Op<
  {
    readonly project: ProjectId;
    readonly member: Actor;
    readonly answer: Grant | Decline;
    readonly comment: Remark | null;
  },
  { readonly project: ProjectId; readonly member: Actor; readonly answer: Grant | Decline },
  ArgumentsMalformed | NotASession | PositionCode | RequestAbsent | MemberInactive | AlreadyParticipant,
  "authored"
> = answerRequestImpl;

/** A request to join as its readers see it: `words` is of the comment, `answerWords` of the answer's (rule: words beside
 *  an act). */
export type JoinRequest = {
  readonly member: Actor;
  readonly comment: Remark | null;
  readonly at: Instant;
  readonly state: "open" | "granted" | "declined" | "withdrawn" | "lapsed";
  readonly answeredBy: Actor | null;
  readonly answerComment: Remark | null;
  readonly words: WordsId | WordsExpunged | null;
  readonly answerWords: WordsId | WordsExpunged | null;
};

/** Takes a project, and answers its requests to join: all of them to its owners and to administrators, and to any
 *  other member only their own. Admitted to a member's session. */
// canon:2b29eh — A request is seen by the requester, the owners and administrators
// canon:tzf9fq — Setting a project hidden lapses every open request
export const joinRequests: Op<
  { readonly project: ProjectId },
  readonly JoinRequest[],
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant,
  "look"
> = joinRequestsImpl;

/** An open request to join a project, as its owners are told of it: the project and its name, who asks, their comment
 *  with its `words` (rule: words beside an act), and when they asked. */
export type RequestWaiting = {
  readonly project: ProjectId;
  readonly name: ProjectName;
} & Pick<JoinRequest, "member" | "comment" | "words" | "at">;

/** Answers the open requests to join each project the caller owns, the oldest first, which `answerRequest` answers. An
 *  administrator who owns none of them is given none, since they answer none: `joinRequests` shows them a project's. One
 *  whose requester can't be invited any more, being deactivated or in the project already, is still open and is among
 *  them (rule: what waits). */
// canon:ekw4sp — An owner grants or declines a request; administrators answer none
// canon:qq5bb0 — A grant is refused when the requester is inactive or already a participant
export type RequestsWaitingReader = (ctx: CallContext) => readonly RequestWaiting[];

/** Takes authority's hold, and returns the reader of the open requests that wait for the caller's answer. */
export const requestsWaitingReader: (root: AuthorityRoot) => RequestsWaitingReader = requestsWaitingReaderImpl;

/** A request to join that a member answered: the project, who asked and when, what the member answered, and when. */
export type RequestAnswered = {
  readonly project: ProjectId;
  readonly member: Actor;
  readonly asked: Instant;
  readonly answer: Grant | Decline;
  readonly at: Instant;
};

/** Answers the requests to join that the caller answered themself, the newest answer first, whatever part they have in
 *  the project since; one of a project they can't see any more is left out. Only a member's own signed-in session is
 *  answered: any other caller is given an empty list. It is read from the record at every call, synchronously. */
// canon:q00jv7 — Requests and their answers are recorded and never edited
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type RequestsAnsweredReader = (ctx: CallContext) => readonly RequestAnswered[];

/** Takes authority's hold, and returns the reader of the requests to join that the caller answered, for the package that
 *  tells a member what they answered. */
export const requestsAnsweredReader: (root: AuthorityRoot) => RequestsAnsweredReader = requestsAnsweredReaderImpl;

// ---- projects: reads ----

/** What the caller may know of a project and do in it: its id and name, the caller's position, whether the caller
 *  administers, and its sight setting and lifecycle where the caller may see them: an administrator not in a hidden
 *  project sees its setting and not its lifecycle. */
// canon:xchknf — A member's position in a project
// canon:4f53bk — Sight is asked before position
export type ProjectStanding = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly position: Position;
  readonly administrator: boolean;
  readonly sight: ProjectSight | null;
  readonly active: boolean | null;
};

/** Takes a project, and answers the caller's standing in it, or refuses as for an id naming nothing when the caller
 *  cannot see it. A caller that is not a member's session is placed by its sight: joined in a project it sees in full,
 *  uninvited in one that it only reads, invited in its skeleton, uninvited to the classes that see every project; it
 *  holds no owner's act. Every package that acts on a project asks this before its own checks. Admitted to every class. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const projectStanding: Op<
  { readonly project: ProjectId },
  ProjectStanding,
  ArgumentsMalformed | ProjectAbsent,
  "look"
> = projectStandingImpl;

/** A request to leave: the comment and when it was asked (rule: words beside an act). */
// canon:kt2a2j — A joined member may ask to leave
export type LeaveAsked = {
  readonly comment: Remark | null;
  readonly at: Instant;
  readonly words: WordsId | WordsExpunged;
};

/** A change of a project's owners that waits: whose agreement or vote is the first that counts, when it was given, and
 *  how the ballot stands. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type OwnershipWaiting = { readonly by: Actor; readonly at: Instant; readonly tally: BallotTally };

/** An owner's removal that waits: with the reason given with the first vote that counts, `null` once it was expunged. */
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
export type OwnerRemovalWaiting = OwnershipWaiting & { readonly reason: Remark | null };

/** One participant as a project shows them: the handle, whether an owner, whether joined; to the project's owners and to
 *  the participant, their request to leave; and, to every owner alike, whoever faces a removal included, the change of
 *  their ownership that waits, which is an owner's removal (`voteOwnerRemoval` acts on it), with its `reason`, and anybody
 *  else's being made one (`agreeOwner`), of whose reasons it says nothing. It is `null` where none waits, and to every other caller always, the participant proposed and an
 *  administrator among them, who can't tell whether one does. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
export type Participant = {
  readonly member: Actor;
  readonly owner: boolean;
  readonly joined: boolean;
  readonly leaving: LeaveAsked | null;
  readonly ownership: OwnershipWaiting | OwnerRemovalWaiting | null;
};

/** Takes a project, and answers its participants to a joined participant, or to an administrator who sees it in full;
 *  of a hidden project the administrator has not joined, only its owners. Admitted to a member's session. */
// canon:zp5kyt — Every participant sees the others' handles and which are owners
// canon:7cvd5p — The skeleton excludes the project's own content and participants
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export const participants: Op<
  { readonly project: ProjectId },
  readonly Participant[],
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | NotJoined,
  "look"
> = participantsImpl;

/** An owner set the project's sight, with an optional reason. */
export type SightSetEntry = {
  readonly kind: "sight_set";
  readonly sight: ProjectSight;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly words: WordsId | WordsExpunged | null;
};

/** An owner removed a participant, with an optional comment. */
export type ParticipantRemovedEntry = {
  readonly kind: "participant_removed";
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly comment: Remark | null;
  readonly words: WordsId | WordsExpunged | null;
};

/** Ownership changed: an owner added or removed, or an owner left; the deciders and the reason. */
export type OwnershipChangedEntry = {
  readonly kind: "owner_added" | "owner_removed" | "owner_left";
  readonly member: Actor;
  readonly deciders: readonly Actor[];
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly words: WordsId | WordsExpunged | null;
};

/** An administrator rescued the project, adding an owner, with the reason. */
export type RescuedEntry = {
  readonly kind: "rescued";
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly words: WordsId | WordsExpunged;
};

/** An owner closed the project as abandoned, or reopened it, with an optional reason. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export type LifecycleEntry = {
  readonly kind: "abandoned" | "reopened";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly words: WordsId | WordsExpunged | null;
};

/** One entry of a project's history of authority acts (rule: words beside an act). */
export type ProjectHistoryEntry =
  SightSetEntry | ParticipantRemovedEntry | OwnershipChangedEntry | RescuedEntry | LifecycleEntry;

/** Takes a project, and answers its history of authority acts, oldest first: every entry to a joined participant; to
 *  an invited member, and to an administrator or the founder who takes no part, the sight setting's history only. Admitted to a member's session. */
// canon:16csfn — Only an owner sets a project's sight, as a recorded act
// canon:d75pvm — Administrators see a project's sight setting and cannot change it
// canon:r8gy5z — Only an owner removes a participant
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
// canon:wpe044 — An administrator may add one owner when every owner is inactive
export const projectHistory: Op<
  { readonly project: ProjectId },
  readonly ProjectHistoryEntry[],
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant,
  "look"
> = projectHistoryImpl;

/** One row of the directory: a discoverable project the caller is not in, and the state of the caller's own request. */
export type DirectoryEntry = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly request: JoinRequest["state"] | null;
};

/** A page of the directory, the limit it applied, and whether more exists past it. */
// canon:q57y69 — The directory is paged and says its limit
export type DirectoryPage = {
  readonly entries: readonly DirectoryEntry[];
  readonly limit: number;
  readonly more: boolean;
  readonly after: ProjectId | null;
};

/** Takes the project to read after (or `null`) and a limit, and answers a page of the discoverable projects the caller
 *  is not in, counted only through the caller's sight. Admitted to a member's session. */
// canon:fsnmfh — Existence reaches outsiders only through the directory and two named exceptions
// canon:m3nb22 — A count is a disclosure
export const directory: Op<
  { readonly after: ProjectId | null; readonly limit: number },
  DirectoryPage,
  ArgumentsMalformed | NotASession,
  "look"
> = directoryImpl;

/** Takes nothing, and answers the caller's standing in each project they take part in, owned, joined or only invited
 *  to, closed ones included, in order of name; no project is there for being discoverable, or in an administrator's
 *  sight, alone. Admitted to a member's session. */
// canon:xchknf — A member's position in a project
export const ownProjects: Op<Record<never, never>, readonly ProjectStanding[], NotASession, "look"> = ownProjectsImpl;

/** The project a clone was made from. */
// canon:qywyxp — A joined participant with create-projects may fork a project
export type ProjectOrigin = { readonly project: ProjectId; readonly name: ProjectName };

/** Takes a project, and answers which one it was cloned from, to a caller who sees both: the project asked of in full,
 *  and the original in their sight, in full or as one invited to it. `from` is `null` alike for a project that is no
 *  clone and for one whose original isn't in the caller's sight, though it be discoverable or gone, so that the answer
 *  never tells that there is one. Admitted to a member's session. */
// canon:qywyxp — A joined participant with create-projects may fork a project
// canon:8q1yq0 — A fork does not disclose the original
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const projectOrigin: Op<
  { readonly project: ProjectId },
  { readonly from: ProjectOrigin | null },
  ArgumentsMalformed | NotASession | ProjectAbsent | NotAParticipant | NotJoined,
  "look"
> = projectOriginImpl;

// ---- expunging ----

/** Which words to expunge: those an answer named, of a project; or the reasons of every vote on one who may become an
 *  owner of a project, or on an owner of it, which have no name of their own. The latter wait until the vote is over, as
 *  when the owner it is about has become the last. Those written about a member are
 *  `expungeMemberWords`' of `kernel/members`. */
export type WordsItem =
  { readonly project: ProjectId; readonly words: WordsId } | { readonly project: ProjectId; readonly votesOn: Actor };

/** Takes the words to expunge and a ground, and removes them for good through `kernel/store`, leaving a tombstone, the
 *  act they stood beside, who did it and when (rule: words beside an act). A vote whose reason went still counts.
 *  Where the stake a project declares now goes, it declares none, and the watcher of stakes is told. An owner's reason
 *  for closing a project is a word of its history's entry. A stake's copies in other packages go first
 *  (`registerStakeCopied`), and the act is refused as the first of those packages refuses.
 *
 *  Admitted to the session of a member who holds contribute, for words they may read, their own or another's; those of
 *  votes on who owns the project to an owner. The reasons given in a vote to remove an owner go for nobody, on any
 *  ground, while that vote is open, that of a voter who owns the project no more among them, which is told to nobody.
 *  That vote is over once nobody's vote counts, or the one it is on is an owner no more or the last one. It asks for
 *  the member's password. Under a litigation hold on the project, or while it can't be told whether one stands, the
 *  confidential ground is refused and the other three go on; for a caller who doesn't see the project in full the whole
 *  store is asked instead, so that no hold on the project is told them. A lawful demand is only of a kind an active profile
 *  lists. An export already taken is beyond reach. Rung: terminal; it can never be undone. */
// canon:2fvj3r — Expunging
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeWords: Op<
  { readonly item: WordsItem; readonly ground: ExpungeGround },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProjectAbsent
  | NotAnOwner
  | RemovalVoteOpen
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeWordsImpl;

/** Empties, for good, one package's copies of the stake a project declared at the instant `since`, as the act of the
 *  member whose context it is given and on the ground given, that package asking of each copy's own litigation hold;
 *  what is gone already it passes over. `reason` is empty, since `expungeWords` takes none. A refusal names only what
 *  the caller may know of. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type StakeCopied = (
  ctx: CallContext,
  project: Id<string>,
  since: Instant,
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;

/** What empties the copies of a package of that name is already registered. */
export type StakeCopiedRegistered = "stake_copied_registered";

/** Takes authority's hold, a package's name and what empties its copies of a stake a project declared, and registers
 *  it. `expungeWords` asks each before it removes a stake, as the same member's act, and once more after, for a copy
 *  made between the two. It asks for a stake alone, and not for the other words it takes, once it has judged that the
 *  stake may go. One that refuses before stops the whole with its code, and nothing is removed here; one that refuses
 *  after has its code answered, the stake being gone. The same act given again goes on from wherever it stopped: for a
 *  stake already gone it asks each again, and then answers that nothing is left to expunge. A package registered judges
 *  by `StakeReader`, in the transaction that makes a copy, that the stake it copies is still the one declared: a copy
 *  of one already expunged, made after the last asking, would never be emptied. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const registerStakeCopied: (
  root: AuthorityRoot,
  name: string,
  empty: StakeCopied,
) => Outcome<true, StakeCopiedRegistered> = registerStakeCopiedImpl;

/** A position in the feed of expungings that went on under a litigation hold. Positions only increase, and follow the
 *  clock, so that none tells how many there were. */
// canon:m3nb22 — A count is a disclosure
export type WordsExpungedPosition = Branded<number, "WordsExpungedPosition">;

/** Takes authority's hold, a position to read after (`null` for the start) and a limit, of which at most 200 count,
 *  and returns the acts that expunged words here while a litigation hold covered them, or could not be asked, in
 *  order, each once however many words it took, for the package that keeps the holds, which alone can tell the hold's
 *  placer and the administrators: the project, the ground, by whom and when; and never which words. `next` is the
 *  position to read the next page after (the one given, when none is returned). Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const authorityWordsExpungedUnderHold: (
  root: AuthorityRoot,
  after: WordsExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: WordsExpungedPosition;
    readonly project: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: WordsExpungedPosition | null;
} = authorityWordsExpungedUnderHoldImpl;

// ---- passed on from kernel/members ----

// Each is declared, explained and bound there. One that takes a hold takes `MembersRoot`, that package's own.

export type {
  AccessItemCode,
  AccessItemKinds,
  ActiveMemberReader,
  AdditionStanding,
  Administer,
  AdministratorBallot,
  AdministratorBallotsReader,
  AdministratorNeedsVote,
  AdministratorProposed,
  AdministratorRemoval,
  AlreadyAdministrator,
  AlreadyEndorsed,
  AlreadyVoted,
  ArgumentsMalformed,
  BallotTally,
  CapabilitiesFixed,
  Capability,
  CapabilityMissing,
  CapMalformed,
  ClaimAttempt,
  ClaimSecretEmpty,
  ClaimSpent,
  ClaimUnusable,
  ConfidentialReader,
  ConfidentialReaderRegistered,
  Confirmation,
  Contribute,
  ContributeReader,
  Cover,
  CoverReader,
  CreateProjects,
  Custody,
  CustodyReader,
  DailyCapReached,
  DemandKindReader,
  DemandKindsRegistered,
  DemandKindUnlisted,
  Expertise,
  ExpertiseAbsent,
  ExpertiseConfirmed,
  ExpertiseDeclared,
  ExpertiseLabel,
  ExpertiseUnconfirmed,
  FounderReader,
  HandleCheck,
  HandleFree,
  HandleHeld,
  HandleMalformed,
  HandleReserved,
  HandleTaken,
  InvitationAbsent,
  InvitationEntry,
  InvitationId,
  InvitationMade,
  InvitationOffer,
  InvitationSecret,
  InvitationUnusable,
  InviteeCandidate,
  IssuedKey,
  IssuedKeyUnusable,
  LanguageMalformed,
  LastAdministrator,
  MemberAbsent,
  MemberCandidate,
  MemberContributesReader,
  MemberFacts,
  MemberInactive,
  MemberPauses,
  MemberSecrets,
  MemberSettings,
  NotAdministrator,
  NotAnAdministrator,
  NotASession,
  NothingToExpunge,
  NotYours,
  PasswordWeak,
  PauseKind,
  PauseReader,
  PauseReaderRegistered,
  PausesSeen,
  PausesUnready,
  PausesUnseen,
  Publish,
  Remark,
  RemovalStanding,
  RemovalVoteOpen,
  SecretsRegistered,
  SecretsUnready,
  SignInPaused,
  StatusUnchanged,
  StoodBehind,
  SweepPause,
  TermMalformed,
  UnconfirmedExpertiseReader,
  WatchPause,
  WillPause,
  WordsExpunged,
  WorkingCapability,
} from "@civicsmith/kernel-members";
export {
  ACCESS_ITEMS,
  activeMemberReader,
  administratorBallots,
  administratorBallotsReader,
  checkHandle,
  claim,
  confirmExpertise,
  contributeReader,
  coverReader,
  createWebsiteKey,
  custodyReader,
  deactivateMember,
  declareExpertise,
  endorseAdministrator,
  enroll,
  founderReader,
  installClaim,
  invitations,
  inviteMember,
  inviteThroughJoinLink,
  inviteThroughWebsite,
  MEMBERS_EXPOSURE,
  memberContributesReader,
  memberFacts,
  memberPauses,
  membersWithExpertise,
  ownFacts,
  ownSettings,
  parseHandle,
  proposeAdministrator,
  reactivateMember,
  readInvitation,
  recordHostingHolder,
  registerAccessItems,
  registerConfidentialReader,
  registerDemandKinds,
  registerMemberSecrets,
  registerPauseReader,
  setCapabilities,
  setJoinLink,
  setOwnSettings,
  setPairingPublished,
  stepDown,
  unconfirmedExpertiseReader,
  voteAdministratorRemoval,
  withdrawConfirmation,
  withdrawInvitation,
  withdrawWebsiteKey,
} from "@civicsmith/kernel-members";
