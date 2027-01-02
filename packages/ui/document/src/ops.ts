// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as acquisition from "@civicsmith/intake-acquisition";
import type * as attestations from "@civicsmith/intake-attestations";
import type * as capture from "@civicsmith/intake-capture";
import type * as gathering from "@civicsmith/intake-gathering";
import type * as interpretation from "@civicsmith/intake-interpretation";
import type * as review from "@civicsmith/intake-review";
import type * as sourceParts from "@civicsmith/intake-source-parts";
import type * as sources from "@civicsmith/intake-sources";
import type * as text from "@civicsmith/intake-text";
import type * as withholding from "@civicsmith/intake-withholding";
import type * as authority from "@civicsmith/kernel-authority";
import type * as members from "@civicsmith/kernel-members";
import type * as provenance from "@civicsmith/kernel-provenance";
import type * as actions from "@civicsmith/slice-action-dates";
import type * as aiCatalog from "@civicsmith/slice-ai-catalog";
import type * as aiUse from "@civicsmith/slice-ai-use";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as contradictionActs from "@civicsmith/slice-contradiction-acts";
import type * as filings from "@civicsmith/slice-filings";
import type * as find from "@civicsmith/slice-find";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as litigationHolds from "@civicsmith/slice-litigation-holds";
import type * as operations from "@civicsmith/slice-operations";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as renditions from "@civicsmith/slice-renditions";
import type * as watches from "@civicsmith/slice-watches";
import type * as datasets from "@civicsmith/substrate-datasets";
import type * as entities from "@civicsmith/substrate-entities";
import type * as money from "@civicsmith/substrate-money";
import type * as ties from "@civicsmith/substrate-ties";
import type * as time from "@civicsmith/substrate-time";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof interpretation,
  | "acceptReading"
  | "compareCaptures"
  | "declineReading"
  | "documentsNaming"
  | "interpretedParts"
  | "interpretPart"
  | "openReadingProposals"
  | "statedReadings"
  | "stateReading"
  | "withdrawStated"
