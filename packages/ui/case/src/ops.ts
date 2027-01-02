// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as inbox from "@civicsmith/intake-inbox";
import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type * as actions from "@civicsmith/slice-action-keeping";
import type * as assistant from "@civicsmith/slice-assistant";
import type * as bias from "@civicsmith/slice-bias";
import type * as checks from "@civicsmith/slice-case-checks";
import type * as caseDrafts from "@civicsmith/slice-case-drafts";
import type * as evidence from "@civicsmith/slice-case-evidence";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as signing from "@civicsmith/slice-case-signing";
import type * as citing from "@civicsmith/slice-citing";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as determining from "@civicsmith/slice-determinations";
import type * as docket from "@civicsmith/slice-docket";
import type * as docketInbox from "@civicsmith/slice-docket-inbox";
import type * as docketSigning from "@civicsmith/slice-docket-signing";
import type * as finding from "@civicsmith/slice-find";
import type * as imports from "@civicsmith/slice-import";
import type * as arrivals from "@civicsmith/slice-import-arrivals";
import type * as lenses from "@civicsmith/slice-import-lens";
import type * as looks from "@civicsmith/slice-looks";
import type * as journal from "@civicsmith/slice-project-journal";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as projects from "@civicsmith/slice-projects";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as renditions from "@civicsmith/slice-renditions";
import type * as copies from "@civicsmith/slice-review-copies";
import type * as success from "@civicsmith/slice-success-records";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as norms from "@civicsmith/substrate-norms";
import type * as time from "@civicsmith/substrate-time";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof inbox, "discardItems" | "inboxItem" | "messagesNaming"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "ownProjects" | "participants" | "projectStanding"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof actions, "projectActions"> &
  Pick<typeof assistant, "setFindAside"> &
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
    | "expungeFromEvidence"
    | "expungeMyCredit"
    | "homeDetails"
    | "leaveOutOfCase"
    | "readyEvidence"
    | "sayHowTheyKnow"
  > &
  Pick<typeof renditions, "copyHolds" | "markPhoto" | "photoMarks" | "saySoldText" | "withdrawMark"> &
  Pick<
    typeof preparation,
    | "agreeToCase"
    | "checkCase"
    | "endHold"
    | "prepareCase"
    | "preparedCases"
    | "readPrepared"
    | "settlePrepared"
    | "withholdAgreement"
  > &
  Pick<
    typeof signing,
    | "askedToSign"
    | "askToSign"
    | "goOnPublishing"
    | "judgeThinking"
    | "openRequests"
    | "signCase"
    | "signings"
    | "thinkingJudged"
    | "whatToSign"
  > &
  Pick<typeof credentials, "keyRoster" | "registerOwnKey"> &
  Pick<typeof journal, "accounts" | "milestones" | "reports"> &
  Pick<
    typeof citing,
    | "citeLeg"
    | "restoreLeg"
    | "sayWhetherAgainst"
    | "setAsideSuggestedVersion"
    | "suggestedAgainst"
    | "versionsOf"
    | "withdrawLeg"
  > &
  Pick<
    typeof docket,
    | "arrivalsToName"
    | "declineFiling"
    | "expungeFromDocket"
    | "fileToDocket"
    | "filings"
    | "markPressure"
    | "readFiling"
    | "restateFiling"
    | "takeBackFiling"
  > &
  Pick<
    typeof docketInbox,
    | "askForResponses"
    | "claimsSetAside"
    | "expungeFromDocketInbox"
    | "fileSubmission"
    | "openSuggestedResponses"
    | "sentToCase"
    | "setClaimAside"
    | "setResponseAside"
    | "standingOf"
    | "subjectsOf"
    | "takeUpResponse"
  > &
  Pick<
    typeof docketSigning,
    | "beforeDeletion"
    | "citationsMoved"
    | "deleteForCause"
    | "docketOwes"
    | "expungeReasons"
    | "letMaterialIn"
    | "numbersSaid"
    | "placeEntry"
    | "placings"
    | "prepareEntry"
    | "settleCaseNumbers"
    | "settleFindingNumbers"
    | "withdrawEditions"
  > &
  Pick<
    typeof imports,
    | "acceptImported"
    | "clearFlag"
    | "expungeImported"
    | "fileMaterials"
    | "flagImported"
    | "importedCalculations"
    | "importedCase"
    | "importedCases"
    | "importedCheck"
    | "importedEdition"
    | "importedEditions"
    | "importedFindings"
    | "importedGaps"
    | "importedMaterials"
    | "importedReasons"
    | "importHistory"
    | "keepAcceptance"
    | "withdrawAcceptance"
  > &
  Pick<
    typeof arrivals,
    | "addFile"
    | "bringings"
    | "checkAgain"
    | "completeWith"
    | "docketSeen"
    | "docketWatch"
    | "expungeDocketEntry"
    | "finishFiles"
    | "importFromAddress"
    | "openBringing"
    | "putPiece"
    | "readDocketNow"
    | "stopBringing"
    | "stopWatching"
    | "takeUpBringing"
    | "watchDocket"
  > &
  Pick<typeof lenses, "reruns" | "startRerun" | "weighImported"> &
  Pick<typeof finding, "search"> &
  Pick<typeof contradiction, "candidates" | "readCandidate"> &
  Pick<typeof determining, "determinations" | "readDetermination"> &
  Pick<typeof stancesOf, "stances"> &
  Pick<typeof projects, "caseReadiness" | "readProject"> &
  Pick<typeof looks, "readFrontier"> &
  Pick<typeof publicRead, "listCases" | "readCase" | "readDocket"> &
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
    | "readingsWaiting"
    | "recordReading"
    | "revokeReview"
  > &
  Pick<typeof success, "outcomesCarried"> &
  Pick<typeof analysis, "readCalculation"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof norms, "namesOfNorms"> &
  Pick<typeof time, "readEvent" | "timeline">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  agreeToCase: opRef("agree_to_case"),
  acceptImported: opRef("accept_imported"),
  accounts: opRef("accounts"),
  acknowledgeForCase: opRef("acknowledge_for_case"),
  acknowledgeStatement: opRef("acknowledge_statement"),
  addFile: opRef("add_file"),
  arrivalsToName: opRef("arrivals_to_name"),
  askedToSign: opRef("asked_to_sign"),
  askForCredits: opRef("ask_for_credits"),
  askForDrafting: opRef("ask_for_drafting"),
  askForResponses: opRef("ask_for_responses"),
  askToSign: opRef("ask_to_sign"),
  beforeDeletion: opRef("before_deletion"),
  bringings: opRef("bringings"),
  caseReadiness: opRef("case_readiness"),
  checkAgain: opRef("check_again"),
  checkCase: opRef("check_case"),
  checkHomeDetails: opRef("check_home_details"),
  chooseCredit: opRef("choose_credit"),
  citationsMoved: opRef("citations_moved"),
  citeLeg: opRef("cite_leg"),
  claimsSetAside: opRef("claims_set_aside"),
  clearFlag: opRef("clear_flag"),
  commentOnDraft: opRef("comment_on_case_draft"),
  commentsOnDraft: opRef("comments_on_case_draft"),
  completeWith: opRef("complete_with"),
  courtNotice: opRef("court_notice"),
  creditAsked: opRef("credit_asked"),
  credits: opRef("credits"),
  declineFiling: opRef("decline_filing"),
  deleteForCause: opRef("delete_for_cause"),
  determinations: opRef("determinations"),
  discardItems: opRef("discard_items"),
  docketOwes: opRef("docket_owes"),
  docketSeen: opRef("docket_seen"),
  docketWatch: opRef("docket_watch"),
  drafts: opRef("case_drafts"),
  drawCopy: opRef("draw_review_copy"),
  endHold: opRef("end_hold"),
  exportReviewCopy: opRef("export_review_copy"),
  expungeDocketEntry: opRef("expunge_docket_entry"),
  expungeFromChecks: opRef("expunge_from_checks"),
  expungeFromDocket: opRef("expunge_from_docket"),
  expungeFromDocketInbox: opRef("expunge_from_docket_inbox"),
  expungeFromDraft: opRef("expunge_from_case_draft"),
  expungeImported: opRef("expunge_imported"),
  expungeFromEvidence: opRef("expunge_from_evidence"),
  expungeMyCredit: opRef("expunge_my_credit"),
  expungeReasons: opRef("expunge_reasons"),
  fileMaterials: opRef("file_materials"),
  fileSubmission: opRef("file_submission"),
  fileToDocket: opRef("file_to_docket"),
  filings: opRef("filings"),
  finishFiles: opRef("finish_files"),
  flagImported: opRef("flag_imported"),
  goOnPublishing: opRef("go_on_publishing"),
  grantReview: opRef("grant_review"),
  grants: opRef("review_grants"),
  heldDocument: opRef("held_document"),
  homeDetails: opRef("home_details"),
  importedCalculations: opRef("imported_calculations"),
  importedCase: opRef("imported_case"),
  importedCases: opRef("imported_cases"),
  importedCheck: opRef("imported_check"),
  importedEdition: opRef("imported_edition"),
  importedEditions: opRef("imported_editions"),
  importedFindings: opRef("imported_findings"),
  importedGaps: opRef("imported_gaps"),
  importedMaterials: opRef("imported_materials"),
  importedReasons: opRef("imported_reasons"),
  importFromAddress: opRef("import_from_address"),
  importHistory: opRef("import_history"),
  inboxItem: opRef("inbox_item"),
  judgeThinking: opRef("judge_thinking"),
  keepAcceptance: opRef("keep_acceptance"),
  keptVersions: opRef("kept_draft_versions"),
  keyRoster: opRef("key_roster"),
  labelsOf: opRef("labels_of"),
  leaveOutOfCase: opRef("leave_out_of_case"),
  letMaterialIn: opRef("let_material_in"),
  listCases: opRef("list_cases"),
  markPhoto: opRef("mark_photo"),
  markPressure: opRef("mark_pressure"),
  messagesNaming: opRef("messages_naming"),
  milestones: opRef("milestones"),
  namesOfNorms: opRef("names_of_norms"),
  numbersSaid: opRef("numbers_said"),
  openBringing: opRef("open_bringing"),
  openDraftings: opRef("open_draftings"),
  openRequests: opRef("open_requests"),
  openSuggestedResponses: opRef("open_suggested_responses"),
  outcomesCarried: opRef("outcomes_carried"),
  ownProjects: opRef("own_projects"),
  participants: opRef("participants"),
  copyHolds: opRef("copy_holds"),
  photoMarks: opRef("photo_marks"),
  placeEntry: opRef("place_entry"),
  placings: opRef("placings"),
  prepareCase: opRef("prepare_case"),
  preparedCases: opRef("prepared_cases"),
  prepareEntry: opRef("prepare_entry"),
  projectActions: opRef("project_actions"),
  projectStanding: opRef("project_standing"),
  putPiece: opRef("put_piece"),
  questionHistory: opRef("question_history"),
  candidates: opRef("candidates"),
  readCalculation: opRef("read_calculation"),
  readCandidate: opRef("read_candidate"),
  readCase: opRef("read_case"),
  readDetermination: opRef("read_determination"),
  readDocket: opRef("read_docket"),
  readDocketNow: opRef("read_docket_now"),
  readDraft: opRef("read_case_draft"),
  readEvent: opRef("read_event"),
  readFiling: opRef("read_filing"),
  readFrontier: opRef("read_frontier"),
  readLens: opRef("read_lens"),
  readPrepared: opRef("read_prepared"),
  readProject: opRef("read_project"),
  readQuestion: opRef("read_question"),
  readReviewCopy: opRef("read_review_copy"),
  readText: opRef("read_text"),
  readyEvidence: opRef("ready_evidence"),
  readingsWaiting: opRef("readings_waiting"),
  recordReading: opRef("record_review_reading"),
  registerOwnKey: opRef("register_own_key"),
  reports: opRef("reports"),
  reruns: opRef("reruns"),
  restateFiling: opRef("restate_filing"),
  restoreLeg: opRef("restore_leg"),
  revokeReview: opRef("revoke_review"),
  sayHowTheyKnow: opRef("say_how_they_know"),
  saySoldText: opRef("say_sold_text"),
  sayWhetherAgainst: opRef("say_whether_against"),
  search: opRef("search"),
  sentToCase: opRef("sent_to_case"),
  setAsideSuggestedVersion: opRef("set_aside_suggested_version"),
  setClaimAside: opRef("set_claim_aside"),
  setDraftAside: opRef("set_case_draft_aside"),
  setDraftCase: opRef("set_draft_case"),
  setDraftingAside: opRef("set_drafting_aside"),
  setFindAside: opRef("set_find_aside"),
  setResponseAside: opRef("set_response_aside"),
  settleCaseNumbers: opRef("settle_case_numbers"),
  settleFindingNumbers: opRef("settle_finding_numbers"),
  settlePrepared: opRef("settle_prepared"),
  signCase: opRef("sign_case"),
  signings: opRef("signings"),
  stances: opRef("project_stances"),
  standingOf: opRef("standing_of"),
  startDraft: opRef("start_case_draft"),
  startRerun: opRef("start_rerun"),
  stopBringing: opRef("stop_bringing"),
  stopWatching: opRef("stop_watching"),
  subjectsOf: opRef("subjects_of"),
  suggestedAgainst: opRef("suggested_against"),
  takeBackFiling: opRef("take_back_filing"),
  takeUpBringing: opRef("take_up_bringing"),
  takeUpDraft: opRef("take_up_case_draft"),
  takeUpDrafting: opRef("take_up_drafting"),
  takeUpResponse: opRef("take_up_response"),
  thinkingJudged: opRef("thinking_judged"),
  timeline: opRef("timeline"),
  toldOfCourt: opRef("told_of_court"),
  watchDocket: opRef("watch_docket"),
  weighImported: opRef("weigh_imported"),
  whatToSign: opRef("what_to_sign"),
  withdrawAcceptance: opRef("withdraw_acceptance"),
  withholdAgreement: opRef("withhold_agreement"),
  withdrawEditions: opRef("withdraw_editions"),
  versionsOf: opRef("versions_of"),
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
