// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as text from "@civicsmith/intake-text";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";

import type * as content from "@civicsmith/slice-content";
import type * as acts from "@civicsmith/slice-determinations";
import type * as find from "@civicsmith/slice-find";
import type * as readings from "@civicsmith/slice-follow-readings";
import type * as following from "@civicsmith/slice-following";
import type * as imports from "@civicsmith/slice-register-imports";
import type * as registers from "@civicsmith/slice-register-list";
import type * as successes from "@civicsmith/slice-success-records";
import type * as analysis from "@civicsmith/substrate-analysis";
import type * as analysisProposals from "@civicsmith/substrate-analysis-proposals";
import type * as calendar from "@civicsmith/substrate-calendar";
import type * as datasets from "@civicsmith/substrate-datasets";
import type * as entities from "@civicsmith/substrate-entities";
import type * as judgments from "@civicsmith/substrate-judgments";
import type * as law from "@civicsmith/substrate-law";
import type * as likeCases from "@civicsmith/substrate-like-cases";
import type * as money from "@civicsmith/substrate-money";
import type * as moneySums from "@civicsmith/substrate-money-sums";
import type * as binding from "@civicsmith/substrate-norm-binding";
import type * as norms from "@civicsmith/substrate-norms";
import type * as obligations from "@civicsmith/substrate-obligations";
import type * as officeActs from "@civicsmith/substrate-office-acts";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as people from "@civicsmith/substrate-people";
import type * as policies from "@civicsmith/substrate-policies";
import type * as standards from "@civicsmith/substrate-standards";
import type * as ties from "@civicsmith/substrate-ties";
import type * as time from "@civicsmith/substrate-time";
import type * as traverse from "@civicsmith/substrate-traverse";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof entities,
  | "addAlias"
  | "addIdentifier"
  | "concerns"
  | "createEntity"
  | "declareRelation"
  | "entityDirectory"
  | "labelsOf"
  | "namingDocuments"
  | "readEntity"
  | "relationsOf"
  | "reportWrongResolution"
  | "resolutionsFor"
  | "resolve"
  | "subjectsNamed"
  | "testify"
  | "withdrawAlias"
  | "withdrawIdentifier"
  | "withdrawRelation"
