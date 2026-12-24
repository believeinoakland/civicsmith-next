// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as capture from "@civicsmith/intake-capture";
import type * as fetching from "@civicsmith/intake-fetch";
import type * as fileSafety from "@civicsmith/intake-file-safety";
import type * as content from "@civicsmith/slice-content";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as operations from "@civicsmith/slice-operations";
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
    | "fileSafetyOf"
    | "releaseHold"
    | "safeCopyOf"
    | "safeView"
    | "standingHolds"
    | "takeBackRelease"
    | "verdictNotes"
  > &
  Pick<typeof content, "recordObservation"> &
  Pick<typeof inquiry, "questions" | "readQuestion"> &
  Pick<typeof operations, "checkNow" | "watchDocument">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  abandonUpload: opRef("abandon_upload"),
  answerSuggestion: opRef("answer_suggestion"),
  archiveEntries: opRef("archive_entries"),
  archiveSaving: opRef("archive_saving"),
  askDeeperCheck: opRef("ask_deeper_check"),
  askForCapture: opRef("ask_for_capture"),
  askSafeCopy: opRef("ask_safe_copy"),
  askSafeView: opRef("ask_safe_view"),
  beginUpload: opRef("begin_upload"),
  captureAddress: opRef("capture_address"),
  captureRequests: opRef("capture_requests"),
  checkNow: opRef("check_now"),
  fileSafetyOf: opRef("file_safety_of"),
  finishUpload: opRef("finish_upload"),
  forgetSavedPassword: opRef("forget_saved_password"),
  giveUpTeamAccount: opRef("give_up_team_account"),
  heldCaptures: opRef("held_captures"),
  heldDocument: opRef("held_document"),
  heldSuggestions: opRef("held_suggestions"),
  openUploads: opRef("open_uploads"),
  putUploadPart: opRef("put_upload_part"),
  questions: opRef("questions"),
  readQuestion: opRef("read_question"),
  recordObservation: opRef("record_observation"),
  releaseDocuments: opRef("release_documents"),
  releaseHold: opRef("release_hold"),
  restoreDocuments: opRef("restore_documents"),
  retryCaptureRequest: opRef("retry_capture_request"),
  reviewForRelease: opRef("review_for_release"),
  safeCopyOf: opRef("safe_copy_of"),
  safeView: opRef("safe_view"),
  setAsideDocuments: opRef("set_aside_documents"),
  sourceLogins: opRef("source_logins"),
  standingHolds: opRef("standing_holds"),
  takeBackRelease: opRef("take_back_release"),
  takeOverCaptureRequest: opRef("take_over_capture_request"),
  verdictNotes: opRef("verdict_notes"),
  watchDocument: opRef("watch_document"),
  withdrawCaptureRequest: opRef("withdraw_capture_request"),
  withdrawSourceLogin: opRef("withdraw_source_login"),
};
