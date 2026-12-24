// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as publicRead from "@civicsmith/slice-public-read";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "checkHandle" | "claim" | "enroll" | "inviteThroughJoinLink"> &
  Pick<typeof credentials, "issueRecoveryCodes" | "recover" | "recoveryCodesLeft" | "resetPassword" | "signIn"> &
  Pick<typeof publicRead, "listCases" | "readTeamPage">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  checkHandle: opRef("check_handle"),
  claim: opRef("claim"),
  enroll: opRef("enroll"),
  inviteThroughJoinLink: opRef("invite_through_join_link"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  listCases: opRef("list_cases"),
  readTeamPage: opRef("read_team_page"),
  recover: opRef("recover"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  resetPassword: opRef("reset_password"),
  signIn: opRef("sign_in"),
};
