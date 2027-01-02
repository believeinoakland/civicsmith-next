// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as actions from "@civicsmith/slice-action";
import type * as actionDates from "@civicsmith/slice-action-dates";
import type * as breaches from "@civicsmith/slice-breach-effects";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as content from "@civicsmith/slice-content";
import type * as acts from "@civicsmith/slice-determinations";
import type * as pursued from "@civicsmith/slice-escalation";
import type * as find from "@civicsmith/slice-find";
import type * as imported from "@civicsmith/slice-import";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as answers from "@civicsmith/slice-norm-answers";
import type * as replies from "@civicsmith/slice-plan-replies";
import type * as plansOf from "@civicsmith/slice-plans";
import type * as stances from "@civicsmith/slice-project-stances";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as successes from "@civicsmith/slice-success-records";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as money from "@civicsmith/substrate-money";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as norms from "@civicsmith/substrate-norms";
import type * as duties from "@civicsmith/substrate-obligations";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as time from "@civicsmith/substrate-time";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "ownProjects"> &
  Pick<typeof instance, "courtNotice" | "teamZone" | "toldOfCourt"> &
  Pick<typeof preparation, "preparedCases"> &
  Pick<typeof content, "contentOfDocument" | "readContent"> &
  Pick<
    typeof acts,
    | "askForComparison"
    | "beginDetermination"
    | "comparisonFrom"
    | "determinations"
    | "expungeFromDeterminations"
    | "openComparisons"
    | "readDetermination"
    | "reevaluate"
    | "setComparisonAside"
    | "stateCause"
    | "supersede"
  > &
  Pick<
    typeof answers,
    | "agreeHanded"
    | "askForMissing"
    | "lay"
    | "leaveOut"
    | "readBeforeLaying"
    | "readNormAnswers"
    | "sayHanded"
    | "sayOfSums"
    | "takeBackHanded"
  > &
  Pick<typeof inquiry, "personsNamed"> &
  Pick<typeof actions, "actionKinds" | "correspondence"> &
  Pick<typeof actionDates, "actions" | "clocks" | "readAction"> &
  Pick<
    typeof breaches,
    "consequencesOf" | "endCure" | "linkCure" | "recordConsequence" | "reviseConsequence" | "stateAddressed"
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
  Pick<
    typeof replies,
    | "adoptOption"
    | "askForOptions"
    | "expungeOptionProposal"
    | "legalBeside"
    | "optionProposals"
    | "planTimeline"
    | "setOptionProposalAside"
  > &
  Pick<
    typeof plansOf,
    | "changePlan"
    | "closePlan"
    | "commentOnPlan"
    | "decideOptions"
    | "expungeFromPlan"
    | "judgeCheckpoint"
    | "layOutScenario"
    | "openPlan"
    | "planHistory"
    | "planNotes"
    | "plans"
    | "prepareOption"
    | "readActionPlan"
    | "recordReview"
    | "remindMeOfOption"
    | "saveReport"
    | "setScenarioAside"
    | "takeUpItem"
    | "whereItStands"
    | "writeOption"
  > &
  Pick<typeof stances, "readStance"> &
  Pick<typeof find, "search"> &
  Pick<typeof imported, "importedCases" | "importedFindings"> &
  Pick<typeof publicRead, "listCases" | "readCase"> &
  Pick<typeof reading, "questions" | "readQuestion"> &
  Pick<
    typeof successes,
    | "carryOutcome"
    | "expungeFromSuccessRecords"
    | "outcomesCarried"
    | "readSuccess"
    | "recordSuccess"
    | "rulesPublished"
    | "successRecords"
    | "withdrawCarried"
  > &
  Pick<typeof analysis, "calculationsOf"> &
  Pick<typeof money, "moneyOf"> &
  Pick<typeof entities, "labelsOf" | "readEntity"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof norms, "namesOfNorms" | "normsIn"> &
  Pick<typeof duties, "namesOfObligations" | "obligationsOf" | "occurrencesOf"> &
  Pick<typeof organisations, "readLine"> &
  Pick<typeof time, "eventPutRight" | "eventsFor" | "readEvent">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  actionKinds: opRef("action_kinds"),
  actions: opRef("actions"),
  adoptOption: opRef("adopt_option"),
  agreeHanded: opRef("agree_handed"),
  answerStage: opRef("answer_stage"),
  askForComparison: opRef("ask_for_comparison"),
  askForMissing: opRef("ask_for_missing"),
  askForOptions: opRef("ask_for_options"),
  attachAction: opRef("attach_action"),
  beforeAttaching: opRef("before_attaching"),
  beforeEscalating: opRef("before_escalating"),
  beginDetermination: opRef("begin_determination"),
  calculationsOf: opRef("calculations_of"),
  carryOutcome: opRef("carry_outcome"),
  changePlan: opRef("change_plan"),
  changePursuit: opRef("change_pursuit"),
  clocks: opRef("clocks"),
  closePlan: opRef("close_plan"),
  commentOnPlan: opRef("comment_on_plan"),
  comparisonFrom: opRef("comparison_from"),
  consequencesOf: opRef("consequences_of"),
  contentOfDocument: opRef("content_of_document"),
  correspondence: opRef("correspondence"),
  courtNotice: opRef("court_notice"),
  decideOptions: opRef("decide_options"),
  declineToEscalate: opRef("decline_to_escalate"),
  determinations: opRef("determinations"),
  endCure: opRef("end_cure"),
  endEscalation: opRef("end_escalation"),
  escalationHistory: opRef("escalation_history"),
  escalations: opRef("escalations"),
  evaluateResponse: opRef("evaluate_response"),
  eventPutRight: opRef("event_put_right"),
  eventsFor: opRef("events_for"),
  expungeFromDeterminations: opRef("expunge_from_determinations"),
  expungeFromEscalation: opRef("expunge_from_escalation"),
  expungeFromPlan: opRef("expunge_from_plan"),
  expungeFromSuccessRecords: opRef("expunge_from_success_records"),
  expungeOptionProposal: opRef("expunge_option_proposal"),
  heldDocument: opRef("held_document"),
  importedCases: opRef("imported_cases"),
  importedFindings: opRef("imported_findings"),
  judgeCheckpoint: opRef("judge_checkpoint"),
  labelsOf: opRef("labels_of"),
  lay: opRef("lay"),
  layOutScenario: opRef("lay_out_scenario"),
  leaveOut: opRef("leave_out"),
  legalBeside: opRef("legal_beside"),
  linkCure: opRef("link_cure"),
  listCases: opRef("list_cases"),
  moneyOf: opRef("money_of"),
  namesOfNorms: opRef("names_of_norms"),
  namesOfObligations: opRef("names_of_obligations"),
  normsIn: opRef("norms_in"),
  obligationsOf: opRef("obligations_of"),
  occurrencesOf: opRef("occurrences_of"),
  openComparisons: opRef("open_comparisons"),
  openEscalation: opRef("open_escalation"),
  openPlan: opRef("open_plan"),
  optionProposals: opRef("option_proposals"),
  outcomesCarried: opRef("outcomes_carried"),
  ownProjects: opRef("own_projects"),
  personsNamed: opRef("persons_named"),
  planHistory: opRef("plan_history"),
  planNotes: opRef("plan_notes"),
  planTimeline: opRef("plan_timeline"),
  plans: opRef("plans"),
  prepareOption: opRef("prepare_option"),
  preparedCases: opRef("prepared_cases"),
  questions: opRef("questions"),
  readAction: opRef("read_action"),
  readActionPlan: opRef("read_action_plan"),
  readBeforeLaying: opRef("read_before_laying"),
  readCase: opRef("read_case"),
  readContent: opRef("read_content"),
  readDetermination: opRef("read_determination"),
  readEntity: opRef("read_entity"),
  readEscalation: opRef("read_escalation"),
  readEvent: opRef("read_event"),
  readLine: opRef("read_line"),
  readNorm: opRef("read_norm"),
  readNormAnswers: opRef("read_norm_answers"),
  readQuestion: opRef("read_question"),
  readStance: opRef("read_project_stance"),
  readSuccess: opRef("read_success"),
  readText: opRef("read_text"),
  recordConsequence: opRef("record_consequence"),
  recordReview: opRef("record_review"),
  recordSuccess: opRef("record_success"),
  reevaluate: opRef("reevaluate_determination"),
  remindMeOfOption: opRef("remind_me_of_option"),
  reviseConsequence: opRef("revise_consequence"),
  rulesPublished: opRef("rules_published"),
  saveReport: opRef("save_report"),
  sayHanded: opRef("say_handed"),
  sayOfSums: opRef("say_of_sums"),
  search: opRef("search"),
  setComparisonAside: opRef("set_comparison_aside"),
  setOptionProposalAside: opRef("set_option_proposal_aside"),
  setScenarioAside: opRef("set_scenario_aside"),
  stateAddressed: opRef("state_addressed"),
  stateCause: opRef("state_cause"),
  successRecords: opRef("success_records"),
  supersede: opRef("supersede_determination"),
  takeBackHanded: opRef("take_back_handed"),
  takeUpEscalation: opRef("take_up_escalation"),
  takeUpItem: opRef("take_up_item"),
  teamZone: opRef("team_zone"),
  toldOfCourt: opRef("told_of_court"),
  whereItStands: opRef("where_it_stands"),
  whetherEscalated: opRef("whether_escalated"),
  withdrawCarried: opRef("withdraw_carried"),
  writeOption: opRef("write_option"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
