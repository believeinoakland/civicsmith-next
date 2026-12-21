// The handle of each of authority's ops: who it admits, what it is and what it weighs, and the parser its arguments
// enter by. The contract binds each; `startAuthority` provides their handlers.
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import { OBSERVATION, OWN_SETTINGS, opOf, REASONED, WHO_MAY_ACT } from "./declare.ts";

const SESSION = ["interface"] as const;
const STRANGER = ["stranger"] as const;

// ---- members ----

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const inviteMember: typeof C.inviteMember = opOf({
  name: "invite_member",
  classes: ["interface", "operator"],
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.coverAndCapabilities,
});

export const withdrawInvitation: typeof C.withdrawInvitation = opOf({
  name: "withdraw_invitation",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.invitationArg,
});

export const checkHandle: typeof C.checkHandle = opOf({
  name: "check_handle",
  classes: STRANGER,
  nature: "look",
  parse: args.unknownArgs("invitation", "handle"),
});

export const enroll: typeof C.enroll = opOf({
  name: "enroll",
  classes: STRANGER,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.unknownArgs("invitation", "handle", "password"),
});

export const claim: typeof C.claim = opOf({
  name: "claim",
  classes: STRANGER,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.unknownArgs("oneTime", "handle", "password"),
});

// canon:ecaq42 — No operator bearer token delivers an authored act
export const setCapabilities: typeof C.setCapabilities = opOf({
  name: "set_capabilities",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.memberAndCapabilities,
});

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const deactivateMember: typeof C.deactivateMember = opOf({
  name: "deactivate_member",
  classes: ["interface", "operator"],
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.memberAndReason,
});

export const reactivateMember: typeof C.reactivateMember = opOf({
  name: "reactivate_member",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.memberArg,
});

export const declareExpertise: typeof C.declareExpertise = opOf({
  name: "declare_expertise",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  parse: args.labelArg,
});

export const confirmExpertise: typeof C.confirmExpertise = opOf({
  name: "confirm_expertise",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  parse: args.memberAndLabel,
});

export const withdrawConfirmation: typeof C.withdrawConfirmation = opOf({
  name: "withdraw_confirmation",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  parse: args.memberAndLabel,
});

export const membersWithExpertise: typeof C.membersWithExpertise = opOf({
  name: "members_with_expertise",
  classes: SESSION,
  nature: "look",
  parse: args.labelArg,
});

export const setPairingPublished: typeof C.setPairingPublished = opOf({
  name: "set_pairing_published",
  classes: SESSION,
  nature: "authored",
  weight: OWN_SETTINGS,
  parse: args.pairingArgs,
});

export const recordHostingHolder: typeof C.recordHostingHolder = opOf({
  name: "record_hosting_holder",
  classes: SESSION,
  nature: "authored",
  weight: OBSERVATION,
  parse: args.holderArg,
});

// ---- administrators ----

// canon:ecaq42 — No operator bearer token delivers an authored act
export const endorseAdministrator: typeof C.endorseAdministrator = opOf({
  name: "endorse_administrator",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.endorseArgs,
});

// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const proposeAdministrator: typeof C.proposeAdministrator = opOf({
  name: "propose_administrator",
  classes: ["operator"],
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.candidateArg,
});

// canon:ecaq42 — No operator bearer token delivers an authored act
export const voteAdministratorRemoval: typeof C.voteAdministratorRemoval = opOf({
  name: "vote_administrator_removal",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.removalArgs,
});

export const stepDown: typeof C.stepDown = opOf({
  name: "step_down",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.passwordArg,
});

// ---- the website key and the join link ----

export const createWebsiteKey: typeof C.createWebsiteKey = opOf({
  name: "create_website_key",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.websiteKeyArgs,
});

export const setJoinLink: typeof C.setJoinLink = opOf({
  name: "set_join_link",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.joinLinkArgs,
});

// canon:bc22ad — Using the website key or the join link is a member-side act
export const inviteThroughWebsite: typeof C.inviteThroughWebsite = opOf({
  name: "invite_through_website",
  classes: STRANGER,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.doorArgs("key"),
});

