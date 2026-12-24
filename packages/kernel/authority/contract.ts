// The contract of `kernel/authority`: members and their capabilities, administrators, projects and participation, and
// the sight every call carries. Authority's acts and reads are ops; other packages reach them only through `call` with
// the handles below. Its tables live in the head.
//
// Rule: giving access. An act that gives someone access (inviting a member, bringing one back, setting what one may do,
// creating the website key and switching the join link on) asks at the door for the password of the administrator whose
// session makes it (`kernel/ops`' `asksPassword`), and is told to every administrator by an item of `ACCESS_ITEMS`. The
// operator's class has no password, and its invitation is told all the same. Administrators' additions, removals and
// stepping down ask for the password too, and are told by no item: an addition is endorsed by every administrator.
//
// Rule: words beside an act. What a member writes beside an act (a reason, a comment, a stake) is kept with it, and may
// be expunged by `expungeWords`, which leaves the act, who did it and when. Beside the words an answer gives `words`: their
// name while they are held, by which they are expunged; `"expunged"` once they were, and the words then read `null`; and
// `null` where the entry was written with none.
//
// Rule: what waits. A reader of what waits answers for the caller of a call, synchronously, from the record as it stands
// at every call, and its answer is never kept. Only a member's own signed-in session is answered: any other caller (an
// assistant, the scheduler's and the operator's classes, a member away) is given an empty list, for nothing waits for
// them. It is taken with authority's hold, for the package that makes each member's feed.

import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  SightProducer,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  Exposure,
  ExpungeGround,
  GroundIncomplete,
  HeadScope,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { ACCESS_ITEMS as ACCESS_ITEMSImpl, registerAccessItems as registerAccessItemsImpl } from "./src/access.ts";
import { administratorBallotsReader as administratorBallotsReaderImpl } from "./src/administrators.ts";
import { authorityWordsExpungedUnderHold as authorityWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  administratorBallots as administratorBallotsImpl,
  agreeOwner as agreeOwnerImpl,
  answerRequest as answerRequestImpl,
  askToLeave as askToLeaveImpl,
  checkHandle as checkHandleImpl,
  claim as claimImpl,
  confirmExpertise as confirmExpertiseImpl,
  createProject as createProjectImpl,
  createWebsiteKey as createWebsiteKeyImpl,
  deactivateMember as deactivateMemberImpl,
  deactivateProject as deactivateProjectImpl,
  declareExpertise as declareExpertiseImpl,
  declareKindsOfWork as declareKindsOfWorkImpl,
  declareStake as declareStakeImpl,
  directory as directoryImpl,
  endorseAdministrator as endorseAdministratorImpl,
  enroll as enrollImpl,
  expungeWords as expungeWordsImpl,
  forkProject as forkProjectImpl,
  invitations as invitationsImpl,
  inviteMember as inviteMemberImpl,
  inviteThroughJoinLink as inviteThroughJoinLinkImpl,
  inviteThroughWebsite as inviteThroughWebsiteImpl,
  inviteToProject as inviteToProjectImpl,
  joinProject as joinProjectImpl,
  joinRequests as joinRequestsImpl,
  leaveAsOwner as leaveAsOwnerImpl,
  memberFacts as memberFactsImpl,
  memberPauses as memberPausesImpl,
  membersWithExpertise as membersWithExpertiseImpl,
  ownFacts as ownFactsImpl,
  ownSettings as ownSettingsImpl,
  participants as participantsImpl,
  projectHistory as projectHistoryImpl,
  projectMarks as projectMarksImpl,
  projectStanding as projectStandingImpl,
  proposeAdministrator as proposeAdministratorImpl,
  reactivateMember as reactivateMemberImpl,
  reactivateProject as reactivateProjectImpl,
  readInvitation as readInvitationImpl,
  recordHostingHolder as recordHostingHolderImpl,
  removeParticipant as removeParticipantImpl,
  requestToJoin as requestToJoinImpl,
  rescueProject as rescueProjectImpl,
  roster as rosterImpl,
  setCapabilities as setCapabilitiesImpl,
  setCounselMatter as setCounselMatterImpl,
  setJoinLink as setJoinLinkImpl,
  setOwnSettings as setOwnSettingsImpl,
  setPairingPublished as setPairingPublishedImpl,
  setProjectSight as setProjectSightImpl,
  stepDown as stepDownImpl,
  voteAdministratorRemoval as voteAdministratorRemovalImpl,
  voteOwnerRemoval as voteOwnerRemovalImpl,
  withdrawConfirmation as withdrawConfirmationImpl,
  withdrawInvitation as withdrawInvitationImpl,
  withdrawRequest as withdrawRequestImpl,
  withdrawWebsiteKey as withdrawWebsiteKeyImpl,
} from "./src/handles.ts";
import { registerStakeWatcher as registerStakeWatcherImpl, stakeReader as stakeReaderImpl } from "./src/marks.ts";
import { unconfirmedExpertiseReader as unconfirmedExpertiseReaderImpl } from "./src/members.ts";
import {
  ownerAdditionBallotsReader as ownerAdditionBallotsReaderImpl,
  ownerlessProjectsReader as ownerlessProjectsReaderImpl,
  ownerRemovalBallotsReader as ownerRemovalBallotsReaderImpl,
  requestsWaitingReader as requestsWaitingReaderImpl,
} from "./src/participation.ts";
import {
  registerConfidentialReader as registerConfidentialReaderImpl,
  registerPauseReader as registerPauseReaderImpl,
} from "./src/pauses.ts";
import {
  activeMemberReader as activeMemberReaderImpl,
  activeProjectReader as activeProjectReaderImpl,
  counselMatterReader as counselMatterReaderImpl,
  coverReader as coverReaderImpl,
  custodyReader as custodyReaderImpl,
  everyProjectReader as everyProjectReaderImpl,
  founderReader as founderReaderImpl,
  hiddenReader as hiddenReaderImpl,
  joinedReader as joinedReaderImpl,
  materialForAi as materialForAiImpl,
  memberContributesReader as memberContributesReaderImpl,
  ownMatterReader as ownMatterReaderImpl,
  positionReader as positionReaderImpl,
  projectFence as projectFenceImpl,
  projectLister as projectListerImpl,
  projectReader as projectReaderImpl,
} from "./src/readers.ts";
import {
  contributeReader as contributeReaderImpl,
  installClaim as installClaimImpl,
  registerDemandKinds as registerDemandKindsImpl,
  registerKeepAway as registerKeepAwayImpl,
  registerMemberSecrets as registerMemberSecretsImpl,
  startAuthority as startAuthorityImpl,
} from "./src/start.ts";
import {
  AUTHORITY_PACKAGE as AUTHORITY_PACKAGEImpl,
  AUTHORITY_READINGS as AUTHORITY_READINGSImpl,
  MEMBERS_EXPOSURE as MEMBERS_EXPOSUREImpl,
  PROJECT_ID as PROJECT_IDImpl,
} from "./src/tables.ts";
import { parseHandle as parseHandleImpl } from "./src/values.ts";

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

/** An invitation's id, as administrators list and withdraw invitations; never the link itself. */
export type InvitationId = Branded<string, "InvitationId">;

/** The secret a one-time invitation link carries. Given once, to the administrator who made it; never stored as given,
 *  never listed again. */
