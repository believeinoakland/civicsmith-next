// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as breaches from "@civicsmith/slice-breach-effects";
import type * as preparation from "@civicsmith/slice-case-preparation";
import type * as content from "@civicsmith/slice-content";
import type * as acts from "@civicsmith/slice-determinations";
import type * as pursued from "@civicsmith/slice-escalation";
import type * as find from "@civicsmith/slice-find";
import type * as imported from "@civicsmith/slice-import";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as answers from "@civicsmith/slice-norm-answers";
import type * as publicRead from "@civicsmith/slice-public-read";
import type * as reading from "@civicsmith/slice-question-reading";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as entities from "@civicsmith/substrate-entities";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as norms from "@civicsmith/substrate-norms";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as time from "@civicsmith/substrate-time";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<typeof text, "readText"> &
  Pick<typeof authority, "ownProjects"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof preparation, "preparedCases"> &
  Pick<typeof content, "contentOfDocument" | "readContent"> &
  Pick<
    typeof acts,
    | "askForComparison"
    | "beginDetermination"
    | "comparisonFrom"
    | "expungeFromDeterminations"
    | "openComparisons"
    | "readDetermination"
    | "reevaluate"
    | "setComparisonAside"
    | "stateCause"
    | "supersede"
  > &
  Pick<typeof answers, "askForMissing" | "lay" | "leaveOut" | "readBeforeLaying" | "readNormAnswers" | "sayOfSums"> &
  Pick<typeof inquiry, "personsNamed"> &
  Pick<typeof breaches, "consequencesOf"> &
  Pick<typeof pursued, "readEscalation"> &
  Pick<typeof find, "search"> &
  Pick<typeof imported, "importedCases" | "importedFindings"> &
  Pick<typeof publicRead, "listCases" | "readCase"> &
  Pick<typeof reading, "questions" | "readQuestion"> &
  Pick<typeof analysis, "calculationsOf"> &
  Pick<typeof entities, "labelsOf" | "subjectsNamed"> &
  Pick<typeof binding, "readNorm"> &
  Pick<typeof norms, "namesOfNorms" | "normsIn"> &
  Pick<typeof organisations, "readLine"> &
  Pick<typeof time, "eventsFor" | "readEvent">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  askForComparison: opRef("ask_for_comparison"),
  askForMissing: opRef("ask_for_missing"),
  beginDetermination: opRef("begin_determination"),
  calculationsOf: opRef("calculations_of"),
  comparisonFrom: opRef("comparison_from"),
  consequencesOf: opRef("consequences_of"),
  contentOfDocument: opRef("content_of_document"),
  courtNotice: opRef("court_notice"),
  eventsFor: opRef("events_for"),
  expungeFromDeterminations: opRef("expunge_from_determinations"),
  heldDocument: opRef("held_document"),
  importedCases: opRef("imported_cases"),
  importedFindings: opRef("imported_findings"),
  labelsOf: opRef("labels_of"),
  lay: opRef("lay"),
  leaveOut: opRef("leave_out"),
  listCases: opRef("list_cases"),
  namesOfNorms: opRef("names_of_norms"),
  normsIn: opRef("norms_in"),
  openComparisons: opRef("open_comparisons"),
  ownProjects: opRef("own_projects"),
  personsNamed: opRef("persons_named"),
  preparedCases: opRef("prepared_cases"),
  questions: opRef("questions"),
  readBeforeLaying: opRef("read_before_laying"),
  readCase: opRef("read_case"),
  readContent: opRef("read_content"),
  readDetermination: opRef("read_determination"),
  readEscalation: opRef("read_escalation"),
  readEvent: opRef("read_event"),
  readLine: opRef("read_line"),
  readNorm: opRef("read_norm"),
  readNormAnswers: opRef("read_norm_answers"),
  readQuestion: opRef("read_question"),
  readText: opRef("read_text"),
  reevaluate: opRef("reevaluate_determination"),
  sayOfSums: opRef("say_of_sums"),
  search: opRef("search"),
  setComparisonAside: opRef("set_comparison_aside"),
  stateCause: opRef("state_cause"),
  subjectsNamed: opRef("subjects_named"),
  supersede: opRef("supersede_determination"),
  toldOfCourt: opRef("told_of_court"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
