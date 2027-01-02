// The contract of `kernel/members`: who the members are and what each may do. Invitations, enrollment and the founder's
// claim; capabilities, status and expertise; the administrators and their votes; the website key and the join link;
// what pauses when a member leaves; and each member's own settings. Its acts and reads are ops; other packages reach
// them only through `call` with the handles below. Its tables live in the head.
//
// Rule: one judge. Whether a call is a member's own signed-in session, the member active and holding a capability or
// administering, is judged here alone. `kernel/authority` asks it here (`MembersAsked`), and passes items of this
// contract on.
//
// Rule: giving access. An act that gives someone access (inviting a member, bringing one back, setting what one may do,
// creating the website key and switching the join link on) asks at the door for the password of the administrator whose
// session makes it (`kernel/ops`' `asksPassword`), and is told to every administrator by an item of `ACCESS_ITEMS`. The
// operator's class has no password, and its invitation is told all the same. Administrators' additions, removals and
// stepping down ask for the password too. An addition is told by no item, since every administrator endorses it; who was
// voted out or stepped down is told to them and to the administrators who are left, by `ADMINISTRATOR_ENDED_ITEMS`.
//
// Rule: covers. A cover stands beside its handle for the member and the administrators alone. So it is kept apart from
// what leaves in the open: a complete copy of the team's record carries the covers locked, in the parts of the
// administrators who chose a passphrase (`membersLocked`), and a reduced one carries none. A member put back without
// theirs has none, until such a part is opened or an administrator gives them one (`giveCover`). The founder goes by
// their own handle, and never lacks one. The cover of somebody proposed as an administrator and yet to be invited never
// leaves, as invitations don't: two copies, from before they joined and after, would tell whose it became. So in a copy put
// back such a proposal is over.
//
// Rule: words about a member. The reason written with a change of a member's status, or with a vote to remove them as an
// administrator, is kept with it. `expungeMemberWords` removes it for good and leaves the act, who did it and when,
// but not while the vote it was given in is open.
//
// Rule: what waits. A reader of what waits answers for the caller of a call, synchronously, from the record as it stands
// at every call, and its answer is never kept. Only a member's own signed-in session is answered: any other caller (an
// assistant, the scheduler's and the operator's classes, a member away) is given an empty list, for nothing waits for
// them. It is taken with this package's hold, for the package that makes each member's feed.

import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  Exposure,
  ExpungeGround,
  GroundIncomplete,
  HeadScope,
  HoldInPlace,
  HoldUnknown,
  OwnerLocked,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import {
  ACCESS_ITEMS as ACCESS_ITEMSImpl,
  ADMINISTRATOR_ENDED_ITEMS as ADMINISTRATOR_ENDED_ITEMSImpl,
  registerAccessItems as registerAccessItemsImpl,
  registerAdministratorEndedItems as registerAdministratorEndedItemsImpl,
} from "./src/access.ts";
import { administratorBallotsReader as administratorBallotsReaderImpl } from "./src/administrators.ts";
import { tallyOf as tallyOfImpl } from "./src/ballots.ts";
import {
  COVER_GIVEN_ITEMS as COVER_GIVEN_ITEMSImpl,
  membersLocked as membersLockedImpl,
  membersRebuild as membersRebuildImpl,
  registerCoverGivenItems as registerCoverGivenItemsImpl,
} from "./src/covers.ts";
import { memberWordsExpungedUnderHold as memberWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  administratorBallots as administratorBallotsImpl,
  checkHandle as checkHandleImpl,
  claim as claimImpl,
  confirmExpertise as confirmExpertiseImpl,
  createWebsiteKey as createWebsiteKeyImpl,
  deactivateMember as deactivateMemberImpl,
  declareExpertise as declareExpertiseImpl,
  endorseAdministrator as endorseAdministratorImpl,
  enroll as enrollImpl,
  expungeMemberWords as expungeMemberWordsImpl,
  giveCover as giveCoverImpl,
  hostingHolder as hostingHolderImpl,
  invitations as invitationsImpl,
  inviteMember as inviteMemberImpl,
  inviteThroughJoinLink as inviteThroughJoinLinkImpl,
  inviteThroughWebsite as inviteThroughWebsiteImpl,
  memberFacts as memberFactsImpl,
  memberPauses as memberPausesImpl,
  membersByHandle as membersByHandleImpl,
  membership as membershipImpl,
  membersWithExpertise as membersWithExpertiseImpl,
  ownFacts as ownFactsImpl,
  ownSettings as ownSettingsImpl,
  proposeAdministrator as proposeAdministratorImpl,
  reactivateMember as reactivateMemberImpl,
  readInvitation as readInvitationImpl,
  recordHostingHolder as recordHostingHolderImpl,
  setCapabilities as setCapabilitiesImpl,
  setJoinLink as setJoinLinkImpl,
  setOwnSettings as setOwnSettingsImpl,
  setPairingPublished as setPairingPublishedImpl,
  stepDown as stepDownImpl,
  voteAdministratorRemoval as voteAdministratorRemovalImpl,
  waysToJoin as waysToJoinImpl,
  withdrawConfirmation as withdrawConfirmationImpl,
  withdrawInvitation as withdrawInvitationImpl,
  withdrawWebsiteKey as withdrawWebsiteKeyImpl,
} from "./src/handles.ts";
import { unconfirmedExpertiseReader as unconfirmedExpertiseReaderImpl } from "./src/members.ts";
import {
  registerConfidentialReader as registerConfidentialReaderImpl,
  registerPauseReader as registerPauseReaderImpl,
} from "./src/pauses.ts";
import {
  activeMemberReader as activeMemberReaderImpl,
  activeMembersReader as activeMembersReaderImpl,
  administratorSinceReader as administratorSinceReaderImpl,
  contributeReader as contributeReaderImpl,
  coverReader as coverReaderImpl,
  custodyReader as custodyReaderImpl,
  departureWithinReader as departureWithinReaderImpl,
  founderReader as founderReaderImpl,
  lastDepartureReader as lastDepartureReaderImpl,
  memberContributesReader as memberContributesReaderImpl,
  memberSinceReader as memberSinceReaderImpl,
  memberThenReader as memberThenReaderImpl,
} from "./src/readers.ts";
import {
  installClaim as installClaimImpl,
  registerDemandKinds as registerDemandKindsImpl,
  registerDepartureWatcher as registerDepartureWatcherImpl,
  registerFoundingAct as registerFoundingActImpl,
  registerMemberSecrets as registerMemberSecretsImpl,
  startMembers as startMembersImpl,
} from "./src/start.ts";
import {
  MEMBERS_EXPOSURE as MEMBERS_EXPOSUREImpl,
  MEMBERS_PACKAGE as MEMBERS_PACKAGEImpl,
  MEMBERS_READINGS as MEMBERS_READINGSImpl,
} from "./src/tables.ts";
import { parseHandle as parseHandleImpl } from "./src/values.ts";

