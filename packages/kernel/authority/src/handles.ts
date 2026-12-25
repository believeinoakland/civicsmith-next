// The handle of each of authority's ops: who it admits, what it is and what it weighs, and the parser its arguments
// enter by. The contract binds each; `startAuthority` provides their handlers.
import { shapes } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import {
  authoredOp,
  FOR_GOOD,
  lookOp,
  OBSERVATION,
  OWN_SETTINGS,
  REASONED,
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
  weight: OWN_SETTINGS,
  parse: args.pairingArgs,
});

export const recordHostingHolder: typeof C.recordHostingHolder = authoredOp({
  name: "record_hosting_holder",
  classes: SESSION,
  weight: OBSERVATION,
  parse: args.holderArg,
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

export const roster: typeof C.roster = lookOp({ name: "roster", classes: SESSION, parse: args.noArgs });

// ---- projects ----

export const createProject: typeof C.createProject = authoredOp({
  name: "create_project",
  classes: SESSION,
  weight: REVERSIBLE,
  parse: args.createArgs,
});

export const forkProject: typeof C.forkProject = authoredOp({
  name: "fork_project",
  classes: SESSION,
  weight: REVERSIBLE,
  target: "project",
  parse: args.forkArgs,
});

export const setProjectSight: typeof C.setProjectSight = authoredOp({
  name: "set_project_sight",
  classes: SESSION,
  weight: REVERSIBLE,
  target: "project",
  parse: args.sightArgs,
});

export const deactivateProject: typeof C.deactivateProject = authoredOp({
  name: "deactivate_project",
  classes: SESSION,
  weight: REVERSIBLE,
  target: "project",
  parse: args.projectAndReason,
});

export const reactivateProject: typeof C.reactivateProject = authoredOp({
  name: "reactivate_project",
  classes: SESSION,
  weight: REVERSIBLE,
  target: "project",
  parse: args.projectArg,
});

export const setCounselMatter: typeof C.setCounselMatter = authoredOp({
  name: "set_counsel_matter",
  classes: SESSION,
  weight: REASONED,
  target: "project",
  parse: args.counselArgs,
});

export const declareKindsOfWork: typeof C.declareKindsOfWork = authoredOp({
  name: "declare_kinds_of_work",
  classes: SESSION,
  weight: REVERSIBLE,
  target: "project",
  parse: args.kindsArgs,
});

export const declareStake: typeof C.declareStake = authoredOp({
  name: "declare_stake",
  classes: SESSION,
  weight: REVERSIBLE,
  target: "project",
  parse: args.stakeArgs,
});

// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
export const projectMarks: typeof C.projectMarks = lookOp({
  name: "project_marks",
  classes: ["interface", "assistant"],
  parse: args.projectArg,
  model: {
    purpose:
      "Read what your run's project declares of itself: its kinds of work, which shape what you suggest and nothing else; whether it is a counsel matter; and the team's stake in it.",
    args: shapes.record("The project to read.", { project: shapes.text("The project's id.") }),
  },
});

export const inviteToProject: typeof C.inviteToProject = authoredOp({
  name: "invite_to_project",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectAndMember,
});

export const joinProject: typeof C.joinProject = authoredOp({
  name: "join_project",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectArg,
});

export const askToLeave: typeof C.askToLeave = authoredOp({
  name: "ask_to_leave",
  classes: SESSION,
  weight: OWN_SETTINGS,
  target: "project",
  parse: args.leaveArgs,
});

export const removeParticipant: typeof C.removeParticipant = authoredOp({
  name: "remove_participant",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.removeArgs,
});

export const agreeOwner: typeof C.agreeOwner = authoredOp({
  name: "agree_owner",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectMemberReason,
});

export const voteOwnerRemoval: typeof C.voteOwnerRemoval = authoredOp({
  name: "vote_owner_removal",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectMemberReason,
});

export const leaveAsOwner: typeof C.leaveAsOwner = authoredOp({
  name: "leave_as_owner",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectArg,
});

export const rescueProject: typeof C.rescueProject = authoredOp({
  name: "rescue_project",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.projectMemberReason,
});

export const requestToJoin: typeof C.requestToJoin = authoredOp({
  name: "request_to_join",
  classes: SESSION,
  weight: OWN_SETTINGS,
  target: "project",
  parse: args.requestArgs,
});

export const withdrawRequest: typeof C.withdrawRequest = authoredOp({
  name: "withdraw_request",
  classes: SESSION,
  weight: OWN_SETTINGS,
  target: "project",
  parse: args.projectArg,
});

export const answerRequest: typeof C.answerRequest = authoredOp({
  name: "answer_request",
  classes: SESSION,
  weight: WHO_MAY_ACT,
  target: "project",
  parse: args.answerArgs,
});

export const joinRequests: typeof C.joinRequests = lookOp({
  name: "join_requests",
  classes: SESSION,
  parse: args.projectArg,
});

// canon:9vkpjy — Every act on a project checks the actor's own position
export const projectStanding: typeof C.projectStanding = lookOp({
  name: "project_standing",
  classes: ["interface", "assistant", "stranger", "scheduler", "operator"],
  parse: args.projectArg,
  model: {
    purpose:
      "Read a project's name, whether it is open, and where you stand in it. You see only the project your run is over.",
    args: shapes.record("The project to read.", { project: shapes.text("The project's id.") }),
  },
});

export const participants: typeof C.participants = lookOp({
  name: "participants",
  classes: SESSION,
  parse: args.projectArg,
});

export const projectHistory: typeof C.projectHistory = lookOp({
  name: "project_history",
  classes: SESSION,
  parse: args.projectArg,
});

export const directory: typeof C.directory = lookOp({
  name: "directory",
  classes: SESSION,
  parse: args.directoryArgs,
});

// ---- expunging ----

// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeWords: typeof C.expungeWords = authoredOp({
  name: "expunge_words",
  classes: SESSION,
  weight: FOR_GOOD,
  asksPassword: true,
  parse: args.expungeArgs,
});
