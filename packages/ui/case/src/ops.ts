// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as inbox from "@civicsmith/intake-inbox";
import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type * as actions from "@civicsmith/slice-action-keeping";
import type * as bias from "@civicsmith/slice-bias";
import type * as checks from "@civicsmith/slice-case-checks";
import type * as caseDrafts from "@civicsmith/slice-case-drafts";
import type * as evidence from "@civicsmith/slice-case-evidence";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as signing from "@civicsmith/slice-case-signing";
import type * as citing from "@civicsmith/slice-citing";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as determining from "@civicsmith/slice-determinations";
import type * as looks from "@civicsmith/slice-looks";
import type * as journal from "@civicsmith/slice-project-journal";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as projects from "@civicsmith/slice-projects";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as renditions from "@civicsmith/slice-renditions";
import type * as copies from "@civicsmith/slice-review-copies";
import type * as success from "@civicsmith/slice-success-records";
import type * as time from "@civicsmith/substrate-time";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof inbox, "discardItems" | "inboxItem"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "ownProjects" | "participants" | "projectStanding"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof actions, "projectActions"> &
  Pick<typeof bias, "readLens"> &
  Pick<typeof checks, "acknowledgeForCase" | "expungeFromChecks"> &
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
  Pick<
    typeof evidence,
    | "askForCredits"
    | "checkHomeDetails"
    | "chooseCredit"
    | "creditAsked"
    | "credits"
    | "expungeMyCredit"
    | "homeDetails"
    | "leaveOutOfCase"
    | "readyEvidence"
    | "sayHowTheyKnow"
  > &
  Pick<typeof renditions, "markPhoto" | "photoMarks" | "saySoldText" | "withdrawMark"> &
  Pick<
    typeof preparation,
    "checkCase" | "endHold" | "prepareCase" | "preparedCases" | "readPrepared" | "settlePrepared"
  > &
  Pick<
    typeof signing,
    "askToSign" | "goOnPublishing" | "judgeThinking" | "signCase" | "signings" | "thinkingJudged" | "whatToSign"
  > &
  Pick<typeof credentials, "keyRoster" | "registerOwnKey"> &
  Pick<typeof journal, "accounts" | "milestones" | "reports"> &
  Pick<typeof citing, "restoreLeg" | "withdrawLeg"> &
  Pick<typeof contradiction, "readCandidate"> &
  Pick<typeof determining, "determinations"> &
  Pick<typeof stancesOf, "stances"> &
  Pick<typeof projects, "caseReadiness" | "readProject"> &
  Pick<typeof looks, "readFrontier"> &
  Pick<typeof publicRead, "listCases"> &
  Pick<typeof reading, "questionHistory" | "readQuestion"> &
  Pick<
    typeof copies,
    | "acknowledgeStatement"
    | "commentOnDraft"
    | "commentsOnDraft"
    | "drawCopy"
    | "expungeFromDraft"
    | "exportReviewCopy"
    | "grantReview"
    | "grants"
    | "readReviewCopy"
    | "recordReading"
    | "revokeReview"
  > &
  Pick<typeof success, "outcomesCarried"> &
  Pick<typeof time, "timeline"> &
  Pick<typeof feed, "readFeed">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  accounts: opRef("accounts"),
  acknowledgeForCase: opRef("acknowledge_for_case"),
  acknowledgeStatement: opRef("acknowledge_statement"),
  askForCredits: opRef("ask_for_credits"),
  askForDrafting: opRef("ask_for_drafting"),
  askToSign: opRef("ask_to_sign"),
  caseReadiness: opRef("case_readiness"),
  checkCase: opRef("check_case"),
  checkHomeDetails: opRef("check_home_details"),
  chooseCredit: opRef("choose_credit"),
  commentOnDraft: opRef("comment_on_case_draft"),
  commentsOnDraft: opRef("comments_on_case_draft"),
  courtNotice: opRef("court_notice"),
  creditAsked: opRef("credit_asked"),
  credits: opRef("credits"),
  determinations: opRef("determinations"),
  discardItems: opRef("discard_items"),
  drafts: opRef("case_drafts"),
  drawCopy: opRef("draw_review_copy"),
  endHold: opRef("end_hold"),
  exportReviewCopy: opRef("export_review_copy"),
  expungeFromChecks: opRef("expunge_from_checks"),
  expungeFromDraft: opRef("expunge_from_case_draft"),
  expungeMyCredit: opRef("expunge_my_credit"),
  goOnPublishing: opRef("go_on_publishing"),
  grantReview: opRef("grant_review"),
  grants: opRef("review_grants"),
  heldDocument: opRef("held_document"),
  homeDetails: opRef("home_details"),
  inboxItem: opRef("inbox_item"),
  judgeThinking: opRef("judge_thinking"),
  keptVersions: opRef("kept_draft_versions"),
  keyRoster: opRef("key_roster"),
  leaveOutOfCase: opRef("leave_out_of_case"),
  listCases: opRef("list_cases"),
  markPhoto: opRef("mark_photo"),
  milestones: opRef("milestones"),
  openDraftings: opRef("open_draftings"),
  outcomesCarried: opRef("outcomes_carried"),
  ownProjects: opRef("own_projects"),
  participants: opRef("participants"),
  photoMarks: opRef("photo_marks"),
  prepareCase: opRef("prepare_case"),
  preparedCases: opRef("prepared_cases"),
  projectActions: opRef("project_actions"),
  projectStanding: opRef("project_standing"),
  questionHistory: opRef("question_history"),
  readCandidate: opRef("read_candidate"),
  readDraft: opRef("read_case_draft"),
  readFeed: opRef("read_feed"),
  readFrontier: opRef("read_frontier"),
  readLens: opRef("read_lens"),
  readPrepared: opRef("read_prepared"),
  readProject: opRef("read_project"),
  readQuestion: opRef("read_question"),
  readReviewCopy: opRef("read_review_copy"),
  readText: opRef("read_text"),
  readyEvidence: opRef("ready_evidence"),
  recordReading: opRef("record_review_reading"),
  registerOwnKey: opRef("register_own_key"),
  reports: opRef("reports"),
  restoreLeg: opRef("restore_leg"),
  revokeReview: opRef("revoke_review"),
  sayHowTheyKnow: opRef("say_how_they_know"),
  saySoldText: opRef("say_sold_text"),
  setDraftAside: opRef("set_case_draft_aside"),
  setDraftCase: opRef("set_draft_case"),
  setDraftingAside: opRef("set_drafting_aside"),
  settlePrepared: opRef("settle_prepared"),
  signCase: opRef("sign_case"),
  signings: opRef("signings"),
  stances: opRef("project_stances"),
  startDraft: opRef("start_case_draft"),
  takeUpDraft: opRef("take_up_case_draft"),
  takeUpDrafting: opRef("take_up_drafting"),
  thinkingJudged: opRef("thinking_judged"),
  timeline: opRef("timeline"),
  toldOfCourt: opRef("told_of_court"),
  whatToSign: opRef("what_to_sign"),
  withdrawLeg: opRef("withdraw_leg"),
  withdrawMark: opRef("withdraw_photo_mark"),
  writeDraft: opRef("write_case_draft"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
