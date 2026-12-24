// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as capture from "@civicsmith/intake-capture";
import type * as fetching from "@civicsmith/intake-fetch";
import type * as sources from "@civicsmith/intake-sources";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as publicRead from "@civicsmith/slice-public-read";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "checkHandle" | "claim" | "enroll" | "inviteThroughJoinLink"> &
  Pick<typeof credentials, "issueRecoveryCodes" | "recover" | "recoveryCodesLeft" | "resetPassword" | "signIn"> &
  Pick<typeof publicRead, "listCases" | "readTeamPage"> &
  Pick<typeof sources, "answerAsSource" | "doorbell" | "knock"> &
  Pick<typeof fetching, "beginOwnBrowserFetch" | "judgeOwnBrowserAddress"> &
  Pick<typeof capture, "beginUpload" | "finishUpload" | "putUploadPart">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  answerAsSource: opRef("answer_as_source"),
  beginOwnBrowserFetch: opRef("begin_own_browser_fetch"),
  beginUpload: opRef("begin_upload"),
  checkHandle: opRef("check_handle"),
  claim: opRef("claim"),
  doorbell: opRef("doorbell"),
  enroll: opRef("enroll"),
  finishUpload: opRef("finish_upload"),
  inviteThroughJoinLink: opRef("invite_through_join_link"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  judgeOwnBrowserAddress: opRef("judge_own_browser_address"),
  knock: opRef("knock"),
  listCases: opRef("list_cases"),
  putUploadPart: opRef("put_upload_part"),
  readTeamPage: opRef("read_team_page"),
  recover: opRef("recover"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  resetPassword: opRef("reset_password"),
  signIn: opRef("sign_in"),
};
