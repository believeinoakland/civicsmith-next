// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as acquisition from "@civicsmith/intake-acquisition";
import type * as capture from "@civicsmith/intake-capture";
import type * as fetching from "@civicsmith/intake-fetch";
import type * as sources from "@civicsmith/intake-sources";
import type * as authority from "@civicsmith/kernel-authority";
import type * as provenance from "@civicsmith/kernel-provenance";
import type * as aiAccounts from "@civicsmith/slice-ai-accounts";
import type * as content from "@civicsmith/slice-content";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as find from "@civicsmith/slice-find";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as operations from "@civicsmith/slice-operations";
import type * as entities from "@civicsmith/substrate-entities";
import type * as ties from "@civicsmith/substrate-ties";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof acquisition,
  | "acceptReading"
  | "besideText"
  | "compareCaptures"
  | "declineReading"
  | "documentsNaming"
  | "interpretPart"
  | "openReadingProposals"
  | "pagesOf"
  | "picturesOf"
  | "readAgain"
  | "readText"
  | "readingsOf"
  | "rereadCost"
  | "textOf"
  | "transcribePages"
  | "transcriptionCost"
  | "unreadOf"
> &
  Pick<
    typeof capture,
    | "addCaptureAccount"
    | "approveRedaction"
    | "captureAccounts"
    | "corroborateCopy"
    | "declareOrigin"
    | "expungeDocument"
    | "fileOnItsOwn"
    | "heldAt"
    | "heldDocument"
    | "limitToProjects"
    | "linkVerdicts"
    | "linksOf"
    | "observationsOf"
    | "openToTeam"
    | "partsOf"
    | "passOverCandidates"
    | "redactDocument"
    | "redactionsOf"
    | "releaseDocuments"
    | "retireDocument"
    | "reviewForRelease"
  > &
  Pick<typeof fetching, "archiveSaving" | "requestArchiveSave" | "requestTimestamp"> &
  Pick<typeof sources, "markPaidResult" | "recordGiver" | "sourcesOf"> &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof provenance, "determineAuthority"> &
  Pick<typeof aiAccounts, "myAi"> &
  Pick<
    typeof content,
    | "attestText"
    | "contentOfDocument"
    | "markCitable"
    | "markPhoto"
    | "newerCopiesOf"
    | "photoMarks"
    | "readContent"
    | "translateContent"
    | "typePart"
    | "typingsOf"
    | "withdrawMark"
  > &
  Pick<
    typeof contradiction,
    | "askForRespects"
    | "askToResolve"
    | "candidateHistory"
    | "concludeCandidate"
    | "conflictResponses"
    | "contradictionQuestion"
    | "dismissLead"
    | "exploreRespect"
    | "flagCandidate"
    | "marksOn"
    | "readCandidate"
    | "reopenCandidate"
    | "respondToConflict"
    | "sayHowTheyDiffer"
    | "sayNoDifference"
    | "sayOneIsWrong"
    | "setAsideRecommendation"
    | "takeUpCandidate"
    | "unseenConflicts"
  > &
  Pick<typeof find, "search"> &
  Pick<
    typeof inquiry,
    | "adoptNewerCopy"
    | "citeLeg"
    | "keepCited"
    | "newerCopiesNoticed"
    | "personsNamed"
    | "questions"
    | "readQuestion"
    | "readVersion"
    | "restingOn"
    | "versionsOf"
  > &
  Pick<typeof operations, "checkNow" | "watchDocument" | "watches"> &
  Pick<typeof entities, "labelsOf" | "reportWrongResolution" | "resolutionsFor" | "subjectsNamed" | "testify"> &
  Pick<
    typeof ties,
    | "assertConnection"
    | "asserted"
    | "chooseMention"
    | "connectionsOf"
    | "placeInTheme"
    | "readTheme"
    | "themes"
    | "withdrawConnection"
    | "withdrawFromTheme"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  acceptReading: opRef("accept_reading"),
  addCaptureAccount: opRef("add_capture_account"),
  adoptNewerCopy: opRef("adopt_newer_copy"),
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
  declareOrigin: opRef("declare_origin"),
  declineReading: opRef("decline_reading"),
  determineAuthority: opRef("determine_authority"),
  dismissLead: opRef("dismiss_lead"),
  documentsNaming: opRef("find_documents_naming"),
  exploreRespect: opRef("explore_respect"),
  expungeDocument: opRef("expunge_document"),
  fileOnItsOwn: opRef("file_on_its_own"),
  flagCandidate: opRef("flag_candidate"),
  heldAt: opRef("held_at"),
  heldDocument: opRef("held_document"),
  interpretPart: opRef("interpret_part"),
  keepCited: opRef("keep_cited"),
  labelsOf: opRef("labels_of"),
  limitToProjects: opRef("limit_to_projects"),
  linksOf: opRef("links_of"),
  linkVerdicts: opRef("link_verdicts"),
  markCitable: opRef("mark_citable"),
  markPaidResult: opRef("mark_paid_result"),
  markPhoto: opRef("mark_photo"),
  marksOn: opRef("marks_on"),
  myAi: opRef("my_ai"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  newerCopiesOf: opRef("newer_copies_of"),
  observationsOf: opRef("observations_of"),
  openReadingProposals: opRef("open_reading_proposals"),
  openToTeam: opRef("open_to_team"),
  pagesOf: opRef("pages_of"),
  partsOf: opRef("parts_of"),
  passOverCandidates: opRef("pass_over_candidates"),
  personsNamed: opRef("persons_named"),
  photoMarks: opRef("photo_marks"),
  picturesOf: opRef("pictures_of"),
  placeInTheme: opRef("place_in_theme"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  readAgain: opRef("read_again"),
  readCandidate: opRef("read_candidate"),
  readContent: opRef("read_content"),
  readingsOf: opRef("readings_of"),
  readQuestion: opRef("read_question"),
  readText: opRef("read_text"),
  readTheme: opRef("read_theme"),
  readVersion: opRef("read_question_version"),
  recordGiver: opRef("record_giver"),
  redactDocument: opRef("redact_document"),
  redactionsOf: opRef("redactions_of"),
  releaseDocuments: opRef("release_documents"),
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
  sourcesOf: opRef("sources_of"),
  subjectsNamed: opRef("subjects_named"),
  takeUpCandidate: opRef("take_up_candidate"),
  testify: opRef("testify_resolution"),
  textOf: opRef("text_of"),
  themes: opRef("themes"),
  transcribePages: opRef("transcribe_pages"),
  transcriptionCost: opRef("transcription_cost"),
  translateContent: opRef("translate_content"),
  typePart: opRef("type_part"),
  typingsOf: opRef("typings_of"),
  unreadOf: opRef("unread_of"),
  unseenConflicts: opRef("unseen_conflicts"),
  versionsOf: opRef("versions_of_question"),
  watchDocument: opRef("watch_document"),
  watches: opRef("watches"),
  withdrawConnection: opRef("withdraw_connection"),
  withdrawFromTheme: opRef("withdraw_from_theme"),
  withdrawMark: opRef("withdraw_photo_mark"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
