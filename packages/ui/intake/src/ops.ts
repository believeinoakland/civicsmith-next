// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as attestations from "@civicsmith/intake-attestations";
import type * as fileSafety from "@civicsmith/intake-file-safety";
import type * as gathering from "@civicsmith/intake-gathering";
import type * as inbox from "@civicsmith/intake-inbox";
import type * as memberSignIns from "@civicsmith/intake-member-sign-ins";
import type * as review from "@civicsmith/intake-review";
import type * as safeViews from "@civicsmith/intake-safe-views";
import type * as sourceParts from "@civicsmith/intake-source-parts";
import type * as sources from "@civicsmith/intake-sources";
import type * as withholding from "@civicsmith/intake-withholding";
import type * as authority from "@civicsmith/kernel-authority";
import type * as content from "@civicsmith/slice-content";
import type * as followReadings from "@civicsmith/slice-follow-readings";
import type * as following from "@civicsmith/slice-following";
import type * as looks from "@civicsmith/slice-looks";
import type * as operations from "@civicsmith/slice-operations";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as standingActs from "@civicsmith/slice-standing-acts";
import type * as sweeps from "@civicsmith/slice-sweeps";
import type * as entities from "@civicsmith/substrate-entities";
import type * as people from "@civicsmith/substrate-people";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof gathering,
  | "abandonUpload"
  | "archiveEntries"
  | "askForCapture"
  | "beginUpload"
  | "captureAddress"
  | "captureRequests"
  | "finishUpload"
  | "openUploads"
  | "putUploadPart"
  | "retryCaptureRequest"
  | "takeOverCaptureRequest"
  | "withdrawCaptureRequest"
> &
  Pick<
    typeof review,
    | "answerSuggestion"
    | "heldCaptures"
    | "heldDocument"
    | "heldSuggestions"
    | "releaseDocuments"
    | "restoreDocuments"
    | "reviewForRelease"
    | "setAsideDocuments"
    | "whyBroughtIn"
  > &
  Pick<typeof attestations, "archiveSaving"> &
  Pick<typeof memberSignIns, "forgetSavedPassword" | "giveUpTeamAccount" | "sourceLogins" | "withdrawSourceLogin"> &
  Pick<
    typeof fileSafety,
    | "askDeeperCheck"
    | "askSafeCopy"
    | "fileSafetyOf"
    | "releaseHold"
    | "safeCopyOf"
    | "standingHolds"
    | "takeBackRelease"
    | "verdictNotes"
  > &
  Pick<typeof safeViews, "askSafeView" | "askWaitingView" | "safeView" | "waitingView"> &
  Pick<typeof authority, "ownProjects" | "projectStanding"> &
  Pick<
    typeof content,
    "expungeObservation" | "myObservations" | "openObservation" | "recordObservation" | "withdrawObservation"
  > &
  Pick<typeof withholding, "redactionsOf"> &
  Pick<typeof questionReading, "questions" | "readQuestion"> &
  Pick<
    typeof operations,
    | "checkNow"
    | "watchDocument"
    | "looksFor"
    | "namedRequests"
    | "plantRequest"
    | "readNamedRequest"
    | "readWatch"
    | "resumeRequest"
    | "setFrequency"
    | "setWatchEnd"
    | "watches"
  > &
  Pick<
    typeof sweeps,
    "draftSweep" | "dueSlate" | "ratifySweep" | "readSweep" | "sweepPassedOver" | "sweepRuns" | "sweeps"
  > &
  Pick<
    typeof standingActs,
    "actHistory" | "fetchingPauses" | "pauseFetching" | "resumeFetching" | "stopAct" | "takeOverAct"
  > &
  Pick<
    typeof sources,
    | "askConsent"
    | "consents"
    | "detailReads"
    | "expungeDetail"
    | "givenBy"
    | "mayBeShown"
    | "readConsentEvidence"
    | "readDetail"
    | "recordAnswer"
    | "recordConsent"
    | "recordDisclosure"
    | "recordShownGenuine"
    | "recordWithdrawal"
    | "sayKnowsSource"
    | "settleConsent"
    | "shownGenuineStated"
    | "source"
  > &
  Pick<typeof sourceParts, "sourcePartStanding"> &
  Pick<
    typeof inbox,
    | "discardItems"
    | "expungeItem"
    | "gatekeeper"
    | "inbox"
    | "inboxItem"
    | "knocksTurnedAway"
    | "messagesNaming"
    | "pullItem"
    | "returnItem"
    | "setGatekeeper"
  > &
  Pick<typeof looks, "listLeads" | "readLead" | "recordLead" | "recordLeadLook" | "shareLead"> &
  Pick<typeof following, "follows" | "stopFollow" | "takeOverFollow"> &
  Pick<typeof followReadings, "readFollowNow"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof people, "linkSourceToPerson" | "readSourceLink" | "sourceLinksOf">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  abandonUpload: opRef("abandon_upload"),
  actHistory: opRef("act_history"),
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
  expungeDetail: opRef("expunge_detail"),
  expungeItem: opRef("expunge_item"),
  fetchingPauses: opRef("fetching_pauses"),
  fileSafetyOf: opRef("file_safety_of"),
  finishUpload: opRef("finish_upload"),
  follows: opRef("follows"),
  forgetSavedPassword: opRef("forget_saved_password"),
  gatekeeper: opRef("gatekeeper"),
  givenBy: opRef("given_by"),
  giveUpTeamAccount: opRef("give_up_team_account"),
  heldCaptures: opRef("held_captures"),
  heldDocument: opRef("held_document"),
  heldSuggestions: opRef("held_suggestions"),
  inbox: opRef("inbox"),
  inboxItem: opRef("inbox_item"),
  messagesNaming: opRef("messages_naming"),
  knocksTurnedAway: opRef("knocks_turned_away"),
  labelsOf: opRef("labels_of"),
  linkSourceToPerson: opRef("link_source_to_person"),
  listLeads: opRef("list_leads"),
  looksFor: opRef("looks_for"),
  mayBeShown: opRef("may_be_shown"),
  myObservations: opRef("my_observations"),
  namedRequests: opRef("named_requests"),
  openObservation: opRef("open_observation"),
  openUploads: opRef("open_uploads"),
  ownProjects: opRef("own_projects"),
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
  readNamedRequest: opRef("read_named_request"),
  readQuestion: opRef("read_question"),
  readSourceLink: opRef("read_source_link"),
  readSweep: opRef("read_sweep"),
  readWatch: opRef("read_watch"),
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
  settleConsent: opRef("settle_consent"),
  setWatchEnd: opRef("set_watch_end"),
  shareLead: opRef("share_lead"),
  shownGenuineStated: opRef("shown_genuine_stated"),
  source: opRef("source"),
  sourceLinksOf: opRef("source_links_of"),
  sourceLogins: opRef("source_logins"),
  sourcePartStanding: opRef("source_part_standing"),
  standingHolds: opRef("standing_holds"),
  stopAct: opRef("stop_act"),
  stopFollow: opRef("stop_follow"),
  sweepPassedOver: opRef("sweep_passed_over"),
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
  whyBroughtIn: opRef("why_brought_in"),
  withdrawCaptureRequest: opRef("withdraw_capture_request"),
  withdrawObservation: opRef("withdraw_observation"),
  expungeObservation: opRef("expunge_observation"),
  redactionsOf: opRef("redactions_of"),
  withdrawSourceLogin: opRef("withdraw_source_login"),
};