// ---- ids and names ----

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

// ---- refusal codes shared by the ops ----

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

// ---- binding and the seams ----

/** What this package declares to the store and to ops: its name, the head scope, its tables, no id kind and no
 *  dependency. The composition root binds it once to each. */
// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const MEMBERS_PACKAGE: PackageDeclaration<HeadScope> = MEMBERS_PACKAGEImpl;

/** What this package's rows name, for an export: no file, text or history, stated for each table whose rows travel.
 *  The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const MEMBERS_READINGS: OwnerReadings = MEMBERS_READINGSImpl;

/** This package's hold for the composition root: where the seams below are registered, and by which its readers are
 *  taken. Held by the composition root alone. */
export type MembersRoot = Branded<object, "MembersRoot">;

/** What starting this package gives the composition root: its hold, and what `kernel/authority` asks, which goes to
 *  `startAuthority` and nowhere else. */
export type MembersStarted = { readonly root: MembersRoot; readonly asked: MembersAsked };

/** Takes this package's store handle, its ops hold, the clock and the randomness its issued secrets are drawn from,
 *  provides every op below, and returns the hold and what `kernel/authority` asks, or refuses as `provideOp` does.
 *  Called once, at startup, before `startAuthority`. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startMembers: (
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
) => Outcome<MembersStarted, OpNotOwned | OpNameTaken | DryRunMismatch> = startMembersImpl;

/** The members table, exposed read-only to the head-scope packages that depend on this one: each member's handle,
 *  whether they are active, whether they administer the team (`administrator`, 0 for whoever was deactivated), and the
 *  instant of their latest deactivation (`deactivated_at`; `null` for a member never deactivated, and kept through a
 *  reactivation), and nothing else. It lets `kernel/credentials` check, inside its own ops and whatever the caller's
 *  class, that a member exists and is active, without a call that would tell the caller so, hold an administrator's
 *  reset link to a browser they signed in from, and refuse whatever it issued them before their latest deactivation. */
// canon:szpcqh — A member is never deleted
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
// canon:dn5rkf — A reset link that an administrator makes for another administrator works only for the one who lost their password
export const MEMBERS_EXPOSURE: Exposure<"member" | "active" | "administrator" | "deactivated_at"> =
  MEMBERS_EXPOSUREImpl;

/** Answers whether the call's caller holds the contribute capability: `true` exactly when the call is an active
 *  member's own signed-in session and the member holds it (an administrator holds it always); `false` for every other
 *  caller, an assistant's credential, the scheduler's and the operator's classes and a stranger among them, since only
 *  a session holds capabilities. Read from the record at every call, never kept, so a capability withdrawn or a member
 *  deactivated reads as not held from the next call on. Whether the caller has joined a project is
 *  `kernel/authority`'s `PositionReader`'s to answer: neither this nor the call's sight says it. The same shape as
 *  `substrate/money`'s `ContributeReader`, which this package does not import. */
// canon:16bxxq — Capabilities gate a session, not a credential
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type ContributeReader = (ctx: CallContext) => boolean;

/** Takes this package's hold, and returns the reader of the contribute capability that the composition root gives the
 *  packages that gate an act on it (`substrate/money`, `substrate/organisations`, `substrate/analysis`) at their
 *  start. */
// canon:16bxxq — Capabilities gate a session, not a credential
export const contributeReader: (root: MembersRoot) => ContributeReader = contributeReaderImpl;

/** Whether an active profile of the team's lists a lawful demand of a kind, as they stand at the moment asked; one the
 *  profiles differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = (kind: string) => boolean;

/** A reader of the kinds of lawful demand is already registered. */
export type DemandKindsRegistered = "demand_kinds_registered";

/** Takes this package's hold and the reader of the kinds of lawful demand, given by the composition root; or refuses a
 *  second. Until it is registered no kind is listed, and that ground is refused by `expungeMemberWords`, and by
 *  `expungeWords` of `kernel/authority`, which asks here. */
export const registerDemandKinds: (
  root: MembersRoot,
  reader: DemandKindReader,
) => Outcome<true, DemandKindsRegistered> = registerDemandKindsImpl;

