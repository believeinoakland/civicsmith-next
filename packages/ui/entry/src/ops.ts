// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as capture from "@civicsmith/intake-capture";
import type * as fetching from "@civicsmith/intake-fetch";
import type * as sources from "@civicsmith/intake-sources";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type * as aiAccounts from "@civicsmith/slice-ai-accounts";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof authority,
  | "checkHandle"
  | "claim"
  | "createWebsiteKey"
  | "endorseAdministrator"
  | "enroll"
  | "inviteMember"
  | "inviteThroughJoinLink"
  | "recordHostingHolder"
  | "roster"
  | "setJoinLink"
> &
  Pick<
    typeof instance,
    "chooseProfiles" | "profiles" | "setTeamFiscalYear" | "setTeamZone" | "teamFiscalYear" | "teamZone"
  > &
  Pick<typeof aiAccounts, "keepFromAi" | "keptFromAi"> &
  Pick<typeof entities, "createEntity"> &
  Pick<typeof organisations, "seedOffices"> &
  Pick<typeof credentials, "issueRecoveryCodes" | "recover" | "recoveryCodesLeft" | "resetPassword" | "signIn"> &
  Pick<
    typeof publicRead,
    "checkDomain" | "claimDomain" | "identitySettings" | "listCases" | "readTeamPage" | "setDisplayName" | "setLogo"
  > &
  Pick<typeof sources, "answerAsSource" | "doorbell" | "knock"> &
  Pick<typeof fetching, "beginOwnBrowserFetch" | "judgeOwnBrowserAddress"> &
  Pick<typeof capture, "beginUpload" | "finishUpload" | "putUploadPart">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  answerAsSource: opRef("answer_as_source"),
  beginOwnBrowserFetch: opRef("begin_own_browser_fetch"),
  beginUpload: opRef("begin_upload"),
  checkDomain: opRef("check_domain"),
  checkHandle: opRef("check_handle"),
  chooseProfiles: opRef("choose_profiles"),
  claim: opRef("claim"),
  claimDomain: opRef("claim_domain"),
  createEntity: opRef("create_entity"),
  createWebsiteKey: opRef("create_website_key"),
  doorbell: opRef("doorbell"),
  endorseAdministrator: opRef("endorse_administrator"),
  enroll: opRef("enroll"),
  finishUpload: opRef("finish_upload"),
  identitySettings: opRef("identity_settings"),
  inviteMember: opRef("invite_member"),
  inviteThroughJoinLink: opRef("invite_through_join_link"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  judgeOwnBrowserAddress: opRef("judge_own_browser_address"),
  keepFromAi: opRef("keep_from_ai"),
  keptFromAi: opRef("kept_from_ai"),
  knock: opRef("knock"),
  listCases: opRef("list_cases"),
  profiles: opRef("team_profiles"),
  putUploadPart: opRef("put_upload_part"),
  readTeamPage: opRef("read_team_page"),
  recordHostingHolder: opRef("record_hosting_holder"),
  recover: opRef("recover"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  resetPassword: opRef("reset_password"),
  roster: opRef("roster"),
  seedOffices: opRef("seed_offices"),
  setDisplayName: opRef("set_display_name"),
  setJoinLink: opRef("set_join_link"),
  setLogo: opRef("set_logo"),
  setTeamFiscalYear: opRef("set_team_fiscal_year"),
  setTeamZone: opRef("set_team_zone"),
  signIn: opRef("sign_in"),
  teamFiscalYear: opRef("team_fiscal_year"),
  teamZone: opRef("team_zone"),
};
