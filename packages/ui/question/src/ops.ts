// The ops this screen asks and presses, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as withholding from "@civicsmith/intake-withholding";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as assistant from "@civicsmith/slice-assistant";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as finding from "@civicsmith/slice-find";
import type * as importing from "@civicsmith/slice-import";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as stances from "@civicsmith/slice-project-stances";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as reevaluation from "@civicsmith/slice-reevaluation";
import type * as steps from "@civicsmith/slice-steps";
import type * as understanding from "@civicsmith/slice-understanding";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as obligations from "@civicsmith/substrate-obligations";
import type * as ties from "@civicsmith/substrate-ties";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof review,
  "answerSuggestion" | "dismissedSuggestions" | "heldDocument" | "heldSuggestions" | "restoreDocuments"
> &
  Pick<typeof withholding, "removalTold"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<
    typeof citing,
    | "acceptSuggestedForTeam"
    | "acceptSuggestedVersion"
    | "adoptNewerCopy"
    | "applyStatement"
    | "askForVersions"
    | "changeLeg"
    | "citeLeg"
    | "clearHunch"
    | "compareVersionsOf"
    | "concludeQuestion"
    | "divideQuestion"
    | "expungeFromQuestion"
    | "groupLegs"
    | "hideVersion"
    | "keepCited"
    | "moveVersion"
    | "narrowerParts"
    | "narrowLeg"
    | "newerCopiesNoticed"
    | "openSuggestedVersions"
    | "readVersion"
    | "restoreLeg"
    | "setAsideSuggestedVersion"
    | "statementsBearing"
    | "versionsOf"
    | "withdrawLeg"
    | "writeVersion"
  > &
  Pick<typeof assistant, "finds"> &
  Pick<typeof content, "contentOfDocument" | "newerCopiesOf" | "readContent" | "readObservation"> &
  Pick<typeof contradiction, "marksOn"> &
  Pick<typeof finding, "search"> &
  Pick<typeof importing, "editionNamed" | "importedCases" | "importedEditions" | "importedFindings"> &
  Pick<
    typeof inquiry,
    | "answerWait"
    | "makeTeamQuestion"
    | "personsNamed"
    | "remindMeOfWait"
    | "reopenQuestion"
    | "rewordQuestion"
    | "setQuestionAside"
    | "setWait"
    | "takeUpForTeam"
    | "takeUpQuestion"
  > &
  Pick<
    typeof stances,
    "conclude" | "lookedAgain" | "projectBar" | "readStance" | "setStance" | "standOn" | "withdrawConclusion"
  > &
  Pick<typeof publicRead, "readPublishedFinding"> &
  Pick<
    typeof questionReading,
    "drawingsOf" | "hunchesToClear" | "questionHistory" | "readQuestion" | "restingOn" | "strengthOf" | "whatIf"
  > &
  Pick<typeof reevaluation, "recordReevaluation" | "reevaluationOf" | "reevaluations"> &
  Pick<
    typeof steps,
    | "acceptStep"
    | "alikeSteps"
    | "askForSteps"
    | "declineStep"
    | "endStep"
    | "judgeOutcome"
    | "openStepProposals"
    | "planStep"
    | "readStep"
    | "referStep"
    | "setStepAside"
    | "startStep"
    | "steps"
    | "unreferStep"
  > &
  Pick<
    typeof understanding,
    | "askForHypotheses"
    | "holdHypothesis"
    | "hypotheses"
    | "notes"
    | "openHypothesisProposals"
    | "reviseHypothesis"
    | "sayBearing"
    | "setHypothesisAside"
    | "takeUpHypothesis"
    | "takeUpHypothesisForTeam"
    | "weighSideBySide"
    | "withdrawHypothesis"
  > &
  Pick<typeof analysis, "readCalculation"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof obligations, "namesOfObligations" | "occurrencesOf"> &
  Pick<typeof ties, "placeInTheme" | "readTheme" | "themes" | "themesOf"> &
  Pick<typeof feed, "askForCheck" | "checksOf">;