// ---- what kernel/authority asks ----

/** Where a member stands now: whether active, whether an administrator or the founder, and the capabilities held; and
 *  the instant of their latest deactivation, `null` for a member never deactivated, and kept through a return. A
 *  deactivated member's capabilities are those they would have again; no call of theirs uses them. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
// canon:ghzhnq — An administrator holds every working capability, and nobody edits it
// canon:szpcqh — A member is never deleted
export type MemberStanding = Pick<MemberFacts, "member" | "active" | "administrator" | "founder" | "capabilities"> & {
  readonly deactivatedAt: Instant | null;
};

/** A member as the administrators' roster shows them, but for their projects: their facts, with the cover they have (rule:
 *  covers); who invited them, `null` for the founder; and how they came. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:dbway1 — Joins by website or link are listed for the administrators
export type MemberRostered = MemberFacts & {
  readonly invitedBy: Actor | null;
  readonly through: "invitation" | "website" | "join_link" | "claim" | null;
};

/** What `kernel/authority` asks of the members. Internal, and that package's alone: `standing` and `rostered` ask no
 *  caller, and it shows by them only what its own items promise. Each answers at once from the record as it stands, so
 *  that what is asked and what is then written in the same turn agree, and is never kept between calls. */
export type MembersAsked = {
  /** Takes a handle, and answers where that member stands, or `null` where no member holds it. */
  readonly standing: (member: Actor) => MemberStanding | null;
  /** Takes a call, and answers where its member stands when it is an active member's own signed-in session. */
  // canon:16bxxq — Capabilities gate a session, not a credential
  readonly session: (ctx: CallContext) => Outcome<MemberStanding, NotASession>;
  /** The same, of a session whose member holds the capability. */
  // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
  readonly holding: (
    ctx: CallContext,
    capability: Capability,
  ) => Outcome<MemberStanding, NotASession | CapabilityMissing>;
  /** The same, of a session whose member administers. */
  readonly administering: (ctx: CallContext) => Outcome<MemberStanding, NotASession | NotAnAdministrator>;
  /** Answers every member, deactivated ones included, in order of handle. Asked only for an administrator's session. */
  readonly rostered: () => readonly MemberRostered[];
  /** Takes the ground of an expunging, and answers whether it names the order or the demand it rests on, the demand of a
   *  kind an active profile lists (`registerDemandKinds`). */
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  readonly grounded: (ground: ExpungeGround) => Outcome<true, GroundIncomplete | DemandKindUnlisted>;
};

// ---- readers for other packages ----

// Each reader below is synchronous, reads the record as it stands at every call and is never kept between calls. The
// composition root takes it with this package's hold and gives it to the packages that need it.

/** Who keeps custody of the copy: the active administrators in order of handle, and the founder, or `null` before the
 *  claim and while the founder is deactivated. The founder may administer no longer. */
export type Custody = { readonly administrators: readonly Actor[]; readonly founder: Actor | null };

/** Answers who keeps custody now, for a package that addresses an item to them or acts for no session. */
export type CustodyReader = () => Custody;

/** Takes this package's hold, and returns the reader of who administers and who the founder is. */
export const custodyReader: (root: MembersRoot) => CustodyReader = custodyReaderImpl;

/** Answers whether the call is the founder's own signed-in session, the founder being active; `false` for every other
 *  caller, an assistant acting for the founder and the operator's class among them. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export type FounderReader = (ctx: CallContext) => boolean;

/** Takes this package's hold, and returns the reader of whether the caller is the founder. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export const founderReader: (root: MembersRoot) => FounderReader = founderReaderImpl;

/** Answers whether a member is active now: `false` for one deactivated and for a handle no member holds. It asks no
 *  caller, so that work with no session behind it, such as a fetch for a watch, can ask before it acts for a member. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type ActiveMemberReader = (member: Actor) => boolean;

/** Takes this package's hold, and returns the reader of whether a member is active. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const activeMemberReader: (root: MembersRoot) => ActiveMemberReader = activeMemberReaderImpl;

/** Answers every member active on the team now, in order of handle. It asks no caller, and is for work done for each
 *  member alone with no session behind it, as when each one's part of a team's copy is locked (`intake/source-parts`).
 *  What a session is shown of the members is `membersByHandle`'s. */
export type ActiveMembersReader = () => readonly Actor[];

/** Takes this package's hold, and returns the reader of every active member. */
export const activeMembersReader: (root: MembersRoot) => ActiveMembersReader = activeMembersReaderImpl;

/** Answers the cover an administrator gave a member, or `null` for one who has none here (rule: covers) and for a handle
 *  no member holds. Given an instant, it answers the cover the member had then, and `null` where theirs was given to them
 *  later (`giveCover`): what they had before isn't here. A package that keeps, by a member's handle, that they chose to be
 *  named by their cover keeps the instant in place of the cover, which would pair the two in every copy of the team's
 *  record, and asks for the cover here each time it is shown. It asks no caller and judges nothing: whoever holds it shows
 *  a cover only where the member let it stand for them, and never beside their handle. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export type CoverReader = (member: Actor, at?: Instant) => Cover | null;

/** Takes this package's hold, and returns the reader of members' covers, for the packages that show one in a member's
 *  place: a tie the member disclosed under it (`substrate/organisations`), what a case credits them for
 *  (`slice/case-evidence`), or a letter they approve (`slice/filings`). */
export const coverReader: (root: MembersRoot) => CoverReader = coverReaderImpl;

