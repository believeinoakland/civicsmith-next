// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as fileSafety from "@civicsmith/intake-file-safety";
import type * as fileTools from "@civicsmith/intake-file-tools";
import type * as sourceParts from "@civicsmith/intake-source-parts";
import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type * as kernelMembers from "@civicsmith/kernel-members";
import type { Op } from "@civicsmith/kernel-ops";
import type * as aiAccounts from "@civicsmith/slice-ai-accounts";
import type * as aiUse from "@civicsmith/slice-ai-use";
import type * as biases from "@civicsmith/slice-bias";
import type * as content from "@civicsmith/slice-content";
import type * as sliceExport from "@civicsmith/slice-export";
import type * as find from "@civicsmith/slice-find";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof authority,
  | "administratorBallots"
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
  | "ownProjects"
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
  Pick<typeof kernelMembers, "giveCover" | "hostingHolder" | "membership"> &
  Pick<
    typeof credentials,
    | "administratorLinksUsed"
    | "changePassword"
    | "endSignIn"
    | "issueRecoveryCodes"
    | "issueResetLink"
    | "keyRoster"
    | "recoveryCodesLeft"
    | "registerOwnKey"
    | "revokeOwnKey"
    | "securityPeriod"
    | "setKeyStatus"
    | "signIns"
    | "signOut"
    | "signOutEverywhere"
    | "twoHoldRecoveryCodes"
    | "withdrawResetLink"
  > &
  Pick<
    typeof instance,
    | "chooseProfiles"
    | "courtNotice"
    | "heldPlaces"
    | "instanceReport"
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
  Pick<typeof fileSafety, "fetchSignatures" | "scannerState"> &
  Pick<
    typeof fileTools,
    "addSecurityTool" | "removeSecurityTool" | "securityTools" | "testSecurityTool" | "toolCatalog"
  > &
  Pick<
    typeof biases,
    | "acceptStatements"
    | "adoptBiasSet"
    | "askForPolicyReading"
    | "biasDebts"
    | "biasOpeningText"
    | "biasSetHistory"
    | "biasSets"
    | "checkBiasSet"
    | "createBiasSet"
    | "moveBiasSet"
    | "openStatementProposals"
    | "readBiasSet"
    | "readLens"
    | "readPolicy"
    | "resolveBiasDebt"
    | "reviseBiasSet"
    | "setAsideStatements"
    | "withdrawBiasAdoption"
  > &
  Pick<typeof aiAccounts, "ownersAi"> &
  Pick<typeof aiUse, "myAi"> &
  Pick<typeof find, "search"> &
  Pick<typeof content, "recordObservation"> &
  Pick<typeof inquiry, "openQuestion" | "personsNamed"> &
  Pick<typeof questionReading, "questions"> &
  Pick<typeof sourceParts, "lockMyPart" | "openMyPart" | "partsAsked" | "sourcePartStanding"> &
  Pick<typeof sliceExport, "askForCompleteCopy" | "completeCopyAsked" | "exportLog" | "withdrawCompleteCopy"> &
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
    | "takeAccountOff"
  > &
  Pick<typeof understanding, "deleteNote" | "holdHypothesis" | "noteBecame" | "notes" | "reviseNote" | "writeNote"> &
  Pick<typeof entities, "createEntity" | "entityDirectory" | "labelsOf" | "subjectsNamed"> &
  Pick<
    typeof organisations,
    | "confirmOffices"
    | "correctOffice"
    | "declareTie"
    | "discloseTie"
    | "holderAt"
    | "officesAsHeld"
    | "seedOffices"
    | "tieDisclosuresOf"
    | "tieMatches"
    | "tiesOf"
    | "withdrawLine"
  >;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  acceptStatements: opRef("accept_statements"),
  addSecurityTool: opRef("add_security_tool"),
  administratorBallots: opRef("administrator_ballots"),
  administratorLinksUsed: opRef("administrator_links_used"),
  adoptBiasSet: opRef("adopt_bias_set"),
  askForCompleteCopy: opRef("ask_for_complete_copy"),
  askForPolicyReading: opRef("ask_for_policy_reading"),
  biasDebts: opRef("bias_debts"),
  biasOpeningText: opRef("bias_opening_text"),
  biasSetHistory: opRef("bias_set_history"),
  biasSets: opRef("bias_sets"),
  changePassword: opRef("change_password"),
  checkBiasSet: opRef("check_bias_set"),
  checkDomain: opRef("check_domain"),
  chooseProfiles: opRef("choose_profiles"),
  claimDomain: opRef("claim_domain"),
  completeCopyAsked: opRef("complete_copy_asked"),
  confirmExpertise: opRef("confirm_expertise"),
  confirmOffices: opRef("confirm_offices"),
  correctOffice: opRef("correct_office"),
  courtNotice: opRef("court_notice"),
  createBiasSet: opRef("create_bias_set"),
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
  entityDirectory: opRef("entity_directory"),
  exportLog: opRef("export_log"),
  fetchSignatures: opRef("fetch_signatures"),
  giveCover: opRef("give_cover"),
  heldPlaces: opRef("held_places"),
  holderAt: opRef("holder_at"),
  holdHypothesis: opRef("hold_hypothesis"),
  hostingHolder: opRef("hosting_holder"),
  identitySettings: opRef("identity_settings"),
  instanceReport: opRef("instance_report"),
  invitations: opRef("invitations"),
  inviteMember: opRef("invite_member"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  issueResetLink: opRef("issue_reset_link"),
  keyRoster: opRef("key_roster"),
  labelsOf: opRef("labels_of"),
  lockMyPart: opRef("lock_my_part"),
  memberFacts: opRef("member_facts"),
  memberPauses: opRef("member_pauses"),
  membership: opRef("membership"),
  moveBiasSet: opRef("move_bias_set"),
  nameWantedPlace: opRef("name_wanted_place"),
  noteBecame: opRef("note_became"),
  notes: opRef("notes"),
  officesAsHeld: opRef("offices_as_held"),
  openMyPart: opRef("open_my_part"),
  openQuestion: opRef("open_question"),
  openStatementProposals: opRef("open_statement_proposals"),
  myAi: opRef("my_ai"),
  ownersAi: opRef("owners_ai"),
  ownFacts: opRef("own_facts"),
  ownProjects: opRef("own_projects"),
  partsAsked: opRef("parts_asked"),
  personsNamed: opRef("persons_named"),
  placesToTurnTo: opRef("places_to_turn_to"),
  profiles: opRef("team_profiles"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  reactivateMember: opRef("reactivate_member"),
  readBiasSet: opRef("read_bias_set"),
  readLens: opRef("read_lens"),
  readPolicy: opRef("read_policy_sentences"),
  readTeamPage: opRef("read_team_page"),
  recordHostingHolder: opRef("record_hosting_holder"),
  recordObservation: opRef("record_observation"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  registerOwnKey: opRef("register_own_key"),
  removeSecurityTool: opRef("remove_security_tool"),
  resolveBiasDebt: opRef("resolve_bias_debt"),
  reviseBiasSet: opRef("revise_bias_set"),
  reviseNote: opRef("revise_note"),
  revokeOwnKey: opRef("revoke_own_key"),
  roster: opRef("roster"),
  scannerState: opRef("scanner_state"),
  search: opRef("search"),
  securityPeriod: opRef("security_period"),
  securityTools: opRef("security_tools"),
  seedOffices: opRef("seed_offices"),
  setAsideStatements: opRef("set_aside_statements"),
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
  sourcePartStanding: opRef("source_part_standing"),
  stepDown: opRef("step_down"),
  subjectsNamed: opRef("subjects_named"),
  takeAccountOff: opRef("take_account_off"),
  teamDefaultBar: opRef("team_default_bar"),
  teamDescription: opRef("team_description"),
  teamFiscalYear: opRef("team_fiscal_year"),
  teamLanguages: opRef("team_languages"),
  teamZone: opRef("team_zone"),
  testSecurityTool: opRef("test_security_tool"),
  tieDisclosuresOf: opRef("tie_disclosures_of"),
  tieMatches: opRef("tie_matches"),
  tiesOf: opRef("ties_of"),
  toldOfCourt: opRef("told_of_court"),
  toolCatalog: opRef("tool_catalog"),
  twoHoldRecoveryCodes: opRef("two_hold_recovery_codes"),
  voteAdministratorRemoval: opRef("vote_administrator_removal"),
  wantedPlace: opRef("wanted_place"),
  withdrawBiasAdoption: opRef("withdraw_bias_adoption"),
  withdrawCompleteCopy: opRef("withdraw_complete_copy"),
  withdrawConfirmation: opRef("withdraw_confirmation"),
  withdrawInvitation: opRef("withdraw_invitation"),
  withdrawLine: opRef("withdraw_line"),
  withdrawResetLink: opRef("withdraw_reset_link"),
  withdrawWebsiteKey: opRef("withdraw_website_key"),
  writeNote: opRef("write_note"),
};

/** The kind of the work of reading a policy (`POLICY_STATEMENTS_WORK` of `slice/bias`). */
export const POLICY_KIND = "policy_statements";

/** What an op answers, by its name here. */
export type Answer<K extends keyof Owned> = Owned[K] extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
