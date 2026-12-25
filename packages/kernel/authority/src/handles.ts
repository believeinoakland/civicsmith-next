// The handle of each of authority's ops: who it admits, what it is and what it weighs, and the parser its arguments
// enter by. The contract binds each; `startAuthority` provides their handlers.
import { shapes } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import * as args from "./args.ts";
import { authoredOp, FOR_GOOD, lookOp, OWN_SETTINGS, REASONED, REVERSIBLE, WHO_MAY_ACT } from "./declare.ts";

const SESSION = ["interface"] as const;

// ---- the roster ----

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

export const ownProjects: typeof C.ownProjects = lookOp({
  name: "own_projects",
  classes: SESSION,
  parse: args.noArgs,
});

export const projectOrigin: typeof C.projectOrigin = lookOp({
  name: "project_origin",
  classes: SESSION,
  parse: args.projectArg,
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
