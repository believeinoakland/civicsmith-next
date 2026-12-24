// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as authority from "@civicsmith/kernel-authority";
import type * as credentials from "@civicsmith/kernel-credentials";
import type * as instance from "@civicsmith/kernel-instance";
import type { Op } from "@civicsmith/kernel-ops";
import type * as content from "@civicsmith/slice-content";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "declareExpertise" | "ownFacts" | "projectStanding" | "setPairingPublished"> &
  Pick<
    typeof credentials,
    | "changePassword"
    | "endSignIn"
    | "issueRecoveryCodes"
    | "keyRoster"
    | "recoveryCodesLeft"
    | "registerOwnKey"
    | "revokeOwnKey"
    | "signIns"
    | "signOut"
    | "signOutEverywhere"
  > &
  Pick<typeof instance, "courtNotice" | "setTeamDescription" | "teamDescription" | "teamLanguages" | "toldOfCourt"> &
  Pick<typeof content, "recordObservation"> &
  Pick<typeof inquiry, "openQuestion" | "personsNamed" | "questions"> &
  Pick<typeof publicRead, "readTeamPage" | "showAccount"> &
  Pick<typeof understanding, "deleteNote" | "holdHypothesis" | "noteBecame" | "notes" | "reviseNote" | "writeNote"> &
  Pick<typeof entities, "createEntity" | "labelsOf" | "subjectsNamed"> &
  Pick<
    typeof organisations,
    "declareTie" | "discloseTie" | "tieDisclosuresOf" | "tieMatches" | "tiesOf" | "withdrawLine"
  >;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  changePassword: opRef("change_password"),
  courtNotice: opRef("court_notice"),
  createEntity: opRef("create_entity"),
  declareExpertise: opRef("declare_expertise"),
  declareTie: opRef("declare_tie"),
  deleteNote: opRef("delete_note"),
  discloseTie: opRef("disclose_tie"),
  endSignIn: opRef("end_sign_in"),
  holdHypothesis: opRef("hold_hypothesis"),
  issueRecoveryCodes: opRef("issue_recovery_codes"),
  keyRoster: opRef("key_roster"),
  labelsOf: opRef("labels_of"),
  noteBecame: opRef("note_became"),
  notes: opRef("notes"),
  openQuestion: opRef("open_question"),
  ownFacts: opRef("own_facts"),
  personsNamed: opRef("persons_named"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  readTeamPage: opRef("read_team_page"),
  recordObservation: opRef("record_observation"),
  recoveryCodesLeft: opRef("recovery_codes_left"),
  registerOwnKey: opRef("register_own_key"),
  reviseNote: opRef("revise_note"),
  revokeOwnKey: opRef("revoke_own_key"),
  setPairingPublished: opRef("set_pairing_published"),
  setTeamDescription: opRef("set_team_description"),
  showAccount: opRef("show_account"),
  signIns: opRef("sign_ins"),
  signOut: opRef("sign_out"),
  signOutEverywhere: opRef("sign_out_everywhere"),
  subjectsNamed: opRef("subjects_named"),
  teamDescription: opRef("team_description"),
  teamLanguages: opRef("team_languages"),
  tieDisclosuresOf: opRef("tie_disclosures_of"),
  tieMatches: opRef("tie_matches"),
  tiesOf: opRef("ties_of"),
  toldOfCourt: opRef("told_of_court"),
  withdrawLine: opRef("withdraw_line"),
  writeNote: opRef("write_note"),
};

/** What an op answers, by its name here. */
export type Answer<K extends keyof Owned> = Owned[K] extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