// canon:bc22ad — Using the website key or the join link is a member-side act
export const inviteThroughJoinLink: typeof C.inviteThroughJoinLink = opOf({
  name: "invite_through_join_link",
  classes: STRANGER,
  nature: "authored",
  weight: WHO_MAY_ACT,
  parse: args.doorArgs("link"),
});

// ---- reading members ----

export const memberFacts: typeof C.memberFacts = opOf({
  name: "member_facts",
  classes: SESSION,
  nature: "look",
  parse: args.memberArg,
});

export const ownFacts: typeof C.ownFacts = opOf({
  name: "own_facts",
  classes: SESSION,
  nature: "look",
  parse: args.noArgs,
});

export const roster: typeof C.roster = opOf({ name: "roster", classes: SESSION, nature: "look", parse: args.noArgs });

// ---- projects ----

export const createProject: typeof C.createProject = opOf({
  name: "create_project",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  parse: args.createArgs,
});

export const forkProject: typeof C.forkProject = opOf({
  name: "fork_project",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  target: "project",
  parse: args.forkArgs,
});

export const setProjectSight: typeof C.setProjectSight = opOf({
  name: "set_project_sight",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  target: "project",
  parse: args.sightArgs,
});

export const deactivateProject: typeof C.deactivateProject = opOf({
  name: "deactivate_project",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  target: "project",
  parse: args.projectAndReason,
});

export const reactivateProject: typeof C.reactivateProject = opOf({
  name: "reactivate_project",
  classes: SESSION,
  nature: "authored",
  weight: REASONED,
  target: "project",
  parse: args.projectArg,
});

export const inviteToProject: typeof C.inviteToProject = opOf({
  name: "invite_to_project",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectAndMember,
});

export const joinProject: typeof C.joinProject = opOf({
  name: "join_project",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectArg,
});

export const askToLeave: typeof C.askToLeave = opOf({
  name: "ask_to_leave",
  classes: SESSION,
  nature: "authored",
  weight: OWN_SETTINGS,
  target: "project",
  parse: args.leaveArgs,
});

export const removeParticipant: typeof C.removeParticipant = opOf({
  name: "remove_participant",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.removeArgs,
});

export const agreeOwner: typeof C.agreeOwner = opOf({
  name: "agree_owner",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectAndMember,
});

export const voteOwnerRemoval: typeof C.voteOwnerRemoval = opOf({
  name: "vote_owner_removal",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectMemberReason,
});

export const leaveAsOwner: typeof C.leaveAsOwner = opOf({
  name: "leave_as_owner",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectArg,
});

export const rescueProject: typeof C.rescueProject = opOf({
  name: "rescue_project",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectMemberReason,
});

export const requestToJoin: typeof C.requestToJoin = opOf({
  name: "request_to_join",
  classes: SESSION,
  nature: "authored",
  weight: OWN_SETTINGS,
  target: "project",
  parse: args.requestArgs,
});

export const withdrawRequest: typeof C.withdrawRequest = opOf({
  name: "withdraw_request",
  classes: SESSION,
  nature: "authored",
  weight: OWN_SETTINGS,
  target: "project",
  parse: args.projectArg,
});

export const answerRequest: typeof C.answerRequest = opOf({
  name: "answer_request",
  classes: SESSION,
  nature: "authored",
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.answerArgs,
});

export const joinRequests: typeof C.joinRequests = opOf({
  name: "join_requests",
  classes: SESSION,
  nature: "look",
  parse: args.projectArg,
});

// canon:9vkpjy — Every act on a project checks the actor's own position
export const projectStanding: typeof C.projectStanding = opOf({
  name: "project_standing",
  classes: ["interface", "assistant", "stranger", "scheduler", "operator"],
  nature: "look",
  parse: args.projectArg,
});

export const participants: typeof C.participants = opOf({
  name: "participants",
  classes: SESSION,
  nature: "look",
  parse: args.projectArg,
});

export const projectHistory: typeof C.projectHistory = opOf({
  name: "project_history",
  classes: SESSION,
  nature: "look",
  parse: args.projectArg,
});

export const directory: typeof C.directory = opOf({
  name: "directory",
  classes: SESSION,
  nature: "look",
  parse: args.directoryArgs,
});