// canon:r78066 — An invitation is a one-time link, sent by the administrator's own channel
export type InvitationSecret = Branded<string, "InvitationSecret">;

/** The secret a website key or a join link carries. Given once, to the administrator who made it. */
export type IssuedKey = Branded<string, "IssuedKey">;

/** A cover: a distinguishing label an administrator gives, never a legal name. */
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
export type Cover = Branded<string, "Cover">;

/** A project's name, as its creator wrote it. */
export type ProjectName = Branded<string, "ProjectName">;

/** An expertise label, in the member's own words. */
export type ExpertiseLabel = Branded<string, "ExpertiseLabel">;

/** A reason or a comment an act carries, in the actor's own words: 1 to 2,000 characters (Unicode code points), which
 *  show something and hold no half of a surrogate pair. */
export type Remark = Branded<string, "Remark">;

/** A value given as a handle is not lower-case letters, digits and hyphens, two to forty-one of them, beginning with a
 *  letter or a digit. */
// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
export type HandleMalformed = "handle_malformed";
/** The handle is the one reserved for the founder. */
// canon:7xvwe8 — The id admin is reserved for the founder
export type HandleReserved = "handle_reserved";

/** Takes a value from outside and returns it as a member's handle, or refuses it. Whether it is free is not asked. */
// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
// canon:7xvwe8 — The id admin is reserved for the founder
export const parseHandle: (value: unknown) => Outcome<Actor, HandleMalformed | HandleReserved> = parseHandleImpl;

/** The name of what a member wrote beside an act (rule: words beside an act). It is opaque, and stands only with the
 *  project it was answered of. A later request has a name of its own: an old name never stands for newer words. */
export type WordsId = Branded<string, "WordsId">;
/** The words were expunged. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type WordsExpunged = "expunged";

// ---- capabilities, positions and sight settings ----

/** Create and revise working material. */
export type Contribute = "contribute";
/** Ratify; signing also needs a registered key. */
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
export type Publish = "publish";
/** Create projects. */
export type CreateProjects = "create_projects";
/** The roster, capabilities, key approval and member lifecycle; never project participation. */
export type Administer = "administer";

/** The four capabilities. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export type Capability = Contribute | Publish | CreateProjects | Administer;

/** A capability an administrator may grant or withhold: every one but administering, which only the administrators'
 *  addition gives. */
// canon:ghzhnq — An administrator holds every working capability, and nobody edits it
export type WorkingCapability = Contribute | Publish | CreateProjects;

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
/** The caller does not administer. */
export type NotAnAdministrator = "not_an_administrator";
/** The caller is not a member's own signed-in session; only a session holds capabilities. */
// canon:16bxxq — Capabilities gate a session, not a credential
export type NotASession = "not_a_session";
/** The caller does not hold the capability the act needs. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export type CapabilityMissing = "capability_missing";
/** No member holds the handle. */
export type MemberAbsent = "member_absent";
/** The member is deactivated. */
export type MemberInactive = "member_inactive";
/** The handle is held by a member already. */
// canon:a6c3f3 — A member chooses a handle, unique across the copy
export type HandleTaken = "handle_taken";
/** Too many attempts on the founder's claim, or from the same caller, were refused lately, so the password given was not
 *  judged and nothing was written. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
// canon:vb18n4 — A paused attempt is told only that signing in is paused, never when it ends, which count was full, or whether the handle exists
export type SignInPaused = "sign_in_paused";
/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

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

/** The members table, exposed read-only to the head-scope packages that depend on authority: each member's handle,
 *  whether they are active, and the instant of their latest deactivation (`deactivated_at`; `null` for a member never
 *  deactivated, and kept through a reactivation), and nothing else. It lets `kernel/credentials` check,
 *  inside its own ops and whatever the caller's class, that a member exists and is active, without a call that would
 *  tell the caller so, and refuse whatever it issued them before their latest deactivation. */
// canon:szpcqh — A member is never deleted
export const MEMBERS_EXPOSURE: Exposure<"member" | "active" | "deactivated_at"> = MEMBERS_EXPOSUREImpl;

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
 *  also holds every discoverable project; an assistant's credential sees at most one project, the one its run is over,
 *  and that only while the member it acts for has joined it and it is not kept from AI, and nothing limited to that
 *  project and to another that is; one whose run is over a question, one that has no run, and one minted for the team
 *  (acting for no member, its `actsFor` `null`) see no project, and so reach only the team-wide record that no project
 *  fences; none carries a skeleton or administers, whatever its member does; a caller with no credential sees no
 *  project; the scheduler's class sees every project, hidden ones included, with no skeleton, and does not administer;
 *  the operator's class sees every project, with no skeleton, and does not administer, its custodial acts being
 *  admitted by class. The skeleton list holds the projects the member is invited to and has not joined, and none
 *  already in the projects list. Every assistant is refused while the team is kept from AI, and while what is kept away
 *  has no reader or cannot be read. Sight is read from the record as it stands when the call starts. */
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

/** Takes authority's store handle, its ops hold, the clock and the randomness its issued secrets are drawn from,
 *  provides every op below, and returns the hold and the sight producer, or refuses as `provideOp` does. Called once,
 *  at startup. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startAuthority: (
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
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

/** Answers whether the call's caller holds the contribute capability: `true` exactly when the call is an active
 *  member's own signed-in session and the member holds it (an administrator holds it always); `false` for every other
 *  caller, an assistant's credential, the scheduler's and the operator's classes and a stranger among them, since only
 *  a session holds capabilities. Read from the record at every call, never kept, so a capability withdrawn or a member
 *  deactivated reads as not held from the next call on. Whether the caller has joined a project is `PositionReader`'s
 *  to answer: neither this nor the call's sight says it. The same shape as `substrate/money`'s `ContributeReader`, which authority does not import. */
// canon:16bxxq — Capabilities gate a session, not a credential
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type ContributeReader = (ctx: CallContext) => boolean;

/** Takes authority's hold, and returns the reader of the contribute capability that the composition root gives the
 *  packages that gate an act on it (`substrate/money`, `substrate/organisations`, `substrate/analysis`) at their
 *  start. */
// canon:16bxxq — Capabilities gate a session, not a credential
export const contributeReader: (root: AuthorityRoot) => ContributeReader = contributeReaderImpl;

/** Whether an active profile of the team's lists a lawful demand of a kind, as they stand at the moment asked; one the
 *  profiles differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = (kind: string) => boolean;

/** A reader of the kinds of lawful demand is already registered. */
export type DemandKindsRegistered = "demand_kinds_registered";

/** Takes authority's hold and the reader of the kinds of lawful demand, given by the composition root; or refuses a
 *  second. Until it is registered no kind is listed, and `expungeWords` refuses that ground. */
export const registerDemandKinds: (
  root: AuthorityRoot,
  reader: DemandKindReader,
) => Outcome<true, DemandKindsRegistered> = registerDemandKindsImpl;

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

/** Who keeps custody of the copy: the active administrators in order of handle, and the founder, or `null` before the
 *  claim and while the founder is deactivated. The founder may administer no longer. */
export type Custody = { readonly administrators: readonly Actor[]; readonly founder: Actor | null };

/** Answers who keeps custody now, for a package that addresses an item to them or acts for no session. */
export type CustodyReader = () => Custody;

/** Takes authority's hold, and returns the reader of who administers and who the founder is. */
export const custodyReader: (root: AuthorityRoot) => CustodyReader = custodyReaderImpl;

