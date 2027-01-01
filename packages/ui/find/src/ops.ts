// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as interpretation from "@civicsmith/intake-interpretation";
import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as citing from "@civicsmith/slice-citing";
import type * as content from "@civicsmith/slice-content";
import type * as determining from "@civicsmith/slice-determinations";
import type * as finding from "@civicsmith/slice-find";
import type * as following from "@civicsmith/slice-following";
import type * as inquiry from "@civicsmith/slice-inquiry";
import type * as looks from "@civicsmith/slice-looks";
import type * as questionReading from "@civicsmith/slice-question-reading";
import type * as registerImports from "@civicsmith/slice-register-imports";
import type * as registerList from "@civicsmith/slice-register-list";
import type * as registering from "@civicsmith/slice-registers";
import type * as standing from "@civicsmith/slice-standing";
import type * as watches from "@civicsmith/slice-watches";
import type * as datasets from "@civicsmith/substrate-datasets";
import type * as entities from "@civicsmith/substrate-entities";
import type * as money from "@civicsmith/substrate-money";
import type * as normBinding from "@civicsmith/substrate-norm-binding";
import type * as norms from "@civicsmith/substrate-norms";
import type * as obligations from "@civicsmith/substrate-obligations";
import type * as people from "@civicsmith/substrate-people";
import type * as ties from "@civicsmith/substrate-ties";
import type * as time from "@civicsmith/substrate-time";
import type * as traverse from "@civicsmith/substrate-traverse";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof finding,
  | "browse"
  | "countMatches"
  | "countValues"
  | "findInThis"
  | "holdSelection"
  | "mySelections"
  | "readSelection"
  | "releaseSelection"
  | "search"
  | "vocabulary"
