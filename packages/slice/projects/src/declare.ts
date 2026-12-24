// What this package declares: itself and its ops, with the parsers their arguments enter by from outside.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ACCOUNT_ID, PROJECT_SELECTION_ID, PROJECT_WORK_ID, STANCE_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import { PARSE, type Parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  "found-calc",
  "found-civil-time",
  "intake-acquisition",
  "intake-capture",
  "intake-file-safety",
  "kernel-authority",
  "kernel-grammar",
  "kernel-notice",
  "kernel-ops",
  "kernel-provenance",
  "kernel-record",
  "kernel-scheduler",
  "kernel-store",
  "kernel-work",
  "slice-basis",
  "slice-bias",
  "slice-case-drafts",
  "slice-content",
  "slice-find",
  "slice-import",
  "slice-inquiry",
  "slice-operations",
  "slice-public-read",
  "slice-publication",
  "slice-registers",
  "slice-steps",
  "slice-understanding",
  "substrate-entities",
  "substrate-money",
  "substrate-organisations",
  "substrate-time",
];

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export const PROJECTS_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([PROJECT_WORK_ID, PROJECT_SELECTION_ID, STANCE_ID, ACCOUNT_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<ProjectScope>;

// ---- the ops ----

/** The kind of object every act here names. */
export const PROJECT_TARGET = "project";

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];

const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", dryRun: false }) as const;
const parsed = <A, Codes extends string>(parse: Parser<A>) => parse as (input: unknown) => Outcome<A, Codes>;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung = "reversible",
  isForGood = false,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name),
      // Every act names its project, by which a screen asks beforehand whether a member may take it.
      target: PROJECT_TARGET,
      classes: SESSION,
      nature: "authored",
      weight: { rung, neverUndone: isForGood, effectOutside: false } as Weight,
      parse: parsed(parse),
      ...(isForGood ? { asksPassword: true } : {}),
    }),
    `the op ${name}`,
  );
}
function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  classes: readonly CallerClass[] = LOOKERS,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name),
      target: null,
      classes,
      nature: "look",
      parse: parsed(parse),
      model: classes.includes("assistant") ? modelUse(name) : undefined,
    }),
    `the op ${name}`,
  );
}

export const closeProject: typeof C.closeProject = authored("close_project", PARSE.closeProject, "reasoned");
export const reopenProject: typeof C.reopenProject = authored("reopen_project", PARSE.reopenProject, "reasoned");
export const projectLife: typeof C.projectLife = look("project_life", PARSE.projectLife);
export const projectStage: typeof C.projectStage = look("project_stage", PARSE.projectStage);
export const caseReadiness: typeof C.caseReadiness = look("case_readiness", PARSE.caseReadiness);

export const stateObjective: typeof C.stateObjective = authored("state_objective", PARSE.stateObjective, "reasoned");
export const setCondition: typeof C.setCondition = authored("set_condition", PARSE.setCondition, "reasoned");
export const objectiveHistory: typeof C.objectiveHistory = look("objective_history", PARSE.objectiveHistory);
export const progressOf: typeof C.progressOf = look("objective_progress", PARSE.progressOf);
export const instancesOf: typeof C.instancesOf = look("need_instances", PARSE.instancesOf);
export const gapsOf: typeof C.gapsOf = look("objective_gaps", PARSE.gapsOf);

export const declareBar: typeof C.declareBar = authored("declare_bar", PARSE.declareBar, "reasoned");
export const projectBar: typeof C.projectBar = look("project_bar", PARSE.projectBar);

export const drawOn: typeof C.drawOn = authored("draw_on_question", PARSE.drawOn);
export const setStance: typeof C.setStance = authored("set_stance", PARSE.setStance, "reasoned");
export const standOn: typeof C.standOn = authored("stand_on_version", PARSE.standOn);
export const conclude: typeof C.conclude = authored("conclude_in_project", PARSE.conclude, "reasoned");
export const withdrawConclusion: typeof C.withdrawConclusion = authored(
  "withdraw_project_conclusion",
  PARSE.withdrawConclusion,
  "reasoned",
);
export const lookedAgain: typeof C.lookedAgain = authored("looked_again", PARSE.lookedAgain, "reasoned");
export const applyInProject: typeof C.applyInProject = authored("apply_in_project", PARSE.applyInProject);
export const stances: typeof C.stances = look("project_stances", PARSE.stances);
export const readStance: typeof C.readStance = look("read_stance", PARSE.readStance);
export const whereEvidenceStands: typeof C.whereEvidenceStands = look(
  "where_evidence_stands",
  PARSE.whereEvidenceStands,
);

export const flagsOn: typeof C.flagsOn = look("project_flags", PARSE.flagsOn);
export const lookedAtFlag: typeof C.lookedAtFlag = authored("looked_at_flag", PARSE.lookedAtFlag, "reasoned");

export const changeSelection: typeof C.changeSelection = authored("change_selection", PARSE.changeSelection);
export const undoSelection: typeof C.undoSelection = authored("undo_selection", PARSE.undoSelection);
export const selection: typeof C.selection = look("project_selection", PARSE.selection);
export const selectionHistory: typeof C.selectionHistory = look("project_selection_history", PARSE.selectionHistory);
export const projectSkeleton: typeof C.projectSkeleton = look("project_skeleton", PARSE.projectSkeleton, SESSION);

export const setMilestone: typeof C.setMilestone = authored("set_milestone", PARSE.setMilestone);
export const takeOffMilestone: typeof C.takeOffMilestone = authored(
  "take_off_milestone",
  PARSE.takeOffMilestone,
  "reasoned",
);
export const remindMeOfMilestone: typeof C.remindMeOfMilestone = authored(
  "remind_me_of_milestone",
  PARSE.remindMeOfMilestone,
);
export const milestones: typeof C.milestones = look("project_milestones", PARSE.milestones);

export const draftReport: typeof C.draftReport = look("draft_status_report", PARSE.draftReport);
export const keepReport: typeof C.keepReport = authored("keep_status_report", PARSE.keepReport);
export const reports: typeof C.reports = look("status_reports", PARSE.reports);

export const keepInterview: typeof C.keepInterview = authored("keep_interview", PARSE.keepInterview);
export const shareNote: typeof C.shareNote = authored("share_note", PARSE.shareNote);
export const recordClaim: typeof C.recordClaim = authored("record_claim", PARSE.recordClaim);
export const tieToClaim: typeof C.tieToClaim = authored("tie_to_claim", PARSE.tieToClaim);
export const withdrawAccount: typeof C.withdrawAccount = authored("withdraw_account", PARSE.withdrawAccount);
export const accounts: typeof C.accounts = look("project_accounts", PARSE.accounts);

export const keepOwnWords: typeof C.keepOwnWords = authored("keep_own_words", PARSE.keepOwnWords);
export const ownWords: typeof C.ownWords = look("own_words", PARSE.ownWords, SESSION);

export const watchWork: typeof C.watchWork = authored("watch_work", PARSE.watchWork);
export const readProject: typeof C.readProject = look("read_project", PARSE.readProject);
export const startFrom: typeof C.startFrom = authored("start_from_project", PARSE.startFrom);
export const ifTheyLeave: typeof C.ifTheyLeave = look("if_they_leave", PARSE.ifTheyLeave, SESSION);

export const projectWordsKept: typeof C.projectWordsKept = look("project_words_kept", PARSE.projectWordsKept);
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeFromProject: typeof C.expungeFromProject = authored(
  "expunge_from_project",
  PARSE.expungeFromProject,
  "terminal",
  true,
);