/** Answers whether the call is the founder's own signed-in session, the founder being active; `false` for every other
 *  caller, an assistant acting for the founder and the operator's class among them. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export type FounderReader = (ctx: CallContext) => boolean;

/** Takes authority's hold, and returns the reader of whether the caller is the founder. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export const founderReader: (root: AuthorityRoot) => FounderReader = founderReaderImpl;

/** Answers whether a project's material is to be treated as a counsel matter's: `false` only for a project that is held
 *  and is not marked as one, so an id that names no project answers `true`. It asks no caller and judges no sight:
 *  whoever holds it withholds by the answer, and never tells it to a caller who cannot see the project. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselMatterReader = (project: Id<string>) => boolean;

/** Takes authority's hold, and returns the reader of a project's counsel mark. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const counselMatterReader: (root: AuthorityRoot) => CounselMatterReader = counselMatterReaderImpl;

/** Answers whether a member is active now: `false` for one deactivated and for a handle no member holds. It asks no
 *  caller, so that work with no session behind it, such as a fetch for a watch, can ask before it acts for a member. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type ActiveMemberReader = (member: Actor) => boolean;

/** Takes authority's hold, and returns the reader of whether a member is active. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const activeMemberReader: (root: AuthorityRoot) => ActiveMemberReader = activeMemberReaderImpl;

/** Answers the cover an administrator gave a member, or `null` for a handle no member holds. It asks no caller and
 *  judges nothing: whoever holds it shows a cover only where the member let it stand for them, and never beside their
 *  handle. */
// canon:0mywrp — Only administrators see cover and handle together
export type CoverReader = (member: Actor) => Cover | null;

/** Takes authority's hold, and returns the reader of members' covers, for the packages that show one in a member's place:
 *  a tie the member disclosed under it (`substrate/organisations`), or the name on a file they save
 *  (`slice/case-drafts`). */
export const coverReader: (root: AuthorityRoot) => CoverReader = coverReaderImpl;

/** Answers whether a member is active and holds the contribute capability now, an administrator holding it always:
 *  `false` for one deactivated and for a handle no member holds. It asks no caller, so that work done for a member
 *  under another credential, such as an assistant's fetch with a login of the team's, can ask whether that member may
 *  have it done. It gives the credential no capability: whether the call's own caller holds contribute is
 *  `ContributeReader`'s to answer. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
// canon:ghzhnq — An administrator holds every working capability, and nobody edits it
export type MemberContributesReader = (member: Actor) => boolean;

/** Takes authority's hold, and returns the reader of whether a member holds contribute. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export const memberContributesReader: (root: AuthorityRoot) => MemberContributesReader = memberContributesReaderImpl;

/** Answers whether an active member has joined a project, or owns it: `false` for one only invited, for one who takes no
 *  part, administrators included, for a member deactivated, and where the project or the member does not exist. It asks
 *  no caller and judges no sight: whoever holds it uses the answer to check work that goes on for a member with no
 *  session of theirs, and tells it to nobody. For the caller's own position ask `PositionReader`. */
// canon:xchknf — A member's position in a project
export type JoinedReader = (project: Id<string>, member: Actor) => boolean;

/** Takes authority's hold, and returns the reader of whether a member has joined a project. */
// canon:xchknf — A member's position in a project
export const joinedReader: (root: AuthorityRoot) => JoinedReader = joinedReaderImpl;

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

// ---- what pauses when a member is deactivated ----

/** A watch: what a member follows, a policy whose text their act brought in, an address they watch, or a named request
 *  of theirs. */
export type WatchPause = "watch";
/** A sweep a member stands behind. */
export type SweepPause = "sweep";

/** The two kinds of standing intent that fetch in a member's name, and pause when that member leaves. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type PauseKind = WatchPause | SweepPause;

/** One thing a member stands behind: its id, and the project it is for, or `null` when it is for none. */
export type StoodBehind = { readonly ref: Id<string>; readonly project: Id<string> | null };

/** Takes a member, and answers everything of one kind that would pause were they deactivated now, or `null` when it
 *  cannot be read; a rejection reads as `null`. It judges no sight: authority withholds what the caller may not see. */
export type PauseReader = (member: Actor) => Promise<readonly StoodBehind[] | null>;

/** A reader of that kind is already registered. */
export type PauseReaderRegistered = "pause_reader_registered";

/** Takes authority's hold, a kind and its reader, and registers it; there is one of each kind, filled by the package
 *  that keeps it. Until both are registered, and the reader of what a member holds in confidence
 *  (`registerConfidentialReader`), nobody is deactivated: `memberPauses` and `deactivateMember` refuse with
 *  `pauses_unready`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const registerPauseReader: (
  root: AuthorityRoot,
  kind: PauseKind,
  reader: PauseReader,
) => Outcome<true, PauseReaderRegistered> = registerPauseReaderImpl;

/** Takes a member, and answers how many pieces of confidential material that member holds now, those that they alone
 *  can open to the team, or `null` when it cannot be read; a rejection reads as `null`. It says nothing of what they
 *  are. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type ConfidentialReader = (member: Actor) => Promise<number | null>;

/** A reader of confidential material held is already registered. */
export type ConfidentialReaderRegistered = "confidential_reader_registered";

/** Takes authority's hold and the reader of what a member holds in confidence, and registers it; there is one, filled
 *  by the package that keeps such material. Until it is, nobody is deactivated (`registerPauseReader`). */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const registerConfidentialReader: (
  root: AuthorityRoot,
  reader: ConfidentialReader,
) => Outcome<true, ConfidentialReaderRegistered> = registerConfidentialReaderImpl;

/** A reader of what a deactivation pauses, or of what a member holds in confidence, is not registered yet; nothing was
 *  written. */
export type PausesUnready = "pauses_unready";

/** What the caller was shown of a member's pauses, as an opaque value to give back with the deactivation. */
export type PausesSeen = Branded<string, "PausesSeen">;

/** One watch or sweep that will pause. */
export type WillPause = {
  readonly kind: PauseKind;
  readonly ref: Id<string>;
  readonly project: Id<string> | null;
};

/** What a member's deactivation pauses, as the caller may see it: each watch and sweep for no project, or for one in
 *  the caller's sight; whether any is withheld, being for a project outside it, with no count and no project named; the
 *  kinds that could not be read; how many pieces of confidential material the member holds, which nobody can open once
 *  they have left unless they hand them on first, as a count alone whichever projects they are limited to, `null` when
 *  it could not be read; and the value to give back. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
// canon:m3nb22 — A count is a disclosure
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type MemberPauses = {
  readonly items: readonly WillPause[];
  readonly withheld: boolean;
  readonly unread: readonly PauseKind[];
  readonly confidential: number | null;
  readonly seen: PausesSeen;
};

/** The password given is shorter than the least length kept. */
export type PasswordWeak = "password_weak";

