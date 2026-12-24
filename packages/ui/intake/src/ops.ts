// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as capture from "@civicsmith/intake-capture";
import type * as fetching from "@civicsmith/intake-fetch";
import type * as fileSafety from "@civicsmith/intake-file-safety";
import type * as sources from "@civicsmith/intake-sources";
import type * as authority from "@civicsmith/kernel-authority";
import type * as content from "@civicsmith/slice-content";
import type * as following from "@civicsmith/slice-following";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as looks from "@civicsmith/slice-looks";
import type * as operations from "@civicsmith/slice-operations";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof capture,
  | "abandonUpload"
  | "answerSuggestion"
  | "archiveEntries"
  | "askForCapture"
  | "beginUpload"
  | "captureAddress"
  | "captureRequests"
  | "finishUpload"
  | "heldCaptures"
  | "heldDocument"
  | "heldSuggestions"
  | "openUploads"
  | "putUploadPart"
  | "releaseDocuments"
  | "restoreDocuments"
  | "retryCaptureRequest"
  | "reviewForRelease"
  | "setAsideDocuments"
  | "takeOverCaptureRequest"
  | "withdrawCaptureRequest"
> &
  Pick<
    typeof fetching,
    "archiveSaving" | "forgetSavedPassword" | "giveUpTeamAccount" | "sourceLogins" | "withdrawSourceLogin"
  > &
  Pick<
    typeof fileSafety,
    | "askDeeperCheck"
    | "askSafeCopy"
    | "askSafeView"
    | "askWaitingView"
    | "waitingView"
    | "fileSafetyOf"
    | "releaseHold"
    | "safeCopyOf"
    | "safeView"
    | "standingHolds"
    | "takeBackRelease"
    | "verdictNotes"
  > &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof content, "recordObservation"> &
  Pick<typeof inquiry, "questions" | "readQuestion"> &
  Pick<
    typeof operations,
    | "checkNow"
    | "watchDocument"
    | "draftSweep"
    | "dueSlate"
    | "fetchingPauses"
    | "looksFor"
    | "namedRequests"
    | "pauseFetching"
    | "plantRequest"
    | "ratifySweep"
    | "resumeFetching"
    | "resumeRequest"
    | "setFrequency"
    | "setWatchEnd"
    | "stopAct"
    | "sweepRuns"
    | "sweeps"
    | "takeOverAct"
    | "watches"
  > &
  Pick<
    typeof sources,
    | "askConsent"
    | "consents"
    | "detailReads"
    | "discardItems"
    | "expungeDetail"
    | "expungeItem"
    | "gatekeeper"
    | "givenBy"
    | "inbox"
    | "inboxItem"
    | "knocksTurnedAway"
    | "mayBeShown"
    | "pullItem"
    | "readConsentEvidence"
    | "readDetail"
    | "recordAnswer"
    | "recordConsent"
    | "recordDisclosure"
    | "recordShownGenuine"
    | "recordWithdrawal"
    | "returnItem"
    | "sayKnowsSource"
    | "setGatekeeper"
    | "source"
  > &
  Pick<typeof looks, "listLeads" | "readLead" | "recordLead" | "recordLeadLook" | "shareLead"> &
  Pick<typeof following, "follows" | "readFollowNow" | "stopFollow" | "takeOverFollow"> &
  Pick<typeof entities, "entitiesByAlias"> &
  Pick<typeof organisations, "linkSourceToPerson">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  abandonUpload: opRef("abandon_upload"),
  answerSuggestion: opRef("answer_suggestion"),
  archiveEntries: opRef("archive_entries"),
  archiveSaving: opRef("archive_saving"),
  askConsent: opRef("ask_consent"),
  askDeeperCheck: opRef("ask_deeper_check"),
  askForCapture: opRef("ask_for_capture"),
  askSafeCopy: opRef("ask_safe_copy"),
  askSafeView: opRef("ask_safe_view"),
  askWaitingView: opRef("ask_waiting_view"),
  beginUpload: opRef("begin_upload"),
  captureAddress: opRef("capture_address"),
  captureRequests: opRef("capture_requests"),
  checkNow: opRef("check_now"),
  consents: opRef("consents"),
  detailReads: opRef("detail_reads"),
  discardItems: opRef("discard_items"),
  draftSweep: opRef("draft_sweep"),
  dueSlate: opRef("due_slate"),
  entitiesByAlias: opRef("entities_by_alias"),
  expungeDetail: opRef("expunge_detail"),
  expungeItem: opRef("expunge_item"),
  fetchingPauses: opRef("fetching_pauses"),
  fileSafetyOf: opRef("file_safety_of"),
  finishUpload: opRef("finish_upload"),
  follows: opRef("follows"),
  forgetSavedPassword: opRef("forget_saved_password"),
  gatekeeper: opRef("gatekeeper"),
  giveUpTeamAccount: opRef("give_up_team_account"),
  givenBy: opRef("given_by"),
  heldCaptures: opRef("held_captures"),
  heldDocument: opRef("held_document"),
  heldSuggestions: opRef("held_suggestions"),
  inbox: opRef("inbox"),
  inboxItem: opRef("inbox_item"),
  knocksTurnedAway: opRef("knocks_turned_away"),
  linkSourceToPerson: opRef("link_source_to_person"),
  listLeads: opRef("list_leads"),
  looksFor: opRef("looks_for"),
  mayBeShown: opRef("may_be_shown"),
  namedRequests: opRef("named_requests"),
  openUploads: opRef("open_uploads"),
  pauseFetching: opRef("pause_fetching"),
  plantRequest: opRef("plant_request"),
  projectStanding: opRef("project_standing"),
  pullItem: opRef("pull_item"),
  putUploadPart: opRef("put_upload_part"),
  questions: opRef("questions"),
  ratifySweep: opRef("ratify_sweep"),
  readConsentEvidence: opRef("read_consent_evidence"),
  readDetail: opRef("read_detail"),
  readFollowNow: opRef("read_follow_now"),
  readLead: opRef("read_lead"),
  readQuestion: opRef("read_question"),
  recordAnswer: opRef("record_answer"),
  recordConsent: opRef("record_consent"),
  recordDisclosure: opRef("record_disclosure"),
  recordLead: opRef("record_lead"),
  recordLeadLook: opRef("record_lead_look"),
  recordObservation: opRef("record_observation"),
  recordShownGenuine: opRef("record_shown_genuine"),
  recordWithdrawal: opRef("record_withdrawal"),
  releaseDocuments: opRef("release_documents"),
  releaseHold: opRef("release_hold"),
  restoreDocuments: opRef("restore_documents"),
  resumeFetching: opRef("resume_fetching"),
  resumeRequest: opRef("resume_request"),
  retryCaptureRequest: opRef("retry_capture_request"),
  returnItem: opRef("return_item"),
  reviewForRelease: opRef("review_for_release"),
  safeCopyOf: opRef("safe_copy_of"),
  safeView: opRef("safe_view"),
  sayKnowsSource: opRef("say_knows_source"),
  setAsideDocuments: opRef("set_aside_documents"),
  setFrequency: opRef("set_frequency"),
  setGatekeeper: opRef("set_gatekeeper"),
  setWatchEnd: opRef("set_watch_end"),
  shareLead: opRef("share_lead"),
  source: opRef("source"),
  sourceLogins: opRef("source_logins"),
  standingHolds: opRef("standing_holds"),
  stopAct: opRef("stop_act"),
  stopFollow: opRef("stop_follow"),
  sweepRuns: opRef("sweep_runs"),
  sweeps: opRef("sweeps"),
  takeBackRelease: opRef("take_back_release"),
  takeOverAct: opRef("take_over_act"),
  takeOverCaptureRequest: opRef("take_over_capture_request"),
  takeOverFollow: opRef("take_over_follow"),
  verdictNotes: opRef("verdict_notes"),
  waitingView: opRef("waiting_view"),
  watchDocument: opRef("watch_document"),
  watches: opRef("watches"),
  withdrawCaptureRequest: opRef("withdraw_capture_request"),
  withdrawSourceLogin: opRef("withdraw_source_login"),
};
