// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type { Op } from "@civicsmith/kernel-ops";
import type * as content from "@civicsmith/slice-content";
import type * as sliceExport from "@civicsmith/slice-export";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof authority,
  | "confirmExpertise"
  | "createWebsiteKey"
  | "deactivateMember"
  | "declareExpertise"
  | "endorseAdministrator"
  | "invitations"
  | "inviteMember"
  | "memberFacts"
  | "memberPauses"
  | "ownFacts"
  | "projectStanding"
  | "reactivateMember"
  | "recordHostingHolder"
  | "roster"
  | "setCapabilities"
  | "setJoinLink"
  | "setPairingPublished"
  | "stepDown"
  | "voteAdministratorRemoval"
  | "withdrawConfirmation"
  | "withdrawInvitation"
  | "withdrawWebsiteKey"
> &
  Pick<
    typeof credentials,
    | "changePassword"
    | "endSignIn"
    | "issueRecoveryCodes"
    | "issueResetLink"
    | "keyRoster"
    | "recoveryCodesLeft"
    | "registerOwnKey"
    | "revokeOwnKey"
    | "setKeyStatus"
    | "signIns"
    | "signOut"
    | "signOutEverywhere"
    | "withdrawResetLink"
  > &
  Pick<
    typeof instance,
    | "chooseProfiles"
    | "courtNotice"
    | "heldPlaces"
    | "nameWantedPlace"
    | "placesToTurnTo"
    | "profiles"
    | "setCourtNotice"
    | "setTeamDefaultBar"
    | "setTeamDescription"
    | "setTeamFiscalYear"
    | "setTeamLanguages"
    | "setTeamZone"
    | "teamDefaultBar"
    | "teamDescription"
    | "teamFiscalYear"
    | "teamLanguages"
    | "teamZone"
    | "toldOfCourt"
    | "wantedPlace"
  > &
  Pick<typeof content, "recordObservation"> &
  Pick<typeof inquiry, "openQuestion" | "personsNamed" | "questions"> &
  Pick<typeof sliceExport, "exportLog"> &
  Pick<
    typeof publicRead,
    | "checkDomain"
    | "claimDomain"
    | "declareStake"
    | "identitySettings"
    | "readTeamPage"
    | "setDisplayName"
    | "setLogo"
    | "showAccount"
  > &
  Pick<typeof understanding, "deleteNote" | "holdHypothesis" | "noteBecame" | "notes" | "reviseNote" | "writeNote"> &
  Pick<typeof entities, "createEntity" | "labelsOf" | "subjectsNamed"> &
  Pick<
    typeof organisations,
    | "declareTie"
    | "discloseTie"
    | "holderAt"
    | "seedOffices"
    | "tieDisclosuresOf"
    | "tieMatches"
    | "tiesOf"
    | "withdrawLine"
  >;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  changePassword: opRef("change_password"),
  checkDomain: opRef("check_domain"),
  chooseProfiles: opRef("choose_profiles"),
  claimDomain: opRef("claim_domain"),
  confirmExpertise: opRef("confirm_expertise"),
  courtNotice: opRef("court_notice"),
  createEntity: opRef("create_entity"),
  createWebsiteKey: opRef("create_website_key"),
  deactivateMember: opRef("deactivate_member"),
  declareExpertise: opRef("declare_expertise"),
  declareStake: opRef("declare_team_stake"),
  declareTie: opRef("declare_tie"),
  deleteNote: opRef("delete_note"),
  discloseTie: opRef("disclose_tie"),
  endorseAdministrator: opRef("endorse_administrator"),
  endSignIn: opRef("end_sign_in"),
  exportLog: opRef("export_log"),
  heldPlaces: opRef("held_places"),
  holderAt: opRef("holder_at"),
  holdHypothesis: opRef("hold_hypothesis"),
  identitySettings: opRef("identity_settings"),
  invitations: opRef("invitations"),
  inviteMember: opRef("invite_member"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  issueResetLink: opRef("issue_reset_link"),
  keyRoster: opRef("key_roster"),
  labelsOf: opRef("labels_of"),
  memberFacts: opRef("member_facts"),
  memberPauses: opRef("member_pauses"),
  nameWantedPlace: opRef("name_wanted_place"),
  noteBecame: opRef("note_became"),
  notes: opRef("notes"),
  openQuestion: opRef("open_question"),
  ownFacts: opRef("own_facts"),
  personsNamed: opRef("persons_named"),
  placesToTurnTo: opRef("places_to_turn_to"),
  profiles: opRef("team_profiles"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  reactivateMember: opRef("reactivate_member"),
  readTeamPage: opRef("read_team_page"),
  recordHostingHolder: opRef("record_hosting_holder"),
  recordObservation: opRef("record_observation"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  registerOwnKey: opRef("register_own_key"),
  reviseNote: opRef("revise_note"),
  revokeOwnKey: opRef("revoke_own_key"),
  roster: opRef("roster"),
  seedOffices: opRef("seed_offices"),
  setCapabilities: opRef("set_capabilities"),
  setCourtNotice: opRef("set_court_notice"),
  setDisplayName: opRef("set_display_name"),
  setJoinLink: opRef("set_join_link"),
  setKeyStatus: opRef("set_key_status"),
  setLogo: opRef("set_logo"),
  setPairingPublished: opRef("set_pairing_published"),
  setTeamDefaultBar: opRef("set_team_default_bar"),
  setTeamDescription: opRef("set_team_description"),
  setTeamFiscalYear: opRef("set_team_fiscal_year"),
  setTeamLanguages: opRef("set_team_languages"),
  setTeamZone: opRef("set_team_zone"),
  showAccount: opRef("show_account"),
  signIns: opRef("sign_ins"),
  signOut: opRef("sign_out"),
  signOutEverywhere: opRef("sign_out_everywhere"),
  stepDown: opRef("step_down"),
  subjectsNamed: opRef("subjects_named"),
  teamDefaultBar: opRef("team_default_bar"),
  teamDescription: opRef("team_description"),
  teamFiscalYear: opRef("team_fiscal_year"),
  teamLanguages: opRef("team_languages"),
  teamZone: opRef("team_zone"),
  tieDisclosuresOf: opRef("tie_disclosures_of"),
  tieMatches: opRef("tie_matches"),
  tiesOf: opRef("ties_of"),
  toldOfCourt: opRef("told_of_court"),
  voteAdministratorRemoval: opRef("vote_administrator_removal"),
  wantedPlace: opRef("wanted_place"),
  withdrawConfirmation: opRef("withdraw_confirmation"),
  withdrawInvitation: opRef("withdraw_invitation"),
  withdrawLine: opRef("withdraw_line"),
  withdrawResetLink: opRef("withdraw_reset_link"),
  withdrawWebsiteKey: opRef("withdraw_website_key"),
  writeNote: opRef("write_note"),
};

/** What an op answers, by its name here. */
export type Answer<K extends keyof Owned> = Owned[K] extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