/** A claim of the copy under way, counted already as a refused attempt. `accepted` is called once the claim is made and
 *  committed, and `unjudged` where the one-time password was right and something else refused the claim: each takes the
 *  count back. Neither is called for a wrong one-time password, which stays counted. Not for use inside a
 *  transaction. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
export type ClaimAttempt = { readonly accepted: () => void; readonly unjudged: () => void };

/** What enrollment and the claim ask of the package that holds passwords: `keep` takes a handle about to become a
 *  member's and the password as presented, and keeps it for that handle, replacing any kept for a handle no member
 *  holds, or refuses a weak password; `claiming` takes the context of a founder's claim before its one-time password is
 *  judged, and counts it with the refused attempts to sign in, from the same caller and on the claim, which counts as an
 *  account of its own; or refuses it while those are paused. Neither is called inside a transaction. Authority never
 *  holds a password. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
export type MemberSecrets = {
  readonly keep: (member: Actor, presented: unknown) => Promise<Outcome<true, PasswordWeak>>;
  readonly claiming: (ctx: CallContext) => Outcome<ClaimAttempt, SignInPaused>;
};

/** A seam of member secrets is already registered. */
export type SecretsRegistered = "secrets_registered";

/** Takes authority's hold and the seam of member secrets, and registers it; there is one. Until it is registered,
 *  every op that keeps a password refuses with `secrets_unready`. */
export const registerMemberSecrets: (root: AuthorityRoot, secrets: MemberSecrets) => Outcome<true, SecretsRegistered> =
  registerMemberSecretsImpl;

/** The seam of member secrets is not registered yet; nothing was written. */
export type SecretsUnready = "secrets_unready";

/** What an item about access given says: who was invited, by an administrator or by the operator; who was brought back;
 *  whose capabilities were set; that the join link was opened, or a website key created; and what to do where it wasn't
 *  meant. */
export type AccessItemCode =
  | "member_invited"
  | "member_invited_by_operator"
  | "member_brought_back"
  | "capabilities_set"
  | "join_link_opened"
  | "website_key_created"
  | "if_not_meant";
/** The kinds of item authority puts before members. */
export type AccessItemKinds = readonly [ItemKind<AccessItemCode>];

/** The kinds of item authority puts before members, for the composition root to bind to the catalog: one, a Noticed item
 *  to the administrators, seen by them alone, for each act that gave someone access. Its values are `by`, who did it, and
 *  `who`, the member or the cover of who was invited. It is told for 30 days, offers the act that takes the access back
 *  where that is still open, and is worked out when it is read. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const ACCESS_ITEMS: AccessItemKinds = ACCESS_ITEMSImpl;

/** Takes authority's hold and its hold on the catalog of items, bound with `ACCESS_ITEMS`, and registers the producer
 *  that raises them; or refuses as `registerItemProducer` does. Called by the composition root, at startup. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const registerAccessItems: (
  root: AuthorityRoot,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageName }
> = registerAccessItemsImpl;

/** The founder's claim is already spent, or the team has its founder already, as in a copy put back, where none is
 *  claimed; a lost one-time password is replaced only while the claim is unspent. */
export type ClaimSpent = "claim_spent";
/** The one-time password given is empty. */
export type ClaimSecretEmpty = "claim_secret_empty";

/** Authority's install act: takes its hold and the one-time password the installer shows, as presented, and keeps only
 *  its digest, replacing an earlier one-time password while the claim is unspent. Called by the composition root at
 *  install, and again by whoever holds the hosting account to replace a lost one. */
// canon:ghdev7 — The founder claims it with the one-time password and chooses their own password
export const installClaim: (root: AuthorityRoot, oneTime: unknown) => Outcome<true, ClaimSpent | ClaimSecretEmpty> =
  installClaimImpl;

// ---- what a member is, as a caller is shown it ----

/** A confirmation of expertise: who confirmed and when, and, once withdrawn, who withdrew and when. */
// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
export type Confirmation = {
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawnBy: Actor | null;
  readonly withdrawnAt: Instant | null;
};

/** One expertise a member declared, and its confirmations. */
// canon:87rkyy — Expertise is declared by the member and confirmed by an administrator
export type Expertise = { readonly label: ExpertiseLabel; readonly confirmations: readonly Confirmation[] };

/** A member as a caller may see them: the handle, whether active, whether an administrator or the founder, the
 *  capabilities held, and expertise; the cover only to an administrator, or where the member's pairing is published. */
// canon:t9bwdt — The record shows handles
// canon:0mywrp — Only administrators see cover and handle together
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export type MemberFacts = {
  readonly member: Actor;
  readonly active: boolean;
  readonly administrator: boolean;
  readonly founder: boolean;
  readonly capabilities: readonly Capability[];
  readonly expertise: readonly Expertise[];
  readonly cover: Cover | null;
};

// ---- members: enrollment and the claim ----

/** An invitation made: its id, and the one-time secret its link carries, answered this once. */
export type InvitationMade = { readonly invitation: InvitationId; readonly secret: InvitationSecret };

/** The invitation is used, withdrawn, lapsed or never was; the answer reveals which of none. */
// canon:f726xp — A used or leaked invitation link reveals nothing
export type InvitationUnusable = "invitation_unusable";

/** Takes a cover and the working capabilities, and makes a one-time invitation for an ordinary member, answering its
 *  secret once. Admitted to an administrator's session and to the operator's class, whose invitation is recorded as
 *  the operator's. It asks for the password, and tells every administrator (rule: giving access). */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:x29w33 — A cover is required and assigned at invitation
// canon:nymgbb — An administrator sets capabilities at invitation and may change them
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const inviteMember: Op<
  { readonly cover: Cover; readonly capabilities: readonly WorkingCapability[] },
  InvitationMade,
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = inviteMemberImpl;

/** No invitation of that id is open. */
export type InvitationAbsent = "invitation_absent";

/** Takes an open invitation's id and withdraws it; its link then resolves to nothing. Admitted to an administrator's
 *  session. */
export const withdrawInvitation: Op<
  { readonly invitation: InvitationId },
  { readonly invitation: InvitationId },
  ArgumentsMalformed | NotASession | NotAnAdministrator | InvitationAbsent,
  "authored"
> = withdrawInvitationImpl;

/** An invitation as administrators list it, never with its secret: its id, the cover, how it came and who made it, the
 *  capabilities it carries and whether it makes an administrator, when it was made and lapses, its state, and the
 *  member who used it. */
// canon:dbway1 — Joins by website or link are listed for the administrators
export type InvitationEntry = {
  readonly invitation: InvitationId;
  readonly cover: Cover;
  readonly through: "invitation" | "website" | "join_link";
  readonly invitedBy: Actor;
  readonly capabilities: readonly WorkingCapability[];
  readonly administrator: boolean;
  readonly madeAt: Instant;
  readonly expiresAt: Instant;
  readonly state: "open" | "used" | "withdrawn" | "lapsed";
  readonly member: Actor | null;
};

/** Takes nothing, and answers every invitation made, oldest first; an open one can be withdrawn by its id. Admitted to
 *  an administrator's session. */
// canon:dbway1 — Joins by website or link are listed for the administrators
// canon:xegkes — A website invitation expires after seven days and can be withdrawn
export const invitations: Op<
  Record<never, never>,
  readonly InvitationEntry[],
  NotASession | NotAnAdministrator,
  "look"
> = invitationsImpl;

/** What a live invitation offers whoever holds its link: the capabilities they would have as a member, every working one
 *  where it makes an administrator, whether it does, and when it lapses. It names nobody: neither who invited, nor the
 *  cover the invitee was given, nor any member. */
// canon:f726xp — A used or leaked invitation link reveals nothing
export type InvitationOffer = {
  readonly capabilities: readonly WorkingCapability[];
  readonly administrator: boolean;
  readonly expiresAt: Instant;
};

