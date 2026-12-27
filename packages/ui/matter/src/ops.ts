// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as action from "@civicsmith/slice-action";
import type * as actionDates from "@civicsmith/slice-action-dates";
import type * as actionKeeping from "@civicsmith/slice-action-keeping";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as content from "@civicsmith/slice-content";
import type * as judged from "@civicsmith/slice-determinations";
import type * as pursued from "@civicsmith/slice-escalation";
import type * as find from "@civicsmith/slice-find";
import type * as imported from "@civicsmith/slice-import";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as stances from "@civicsmith/slice-project-stances";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as success from "@civicsmith/slice-success-records";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as money from "@civicsmith/substrate-money";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as norms from "@civicsmith/substrate-norms";
import type * as time from "@civicsmith/substrate-time";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof authority, "ownProjects"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof action, "actionKinds"> &
  Pick<typeof actionDates, "readAction"> &
  Pick<typeof actionKeeping, "correspondence"> &
  Pick<typeof preparation, "preparedCases"> &
  Pick<typeof content, "contentOfDocument" | "readContent"> &
  Pick<
    typeof judged,
    | "askForComparison"
    | "comparisonFrom"
    | "consequencesOf"
    | "determinations"
    | "determine"
    | "endCure"
    | "expungeFromDeterminations"
    | "linkCure"
    | "openComparisons"
    | "readDetermination"
    | "recordConsequence"
    | "reevaluate"
    | "reviseConsequence"
    | "setComparisonAside"
    | "stateAddressed"
    | "supersede"
  > &
  Pick<
    typeof pursued,
    | "answerStage"
    | "attachAction"
    | "beforeAttaching"
    | "beforeEscalating"
    | "changePursuit"
    | "declineToEscalate"
    | "endEscalation"
    | "escalationHistory"
    | "escalations"
    | "evaluateResponse"
    | "expungeFromEscalation"
    | "openEscalation"
    | "readEscalation"
    | "takeUpEscalation"
    | "whetherEscalated"
  > &
  Pick<typeof find, "search"> &
  Pick<typeof imported, "importedCases" | "importedFindings"> &
  Pick<typeof inquiry, "personsNamed"> &
  Pick<typeof stances, "readStance"> &
  Pick<typeof publicRead, "listCases" | "readCase"> &
  Pick<typeof reading, "questions" | "readQuestion"> &
  Pick<
    typeof success,
    | "carryOutcome"
    | "expungeFromSuccessRecords"
    | "outcomesCarried"
    | "recordSuccess"
    | "successRecords"
    | "withdrawCarried"
  > &
  Pick<typeof analysis, "calculationsOf"> &
  Pick<typeof entities, "labelsOf" | "subjectsNamed"> &
  Pick<typeof money, "factLabelsOf" | "moneyOf"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof norms, "namesOfNorms" | "normsIn"> &
  Pick<typeof time, "eventsFor" | "readEvent">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  actionKinds: opRef("action_kinds"),
  answerStage: opRef("answer_stage"),
  askForComparison: opRef("ask_for_comparison"),
  attachAction: opRef("attach_action"),
  beforeAttaching: opRef("before_attaching"),
  beforeEscalating: opRef("before_escalating"),
  calculationsOf: opRef("calculations_of"),
  carryOutcome: opRef("carry_outcome"),
  changePursuit: opRef("change_pursuit"),
  comparisonFrom: opRef("comparison_from"),
  consequencesOf: opRef("consequences_of"),
  contentOfDocument: opRef("content_of_document"),
  correspondence: opRef("correspondence"),
  courtNotice: opRef("court_notice"),
  declineToEscalate: opRef("decline_to_escalate"),
  determinations: opRef("determinations"),
  determine: opRef("determine"),
  endCure: opRef("end_cure"),
  endEscalation: opRef("end_escalation"),
  escalationHistory: opRef("escalation_history"),
  escalations: opRef("escalations"),
  evaluateResponse: opRef("evaluate_response"),
  eventsFor: opRef("events_for"),
  expungeFromDeterminations: opRef("expunge_from_determinations"),
  expungeFromEscalation: opRef("expunge_from_escalation"),
  expungeFromSuccessRecords: opRef("expunge_from_success_records"),
  factLabelsOf: opRef("money_fact_labels"),
  heldDocument: opRef("held_document"),
  importedCases: opRef("imported_cases"),
  importedFindings: opRef("imported_findings"),
  labelsOf: opRef("labels_of"),
  linkCure: opRef("link_cure"),
  listCases: opRef("list_cases"),
  moneyOf: opRef("money_of"),
  namesOfNorms: opRef("names_of_norms"),
  normsIn: opRef("norms_in"),
  openComparisons: opRef("open_comparisons"),
  openEscalation: opRef("open_escalation"),
  outcomesCarried: opRef("outcomes_carried"),
  ownProjects: opRef("own_projects"),
  personsNamed: opRef("persons_named"),
  preparedCases: opRef("prepared_cases"),
  questions: opRef("questions"),
  readAction: opRef("read_action"),
  readCase: opRef("read_case"),
  readContent: opRef("read_content"),
  readDetermination: opRef("read_determination"),
  readEscalation: opRef("read_escalation"),
  readEvent: opRef("read_event"),
  readNorm: opRef("read_norm"),
  readQuestion: opRef("read_question"),
  readStance: opRef("read_project_stance"),
  recordConsequence: opRef("record_consequence"),
  recordSuccess: opRef("record_success"),
  reevaluate: opRef("reevaluate_determination"),
  reviseConsequence: opRef("revise_consequence"),
  search: opRef("search"),
  setComparisonAside: opRef("set_comparison_aside"),
  stateAddressed: opRef("state_addressed"),
  subjectsNamed: opRef("subjects_named"),
  successRecords: opRef("success_records"),
  supersede: opRef("supersede_determination"),
  takeUpEscalation: opRef("take_up_escalation"),
  toldOfCourt: opRef("told_of_court"),
  whetherEscalated: opRef("whether_escalated"),
  withdrawCarried: opRef("withdraw_carried"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
