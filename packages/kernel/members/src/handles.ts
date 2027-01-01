// The handle of each of this package's ops: who it admits, what it is and what it weighs, and the parser its arguments
// enter by. The contract binds each; `startMembers` provides their handlers.
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import {
  authoredOp,
  FOR_GOOD,
  lookOp,
  OBSERVATION,
  OWN_SETTINGS,
  REVERSIBLE,
  TERMINAL,
  WHO_MAY_ACT,
} from "./declare.ts";

const SESSION = ["interface"] as const;
const STRANGER = ["stranger"] as const;

// ---- members ----

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const inviteMember: typeof C.inviteMember = authoredOp({
  name: "invite_member",
  classes: ["interface", "operator"],
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.coverAndCapabilities,
});

export const withdrawInvitation: typeof C.withdrawInvitation = authoredOp({
  name: "withdraw_invitation",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.invitationArg,
});

export const invitations: typeof C.invitations = lookOp({
  name: "invitations",
  classes: SESSION,
  parse: args.noArgs,
});

export const readInvitation: typeof C.readInvitation = lookOp({
  name: "read_invitation",
  classes: STRANGER,
  parse: args.unknownArgs("invitation"),
});

export const checkHandle: typeof C.checkHandle = lookOp({
  name: "check_handle",
  classes: STRANGER,
  parse: args.unknownArgs("invitation", "handle"),
});

export const enroll: typeof C.enroll = authoredOp({
  name: "enroll",
  classes: STRANGER,
  weight: WHO_MAY_ACT,
  parse: args.unknownArgs("invitation", "handle", "password"),
});

export const claim: typeof C.claim = authoredOp({
  name: "claim",
  classes: STRANGER,
  weight: WHO_MAY_ACT,
  parse: args.unknownArgs("oneTime", "handle", "password"),
});

// canon:ecaq42 — No operator bearer token delivers an authored act
export const setCapabilities: typeof C.setCapabilities = authoredOp({
  name: "set_capabilities",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.memberAndCapabilities,
});

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const deactivateMember: typeof C.deactivateMember = authoredOp({
  name: "deactivate_member",
  classes: ["interface", "operator"],
  weight: WHO_MAY_ACT,
  parse: args.deactivationArgs,
});

export const memberPauses: typeof C.memberPauses = lookOp({
  name: "member_pauses",
  classes: ["interface", "operator"],
  parse: args.memberArg,
});

export const reactivateMember: typeof C.reactivateMember = authoredOp({
  name: "reactivate_member",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.memberArg,
});

export const declareExpertise: typeof C.declareExpertise = authoredOp({
  name: "declare_expertise",
  classes: SESSION,
  weight: TERMINAL,
  parse: args.labelArg,
});

export const confirmExpertise: typeof C.confirmExpertise = authoredOp({
  name: "confirm_expertise",
  classes: SESSION,
  weight: REVERSIBLE,
  parse: args.memberAndLabel,
});

export const withdrawConfirmation: typeof C.withdrawConfirmation = authoredOp({
  name: "withdraw_confirmation",
  classes: SESSION,
  weight: REVERSIBLE,
  parse: args.memberAndLabel,
});

export const membersWithExpertise: typeof C.membersWithExpertise = lookOp({
  name: "members_with_expertise",
  classes: SESSION,
  parse: args.labelArg,
});

export const setPairingPublished: typeof C.setPairingPublished = authoredOp({
  name: "set_pairing_published",
  classes: SESSION,
  weight: REVERSIBLE,
  parse: args.pairingArgs,
});

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const giveCover: typeof C.giveCover = authoredOp({
  name: "give_cover",
  classes: SESSION,
  weight: TERMINAL,
  parse: args.memberAndCover,
});

export const recordHostingHolder: typeof C.recordHostingHolder = authoredOp({
  name: "record_hosting_holder",
  classes: SESSION,
  weight: OBSERVATION,
  parse: args.holderArg,
});

export const hostingHolder: typeof C.hostingHolder = lookOp({
  name: "hosting_holder",
  classes: SESSION,
  parse: args.noArgs,
});

// ---- administrators ----

// canon:ecaq42 — No operator bearer token delivers an authored act
export const endorseAdministrator: typeof C.endorseAdministrator = authoredOp({
  name: "endorse_administrator",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.candidateArg,
});

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const proposeAdministrator: typeof C.proposeAdministrator = authoredOp({
  name: "propose_administrator",
  classes: ["operator"],
  weight: WHO_MAY_ACT,
  parse: args.candidateArg,
});

// canon:ecaq42 — No operator bearer token delivers an authored act
export const voteAdministratorRemoval: typeof C.voteAdministratorRemoval = authoredOp({
  name: "vote_administrator_removal",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.removalArgs,
});

export const administratorBallots: typeof C.administratorBallots = lookOp({
  name: "administrator_ballots",
  classes: SESSION,
  parse: args.noArgs,
});

export const stepDown: typeof C.stepDown = authoredOp({
  name: "step_down",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.noArgs,
});

// ---- the website key and the join link ----

export const createWebsiteKey: typeof C.createWebsiteKey = authoredOp({
  name: "create_website_key",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: true,
  parse: args.websiteKeyArgs,
});

export const withdrawWebsiteKey: typeof C.withdrawWebsiteKey = authoredOp({
  name: "withdraw_website_key",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  parse: args.noArgs,
});

export const setJoinLink: typeof C.setJoinLink = authoredOp({
  name: "set_join_link",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  asksPassword: ({ on }) => on,
  parse: args.joinLinkArgs,
});

// canon:bc22ad — Using the website key or the join link is a member-side act
export const inviteThroughWebsite: typeof C.inviteThroughWebsite = authoredOp({
  name: "invite_through_website",
  classes: STRANGER,
  weight: WHO_MAY_ACT,
  parse: args.doorArgs("key"),
});

// canon:bc22ad — Using the website key or the join link is a member-side act
export const inviteThroughJoinLink: typeof C.inviteThroughJoinLink = authoredOp({
  name: "invite_through_join_link",
  classes: STRANGER,
  weight: WHO_MAY_ACT,
  parse: args.doorArgs("link"),
});

export const waysToJoin: typeof C.waysToJoin = lookOp({
  name: "ways_to_join",
  classes: SESSION,
  parse: args.noArgs,
});

// ---- reading members ----

export const memberFacts: typeof C.memberFacts = lookOp({
  name: "member_facts",
  classes: SESSION,
  parse: args.memberArg,
});

export const ownFacts: typeof C.ownFacts = lookOp({
  name: "own_facts",
  classes: SESSION,
  parse: args.noArgs,
});

export const ownSettings: typeof C.ownSettings = lookOp({
  name: "own_settings",
  classes: SESSION,
  parse: args.noArgs,
});

export const setOwnSettings: typeof C.setOwnSettings = authoredOp({
  name: "set_own_settings",
  classes: SESSION,
  weight: OWN_SETTINGS,
  parse: args.settingsArgs,
});

export const membership: typeof C.membership = lookOp({
  name: "membership",
  classes: SESSION,
  parse: args.memberArg,
});

export const membersByHandle: typeof C.membersByHandle = lookOp({
  name: "members_by_handle",
  classes: SESSION,
  parse: args.beginningArgs,
});

// ---- expunging ----

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeMemberWords: typeof C.expungeMemberWords = authoredOp({
  name: "expunge_member_words",
  classes: SESSION,
  weight: FOR_GOOD,
  asksPassword: true,
  parse: args.expungeArgs,
});