/** Answers whether a member is active and holds the contribute capability now, an administrator holding it always:
 *  `false` for one deactivated and for a handle no member holds. It asks no caller, so that work done for a member
 *  under another credential, such as an assistant's fetch with a login of the team's, can ask whether that member may
 *  have it done. It gives the credential no capability: whether the call's own caller holds contribute is
 *  `ContributeReader`'s to answer. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
// canon:ghzhnq — An administrator holds every working capability, and nobody edits it
export type MemberContributesReader = (member: Actor) => boolean;

/** Takes this package's hold, and returns the reader of whether a member holds contribute. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export const memberContributesReader: (root: MembersRoot) => MemberContributesReader = memberContributesReaderImpl;

/** Answers the instant of a member's latest deactivation, which a return leaves as it was, or `null` for a member
 *  never deactivated and for a handle no member holds. It asks no caller: whoever keeps something for a member only
 *  while they are one ends by it what is older, though the member came back before anybody looked. */
// canon:szpcqh — A member is never deleted
export type LastDepartureReader = (member: Actor) => Instant | null;

/** Takes this package's hold, and returns the reader of a member's latest deactivation. */
// canon:szpcqh — A member is never deleted
export const lastDepartureReader: (root: MembersRoot) => LastDepartureReader = lastDepartureReaderImpl;

/** Answers the instant a member joined the team, which no leaving or return changes, or `null` for a handle no member
 *  holds. It asks no caller: whoever keeps a list of those who may read something by their handles lets in by it nobody
 *  who took a handle only after the list was made, since anyone may choose one that nobody holds. */
// canon:a6c3f3 — A member chooses a handle, unique across the copy
// canon:szpcqh — A member is never deleted
export type MemberSinceReader = (member: Actor) => Instant | null;

/** Takes this package's hold, and returns the reader of since when somebody is a member. */
// canon:a6c3f3 — A member chooses a handle, unique across the copy
export const memberSinceReader: (root: MembersRoot) => MemberSinceReader = memberSinceReaderImpl;

/** Answers whether somebody was an active member just before an instant, by each joining, leaving and return as recorded:
 *  `false` for one who joined or came back at that instant or later or was away then, for a handle no member holds, and
 *  where the record doesn't tell. It asks no caller: whoever shows a member what went tells by it who could see it. */
// canon:szpcqh — A member is never deleted
export type MemberThenReader = (member: Actor, at: Instant) => boolean;

/** Takes this package's hold, and returns the reader of who was a member before an instant. */
// canon:szpcqh — A member is never deleted
export const memberThenReader: (root: MembersRoot) => MemberThenReader = memberThenReaderImpl;

/** Answers since when a member has administered the team without a break, or `null` for whoever doesn't administer it now,
 *  and where the record doesn't tell, of the founder either, as in a copy put back without the events. It asks no
 *  caller: whoever counts on an administrator to see what is done tells by it one of long standing from an account that
 *  was made one for the occasion. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
export type AdministratorSinceReader = (member: Actor) => Instant | null;

/** Takes this package's hold, and returns the reader of since when somebody administers the team. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
export const administratorSinceReader: (root: MembersRoot) => AdministratorSinceReader = administratorSinceReaderImpl;

/** Answers when a member was first deactivated from one instant on and before another, whoever it was and whether or not
 *  they are back, or `null` where none was. It asks no caller and names nobody: whoever gives members a time to object
 *  in tells by it that one of them was put out meanwhile. */
// canon:szpcqh — A member is never deleted
export type DepartureWithinReader = (from: Instant, until: Instant) => Instant | null;

/** Takes this package's hold, and returns the reader of whether anybody was deactivated within a stretch of time. */
// canon:szpcqh — A member is never deleted
export const departureWithinReader: (root: MembersRoot) => DepartureWithinReader = departureWithinReaderImpl;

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
 *  cannot be read; a rejection reads as `null`. It judges no sight: this package withholds what the caller may not
 *  see. */
export type PauseReader = (member: Actor) => Promise<readonly StoodBehind[] | null>;

/** A reader of that kind is already registered. */
export type PauseReaderRegistered = "pause_reader_registered";

/** Takes this package's hold, a kind and its reader, and registers it; there is one of each kind, filled by the
 *  package that keeps it. Until both are registered, and the reader of what a member holds in confidence
 *  (`registerConfidentialReader`), nobody is deactivated: `memberPauses` and `deactivateMember` refuse with
 *  `pauses_unready`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const registerPauseReader: (
  root: MembersRoot,
  kind: PauseKind,
  reader: PauseReader,
) => Outcome<true, PauseReaderRegistered> = registerPauseReaderImpl;

/** Takes a member, and answers how many pieces of confidential material that member holds now, those that they alone
 *  can share with more projects or open to the team, or `null` when it cannot be read; a rejection reads as `null`. It says nothing of what they
 *  are. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type ConfidentialReader = (member: Actor) => Promise<number | null>;

/** A reader of confidential material held is already registered. */
export type ConfidentialReaderRegistered = "confidential_reader_registered";