> &
  Pick<typeof text, "besideText" | "linesOf" | "pagesOf" | "picturesOf" | "readText" | "readingsOf" | "unreadOf"> &
  Pick<typeof acquisition, "readAgain" | "rereadCost" | "textOf" | "transcribePages" | "transcriptionCost"> &
  Pick<
    typeof review,
    | "addCaptureAccount"
    | "captureAccounts"
    | "corroborateCopy"
    | "declareOrigin"
    | "giveReasonBroughtIn"
    | "heldAt"
    | "heldDocument"
    | "linkVerdicts"
    | "linksOf"
    | "matchesRecorded"
    | "originsDeclared"
    | "releaseDocuments"
    | "retireDocument"
    | "reviewForRelease"
    | "whyBroughtIn"
    | "withdrawMatch"
  > &
  Pick<
    typeof withholding,
    | "approveRedaction"
    | "expungeDocument"
    | "handOver"
    | "limitedDocuments"
    | "limitToProjects"
    | "openToTeam"
    | "passOverCandidates"
    | "redactDocument"
    | "redactionsOf"
    | "removalTold"
    | "shareWithProjects"
  > &
  Pick<typeof gathering, "fileOnItsOwn" | "partsOf"> &
  Pick<typeof capture, "observationsOf"> &
  Pick<typeof attestations, "archiveSaving" | "requestArchiveSave" | "requestTimestamp"> &
  Pick<typeof sources, "markPaidResult" | "recordGiver" | "shownGenuineStated" | "sourcesOf"> &
  Pick<typeof sourceParts, "sourcePartStanding"> &
  Pick<typeof litigationHolds, "litigationHolds"> &
  Pick<typeof authority, "directory" | "ownProjects" | "projectStanding"> &
  Pick<typeof members, "membersByHandle"> &
  Pick<typeof provenance, "determineAuthority"> &
  Pick<typeof aiCatalog, "aiCatalog"> &
  Pick<typeof aiUse, "myAi"> &
  Pick<
    typeof content,
    "attestText" | "contentOfDocument" | "markCitable" | "newerCopiesOf" | "readContent" | "typePart" | "typingsOf"
  > &
  Pick<typeof renditions, "markPhoto" | "photoMarks" | "translateContent" | "withdrawMark"> &
  Pick<
    typeof contradictionActs,
    | "askForRespects"
    | "concludeCandidate"
    | "contradictionQuestion"
    | "dismissLead"
    | "exploreRespect"
    | "flagCandidate"
    | "reopenCandidate"
    | "sayHowTheyDiffer"
    | "sayNoDifference"
    | "sayOneIsWrong"
    | "setAsideRecommendation"
    | "takeUpCandidate"
  > &
  Pick<
    typeof contradiction,
    | "askToResolve"
    | "candidateHistory"
    | "conflictResponses"
    | "marksOn"
    | "readCandidate"
    | "respondToConflict"
    | "unseenConflicts"
  > &
  Pick<typeof actions, "readAction"> &
  Pick<typeof filings, "lettersQuoting"> &
  Pick<typeof find, "search"> &
  Pick<
    typeof citing,
    "adoptNewerCopy" | "citeLeg" | "keepCited" | "newerCopiesNoticed" | "readVersion" | "versionsOf"
  > &
  Pick<typeof inquiry, "personsNamed"> &
  Pick<typeof questionReading, "questionHistory" | "questions" | "readQuestion" | "restingOn"> &
  Pick<typeof operations, "checkNow" | "watchDocument" | "watches"> &
  Pick<typeof watches, "limitedBearings" | "limitedLook" | "setLimitedLooks"> &
  Pick<typeof datasets, "tablesRemoved"> &
  Pick<typeof entities, "labelsOf" | "referencesRemoved" | "reportWrongResolution" | "resolutionsFor" | "testify"> &
  Pick<typeof money, "factLabelsOf" | "factsFromPassage" | "factsRemoved"> &
  Pick<typeof time, "datesRemoved"> &
  Pick<
    typeof ties,
    | "assertConnection"
    | "asserted"
    | "chooseMention"
    | "connectionsOf"
    | "placeInTheme"
    | "readTheme"
    | "themes"
    | "themesOf"
    | "withdrawConnection"
    | "withdrawFromTheme"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  acceptReading: opRef("accept_reading"),
  addCaptureAccount: opRef("add_capture_account"),
  adoptNewerCopy: opRef("adopt_newer_copy"),
  aiCatalog: opRef("ai_catalog"),
  approveRedaction: opRef("approve_redaction"),
  archiveSaving: opRef("archive_saving"),
  askForRespects: opRef("ask_for_respects"),
  askToResolve: opRef("ask_to_resolve"),
  assertConnection: opRef("assert_connection"),
  asserted: opRef("asserted_connections"),
  attestText: opRef("attest_text"),
  besideText: opRef("beside_text"),
  candidateHistory: opRef("candidate_history"),
  captureAccounts: opRef("capture_accounts"),
  checkNow: opRef("check_now"),
  chooseMention: opRef("choose_mention"),
  citeLeg: opRef("cite_leg"),
  compareCaptures: opRef("compare_captures"),
  concludeCandidate: opRef("conclude_candidate"),
  conflictResponses: opRef("conflict_responses"),
  connectionsOf: opRef("connections_of"),
  contentOfDocument: opRef("content_of_document"),
  contradictionQuestion: opRef("contradiction_question"),
  corroborateCopy: opRef("corroborate_copy"),
  datesRemoved: opRef("dates_removed"),
  declareOrigin: opRef("declare_origin"),
  declineReading: opRef("decline_reading"),
  determineAuthority: opRef("determine_authority"),
  directory: opRef("directory"),
  dismissLead: opRef("dismiss_lead"),
  documentsNaming: opRef("find_documents_naming"),
  exploreRespect: opRef("explore_respect"),
  expungeDocument: opRef("expunge_document"),
  factLabelsOf: opRef("money_fact_labels"),
  factsFromPassage: opRef("money_facts_from_passage"),
  factsRemoved: opRef("money_facts_removed"),
  fileOnItsOwn: opRef("file_on_its_own"),
  flagCandidate: opRef("flag_candidate"),
  giveReasonBroughtIn: opRef("give_reason_brought_in"),
  handOver: opRef("hand_over_material"),
  heldAt: opRef("held_at"),
  heldDocument: opRef("held_document"),
  interpretedParts: opRef("interpreted_parts"),
  interpretPart: opRef("interpret_part"),
  keepCited: opRef("keep_cited"),
  labelsOf: opRef("labels_of"),
  lettersQuoting: opRef("letters_quoting"),
  limitedBearings: opRef("limited_bearings"),
  limitedDocuments: opRef("limited_documents"),
  limitedLook: opRef("limited_look"),
  limitToProjects: opRef("limit_to_projects"),
  linesOf: opRef("lines_of"),
  linksOf: opRef("links_of"),
  linkVerdicts: opRef("link_verdicts"),
  litigationHolds: opRef("litigation_holds"),
  markCitable: opRef("mark_citable"),
  markPaidResult: opRef("mark_paid_result"),
  markPhoto: opRef("mark_photo"),
  marksOn: opRef("marks_on"),
  matchesRecorded: opRef("matches_recorded"),
  membersByHandle: opRef("members_by_handle"),
  myAi: opRef("my_ai"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  newerCopiesOf: opRef("newer_copies_of"),
  observationsOf: opRef("observations_of"),
  openReadingProposals: opRef("open_reading_proposals"),
  openToTeam: opRef("open_to_team"),
  originsDeclared: opRef("origins_declared"),
  ownProjects: opRef("own_projects"),
  pagesOf: opRef("pages_of"),
  partsOf: opRef("parts_of"),
  passOverCandidates: opRef("pass_over_candidates"),
  personsNamed: opRef("persons_named"),
  photoMarks: opRef("photo_marks"),
  picturesOf: opRef("pictures_of"),
  placeInTheme: opRef("place_in_theme"),
  projectStanding: opRef("project_standing"),
  questionHistory: opRef("question_history"),
  questions: opRef("questions"),
  readAction: opRef("read_action"),
  readAgain: opRef("read_again"),
  readCandidate: opRef("read_candidate"),
  readContent: opRef("read_content"),
  readingsOf: opRef("readings_of"),
  readQuestion: opRef("read_question"),
  readText: opRef("read_text"),
  readTheme: opRef("read_theme"),
  readVersion: opRef("read_version"),
  recordGiver: opRef("record_giver"),
  redactDocument: opRef("redact_document"),
  redactionsOf: opRef("redactions_of"),
  referencesRemoved: opRef("references_removed"),
  releaseDocuments: opRef("release_documents"),
  removalTold: opRef("removal_told"),
  reopenCandidate: opRef("reopen_candidate"),
  reportWrongResolution: opRef("report_wrong_resolution"),
  requestArchiveSave: opRef("request_archive_save"),
  requestTimestamp: opRef("request_timestamp"),
  rereadCost: opRef("reread_cost"),
  resolutionsFor: opRef("resolutions_for"),
  respondToConflict: opRef("respond_to_conflict"),
  restingOn: opRef("resting_on"),
  retireDocument: opRef("retire_document"),
  reviewForRelease: opRef("review_for_release"),
  sayHowTheyDiffer: opRef("say_how_they_differ"),
  sayNoDifference: opRef("say_no_difference"),
  sayOneIsWrong: opRef("say_one_is_wrong"),
  search: opRef("search"),
  setAsideRecommendation: opRef("set_aside_recommendation"),
  setLimitedLooks: opRef("set_limited_looks"),
  shareWithProjects: opRef("share_with_projects"),
  shownGenuineStated: opRef("shown_genuine_stated"),
  sourcePartStanding: opRef("source_part_standing"),
  sourcesOf: opRef("sources_of"),
  statedReadings: opRef("stated_readings"),
  stateReading: opRef("state_reading"),
  tablesRemoved: opRef("tables_removed"),
  takeUpCandidate: opRef("take_up_candidate"),
  testify: opRef("testify_resolution"),
  textOf: opRef("text_of"),
  themes: opRef("themes"),
  themesOf: opRef("themes_of"),
  transcribePages: opRef("transcribe_pages"),
  transcriptionCost: opRef("transcription_cost"),
  translateContent: opRef("translate_content"),
  typePart: opRef("type_part"),
  typingsOf: opRef("typings_of"),
  unreadOf: opRef("unread_of"),
  unseenConflicts: opRef("unseen_conflicts"),
  versionsOf: opRef("versions_of"),
  watchDocument: opRef("watch_document"),
  watches: opRef("watches"),
  whyBroughtIn: opRef("why_brought_in"),
  withdrawConnection: opRef("withdraw_connection"),
  withdrawFromTheme: opRef("withdraw_from_theme"),
  withdrawMark: opRef("withdraw_photo_mark"),
  withdrawMatch: opRef("withdraw_match"),
  withdrawStated: opRef("withdraw_stated_reading"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
