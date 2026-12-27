// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as actions from "@civicsmith/slice-action-keeping";
import type * as bias from "@civicsmith/slice-bias";
import type * as checks from "@civicsmith/slice-case-checks";
import type * as caseDrafts from "@civicsmith/slice-case-drafts";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as citing from "@civicsmith/slice-citing";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as determining from "@civicsmith/slice-determinations";
import type * as looks from "@civicsmith/slice-looks";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as projects from "@civicsmith/slice-projects";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as copies from "@civicsmith/slice-review-copies";
import type * as success from "@civicsmith/slice-success-records";
import type * as time from "@civicsmith/substrate-time";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof authority, "ownProjects" | "projectStanding"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof actions, "projectActions"> &
  Pick<typeof bias, "readLens"> &
  Pick<typeof checks, "acknowledgeForCase"> &
  Pick<
    typeof caseDrafts,
    | "askForDrafting"
    | "drafts"
    | "keptVersions"
    | "openDraftings"
    | "readDraft"
    | "setDraftAside"
    | "setDraftCase"
    | "setDraftingAside"
    | "startDraft"
    | "takeUpDraft"
    | "takeUpDrafting"
    | "writeDraft"
  > &
  Pick<typeof preparation, "checkCase"> &
  Pick<typeof citing, "restoreLeg" | "withdrawLeg"> &
  Pick<typeof contradiction, "readCandidate"> &
  Pick<typeof determining, "determinations"> &
  Pick<typeof stancesOf, "stances"> &
  Pick<typeof projects, "caseReadiness" | "readProject"> &
  Pick<typeof looks, "readFrontier"> &
  Pick<typeof publicRead, "listCases"> &
  Pick<typeof reading, "questionHistory" | "readQuestion"> &
  Pick<typeof copies, "acknowledgeStatement" | "drawCopy" | "readReviewCopy"> &
  Pick<typeof success, "outcomesCarried"> &
  Pick<typeof time, "timeline">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  acknowledgeForCase: opRef("acknowledge_for_case"),
  acknowledgeStatement: opRef("acknowledge_statement"),
  askForDrafting: opRef("ask_for_drafting"),
  caseReadiness: opRef("case_readiness"),
  checkCase: opRef("check_case"),
  courtNotice: opRef("court_notice"),
  determinations: opRef("determinations"),
  drafts: opRef("case_drafts"),
  drawCopy: opRef("draw_review_copy"),
  heldDocument: opRef("held_document"),
  keptVersions: opRef("kept_draft_versions"),
  listCases: opRef("list_cases"),
  openDraftings: opRef("open_draftings"),
  outcomesCarried: opRef("outcomes_carried"),
  ownProjects: opRef("own_projects"),
  projectActions: opRef("project_actions"),
  projectStanding: opRef("project_standing"),
  questionHistory: opRef("question_history"),
  readCandidate: opRef("read_candidate"),
  readDraft: opRef("read_case_draft"),
  readFrontier: opRef("read_frontier"),
  readLens: opRef("read_lens"),
  readProject: opRef("read_project"),
  readQuestion: opRef("read_question"),
  readReviewCopy: opRef("read_review_copy"),
  restoreLeg: opRef("restore_leg"),
  setDraftAside: opRef("set_case_draft_aside"),
  setDraftCase: opRef("set_draft_case"),
  setDraftingAside: opRef("set_drafting_aside"),
  stances: opRef("project_stances"),
  startDraft: opRef("start_case_draft"),
  takeUpDraft: opRef("take_up_case_draft"),
  takeUpDrafting: opRef("take_up_drafting"),
  timeline: opRef("timeline"),
  toldOfCourt: opRef("told_of_court"),
  withdrawLeg: opRef("withdraw_leg"),
  writeDraft: opRef("write_case_draft"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