/** Takes an invitation's secret, and answers what a live invitation offers; one used, withdrawn, lapsed or never made is
 *  refused alike. Reading it changes nothing and is not recorded: the invitation stays open, and `enroll` judges it
 *  again. Admitted to a caller with no credential. */
// canon:cvq9k8 — Your invitation
// canon:f726xp — A used or leaked invitation link reveals nothing
export const readInvitation: Op<{ readonly invitation: unknown }, InvitationOffer, InvitationUnusable, "look"> =
  readInvitationImpl;

/** The handle can be used. */
export type HandleFree = "free";
/** The handle is held. */
export type HandleHeld = "taken";

/** Whether a handle can be used, and, when it is taken, free handles close to it; never who holds it. */
// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
export type HandleCheck = { readonly handle: HandleFree | HandleHeld; readonly suggestions: readonly Actor[] };

/** Takes a live invitation's secret and a handle as typed, and answers whether the handle is free or taken, with
 *  suggestions when taken; or refuses a malformed handle, or any invitation that is not live. Admitted to a caller
 *  with no credential. */
// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
export const checkHandle: Op<
  { readonly invitation: unknown; readonly handle: unknown },
  HandleCheck,
  InvitationUnusable | HandleMalformed | HandleReserved,
  "look"
> = checkHandleImpl;

/** Takes an invitation's secret, the handle and the password the invitee chooses; makes them a member with the cover
 *  and capabilities the invitation carries, has the password kept, and spends the invitation; and answers the new
 *  member's handle. A password the seam refuses is refused with its code, and nothing is written. While the seam keeps
 *  the password the handle is held, and another enrollment or the claim choosing it is refused as taken. Admitted to a
 *  caller with no credential. */
// canon:6ztvcj — At enrollment the member chooses a handle and a password
// canon:n7b2zp — Every change to a member's status records its actor
export const enroll: Op<
  { readonly invitation: unknown; readonly handle: unknown; readonly password: unknown },
  { readonly member: Actor },
  InvitationUnusable | HandleMalformed | HandleReserved | HandleTaken | SecretsUnready | PasswordWeak,
  "authored"
> = enrollImpl;

/** The one-time password does not match, or the claim is spent, or the team has its founder already, as in a copy put
 *  back; the answer says none of these. */
export type ClaimUnusable = "claim_unusable";

/** Takes the one-time password, the founder's handle and password; makes the founder the first member and its first
 *  administrator, has the password kept, and spends the claim. The founder may choose `admin`, the handle reserved
 *  for them. A wrong one-time password counts among the refused attempts to sign in, and too many pause the claim.
 *  Admitted to a caller with no credential. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
// canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
// canon:hd52ne — One administrator is enough
// canon:7xvwe8 — The id admin is reserved for the founder
export const claim: Op<
  { readonly oneTime: unknown; readonly handle: unknown; readonly password: unknown },
  { readonly member: Actor },
  ClaimUnusable | HandleMalformed | HandleTaken | SecretsUnready | PasswordWeak | SignInPaused,
  "authored"
> = claimImpl;

// ---- members: capabilities, status and expertise ----

/** The member is an administrator, whose capabilities nobody edits. */
// canon:ghzhnq — An administrator holds every working capability, and nobody edits it
export type CapabilitiesFixed = "capabilities_fixed";

/** Takes a member and the working capabilities they are to hold, and sets them. Admitted to an administrator's
 *  session; the operator's class is refused, by name. It asks for the password, and tells every administrator (rule:
 *  giving access). */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:ecaq42 — No operator bearer token delivers an authored act
// canon:nymgbb — An administrator sets capabilities at invitation and may change them
export const setCapabilities: Op<
  { readonly member: Actor; readonly capabilities: readonly WorkingCapability[] },
  { readonly member: Actor; readonly capabilities: readonly WorkingCapability[] },
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent | CapabilitiesFixed,
  "authored"
> = setCapabilitiesImpl;

/** The member is an administrator; deactivating one takes the removal vote. */
// canon:gxq6jx — Deactivating an administrator needs the removal vote
export type AdministratorNeedsVote = "administrator_needs_vote";
/** The member is already in the status asked for. */
export type StatusUnchanged = "status_unchanged";

/** Takes a member, and answers what their deactivation would pause now, and how much they hold in confidence. Admitted
 *  to an administrator's session and to the operator's class. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const memberPauses: Op<
  { readonly member: Actor },
  MemberPauses,
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent | PausesUnready,
  "look"
> = memberPausesImpl;

/** Something pauses, is withheld or could not be read, or the member holds something in confidence, and the value given
 *  is not that of what `memberPauses` answers the caller now: none was given, or what pauses has changed since. Nothing
 *  was written. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type PausesUnseen = "pauses_unseen";

/** Takes a member, an optional reason and the value `memberPauses` answered, which may be left out when nothing pauses
 *  and the member holds nothing in confidence; deactivates the member: access ends, history stays; and answers what
 *  pauses with it. What pauses is read twice, and a change between the readings refuses; what begins only while the
 *  second is read pauses all the same, and may be missing from the answer, since the packages that keep it answer from
 *  outside the write. What could not be read does not keep the member in, once the caller has been shown that it could
 *  not; nor does what they hold in confidence, once its count was shown. Admitted to an administrator's session and to
 *  the operator's class, whose deactivation is recorded as the operator's; an administrator is refused to both, taking
 *  the removal vote, which the operator's class does not reach. */
// canon:szpcqh — A member is never deleted
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:n7b2zp — Every change to a member's status records its actor
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const deactivateMember: Op<
  { readonly member: Actor; readonly reason: Remark | null; readonly seen?: PausesSeen | null },
  { readonly member: Actor; readonly pauses: MemberPauses },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | MemberAbsent
  | AdministratorNeedsVote
  | StatusUnchanged
  | PausesUnready
  | PausesUnseen,
  "authored"
> = deactivateMemberImpl;

/** Takes a member and reactivates them as an ordinary member: the same person, handle and history. Admitted to an
 *  administrator's session. It asks for the password, and tells every administrator (rule: giving access). */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:szpcqh — A member is never deleted
// canon:gxq6jx — Deactivating an administrator needs the removal vote
export const reactivateMember: Op<
  { readonly member: Actor },
  { readonly member: Actor },
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent | StatusUnchanged,
  "authored"
> = reactivateMemberImpl;

/** The caller already declared that expertise. */
export type ExpertiseDeclared = "expertise_declared";
/** The member declared no such expertise, or it holds no confirmation to withdraw. */
export type ExpertiseAbsent = "expertise_absent";
/** The administrator already confirmed it, and has not withdrawn. */
export type ExpertiseConfirmed = "expertise_confirmed";

/** Takes an expertise label and declares it as the caller's own. Admitted to a member's session.
 *  Rung: terminal: others see it from then on, and no act takes a label back. */
// canon:3praea — A member writes the label, an administrator the confirmation
export const declareExpertise: Op<
  { readonly label: ExpertiseLabel },
  Expertise,
  ArgumentsMalformed | NotASession | ExpertiseDeclared,
  "authored"
> = declareExpertiseImpl;

/** Takes a member and one of their declared labels, and confirms it; confirmation gates nothing. Admitted to an
 *  administrator's session. Rung: reversible: `withdrawConfirmation` takes it back. */
