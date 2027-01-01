// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as gathering from "@civicsmith/intake-gathering";
import type * as inbox from "@civicsmith/intake-inbox";
import type * as memberSignIns from "@civicsmith/intake-member-sign-ins";
import type * as sources from "@civicsmith/intake-sources";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type * as kernelMembers from "@civicsmith/kernel-members";
import type * as aiAccounts from "@civicsmith/slice-ai-accounts";
import type * as aiCatalog from "@civicsmith/slice-ai-catalog";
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
  | "readInvitation"
  | "recordHostingHolder"
  | "roster"
  | "setOwnSettings"
  | "setJoinLink"
> &
  Pick<
    typeof instance,
    | "chooseProfiles"
    | "courtNotice"
    | "heldPlaces"
    | "nameWantedPlace"
    | "profiles"
    | "setCourtNotice"
    | "setTeamFiscalYear"
    | "setTeamLanguages"
    | "setTeamZone"
    | "teamFiscalYear"
    | "teamLanguages"
    | "teamZone"
    | "toldOfCourt"
    | "wantedPlace"
  > &
  Pick<typeof kernelMembers, "hostingHolder"> &
  Pick<typeof aiAccounts, "chooseAssistant" | "ownersAi"> &
  Pick<typeof aiCatalog, "keepFromAi" | "keptFromAi"> &
  Pick<typeof entities, "createEntity" | "entityDirectory" | "labelsOf"> &
  Pick<typeof organisations, "confirmOffices" | "holderAt" | "officesAsHeld" | "seedOffices"> &
  Pick<typeof credentials, "issueRecoveryCodes" | "recover" | "recoveryCodesLeft" | "resetPassword" | "signIn"> &
  Pick<
    typeof publicRead,
    "checkDomain" | "claimDomain" | "identitySettings" | "listCases" | "readTeamPage" | "setDisplayName" | "setLogo"
  > &
  Pick<typeof sources, "answerAsSource"> &
  Pick<typeof inbox, "doorbell" | "knock"> &
  Pick<typeof memberSignIns, "beginOwnBrowserFetch" | "judgeOwnBrowserAddress"> &
  Pick<typeof gathering, "beginUpload" | "finishUpload" | "putUploadPart">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  answerAsSource: opRef("answer_as_source"),
  beginOwnBrowserFetch: opRef("begin_own_browser_fetch"),
  beginUpload: opRef("begin_upload"),
  checkDomain: opRef("check_domain"),
  checkHandle: opRef("check_handle"),
  chooseAssistant: opRef("choose_assistant"),
  chooseProfiles: opRef("choose_profiles"),
  claim: opRef("claim"),
  claimDomain: opRef("claim_domain"),
  confirmOffices: opRef("confirm_offices"),
  courtNotice: opRef("court_notice"),
  createEntity: opRef("create_entity"),
  createWebsiteKey: opRef("create_website_key"),
  doorbell: opRef("doorbell"),
  endorseAdministrator: opRef("endorse_administrator"),
  enroll: opRef("enroll"),
  entityDirectory: opRef("entity_directory"),
  finishUpload: opRef("finish_upload"),
  heldPlaces: opRef("held_places"),
  holderAt: opRef("holder_at"),
  hostingHolder: opRef("hosting_holder"),
  identitySettings: opRef("identity_settings"),
  inviteMember: opRef("invite_member"),
  inviteThroughJoinLink: opRef("invite_through_join_link"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  judgeOwnBrowserAddress: opRef("judge_own_browser_address"),
  keepFromAi: opRef("keep_from_ai"),
  keptFromAi: opRef("kept_from_ai"),
  knock: opRef("knock"),
  labelsOf: opRef("labels_of"),
  listCases: opRef("list_cases"),
  nameWantedPlace: opRef("name_wanted_place"),
  officesAsHeld: opRef("offices_as_held"),
  ownersAi: opRef("owners_ai"),
  profiles: opRef("team_profiles"),
  putUploadPart: opRef("put_upload_part"),
  readInvitation: opRef("read_invitation"),
  readTeamPage: opRef("read_team_page"),
  recordHostingHolder: opRef("record_hosting_holder"),
  recover: opRef("recover"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  resetPassword: opRef("reset_password"),
  roster: opRef("roster"),
  seedOffices: opRef("seed_offices"),
  setCourtNotice: opRef("set_court_notice"),
  setDisplayName: opRef("set_display_name"),
  setJoinLink: opRef("set_join_link"),
  setLogo: opRef("set_logo"),
  setOwnSettings: opRef("set_own_settings"),
  setTeamFiscalYear: opRef("set_team_fiscal_year"),
  setTeamLanguages: opRef("set_team_languages"),
  setTeamZone: opRef("set_team_zone"),
  signIn: opRef("sign_in"),
  teamFiscalYear: opRef("team_fiscal_year"),
  teamLanguages: opRef("team_languages"),
  teamZone: opRef("team_zone"),
  toldOfCourt: opRef("told_of_court"),
  wantedPlace: opRef("wanted_place"),
};