/** Takes this package's hold and the reader of what a member holds in confidence, and registers it; there is one,
 *  filled by the package that keeps such material. Until it is, nobody is deactivated (`registerPauseReader`). */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const registerConfidentialReader: (
  root: MembersRoot,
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
 *  kinds that could not be read; how many pieces of confidential material the member holds, which nobody can share or open once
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
 *  holds, or refuses a weak password; `claiming` takes the context of a founder's claim before its one-time password
 *  is judged, and counts it with the refused attempts to sign in, from the same caller and on the claim, which counts
 *  as an account of its own; or refuses it while those are paused. Neither is called inside a transaction. This
 *  package never holds a password. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
export type MemberSecrets = {
  readonly keep: (member: Actor, presented: unknown) => Promise<Outcome<true, PasswordWeak>>;
  readonly claiming: (ctx: CallContext) => Outcome<ClaimAttempt, SignInPaused>;
};

/** A seam of member secrets is already registered. */
export type SecretsRegistered = "secrets_registered";

/** Takes this package's hold and the seam of member secrets, and registers it; there is one. Until it is registered,
 *  every op that keeps a password refuses with `secrets_unready`. */
export const registerMemberSecrets: (root: MembersRoot, secrets: MemberSecrets) => Outcome<true, SecretsRegistered> =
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

/** The kinds of item this package puts before members. */
export type AccessItemKinds = readonly [ItemKind<AccessItemCode>];

/** The kinds of item this package puts before members, for the composition root to bind to the catalog: one, a Noticed
 *  item to the administrators, seen by them alone, for each act that gave someone access. Its values are `by`, who did
 *  it, and `who`, the member or the cover of who was invited. It is told for 30 days, offers the act that takes the
 *  access back where that is still open, and is worked out when it is read. An invitation that was withdrawn is told no
 *  more. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const ACCESS_ITEMS: AccessItemKinds = ACCESS_ITEMSImpl;

/** Takes this package's hold and its hold on the catalog of items, bound with `ACCESS_ITEMS`, and registers the
 *  producer that raises them; or refuses as `registerItemProducer` does. Called by the composition root, at startup. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const registerAccessItems: (
  root: MembersRoot,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageName }
> = registerAccessItemsImpl;

/** What an item about an administrator who is none any more says: to the administrators who are left, that `who` was
 *  voted out or stepped down, and, of the one who left them so, that they are alone now; to the one concerned, the same of themself, and
 *  why they were voted out, `reason`, or that this was expunged. */
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export type AdministratorEndedCode =
  | "voted_out"
  | "stepped_down"
  | "you_voted_out"
  | "you_stepped_down"
  | "only_administrator"
  | "vote_reason"
  | "vote_reason_expunged";

/** The kind of item that tells of an administrator who is none any more, for the composition root to bind to the catalog
 *  with `ACCESS_ITEMS`: a Noticed item, told for 30 days and worked out when it is read. It tells, of each member who was
 *  voted out as an administrator or stepped down, them and every administrator of now, each by an item to them by name,
 *  raised when it came about. It offers no act: each clears their own by the mute of `ui/feed`. The reason it gives is the
 *  one the removal is recorded with, as its writer wrote it, to the one voted out alone. Once the member administers
 *  again, nobody is told any more, and one who has left the team reads nothing. A vote that is open, or never carried,
 *  raises none. */
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export const ADMINISTRATOR_ENDED_ITEMS: readonly [ItemKind<AdministratorEndedCode>] = ADMINISTRATOR_ENDED_ITEMSImpl;

/** What an item to a member who was given a cover says: who gave it, `by`, and which, `cover`; and who sees it. */
export type CoverGivenCode = "cover_given" | "cover_who_sees";

/** The kind of item that tells a member that `giveCover` gave them one, for the composition root to bind to the catalog
 *  with `ACCESS_ITEMS`: a Noticed item to that member alone, told for 30 days and worked out when it is read. Nobody else
 *  is told, by an item or a count, that one was lacking or given. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const COVER_GIVEN_ITEMS: readonly [ItemKind<CoverGivenCode>] = COVER_GIVEN_ITEMSImpl;

/** Takes this package's hold and its hold on the catalog of items, bound with `COVER_GIVEN_ITEMS`, and registers the
 *  producer that raises them; or refuses as `registerItemProducer` does. Called by the composition root, at startup. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const registerCoverGivenItems: (
  root: MembersRoot,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageName }
> = registerCoverGivenItemsImpl;

/** Takes this package's hold, and returns what it offers of the covers to the package that locks a copy's parts (rule:
 *  covers): an active administrator sees every cover, and anybody else none, their own among them. What a part puts
 *  back is given to each member who is one here and has none; whoever has been given another meanwhile keeps that, and one
 *  that somebody else was given meanwhile is put back to nobody. Two who had one alike in the copy have it again. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const membersLocked: (root: MembersRoot) => OwnerLocked<CallContext> = membersLockedImpl;

/** Takes this package's hold, and returns what is done over its tables once a team's copy is put back. A copy taken
 *  before the covers were kept apart has each in its member's row, which leaves in the open: they are moved, in one
 *  transaction, and no cover that another copy would carry open stays there. The composition root also does it at each
 *  start, where no copy is being put back, for a record written before; done again it changes nothing. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export const membersRebuild: (root: MembersRoot) => OwnerRebuild = membersRebuildImpl;

/** Takes this package's hold and its hold on the catalog of items, bound with `ADMINISTRATOR_ENDED_ITEMS`, and registers
 *  the producer that raises them; or refuses as `registerItemProducer` does. Called by the composition root, at startup. */
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export const registerAdministratorEndedItems: (
  root: MembersRoot,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageName }
> = registerAdministratorEndedItemsImpl;

/** The founder's claim is already spent, or the team has its founder already, as in a copy put back, where none is
 *  claimed; a lost one-time password is replaced only while the claim is unspent. */
export type ClaimSpent = "claim_spent";

/** The one-time password given is empty. */
export type ClaimSecretEmpty = "claim_secret_empty";

/** The install act of this package: takes its hold and the one-time password the installer shows, as presented, and
 *  keeps only its digest, replacing an earlier one-time password while the claim is unspent. Called by the composition
 *  root at install, and again by whoever holds the hosting account to replace a lost one. */
// canon:ghdev7 — The founder claims it with the one-time password and chooses their own password
export const installClaim: (root: MembersRoot, oneTime: unknown) => Outcome<true, ClaimSpent | ClaimSecretEmpty> =
  installClaimImpl;

/** What another package writes as the founder claims the copy: it takes the claim's transaction, still open, which a
 *  handle of the head's scope may join, and the founder's handle. What it writes lands with the claim or not at all, and
 *  if it throws, the claim is undone. A claim that is refused never comes to it. */
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export type FoundingAct = (claiming: Transaction, founder: Actor) => void;

/** An act at the founder's claim is already registered. */
export type FoundingActRegistered = "founding_act_registered";

/** Takes this package's hold and the act done in the founder's claim, and registers it; there is one, filled by the
 *  composition root, which records there which team the copy is. While none is registered the claim writes only what is
 *  this package's own. */
// canon:xvg0vd — The store's recorded producing team governs
export const registerFoundingAct: (root: MembersRoot, act: FoundingAct) => Outcome<true, FoundingActRegistered> =
  registerFoundingActImpl;

/** Told of a member who was just deactivated, once that is committed. Not inside the deactivation's transaction, which
 *  no package of another scope can join. */
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export type DepartureWatcher = (member: Actor) => Promise<void>;

/** A watcher of departures is already registered. */
export type DepartureWatcherRegistered = "departure_watcher_registered";

/** Takes this package's hold and the watcher of departures, and registers it; there is one, filled by the composition
 *  root, which ends there at once what another package keeps for a member only while they are one, as their sign-ins
 *  at sources. The act that deactivates waits for it, and stands whatever comes of it, or while none is registered: a
 *  word that fails is not sent again, so whoever keeps such a thing also compares `LastDepartureReader` in its own
 *  time. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const registerDepartureWatcher: (
  root: MembersRoot,
  watcher: DepartureWatcher,
) => Outcome<true, DepartureWatcherRegistered> = registerDepartureWatcherImpl;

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
 *  capabilities held, and expertise; the cover only to an administrator, to the member themselves, or where the member's
 *  pairing is published. */
// canon:t9bwdt — The record shows handles
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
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
 *  administrator, has the password kept, spends the claim, and does the act registered for it (`FoundingAct`) in the
 *  same transaction. The founder may choose `admin`, the handle reserved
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

/** Takes this package's hold, and returns the reader of the expertise nobody confirmed. */
export const unconfirmedExpertiseReader: (root: MembersRoot) => UnconfirmedExpertiseReader =
  unconfirmedExpertiseReaderImpl;

/** The caller is neither the member nor an administrator. */
export type NotYours = "not_yours";

/** Takes a member and whether their cover-handle pairing is published, and records it as the caller's choice: the
 *  member's own or an administrator's. Where the two differ, the member's governs. Admitted to a member's session.
 *  Rung: reversible: the same act takes the choice back. */
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export const setPairingPublished: Op<
  { readonly member: Actor; readonly published: boolean },
  { readonly member: Actor; readonly published: boolean },
  ArgumentsMalformed | NotASession | MemberAbsent | NotYours,
  "authored"
> = setPairingPublishedImpl;

/** The member has a cover. */
export type CoverHeld = "cover_held";

/** Another member has that cover, or had it, or somebody is invited, or proposed, under it. It isn't said who. */
export type CoverTaken = "cover_taken";

/** Takes a member who has no cover here (rule: covers), such as one put back from a reduced copy, and a cover, and gives
 *  it to them. It changes none that is held. It refuses one that another member has, or that the record knows they
 *  joined by, or that somebody yet to join is invited or proposed under, compared without regard to case and spaces. That
 *  the pairing may be published was said of another cover, and is so no more until it is said again
 *  (`setPairingPublished`); that it may not stays. The member alone is told (`COVER_GIVEN_ITEMS`). What was
 *  published under a cover they had before stays as it is. Admitted to an administrator's session. Rung: terminal: no
 *  act takes it back. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
// canon:x29w33 — A cover is required and assigned at invitation
export const giveCover: Op<
  { readonly member: Actor; readonly cover: Cover },
  { readonly member: Actor },
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent | CoverHeld | CoverTaken,
  "authored"
> = giveCoverImpl;

/** Takes the answer to who holds the hosting account, in the caller's words, and records it. Admitted to an
 *  administrator's session. */
// canon:yxpsw8 — Setup asks who holds the hosting account and records it
export const recordHostingHolder: Op<
  { readonly holder: Remark },
  { readonly holder: Remark },
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = recordHostingHolderImpl;

/** Who holds the hosting account, as the team last recorded it, in the words of the administrator who did, and when. */
// canon:2hqff5 — Administrator settings carry a card: who controls this copy
export type HostingHolder = { readonly holder: Remark; readonly by: Actor; readonly at: Instant };

/** Takes nothing, and answers who holds the hosting account as `recordHostingHolder` last recorded it, or `null` where
 *  nobody recorded it yet. Admitted to an administrator's session. */
// canon:yxpsw8 — Setup asks who holds the hosting account and records it
// canon:2hqff5 — Administrator settings carry a card: who controls this copy
export const hostingHolder: Op<
  Record<never, never>,
  HostingHolder | null,
  NotASession | NotAnAdministrator,
  "look"
> = hostingHolderImpl;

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
 *  addition nobody must still endorse by endorsing again. An invitation not yet used when somebody else becomes an
 *  administrator is withdrawn, and its addition opens again to wait for their endorsement too. The voter is the
 *  session's member. Admitted to an administrator's session, whose password it asks for; the operator's class is
 *  refused, by name. */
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

/** The caller already voted on this removal, and it hasn't the votes it needs yet. */
export type AlreadyVoted = "already_voted";

/** The one named founded the team, and no vote removes the founder as an administrator. They may step down themself; what
 *  else is to be done about them is for whoever holds the team's hosting account. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
export type FounderNotRemovable = "founder_not_removable";

/** A removal's standing: the votes cast; how many it needs, which is more than half of all administrators, the one
 *  concerned counted, a tie not removing; and whether they were removed. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removing one takes both
export type RemovalStanding = {
  readonly votes: number;
  readonly needed: number;
  readonly removed: boolean;
};

/** Takes the administrator to remove and a reason, and records the caller's vote; the removal takes effect once more than
 *  half of all administrators have voted for it, the one concerned counted and voting like any other, a tie not
 *  removing; so of two administrators both must. Only the votes of administrators as they stand count. The team's last
 *  administrator can't be removed, and a vote they once cast on themself is not open while they are the last: it is told
 *  to nobody, and counts again once there is another. Its founder can never be removed, but counts and votes on others
 *  like any other: a vote on them that was once open is over, so it is told to nobody and never carries. The person
 *  stays a member, and the deciders and the reason are recorded. One who voted already carries a removal that has its
 *  majority by voting again; the reason given then is recorded only where no voter's earlier one is still held. While
 *  the vote is open every administrator is told of it, with the reason of the first vote that counts
 *  (`AdministratorRemoval`). Admitted to an administrator's session, whose password it asks
 *  for; the operator's class is refused, by name. */
// canon:ecaq42 — No operator bearer token delivers an authored act
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removing one takes both
// canon:2yqzb2 — Only the last administrator may not step down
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
  | FounderNotRemovable
  | LastAdministrator
  | AlreadyVoted,
  "authored"
> = voteAdministratorRemovalImpl;

/** The caller is the team's last administrator, who can neither step down nor be removed. */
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

/** A vote under way to remove an administrator, who is among those who may act: whose vote is the first that counts, when
 *  it was cast, and the reason given with it, which is `null` once it was expunged. `voteAdministratorRemoval` acts on
 *  it. That others gave reasons too it doesn't say. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
// canon:x2qz0s — With two administrators, removing one takes both
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
export type AdministratorRemoval = {
  readonly kind: "administrator_removal";
  readonly member: Actor;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: Remark | null;
  readonly tally: BallotTally;
};

/** An open ballot on who administers the team. */
export type AdministratorBallot = AdministratorProposed | AdministratorRemoval;

/** Takes nothing, and answers every open ballot on who administers the team, the oldest first, to every administrator
 *  alike, whoever faces a removal included. A member proposed and since deactivated is left out until they are active
 *  again, since nobody can endorse them meanwhile. Admitted to an administrator's session. */
// canon:3k91tn — Members
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
export const administratorBallots: Op<
  Record<never, never>,
  readonly AdministratorBallot[],
  NotASession | NotAnAdministrator,
  "look"
> = administratorBallotsImpl;

/** Answers an administrator what `administratorBallots` does, and any other member none (rule: what waits). A ballot
 *  waits for the caller where its tally's `awaited` names them. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
export type AdministratorBallotsReader = (ctx: CallContext) => readonly AdministratorBallot[];

/** Takes this package's hold, and returns the reader of the open ballots on who administers the team. */
export const administratorBallotsReader: (root: MembersRoot) => AdministratorBallotsReader =
  administratorBallotsReaderImpl;

/** Takes who has a part in a ballot, in order of handle, who has acted, how many must have, and whether a member can
 *  act now; and answers how it stands. One who acted and has no part in it any more isn't counted. Every tally of a
 *  ballot, on who administers the team as on who owns a project, is made here: `kernel/authority` asks it, and works
 *  out none itself. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export const tallyOf: (
  parties: readonly Actor[],
  acted: readonly Actor[],
  needed: number,
  able: (member: Actor) => boolean,
) => BallotTally = tallyOfImpl;

// ---- the website key and the join link ----

/** The daily cap given is not a positive whole number. */
export type CapMalformed = "cap_malformed";

/** The term given is not a whole number of days from 1 to 36,500, a hundred years. */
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

/** A website key that is live, or the join link while it is on: the capabilities its invitations carry, how many it
 *  makes in a day at most, the days each stays usable, who created it or switched it on, and when. Never its secret,
 *  which was answered once and isn't kept. */
// canon:rykj8f — The key and the link invite only ordinary members, under a daily cap
export type WayToJoin = {
  readonly capabilities: readonly WorkingCapability[];
  readonly dailyCap: number;
  readonly invitationDays: number;
  readonly by: Actor;
  readonly at: Instant;
};

/** The two ways to join without a personal invitation, each `null` while it is off. */
export type WaysToJoin = { readonly websiteKey: WayToJoin | null; readonly joinLink: WayToJoin | null };

/** Takes nothing, and answers whether the website key and the join link are on, and what each gives. Admitted to an
 *  administrator's session. */
// canon:waw3dw — An administrator may create a website key
// canon:je0x6v — An administrator may enable one reusable join link
export const waysToJoin: Op<
  Record<never, never>,
  WaysToJoin,
  NotASession | NotAnAdministrator,
  "look"
> = waysToJoinImpl;

// ---- reading members ----

/** Takes a member, and answers what the caller may see of them. Admitted to a member's session. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const memberFacts: Op<
  { readonly member: Actor },
  MemberFacts,
  ArgumentsMalformed | NotASession | MemberAbsent,
  "look"
> = memberFactsImpl;

/** Takes nothing, and answers the caller's own facts, their cover among them: what the interface offers a session
 *  follows from them. Admitted to a member's session. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export const ownFacts: Op<Record<never, never>, MemberFacts, NotASession, "look"> = ownFactsImpl;

/** What a member and the administrators read of that person's being a member: whether their cover and handle are
 *  published together, and whose choice makes it so or not, `null` where neither chose, and they aren't; and since
 *  when they are a member, which a deactivation and a return leave as it was. The cover itself isn't here:
 *  `memberFacts` alone says to whom it is given. */
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export type Membership = {
  readonly member: Actor;
  readonly pairingPublished: boolean;
  readonly decidedBy: "member" | "administrator" | null;
  readonly since: Instant;
};

/** Takes a member, and answers their membership. Admitted to that member's own session, so that they know what they
 *  publish or don't (`setPairingPublished`), and to an administrator's. */
// canon:5eypw9 — Your account
// canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
export const membership: Op<
  { readonly member: Actor },
  Membership,
  ArgumentsMalformed | NotASession | MemberAbsent | NotYours,
  "look"
> = membershipImpl;

/** A page of members by handle, the limit it applied, whether more follow, and the handle to read after (`null` for an
 *  empty page). */
export type MembersPage = {
  readonly members: readonly Actor[];
  readonly limit: number;
  readonly more: boolean;
  readonly after: Actor | null;
};

/** Takes how a handle begins (`null` for any), the member to read after (or `null`) and a limit, and answers a page of
 *  the active members in order of handle, at most 100 whatever limit is given, for choosing one by name. Handles
 *  alone: no cover, and nothing of what a member is or takes part in. Admitted to a member's session, one who doesn't
 *  administer included. */
// canon:t9bwdt — The record shows handles
export const membersByHandle: Op<
  { readonly beginning: string | null; readonly after: Actor | null; readonly limit: number },
  MembersPage,
  ArgumentsMalformed | NotASession,
  "look"
> = membersByHandleImpl;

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

// ---- expunging ----

/** The item names no words that are still held and that the caller may read. */
export type NothingToExpunge = "nothing_to_expunge";

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** The words are the reasons given in a vote to remove a member, as an administrator here or as a project's owner in
 *  `kernel/authority`, and that vote is open: until it is decided or gone nobody may remove them, on any ground. */
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
export type RemovalVoteOpen = "removal_vote_open";

/** A position in the feed of the acts that expunged words about a member under a litigation hold, and in no other
 *  feed: `kernel/authority`'s has a type of its own. Positions only increase, and follow the clock, so that none tells
 *  how many there were. */
// canon:m3nb22 — A count is a disclosure
export type MemberWordsExpungedPosition = Branded<number, "MemberWordsExpungedPosition">;

/** Takes a member and a ground, and removes for good, through `kernel/store`, the reasons written with each change of
 *  that member's status and with each vote to remove them as an administrator, leaving tombstones and the acts they
 *  stood beside (rule: words about a member). A vote whose reason went still counts, and which capabilities were set
 *  stays, being no words of anybody's.
 *
 *  While a vote to remove the member as an administrator is open, the reasons given in it stay, whoever asks and on
 *  whatever ground. The member's other words go, and `waiting` then says that those reasons stayed, to be asked for again
 *  once the vote is over; where nothing but them is held, the act is refused. The reason of a voter who administers no
 *  more stays with them, though their vote counts no more and its reason is told to nobody. The vote is over once
 *  nobody's vote counts, or the one it is on administers no more. A vote on the founder, or on whoever is the last
 *  administrator, is not open (`voteAdministratorRemoval`).
 *
 *  Admitted to the session of an administrator, who holds contribute always. It asks for the member's password. While
 *  any litigation hold stands in the team, or it can't be told whether one does, the confidential ground is refused
 *  and the other three go on. A lawful demand is only of a kind an active profile lists. An export already taken is
 *  beyond reach. Rung: terminal; it can never be undone. */
// canon:2fvj3r — Expunging
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeMemberWords: Op<
  { readonly member: Actor; readonly ground: ExpungeGround },
  { readonly expunged: true; readonly waiting: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NotAnAdministrator
  | MemberAbsent
  | RemovalVoteOpen
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeMemberWordsImpl;

/** Takes this package's hold, a position to read after (`null` for the start) and a limit, of which at most 200 count,
 *  and returns the acts that expunged words about a member while a litigation hold stood in the team, or could not be
 *  asked, in order, each once however many words it took, for the package that keeps the holds, which alone can tell a
 *  hold's placer and the administrators: the ground, by whom and when; and never which words, nor about whom. `next`
 *  is the position to read the next page after (the one given, when none is returned). Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const memberWordsExpungedUnderHold: (
  root: MembersRoot,
  after: MemberWordsExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: MemberWordsExpungedPosition;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: MemberWordsExpungedPosition | null;
} = memberWordsExpungedUnderHoldImpl;