> &
  Pick<
    typeof organisations,
    | "expunge"
    | "linesOf"
    | "linesRemovedOf"
    | "officesAsHeld"
    | "recordLine"
    | "sectorRemoved"
    | "sectorsOf"
    | "setSector"
    | "staffingAt"
    | "withdrawLine"
  > &
  Pick<
    typeof people,
    | "claimIdentity"
    | "claimsOfPerson"
    | "expungeOfPerson"
    | "identityOf"
    | "personFactsOf"
    | "personFactsRemoved"
    | "recordPersonFact"
    | "removedOfPerson"
    | "samePersonCandidates"
    | "withdrawIdentityClaim"
    | "withdrawPersonFact"
  > &
  Pick<typeof ties, "deriveThrough" | "stepSources"> &
  Pick<
    typeof time,
    | "addParticipant"
    | "askForDate"
    | "attest"
    | "bringEventBack"
    | "correctParticipant"
    | "datedFactsFor"
    | "datesRemoved"
    | "eventPutRight"
    | "eventsFor"
    | "holdEvent"
    | "readEvent"
    | "relateEvents"
    | "relationsOfEvents"
    | "sequence"
    | "setStatus"
    | "timeline"
    | "withdrawEvent"
    | "withdrawEventRelation"
    | "withdrawParticipant"
  > &
  Pick<
    typeof calendar,
    | "actOnLocalFact"
    | "decideQuestion"
    | "declareProgression"
    | "dischargeStage"
    | "factsDue"
    | "instancesFor"
    | "placeInStage"
    | "progressions"
    | "proposeDeadline"
    | "readInstance"
    | "readProgression"
  > &
  Pick<
    typeof judgments,
    | "checkCitations"
    | "correctProceeding"
    | "judgmentsIn"
    | "linkJudgment"
    | "proceedingPutRight"
    | "proceedings"
    | "readProceeding"
    | "registerProceeding"
    | "stillStanding"
    | "withdrawProceeding"
  > &
  Pick<
    typeof norms,
    "confirmLimit" | "declareNorm" | "holdPortion" | "inForceAt" | "normsIn" | "recordKnownThrough" | "versionsOf"
  > &
  Pick<
    typeof binding,
    | "acceptNormsProposal"
    | "declareBenchmark"
    | "outsideOf"
    | "proposals"
    | "readNorm"
    | "readProposal"
    | "recordAdoption"
    | "recordImposition"
    | "recordOutside"
    | "recordReliance"
    | "setAsideNormsProposal"
    | "withdrawBinding"
  > &
  Pick<typeof law, "relateLaw"> &
  Pick<typeof policies, "recordImplements" | "recordOverride"> &
  Pick<typeof standards, "incorporate"> &
  Pick<typeof text, "readText"> &
  Pick<
    typeof money,
    | "acceptMoneyProposal"
    | "actInSet"
    | "attestFigure"
    | "createSet"
    | "factLabelsOf"
    | "factsFromPassage"
    | "factsRemoved"
    | "fundTypeOf"
    | "moneyOf"
    | "openMoneyProposals"
    | "readFact"
    | "readSet"
    | "recordFact"
    | "sayWhetherSame"
    | "setAsideMoneyProposal"
    | "setsOf"
    | "stateStanding"
    | "tieToEvent"
  > &
  Pick<typeof moneySums, "authorityChain" | "contractChecks" | "reconcile"> &
  Pick<
    typeof datasets,
    | "declareTable"
    | "drawsFrom"
    | "drawsHeld"
    | "freezeOccurrences"
    | "freezeSet"
    | "freezeUses"
    | "frozenStands"
    | "readDraw"
    | "readTable"
    | "recordDraw"
    | "recordVisit"
    | "spotCheck"
    | "stateTableData"
    | "tablesHeld"
  > &
  Pick<typeof likeCases, "composeMeasure" | "measureColumns" | "readMeasure" | "whatCalculationTells"> &
  Pick<
    typeof analysisProposals,
    "acceptAnalysisProposal" | "askForAnalysis" | "openAnalysisProposals" | "setAsideAnalysisProposal"
  > &
  Pick<
    typeof analysis,
    | "acceptCalculation"
    | "addWorkbook"
    | "bindWorkbookInput"
    | "calculationsOf"
    | "createCalculation"
    | "noteLint"
    | "readCalculation"
    | "readWorkbook"
    | "recomputeWorkbook"
    | "recordMethodNote"
    | "recordSecondCheck"
    | "suggestResolution"
    | "trialEvaluation"
    | "unbindWorkbookInput"
  > &
  Pick<typeof content, "myObservations" | "recordObservation"> &
  Pick<typeof acts, "determinations"> &
  Pick<typeof authority, "ownProjects"> &
  Pick<typeof instance, "deadlineRules" | "heldPlaces" | "proceedingKinds" | "responseStatuses" | "teamFiscalYear"> & {
    /** Two owners call an act by one name, so each stands here by its own. */
    readonly withdrawMoneyFact: typeof money.withdrawFact;
    readonly withdrawNormFact: typeof norms.withdrawFact;
    readonly normRelationsOf: typeof norms.relationsOf;
  } & Pick<
    typeof obligations,
    | "arisingIn"
    | "declareObligation"
    | "linkUse"
    | "matchOccurrence"
    | "namesOfObligations"
    | "obligationsOf"
    | "occurrencesOf"
    | "readObligation"
    | "reviseObligation"
    | "startedByEvent"
    | "usesOfPower"
    | "withdrawObligation"
  > &
  Pick<
    typeof officeActs,
    | "acceptOfficeActsProposal"
    | "askForOfficeActs"
    | "openOfficeActsProposals"
    | "readOfficeActs"
    | "setAsideOfficeActsProposal"
    | "stateNoneOfAct"
    | "stateOfAct"
    | "withdrawStatement"
  > &
  Pick<typeof traverse, "explore"> &
  Pick<typeof review, "heldAt" | "heldDocument"> &
  Pick<typeof find, "search"> &
  Pick<typeof following, "followSubject" | "follows"> &
  Pick<typeof readings, "giveReading"> &
  Pick<typeof registers, "registers"> &
  Pick<typeof successes, "rulesPublished"> &
  Pick<typeof imports, "identifierSubject">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  acceptOfficeActsProposal: opRef("accept_office_acts_proposal"),
  acceptAnalysisProposal: opRef("accept_analysis_proposal"),
  acceptCalculation: opRef("accept_calculation"),
  acceptMoneyProposal: opRef("accept_money_proposal"),
  acceptNormsProposal: opRef("accept_norms_proposal"),
  actInSet: opRef("act_in_money_set"),
  actOnLocalFact: opRef("act_on_local_fact"),
  addAlias: opRef("add_alias"),
  addParticipant: opRef("add_participant"),
  addWorkbook: opRef("add_workbook"),
  arisingIn: opRef("obligations_arising_in"),
  askForAnalysis: opRef("ask_for_analysis"),
  askForDate: opRef("ask_for_date"),
  askForOfficeActs: opRef("ask_for_office_acts"),
  attest: opRef("attest_event"),
  attestFigure: opRef("attest_money_figure"),
  authorityChain: opRef("authority_chain"),
  bindWorkbookInput: opRef("bind_workbook_input"),
  bringEventBack: opRef("bring_event_back"),
  calculationsOf: opRef("calculations_of"),
  checkCitations: opRef("check_citations"),
  claimIdentity: opRef("claim_identity"),
  claimsOfPerson: opRef("claims_of_person"),
  composeMeasure: opRef("compose_measure"),
  concerns: opRef("documents_concerning"),
  contractChecks: opRef("contract_checks"),
  correctParticipant: opRef("correct_participant"),
  correctProceeding: opRef("correct_proceeding"),
  createCalculation: opRef("create_calculation"),
  createEntity: opRef("create_entity"),
  createSet: opRef("create_money_set"),
  datedFactsFor: opRef("dated_facts_for"),
  datesRemoved: opRef("dates_removed"),
  deadlineRules: opRef("deadline_rules"),
  decideQuestion: opRef("decide_question"),
  declareBenchmark: opRef("declare_norm_benchmark"),
  confirmLimit: opRef("confirm_norm_limit"),
  declareNorm: opRef("declare_norm"),
  declareObligation: opRef("declare_obligation"),
  declareProgression: opRef("declare_progression"),
  declareRelation: opRef("declare_relation"),
  declareTable: opRef("declare_table"),
  measureColumns: opRef("measure_columns"),
  readMeasure: opRef("read_measure"),
  stateTableData: opRef("state_table_data"),
  deriveThrough: opRef("derive_connections_through"),
  determinations: opRef("determinations"),
  dischargeStage: opRef("discharge_stage"),
  drawsFrom: opRef("draws_from"),
  drawsHeld: opRef("draws_held"),
  entityDirectory: opRef("entity_directory"),
  eventPutRight: opRef("event_put_right"),
  eventsFor: opRef("events_for"),
  explore: opRef("explore"),
  expunge: opRef("expunge_organisations_item"),
  expungeOfPerson: opRef("expunge_people_item"),
  factLabelsOf: opRef("money_fact_labels"),
  factsFromPassage: opRef("money_facts_from_passage"),
  factsRemoved: opRef("money_facts_removed"),
  factsDue: opRef("facts_due"),
  follows: opRef("follows"),
  followSubject: opRef("follow_subject"),
  freezeOccurrences: opRef("freeze_occurrences"),
  freezeSet: opRef("freeze_set"),
  freezeUses: opRef("freeze_uses"),
  frozenStands: opRef("frozen_stands"),
  fundTypeOf: opRef("fund_type_of"),
  giveReading: opRef("give_reading"),
  heldAt: opRef("held_at"),
  heldDocument: opRef("held_document"),
  heldPlaces: opRef("held_places"),
  holdEvent: opRef("hold_event"),
  holdPortion: opRef("hold_norm_portion"),
  identifierSubject: opRef("register_number_subject"),
  identityOf: opRef("identity_of"),
  incorporate: opRef("incorporate_standard"),
  inForceAt: opRef("norm_in_force_at"),
  instancesFor: opRef("instances_for"),
  judgmentsIn: opRef("judgments_in"),
  labelsOf: opRef("labels_of"),
  linesOf: opRef("lines_of_entity"),
  linesRemovedOf: opRef("lines_removed_of"),
  linkJudgment: opRef("link_judgment"),
  linkUse: opRef("link_use_of_power"),
  matchOccurrence: opRef("match_occurrence"),
  moneyOf: opRef("money_of"),
  myObservations: opRef("my_observations"),
  namesOfObligations: opRef("names_of_obligations"),
  namingDocuments: opRef("documents_naming"),
  normRelationsOf: opRef("norm_relations_of"),
  normsIn: opRef("norms_in"),
  noteLint: opRef("note_lint"),
  obligationsOf: opRef("obligations_of"),
  occurrencesOf: opRef("occurrences_of"),
  officesAsHeld: opRef("offices_as_held"),
  openAnalysisProposals: opRef("open_analysis_proposals"),
  openMoneyProposals: opRef("open_money_proposals"),
  openOfficeActsProposals: opRef("open_office_acts_proposals"),
  outsideOf: opRef("what_office_is_outside"),
  ownProjects: opRef("own_projects"),
  personFactsOf: opRef("person_facts_of"),
  personFactsRemoved: opRef("person_facts_removed"),
  placeInStage: opRef("place_in_stage"),
  proceedingKinds: opRef("proceeding_kinds"),
  proceedingPutRight: opRef("proceeding_put_right"),
  proceedings: opRef("proceedings_held"),
  proposals: opRef("norm_proposals"),
  progressions: opRef("progressions"),
  proposeDeadline: opRef("propose_deadline"),
  readCalculation: opRef("read_calculation"),
  readDraw: opRef("read_draw"),
  readEntity: opRef("read_entity"),
  addIdentifier: opRef("add_identifier"),
  withdrawIdentifier: opRef("withdraw_identifier"),
  readEvent: opRef("read_event"),
  readFact: opRef("read_money_fact"),
  readInstance: opRef("read_instance"),
  readNorm: opRef("read_norm"),
  readObligation: opRef("read_obligation"),
  readOfficeActs: opRef("read_office_acts"),
  readProceeding: opRef("read_proceeding"),
  readProgression: opRef("read_progression"),
  readProposal: opRef("read_norm_proposal"),
  readSet: opRef("read_money_set"),
  readTable: opRef("read_table"),
  readText: opRef("read_text"),
  readWorkbook: opRef("read_workbook"),
  recomputeWorkbook: opRef("recompute_workbook"),
  reconcile: opRef("money_reconcile"),
  recordAdoption: opRef("record_norm_adoption"),
  recordDraw: opRef("record_draw"),
  recordFact: opRef("record_money_fact"),
  recordImplements: opRef("record_policy_implements"),
  recordImposition: opRef("record_norm_imposition"),
  recordKnownThrough: opRef("record_norm_known_through"),
  recordLine: opRef("record_line"),
  recordMethodNote: opRef("record_method_note"),
  recordObservation: opRef("record_observation"),
  recordOutside: opRef("record_outside_norm"),
  recordOverride: opRef("record_policy_override"),
  recordPersonFact: opRef("record_person_fact"),
  recordReliance: opRef("record_norm_reliance"),
  recordSecondCheck: opRef("record_second_check"),
  recordVisit: opRef("record_visit"),
  registerProceeding: opRef("register_proceeding"),
  registers: opRef("registers"),
  rulesPublished: opRef("rules_published"),
  relateEvents: opRef("relate_events"),
  relateLaw: opRef("relate_law"),
  relationsOf: opRef("relations_of"),
  relationsOfEvents: opRef("relations_of_events"),
  removedOfPerson: opRef("removed_of_person"),
  reportWrongResolution: opRef("report_wrong_resolution"),
  resolutionsFor: opRef("resolutions_for"),
  resolve: opRef("resolve_references"),
  responseStatuses: opRef("response_statuses"),
  reviseObligation: opRef("revise_obligation"),
  samePersonCandidates: opRef("same_person_candidates"),
  sayWhetherSame: opRef("say_whether_money_is_same"),
  search: opRef("search"),
  sectorRemoved: opRef("sector_removed"),
  sectorsOf: opRef("sectors_of"),
  sequence: opRef("event_sequence"),
  setAsideAnalysisProposal: opRef("set_aside_analysis_proposal"),
  setAsideOfficeActsProposal: opRef("set_aside_office_acts_proposal"),
  setAsideMoneyProposal: opRef("set_aside_money_proposal"),
  setAsideNormsProposal: opRef("set_aside_norms_proposal"),
  setSector: opRef("set_sector"),
  setStatus: opRef("set_event_status"),
  setsOf: opRef("money_sets_of"),
  spotCheck: opRef("spot_check"),
  staffingAt: opRef("staffing_at"),
  startedByEvent: opRef("occurrences_started_by_event"),
  stateNoneOfAct: opRef("state_none_of_office_act"),
  stateOfAct: opRef("state_of_office_act"),
  stateStanding: opRef("state_money_standing"),
  stepSources: opRef("step_sources"),
  stillStanding: opRef("still_standing"),
  subjectsNamed: opRef("subjects_named"),
  suggestResolution: opRef("suggest_resolution"),
  tablesHeld: opRef("tables_held"),
  teamFiscalYear: opRef("team_fiscal_year"),
  testify: opRef("testify_resolution"),
  tieToEvent: opRef("tie_money_to_event"),
  timeline: opRef("timeline"),
  trialEvaluation: opRef("trial_evaluation"),
  unbindWorkbookInput: opRef("unbind_workbook_input"),
  usesOfPower: opRef("uses_of_power"),
  versionsOf: opRef("norm_versions_of"),
  whatCalculationTells: opRef("what_calculation_tells"),
  withdrawAlias: opRef("withdraw_alias"),
  withdrawBinding: opRef("withdraw_norm_binding"),
  withdrawEvent: opRef("withdraw_event"),
  withdrawEventRelation: opRef("withdraw_event_relation"),
  withdrawIdentityClaim: opRef("withdraw_identity_claim"),
  withdrawLine: opRef("withdraw_line"),
  withdrawMoneyFact: opRef("withdraw_money_fact"),
  withdrawNormFact: opRef("withdraw_norm_fact"),
  withdrawObligation: opRef("withdraw_obligation"),
  withdrawParticipant: opRef("withdraw_participant"),
  withdrawPersonFact: opRef("withdraw_person_fact"),
  withdrawProceeding: opRef("withdraw_proceeding"),
  withdrawRelation: opRef("withdraw_relation"),
  withdrawStatement: opRef("withdraw_office_act_statement"),
};