// canon:3praea — A member writes the label, an administrator the confirmation
// canon:cr8wwr — Confirmation of expertise gates nothing
export const confirmExpertise: Op<
  { readonly member: Actor; readonly label: ExpertiseLabel },
  Expertise,
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent | ExpertiseAbsent | ExpertiseConfirmed,
  "authored"
> = confirmExpertiseImpl;

/** Takes a member and a confirmed label, and adds the withdrawal of the caller's confirmation, keeping the original
 *  readable. Admitted to an administrator's session. Rung: reversible: the label is confirmed again. */
// canon:m4mjfe — Withdrawing a confirmation adds an entry; the original stays readable
export const withdrawConfirmation: Op<
  { readonly member: Actor; readonly label: ExpertiseLabel },
  Expertise,
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent | ExpertiseAbsent,
  "authored"
> = withdrawConfirmationImpl;

/** Takes an expertise label, and answers the active members who declared it, whether confirmed or not: those a check
 *  asked for by that expertise reaches, before the asking package narrows them to who can see what is to be checked.
 *  Admitted to a member's session. */
// canon:v1cqjq — A project owner may ask for a check by naming an expertise
export const membersWithExpertise: Op<
  { readonly label: ExpertiseLabel },
  readonly Actor[],
  ArgumentsMalformed | NotASession,
  "look"
> = membersWithExpertiseImpl;

/** An expertise a member declared that no administrator ever confirmed: whose, the label as they wrote it, and when they
 *  declared it. */
// canon:87rkyy — Expertise is declared by the member and confirmed by an administrator
export type ExpertiseUnconfirmed = {
  readonly member: Actor;
  readonly label: ExpertiseLabel;
  readonly at: Instant;
};

/** Answers an administrator every expertise an active member declared that no administrator ever confirmed, their own
 *  among them, the longest declared first; and any other member none. One whose confirmation was withdrawn is left out,
 *  since an administrator has judged it: `memberFacts` gives its history (rule: what waits). */
// canon:3praea — A member writes the label, an administrator the confirmation
// canon:cr8wwr — Confirmation of expertise gates nothing
export type UnconfirmedExpertiseReader = (ctx: CallContext) => readonly ExpertiseUnconfirmed[];

/** Takes authority's hold, and returns the reader of the expertise nobody confirmed. */
export const unconfirmedExpertiseReader: (root: AuthorityRoot) => UnconfirmedExpertiseReader =
  unconfirmedExpertiseReaderImpl;

/** The caller is neither the member nor an administrator. */
export type NotYours = "not_yours";

/** Takes a member and whether their cover-handle pairing is published, and records it as the caller's choice: the
 *  member's own or an administrator's. Where the two differ, the member's governs. Admitted to a member's session. */
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export const setPairingPublished: Op<
  { readonly member: Actor; readonly published: boolean },
  { readonly member: Actor; readonly published: boolean },
  ArgumentsMalformed | NotASession | MemberAbsent | NotYours,
  "authored"
> = setPairingPublishedImpl;

/** Takes the answer to who holds the hosting account, in the caller's words, and records it. Admitted to an
 *  administrator's session. */
// canon:yxpsw8 — Setup asks who holds the hosting account and records it
export const recordHostingHolder: Op<
  { readonly holder: Remark },
  { readonly holder: Remark },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = recordHostingHolderImpl;

// ---- administrators ----

/** The candidate is already an administrator. */
export type AlreadyAdministrator = "already_administrator";
/** The caller already endorsed this candidate, and another administrator must still endorse. */
// canon:t7ttpj — An administrator's proposal is their endorsement
export type AlreadyEndorsed = "already_endorsed";

/** An existing member to make an administrator. */
export type MemberCandidate = { readonly member: Actor };
/** A person not yet a member, to be invited as an administrator once every endorsement is in. */
export type InviteeCandidate = { readonly cover: Cover };

/** An addition's standing: the administrators who must still endorse, and, once none must, the member made an
 *  administrator or the invitation that issued. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type AdditionStanding = {
  readonly outstanding: readonly Actor[];
  readonly added: Actor | null;
  readonly invitation: InvitationMade | null;
};

/** Takes a candidate (a member, or a cover for a new invitee); records the caller's
 *  endorsement, a proposal being its proposer's; and, once every existing administrator has endorsed (the first
 *  administrator's addition of a second needing only theirs), makes the member an administrator or issues the
 *  invitation. Only the endorsements of administrators as they stand count; one who endorsed already carries an
 *  addition nobody must still endorse by endorsing again. The voter is the session's member. Admitted to an
 *  administrator's session, whose password it asks for; the operator's class is refused, by name. */
// canon:ecaq42 — No operator bearer token delivers an authored act
// canon:xr00fe — A later administrator needs the endorsement of every existing one
// canon:t7ttpj — An administrator's proposal is their endorsement
// canon:2jsg1h — The system names the voter from the session
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const endorseAdministrator: Op<
  { readonly candidate: MemberCandidate | InviteeCandidate },
  AdditionStanding,
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | MemberAbsent
  | MemberInactive
  | AlreadyAdministrator
  | AlreadyEndorsed,
  "authored"
> = endorseAdministratorImpl;

/** Takes a candidate (a member, or a cover for a new invitee), and records the operator's proposal of them as an
 *  administrator. The proposal carries no endorsement: the addition waits for every existing administrator's, given
 *  through `endorseAdministrator`, which the operator's class does not reach. Admitted to the operator's class alone,
 *  and recorded as the operator's. */
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
// canon:ecaq42 — No operator bearer token delivers an authored act
// canon:xr00fe — A later administrator needs the endorsement of every existing one
export const proposeAdministrator: Op<
  { readonly candidate: MemberCandidate | InviteeCandidate },
  AdditionStanding,
  ArgumentsMalformed | MemberAbsent | MemberInactive | AlreadyAdministrator,
  "authored"
> = proposeAdministratorImpl;

/** The member is not an administrator. */
export type NotAdministrator = "not_administrator";
/** The caller is the target of the removal, and the target does not vote on it here. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:bwh1tx — Removing an owner takes a majority of all owners
export type TargetCannotVote = "target_cannot_vote";
/** The caller already voted on this removal, and it hasn't the votes it needs yet. */
export type AlreadyVoted = "already_voted";

/** A removal's standing: the votes cast, the majority of all administrators needed (the target counted, ties not
 *  removing), and whether the target was removed. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removal is impossible
export type RemovalStanding = {
  readonly votes: number;
  readonly needed: number;
  readonly removed: boolean;
};

/** Takes the administrator to remove and a reason; records the caller's vote, and removes the
 *  target once a majority of all administrators has voted, counting only the votes of administrators as they stand,
 *  recording the deciders and the reason. One who voted already carries a removal that has its majority by voting
 *  again; the reason given then is recorded only where no voter's earlier one is still held. Admitted to an
 *  administrator's session, whose password it asks for; the operator's class is refused, by name. */
// canon:ecaq42 — No operator bearer token delivers an authored act
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:xnd1m9 — A removal is recorded with the deciders and a reason
// canon:2jsg1h — The system names the voter from the session
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const voteAdministratorRemoval: Op<
  { readonly member: Actor; readonly reason: Remark },
  RemovalStanding,
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | MemberAbsent
  | NotAdministrator
  | TargetCannotVote
  | AlreadyVoted,
  "authored"
> = voteAdministratorRemovalImpl;

