// The ops this screen asks and presses, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as contradiction from "@civicsmith/slice-contradiction";
import type * as finding from "@civicsmith/slice-find";
import type * as importing from "@civicsmith/slice-import";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as stances from "@civicsmith/slice-project-stances";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as obligations from "@civicsmith/substrate-obligations";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "answerSuggestion" | "heldDocument" | "heldSuggestions" | "restoreDocuments"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<
    typeof citing,
    | "adoptNewerCopy"
    | "applyStatement"
    | "changeLeg"
    | "citeLeg"
    | "clearHunch"
    | "groupLegs"
    | "keepCited"
    | "narrowLeg"
    | "narrowerParts"
    | "newerCopiesNoticed"
    | "readVersion"
    | "restoreLeg"
    | "statementsBearing"
    | "versionsOf"
    | "withdrawLeg"
  > &
  Pick<typeof content, "contentOfDocument" | "newerCopiesOf" | "readContent" | "readObservation"> &
  Pick<typeof contradiction, "marksOn"> &
  Pick<typeof finding, "search"> &
  Pick<typeof importing, "importedCases" | "importedEditions" | "importedFindings"> &
  Pick<typeof inquiry, "answerWait" | "remindMeOfWait" | "setWait"> &
  Pick<typeof stances, "projectBar" | "readStance"> &
  Pick<typeof publicRead, "readPublishedFinding"> &
  Pick<typeof questionReading, "hunchesToClear" | "questionHistory" | "readQuestion" | "strengthOf" | "whatIf"> &
  Pick<typeof analysis, "readCalculation"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof obligations, "namesOfObligations" | "occurrencesOf">;

/** Every op of this screen, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  adoptNewerCopy: opRef("adopt_newer_copy"),
  answerSuggestion: opRef("answer_suggestion"),
  answerWait: opRef("answer_wait"),
  applyStatement: opRef("apply_statement"),
  changeLeg: opRef("change_leg"),
  citeLeg: opRef("cite_leg"),
  clearHunch: opRef("clear_hunch"),
  contentOfDocument: opRef("content_of_document"),
  courtNotice: opRef("court_notice"),
  groupLegs: opRef("group_legs"),
  heldDocument: opRef("held_document"),
  heldSuggestions: opRef("held_suggestions"),
  hunchesToClear: opRef("hunches_to_clear"),
  importedCases: opRef("imported_cases"),
  importedEditions: opRef("imported_editions"),
  importedFindings: opRef("imported_findings"),
  keepCited: opRef("keep_cited"),
  labelsOf: opRef("labels_of"),
  marksOn: opRef("marks_on"),
  namesOfObligations: opRef("names_of_obligations"),
  narrowerParts: opRef("narrower_parts"),
  narrowLeg: opRef("narrow_leg"),
  newerCopiesNoticed: opRef("newer_copies_noticed"),
  newerCopiesOf: opRef("newer_copies_of"),
  occurrencesOf: opRef("occurrences_of"),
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
  readVersion: opRef("read_version"),
  remindMeOfWait: opRef("remind_me_of_wait"),
  restoreDocuments: opRef("restore_documents"),
  restoreLeg: opRef("restore_leg"),
  search: opRef("search"),
  setWait: opRef("set_wait"),
  statementsBearing: opRef("statements_bearing"),
  strengthOf: opRef("strength_of"),
  toldOfCourt: opRef("told_of_court"),
  versionsOf: opRef("versions_of"),
  whatIf: opRef("what_if"),
  withdrawLeg: opRef("withdraw_leg"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
