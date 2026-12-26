// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as aspirationsOf from "@civicsmith/slice-aspirations";
import type * as bias from "@civicsmith/slice-bias";
import type * as caseDrafts from "@civicsmith/slice-case-drafts";
import type * as docketSigning from "@civicsmith/slice-docket-signing";
import type * as find from "@civicsmith/slice-find";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as journal from "@civicsmith/slice-project-journal";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as projects from "@civicsmith/slice-projects";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as stepsOf from "@civicsmith/slice-steps";
import type * as entities from "@civicsmith/substrate-entities";
import type * as ties from "@civicsmith/substrate-ties";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<
    typeof authority,
    | "answerRequest"
    | "createProject"
    | "declareKindsOfWork"
    | "declareStake"
    | "directory"
    | "joinProject"
    | "joinRequests"
    | "ownProjects"
    | "participants"
    | "projectMarks"
    | "projectStanding"
    | "requestToJoin"
    | "withdrawRequest"
  > &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof aspirationsOf, "aspirations" | "departFromAspiration"> &
  Pick<typeof bias, "readLens"> &
  Pick<typeof caseDrafts, "drafts"> &
  Pick<typeof docketSigning, "docketOwes"> &
  Pick<typeof find, "search"> &
  Pick<typeof inquiry, "openQuestion" | "personsNamed" | "takeUpQuestion"> &
  Pick<
    typeof journal,
    "changeSelection" | "milestones" | "remindMeOfMilestone" | "selection" | "setMilestone" | "takeOffMilestone"
  > &
  Pick<typeof stancesOf, "declareBar" | "drawOn" | "projectBar" | "stances" | "whereEvidenceStands"> &
  Pick<typeof projects, "caseReadiness" | "flagsOn" | "gapsOf" | "lookedAtFlag" | "readProject" | "watchWork"> &
  Pick<typeof publicRead, "listCases" | "readTeamPage"> &
  Pick<typeof reading, "questions"> &
  Pick<typeof stepsOf, "steps"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<
    typeof ties,
    "acceptThemeProposal" | "declareTheme" | "placeInTheme" | "readTheme" | "themes" | "withdrawFromTheme"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  acceptThemeProposal: opRef("accept_theme_proposal"),
  answerRequest: opRef("answer_request"),
  aspirations: opRef("aspirations"),
  caseReadiness: opRef("case_readiness"),
  changeSelection: opRef("change_selection"),
  courtNotice: opRef("court_notice"),
  createProject: opRef("create_project"),
  declareBar: opRef("declare_bar"),
  declareKindsOfWork: opRef("declare_kinds_of_work"),
  declareStake: opRef("declare_stake"),
  declareTheme: opRef("declare_theme"),
  departFromAspiration: opRef("depart_from_aspiration"),
  directory: opRef("directory"),
  docketOwes: opRef("docket_owes"),
  drafts: opRef("case_drafts"),
  drawOn: opRef("draw_on_question"),
  flagsOn: opRef("flags_on"),
  gapsOf: opRef("gaps_of"),
  heldDocument: opRef("held_document"),
  joinProject: opRef("join_project"),
  joinRequests: opRef("join_requests"),
  labelsOf: opRef("labels_of"),
  listCases: opRef("list_cases"),
  lookedAtFlag: opRef("looked_at_flag"),
  milestones: opRef("milestones"),
  openQuestion: opRef("open_question"),
  ownProjects: opRef("own_projects"),
  participants: opRef("participants"),
  personsNamed: opRef("persons_named"),
  placeInTheme: opRef("place_in_theme"),
  projectBar: opRef("project_bar"),
  projectMarks: opRef("project_marks"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  readLens: opRef("read_lens"),
  readProject: opRef("read_project"),
  readTeamPage: opRef("read_team_page"),
  readTheme: opRef("read_theme"),
  remindMeOfMilestone: opRef("remind_me_of_milestone"),
  requestToJoin: opRef("request_to_join"),
  search: opRef("search"),
  selection: opRef("selection"),
  setMilestone: opRef("set_milestone"),
  stances: opRef("project_stances"),
  steps: opRef("steps"),
  takeOffMilestone: opRef("take_off_milestone"),
  takeUpQuestion: opRef("take_up_question"),
  themes: opRef("themes"),
  toldOfCourt: opRef("told_of_court"),
  watchWork: opRef("watch_work"),
  whereEvidenceStands: opRef("where_evidence_stands"),
  withdrawFromTheme: opRef("withdraw_from_theme"),
  withdrawRequest: opRef("withdraw_request"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