/** The caller is the last administrator. */
// canon:2yqzb2 — Only the last administrator may not step down
export type LastAdministrator = "last_administrator";

/** Takes nothing, and steps the caller down from administering; they stay a member. Admitted to an administrator's
 *  session. It asks for the caller's password. */
// canon:2yqzb2 — Only the last administrator may not step down
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const stepDown: Op<
  Record<never, never>,
  { readonly member: Actor },
  ArgumentsMalformed | NotASession | NotAnAdministrator | LastAdministrator,
  "authored"
> = stepDownImpl;

/** How an open ballot stands now: who has acted, of those whose act still counts, and who is awaited, each in order of
 *  handle; how many must have acted for it to carry; and how many have acted or can act now. One who is deactivated
 *  can't act: they are never awaited, and are eligible only where they acted before, though `needed` is worked out
 *  from every owner of a project, active or not. Fewer eligible than needed means that it cannot carry as things
 *  stand. Where as many have acted as are needed, it has not carried only because somebody it waited for no longer
 *  takes part: everyone who can act now is then awaited, and it carries once any one of them does the same act, one
 *  who has acted already included. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type BallotTally = {
  readonly acted: readonly Actor[];
  readonly awaited: readonly Actor[];
  readonly needed: number;
  readonly eligible: number;
};

/** A candidate proposed as an administrator, whom not every administrator has endorsed: who proposed them, an
 *  administrator or the operator, and when. `endorseAdministrator` acts on it. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
export type AdministratorProposed = {
  readonly kind: "administrator_proposed";
  readonly candidate: MemberCandidate | InviteeCandidate;
  readonly by: Actor;
  readonly at: Instant;
  readonly tally: BallotTally;
};

/** A vote under way to remove an administrator, who is not among those who may act: whose vote is the first that
 *  counts, and when it was cast. `voteAdministratorRemoval` acts on it. Of the voters' reasons it says nothing. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removal is impossible
export type AdministratorRemoval = {
  readonly kind: "administrator_removal";
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly tally: BallotTally;
};

/** An open ballot on who administers the team. */
export type AdministratorBallot = AdministratorProposed | AdministratorRemoval;

/** Takes nothing, and answers every open ballot on who administers the team, the oldest first, to every administrator
 *  alike, whoever faces a removal included. A member proposed and since deactivated is left out until they are active
 *  again, since nobody can endorse them meanwhile. Admitted to an administrator's session. */
// canon:3k91tn — Members
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export const administratorBallots: Op<
  Record<never, never>,
  readonly AdministratorBallot[],
  NotASession | NotAnAdministrator,
  "look"
> = administratorBallotsImpl;

/** Answers an administrator what `administratorBallots` does, and any other member none (rule: what waits). A ballot
 *  waits for the caller where its tally's `awaited` names them. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type AdministratorBallotsReader = (ctx: CallContext) => readonly AdministratorBallot[];

/** Takes authority's hold, and returns the reader of the open ballots on who administers the team. */
export const administratorBallotsReader: (root: AuthorityRoot) => AdministratorBallotsReader =
  administratorBallotsReaderImpl;

// ---- the website key and the join link ----

/** The daily cap given is not a positive whole number. */
export type CapMalformed = "cap_malformed";
/** The term given is not a positive whole number of days. */
export type TermMalformed = "term_malformed";

/** Takes the working capabilities its invitations carry, a daily cap, and the days an invitation it issues stays
 *  usable (`null` for seven); creates a website key, replacing any live one, and answers its secret once; it invites
 *  ordinary members only, and an unused invitation it issued can be withdrawn as any other. Admitted to an
 *  administrator's session. It asks for the password, and tells every administrator (rule: giving access). */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:waw3dw — An administrator may create a website key
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
// canon:xegkes — A website invitation expires after seven days and can be withdrawn
export const createWebsiteKey: Op<
  {
    readonly capabilities: readonly WorkingCapability[];
    readonly dailyCap: number;
    readonly invitationDays: number | null;
  },
  { readonly key: IssuedKey },
  ArgumentsMalformed | NotASession | NotAnAdministrator | CapMalformed | TermMalformed,
  "authored"
> = createWebsiteKeyImpl;

/** Takes nothing, and withdraws the live website key, answering whether one was live; the invitations it made stand.
 *  Admitted to an administrator's session. */
// canon:waw3dw — An administrator may create a website key
export const withdrawWebsiteKey: Op<
  Record<never, never>,
  { readonly withdrawn: boolean },
  NotASession | NotAnAdministrator,
  "authored"
> = withdrawWebsiteKeyImpl;

/** Takes whether the one reusable join link is on, and, when on, its capabilities and daily cap; switches it off, or
 *  on with a new secret replacing any earlier, answered once. Admitted to an administrator's session. Switching it on
 *  asks for the password, and tells every administrator (rule: giving access); switching it off does neither. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:je0x6v — An administrator may enable one reusable join link
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
export const setJoinLink: Op<
  | { readonly on: false }
  | { readonly on: true; readonly capabilities: readonly WorkingCapability[]; readonly dailyCap: number },
  { readonly link: IssuedKey | null },
  ArgumentsMalformed | NotASession | NotAnAdministrator | CapMalformed,
  "authored"
> = setJoinLinkImpl;

/** The key or link presented is not one held live: never issued, replaced, withdrawn or switched off, or not a key;
 *  the answer is the same for each. */
export type IssuedKeyUnusable = "issued_key_unusable";
/** The key or link has made its daily cap of invitations in the last 24 hours; nothing was written. */
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
export type DailyCapReached = "daily_cap_reached";

/** Takes a website key's secret and the cover of the one person the team's website asks for; checks that the key is
 *  held live and under its daily cap, and makes a one-time invitation for an ordinary member with the capabilities and
 *  the term the key carries, answering its secret once. The invitation is recorded as made through the website, by the
 *  administrator who created the key. Admitted to a caller with no credential: the key is checked here, as an argument,
 *  not resolved to a class. */
// canon:waw3dw — An administrator may create a website key
// canon:bc22ad — Using the website key or the join link is a member-side act
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
// canon:xegkes — A website invitation expires after seven days and can be withdrawn
// canon:dbway1 — Joins by website or link are listed for the administrators
export const inviteThroughWebsite: Op<
  { readonly key: unknown; readonly cover: unknown },
  InvitationMade,
  ArgumentsMalformed | IssuedKeyUnusable | DailyCapReached,
  "authored"
> = inviteThroughWebsiteImpl;

/** Takes the join link's secret and the cover the person following it chose; checks that the link is on and under its
 *  daily cap, and makes a one-time invitation for an ordinary member with the capabilities the link carries, lapsing as
 *  one an administrator makes does, and answers its secret once. The invitation is recorded as made through the join
 *  link, by the administrator who switched the link on. Admitted to a caller with no credential: the link is checked
 *  here, as an argument, not resolved to a class. */
// canon:je0x6v — An administrator may enable one reusable join link
// canon:bc22ad — Using the website key or the join link is a member-side act
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
// canon:dbway1 — Joins by website or link are listed for the administrators
export const inviteThroughJoinLink: Op<
  { readonly link: unknown; readonly cover: unknown },
  InvitationMade,
  ArgumentsMalformed | IssuedKeyUnusable | DailyCapReached,
  "authored"
> = inviteThroughJoinLinkImpl;

// ---- reading members ----