/** Every op of this screen, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  acceptStep: opRef("accept_step"),
  acceptSuggestedForTeam: opRef("accept_suggested_for_team"),
  acceptSuggestedVersion: opRef("accept_suggested_version"),
  adoptNewerCopy: opRef("adopt_newer_copy"),
  alikeSteps: opRef("alike_steps"),
  answerSuggestion: opRef("answer_suggestion"),
  answerWait: opRef("answer_wait"),
  applyStatement: opRef("apply_statement"),
  askForCheck: opRef("ask_for_check"),
  askForHypotheses: opRef("ask_for_hypotheses"),
  askForSteps: opRef("ask_for_steps"),
  askForVersions: opRef("ask_for_versions"),
  changeLeg: opRef("change_leg"),
  checksOf: opRef("checks_of"),
  citeLeg: opRef("cite_leg"),
  clearHunch: opRef("clear_hunch"),
  compareVersionsOf: opRef("compare_versions_of"),
  conclude: opRef("conclude_for_project"),
  concludeQuestion: opRef("conclude_question"),
  contentOfDocument: opRef("content_of_document"),
  courtNotice: opRef("court_notice"),
  declineStep: opRef("decline_step"),
  dismissedSuggestions: opRef("dismissed_suggestions"),
  divideQuestion: opRef("divide_question"),
  drawingsOf: opRef("drawings_of"),
  endStep: opRef("end_step"),
  expungeFromQuestion: opRef("expunge_from_question"),
  finds: opRef("finds"),
  groupLegs: opRef("group_legs"),
  heldDocument: opRef("held_document"),
  heldSuggestions: opRef("held_suggestions"),
  hideVersion: opRef("hide_version"),
  holdHypothesis: opRef("hold_hypothesis"),
  hunchesToClear: opRef("hunches_to_clear"),
  hypotheses: opRef("hypotheses"),
  editionNamed: opRef("edition_named"),
  importedCases: opRef("imported_cases"),
  importedEditions: opRef("imported_editions"),
  importedFindings: opRef("imported_findings"),
  judgeOutcome: opRef("judge_step_outcome"),
  keepCited: opRef("keep_cited"),
  labelsOf: opRef("labels_of"),
  lookedAgain: opRef("looked_again"),
  makeTeamQuestion: opRef("make_team_question"),
  marksOn: opRef("marks_on"),
  moveVersion: opRef("move_version"),
  namesOfObligations: opRef("names_of_obligations"),
  narrowerParts: opRef("narrower_parts"),
  narrowLeg: opRef("narrow_leg"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  newerCopiesOf: opRef("newer_copies_of"),
  notes: opRef("notes"),
  occurrencesOf: opRef("occurrences_of"),
  openHypothesisProposals: opRef("open_hypothesis_proposals"),
  openStepProposals: opRef("open_step_proposals"),
  openSuggestedVersions: opRef("open_suggested_versions"),
  personsNamed: opRef("persons_named"),
  placeInTheme: opRef("place_in_theme"),
  planStep: opRef("plan_step"),
  projectBar: opRef("project_bar"),
  projectStanding: opRef("project_standing"),
  questionHistory: opRef("question_history"),
  readCalculation: opRef("read_calculation"),
  readContent: opRef("read_content"),
  readNorm: opRef("read_norm"),
  readObservation: opRef("read_observation"),
  readPublishedFinding: opRef("read_published_finding"),
  readQuestion: opRef("read_question"),
  readStance: opRef("read_project_stance"),
  readText: opRef("read_text"),
  readStep: opRef("read_step"),
  readTheme: opRef("read_theme"),
  readVersion: opRef("read_version"),
  recordReevaluation: opRef("record_reevaluation"),
  reevaluationOf: opRef("reevaluation_of"),
  reevaluations: opRef("reevaluations"),
  referStep: opRef("refer_step"),
  remindMeOfWait: opRef("remind_me_of_wait"),
  reopenQuestion: opRef("reopen_question"),
  removalTold: opRef("removal_told"),
  restingOn: opRef("resting_on"),
  restoreDocuments: opRef("restore_documents"),
  restoreLeg: opRef("restore_leg"),
  reviseHypothesis: opRef("revise_hypothesis"),
  rewordQuestion: opRef("reword_question"),
  sayBearing: opRef("say_bearing"),
  search: opRef("search"),
  setAsideSuggestedVersion: opRef("set_aside_suggested_version"),
  setHypothesisAside: opRef("set_hypothesis_aside"),
  setQuestionAside: opRef("set_question_aside"),
  setStance: opRef("set_stance"),
  setStepAside: opRef("set_step_aside"),
  setWait: opRef("set_wait"),
  standOn: opRef("stand_on_version"),
  startStep: opRef("start_step"),
  statementsBearing: opRef("statements_bearing"),
  steps: opRef("steps"),
  strengthOf: opRef("strength_of"),
  takeUpForTeam: opRef("take_up_for_team"),
  takeUpHypothesis: opRef("take_up_hypothesis"),
  takeUpHypothesisForTeam: opRef("take_up_hypothesis_for_team"),
  takeUpQuestion: opRef("take_up_question"),
  themes: opRef("themes"),
  themesOf: opRef("themes_of"),
  toldOfCourt: opRef("told_of_court"),
  unreferStep: opRef("unrefer_step"),
  versionsOf: opRef("versions_of"),
  weighSideBySide: opRef("weigh_side_by_side"),
  whatIf: opRef("what_if"),
  withdrawConclusion: opRef("withdraw_project_conclusion"),
  withdrawHypothesis: opRef("withdraw_hypothesis"),
  withdrawLeg: opRef("withdraw_leg"),
  writeVersion: opRef("write_version"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the op of a name takes. */
export type Takes<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