> &
  Pick<typeof interpretation, "cellsIn" | "interpretPart"> &
  Pick<typeof review, "heldDocument"> &
  Pick<typeof authority, "projectStanding"> &
  Pick<typeof instance, "teamZone"> &
  Pick<typeof watches, "clearSecondLook" | "flagSecondLook" | "markWatched"> &
  Pick<typeof following, "followSubject" | "follows" | "stopFollow"> &
  Pick<typeof citing, "citeLeg"> &
  Pick<typeof content, "readObservation"> &
  Pick<typeof determining, "readDetermination"> &
  Pick<typeof inquiry, "openQuestion"> &
  Pick<typeof questionReading, "questions" | "readQuestion"> &
  Pick<typeof looks, "readFrontier"> &
  Pick<
    typeof standing,
    "askStanding" | "changeStanding" | "clearStanding" | "standingNews" | "standingQuestions" | "stopStanding"
  > &
  Pick<
    typeof registerImports,
    | "alerts"
    | "alertServices"
    | "askForAlert"
    | "connectAlerts"
    | "disconnectAlerts"
    | "expungeRegisterWords"
    | "identifierSubject"
    | "importHeldRegister"
    | "importRegister"
    | "imports"
    | "planHeldImport"
    | "planImport"
    | "prefillFilter"
    | "readHeldImportAgain"
    | "readImportAgain"
    | "readPlan"
    | "setWatched"
    | "stopAlert"
    | "stopCounting"
    | "stopReading"
    | "takeOverStanding"
  > &
  Pick<
    typeof registerList,
    "correctRegister" | "lookAtHeldRegister" | "lookAtRegister" | "measureRegister" | "nameRegister" | "registers"
  > &
  Pick<
    typeof registering,
    | "citeDifference"
    | "citeRow"
    | "filesOfRegister"
    | "matchRow"
    | "readRow"
    | "removeRow"
    | "rowsBetween"
    | "searchRegisters"
    | "settleFile"
  > &
  Pick<typeof datasets, "declareTable"> &
  Pick<typeof entities, "labelsOf"> &
  Pick<typeof money, "factLabelsOf" | "moneyOf" | "readFact" | "recordFact"> &
  Pick<typeof normBinding, "readNorm"> &
  Pick<typeof norms, "declareNorm" | "namesOfNorms"> &
  Pick<typeof obligations, "readObligation"> &
  Pick<typeof people, "personFactsOf" | "recordPersonFact"> &
  Pick<typeof ties, "attachStepSource" | "readTheme" | "stepSources" | "themes" | "withdrawStepSource"> &
  Pick<typeof time, "askForDate" | "readEvent" | "recordDatedFacts"> &
  Pick<typeof traverse, "explore" | "verifyChain">;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  alerts: opRef("register_alerts"),
  alertServices: opRef("register_alert_services"),
  askForAlert: opRef("ask_for_register_alert"),
  askForDate: opRef("ask_for_date"),
  askStanding: opRef("ask_standing"),
  attachStepSource: opRef("attach_step_source"),
  browse: opRef("browse"),
  cellsIn: opRef("cells_in"),
  changeStanding: opRef("change_standing"),
  citeDifference: opRef("cite_difference"),
  citeLeg: opRef("cite_leg"),
  citeRow: opRef("cite_row"),
  clearSecondLook: opRef("clear_second_look"),
  clearStanding: opRef("clear_standing"),
  connectAlerts: opRef("connect_register_alerts"),
  correctRegister: opRef("correct_register"),
  countMatches: opRef("count_matches"),
  countValues: opRef("count_values"),
  declareNorm: opRef("declare_norm"),
  declareTable: opRef("declare_table"),
  disconnectAlerts: opRef("disconnect_register_alerts"),
  explore: opRef("explore"),
  expungeRegisterWords: opRef("expunge_register_words"),
  factLabelsOf: opRef("money_fact_labels"),
  filesOfRegister: opRef("files_of_register"),
  findInThis: opRef("find_in_this"),
  flagSecondLook: opRef("flag_second_look"),
  follows: opRef("follows"),
  followSubject: opRef("follow_subject"),
  heldDocument: opRef("held_document"),
  holdSelection: opRef("hold_selection"),
  identifierSubject: opRef("register_number_subject"),
  importHeldRegister: opRef("import_held_register"),
  importRegister: opRef("import_register"),
  imports: opRef("register_imports"),
  interpretPart: opRef("interpret_part"),
  labelsOf: opRef("labels_of"),
  lookAtHeldRegister: opRef("look_at_held_register"),
  lookAtRegister: opRef("look_at_register"),
  markWatched: opRef("mark_watched"),
  matchRow: opRef("match_row"),
  measureRegister: opRef("measure_register"),
  moneyOf: opRef("money_of"),
  mySelections: opRef("my_selections"),
  nameRegister: opRef("name_register"),
  namesOfNorms: opRef("names_of_norms"),
  openQuestion: opRef("open_question"),
  personFactsOf: opRef("person_facts_of"),
  planHeldImport: opRef("plan_held_register_import"),
  planImport: opRef("plan_register_import"),
  prefillFilter: opRef("prefill_register_filter"),
  projectStanding: opRef("project_standing"),
  questions: opRef("questions"),
  readDetermination: opRef("read_determination"),
  readEvent: opRef("read_event"),
  readFact: opRef("read_money_fact"),
  readFrontier: opRef("read_frontier"),
  readHeldImportAgain: opRef("read_held_register_again"),
  readImportAgain: opRef("read_register_import_again"),
  readNorm: opRef("read_norm"),
  readObligation: opRef("read_obligation"),
  readObservation: opRef("read_observation"),
  readPlan: opRef("read_register_plan"),
  readQuestion: opRef("read_question"),
  readRow: opRef("read_row"),
  readSelection: opRef("read_selection"),
  readTheme: opRef("read_theme"),
  recordDatedFacts: opRef("record_dated_facts"),
  recordFact: opRef("record_money_fact"),
  recordPersonFact: opRef("record_person_fact"),
  registers: opRef("registers"),
  releaseSelection: opRef("release_selection"),
  removeRow: opRef("remove_row"),
  rowsBetween: opRef("rows_between"),
  search: opRef("search"),
  searchRegisters: opRef("search_registers"),
  settleFile: opRef("settle_file"),
  setWatched: opRef("set_register_import_watched"),
  standingNews: opRef("standing_news"),
  standingQuestions: opRef("standing_questions"),
  stepSources: opRef("step_sources"),
  stopAlert: opRef("stop_register_alert"),
  stopCounting: opRef("stop_register_count"),
  stopFollow: opRef("stop_follow"),
  stopReading: opRef("stop_register_reading"),
  stopStanding: opRef("stop_standing"),
  takeOverStanding: opRef("take_over_register_standing"),
  teamZone: opRef("team_zone"),
  themes: opRef("themes"),
  verifyChain: opRef("verify_chain"),
  vocabulary: opRef("vocabulary"),
  withdrawStepSource: opRef("withdraw_step_source"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