/** Takes a member, and answers what the caller may see of them. Admitted to a member's session. */
// canon:0mywrp — Only administrators see cover and handle together
export const memberFacts: Op<
  { readonly member: Actor },
  MemberFacts,
  ArgumentsMalformed | NotASession | MemberAbsent,
  "look"
> = memberFactsImpl;

/** Takes nothing, and answers the caller's own facts: what the interface offers a session follows from them. Admitted
 *  to a member's session. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export const ownFacts: Op<Record<never, never>, MemberFacts, NotASession, "look"> = ownFactsImpl;

// ---- a member's own settings ----

/** How a member likes the interface, on every device they use: their language, as a language tag in its canonical form
 *  (`es`, `zh-Hant`), or `null` while they have chosen none, when the device's own serves; how soon explanations open,
 *  `promptly` or on a `longer` pause; light or dark, or as the `device` is set; and whether it makes sounds. A member who
 *  has chosen nothing has explanations open promptly, the device's setting and no sounds. */
// canon:5eypw9 — Your account
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
// canon:75ds8y — On a longer pause, guidance waits a second and a half instead of hiding
// canon:va8h7j — Member screens follow the device's light or dark setting, with a choice in settings; the public case follows the reader's
// canon:4v1g1z — Sounds are each member's own choice and are off to start
export type MemberSettings = {
  readonly language: string | null;
  readonly pace: "promptly" | "longer";
  readonly theme: "device" | "light" | "dark";
  readonly sounds: boolean;
};

/** Takes nothing, and answers the caller's own settings. Nobody reads another member's, and no export carries them, so
 *  in a copy put back from one a member has chosen nothing. Admitted to a member's session. */
export const ownSettings: Op<Record<never, never>, MemberSettings, NotASession, "look"> = ownSettingsImpl;

/** The language given is not one well-formed language tag of at most 100 characters. */
export type LanguageMalformed = "language_malformed";

/** Takes one or more of the caller's own settings, and keeps them; one left out stays as it was, so that two devices
 *  that change different ones don't undo each other. `null` for the language takes the choice back. Answers the settings
 *  as they then stand. Any language may be chosen, whether or not a translation is held or the team names it among its
 *  own. A language chosen before joining is kept only once this act is made with it: `enroll` takes no language, so
 *  until the new member's first session makes the act, nothing but their device holds the choice. Nobody sets another
 *  member's. Admitted to a member's session. */
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
export const setOwnSettings: Op<
  Partial<MemberSettings>,
  MemberSettings,
  ArgumentsMalformed | NotASession | LanguageMalformed,
  "authored"
> = setOwnSettingsImpl;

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
 *  effect at a majority of all owners, the target counted and not voting, ties not removing; with exactly two
 *  owners, the target votes too and both must agree. Only the votes of owners as they stand count. The person stays a
 *  participant, and the deciders and the reason are recorded. One who voted already carries a removal that has its
 *  majority by voting again; the reason given then is recorded only where no voter's earlier one is still held. Admitted
 *  to an owner's session. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:1yhsmv — Removing ownership leaves the person a participant
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
export const voteOwnerRemoval: Op<
  { readonly project: ProjectId; readonly member: Actor; readonly reason: Remark },
  OwnershipStanding,
  ArgumentsMalformed | NotASession | PositionCode | NotInProject | TargetCannotVote | AlreadyVoted,
  "authored"
> = voteOwnerRemovalImpl;

/** A vote under way to remove an owner of a project: the project and its name; the owner, who is among those who may act
 *  only where the project has exactly two; whose vote is the first that counts, and when it was cast. An owner who is
 *  deactivated is still one of the owners whose majority the tally's `needed` is. `voteOwnerRemoval` acts on it. Of
 *  the voters' reasons it says nothing. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export type OwnerRemovalBallot = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly tally: BallotTally;
};

/** Answers the open votes to remove an owner, of each project the caller owns, the oldest first, to every owner alike,
 *  whoever faces one included; and nobody else is told of them, an administrator neither (rule: what waits). A vote
 *  waits for the caller where its tally's `awaited` names them. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
export type OwnerRemovalBallotsReader = (ctx: CallContext) => readonly OwnerRemovalBallot[];

/** Takes authority's hold, and returns the reader of the open votes to remove an owner. */
export const ownerRemovalBallotsReader: (root: AuthorityRoot) => OwnerRemovalBallotsReader =
  ownerRemovalBallotsReaderImpl;

/** The caller is the project's last owner, and must transfer ownership first. */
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
 *  invited in its skeleton, uninvited to the classes that see every project; it holds no owner's act. Every package that acts on a project asks this before its own checks. Admitted to every class. */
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

/** One participant as a project shows them: the handle, whether an owner, whether joined, and, to the project's owners
 *  and to the participant, their request to leave. */
export type Participant = {
  readonly member: Actor;
  readonly owner: boolean;
  readonly joined: boolean;
  readonly leaving: LeaveAsked | null;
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

// ---- expunging ----

/** Which words to expunge: those an answer named, of a project; the reasons of every open vote on an owner of a project,
 *  or on one who may become an owner, which no answer gives; or of a member, the reasons for each change of their status
 *  and for each vote to remove them as an administrator, which leave only in an administrators' export. */
export type WordsItem =
  | { readonly project: ProjectId; readonly words: WordsId }
  | { readonly project: ProjectId; readonly votesOn: Actor }
  | { readonly member: Actor };

/** The item names no words that are still held and that the caller may read. */
export type NothingToExpunge = "nothing_to_expunge";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes the words to expunge and a ground, and removes them for good through `kernel/store`, leaving a tombstone, the
 *  act they stood beside, who did it and when (rule: words beside an act). A vote whose reason went still counts. Where
 *  the stake a project declares now goes, it declares none, and the watcher of stakes is told. An owner's reason for
 *  closing a project is a word of its history's entry.
 *
 *  Admitted to the session of a member who holds contribute, for words they may read, their own or another's; those of
 *  open votes to an owner, and a member's to an administrator. It asks for the member's password. Under a litigation
 *  hold, or while it can't be told whether one stands, the confidential ground is refused and the other three go on: a
 *  hold on the project, or any hold in the team for words about a member. A lawful demand is only of a kind an active
 *  profile lists. An export already taken is beyond reach. Rung: terminal; it can never be undone. */
// canon:2fvj3r — Expunging
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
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
  | NotAnAdministrator
  | MemberAbsent
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeWordsImpl;

/** A position in the feed of expungings that went on under a litigation hold. Positions only increase, and follow the
 *  clock, so that none tells how many there were. */
// canon:m3nb22 — A count is a disclosure
export type WordsExpungedPosition = Branded<number, "WordsExpungedPosition">;

/** Takes authority's hold, a position to read after (`null` for the start) and a limit, of which at most 200 count, and
 *  returns the acts that expunged words here while a litigation hold covered them, or could not be asked, in order, each
 *  once however many words it took, for the package that keeps the holds, which alone can tell the hold's placer and the
 *  administrators: the project, `null` for words about a member; the ground, by whom and when; and never which words.
 *  `next` is the position to read the next page after (the one given, when none is returned). Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const authorityWordsExpungedUnderHold: (
  root: AuthorityRoot,
  after: WordsExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: WordsExpungedPosition;
    readonly project: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: WordsExpungedPosition | null;
} = authorityWordsExpungedUnderHoldImpl;
