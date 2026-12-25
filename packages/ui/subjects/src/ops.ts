// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as capture from "@civicsmith/intake-capture";
import type * as find from "@civicsmith/slice-find";
import type * as following from "@civicsmith/slice-following";
import type * as registers from "@civicsmith/slice-registers";
import type * as calendar from "@civicsmith/substrate-calendar";
import type * as entities from "@civicsmith/substrate-entities";
import type * as judgments from "@civicsmith/substrate-judgments";
import type * as norms from "@civicsmith/substrate-norms";
import type * as obligations from "@civicsmith/substrate-obligations";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as ties from "@civicsmith/substrate-ties";
import type * as time from "@civicsmith/substrate-time";
import type * as traverse from "@civicsmith/substrate-traverse";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof entities,
  | "addAlias"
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
  | "withdrawRelation"
> &
  Pick<
    typeof organisations,
    | "claimIdentity"
    | "expunge"
    | "holderAt"
    | "identityOf"
    | "linesOf"
    | "personAt"
    | "personFactsOf"
    | "recordLine"
    | "recordPersonFact"
    | "samePersonCandidates"
    | "staffingAt"
    | "structureAt"
    | "withdrawIdentityClaim"
    | "withdrawLine"
    | "withdrawPersonFact"
  > &
  Pick<typeof ties, "deriveThrough"> &
  Pick<
    typeof time,
    | "addParticipant"
    | "attest"
    | "datedFactsFor"
    | "eventsFor"
    | "holdEvent"
    | "readEvent"
    | "relateEvents"
    | "sequence"
    | "timeline"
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
    | "proceedings"
    | "readProceeding"
    | "registerProceeding"
    | "stillStanding"
  > &
  Pick<typeof norms, "normsIn" | "readNorm"> &
  Pick<
    typeof obligations,
    "arisingIn" | "declareObligation" | "namesOfObligations" | "occurrencesOf" | "readObligation"
  > &
  Pick<typeof traverse, "explore"> &
  Pick<typeof capture, "heldDocument"> &
  Pick<typeof find, "search"> &
  Pick<typeof following, "followSubject" | "follows" | "giveReading"> &
  Pick<typeof registers, "identifierSubject" | "registers">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  actOnLocalFact: opRef("act_on_local_fact"),
  addAlias: opRef("add_alias"),
  addParticipant: opRef("add_participant"),
  arisingIn: opRef("obligations_arising_in"),
  attest: opRef("attest_event"),
  checkCitations: opRef("check_citations"),
  claimIdentity: opRef("claim_identity"),
  concerns: opRef("documents_concerning"),
  correctProceeding: opRef("correct_proceeding"),
  createEntity: opRef("create_entity"),
  datedFactsFor: opRef("dated_facts_for"),
  decideQuestion: opRef("decide_question"),
  declareObligation: opRef("declare_obligation"),
  declareProgression: opRef("declare_progression"),
  declareRelation: opRef("declare_relation"),
  deriveThrough: opRef("derive_connections_through"),
  dischargeStage: opRef("discharge_stage"),
  entityDirectory: opRef("entity_directory"),
  eventsFor: opRef("events_for"),
  explore: opRef("explore"),
  expunge: opRef("expunge_organisations_item"),
  factsDue: opRef("facts_due"),
  follows: opRef("follows"),
  followSubject: opRef("follow_subject"),
  giveReading: opRef("give_reading"),
  heldDocument: opRef("held_document"),
  holderAt: opRef("holder_at"),
  holdEvent: opRef("hold_event"),
  identifierSubject: opRef("register_identifier_subject"),
  identityOf: opRef("identity_of"),
  instancesFor: opRef("instances_for"),
  judgmentsIn: opRef("judgments_in"),
  labelsOf: opRef("labels_of"),
  linesOf: opRef("lines_of_entity"),
  linkJudgment: opRef("link_judgment"),
  namesOfObligations: opRef("names_of_obligations"),
  namingDocuments: opRef("documents_naming"),
  normsIn: opRef("norms_in"),
  occurrencesOf: opRef("occurrences_of"),
  personAt: opRef("person_at"),
  personFactsOf: opRef("person_facts_of"),
  placeInStage: opRef("place_in_stage"),
  proceedings: opRef("proceedings_held"),
  proposeDeadline: opRef("propose_deadline"),
  readEntity: opRef("read_entity"),
  readEvent: opRef("read_event"),
  readInstance: opRef("read_instance"),
  readNorm: opRef("read_norm"),
  readObligation: opRef("read_obligation"),
  readProceeding: opRef("read_proceeding"),
  readProgression: opRef("read_progression"),
  recordLine: opRef("record_line"),
  recordPersonFact: opRef("record_person_fact"),
  registerProceeding: opRef("register_proceeding"),
  registers: opRef("registers"),
  relateEvents: opRef("relate_events"),
  relationsOf: opRef("relations_of"),
  reportWrongResolution: opRef("report_wrong_resolution"),
  resolutionsFor: opRef("resolutions_for"),
  resolve: opRef("resolve_references"),
  samePersonCandidates: opRef("same_person_candidates"),
  search: opRef("search"),
  sequence: opRef("event_sequence"),
  staffingAt: opRef("staffing_at"),
  stillStanding: opRef("still_standing"),
  structureAt: opRef("structure_at"),
  subjectsNamed: opRef("subjects_named"),
  testify: opRef("testify_resolution"),
  timeline: opRef("timeline"),
  withdrawAlias: opRef("withdraw_alias"),
  withdrawIdentityClaim: opRef("withdraw_identity_claim"),
  withdrawLine: opRef("withdraw_line"),
  withdrawPersonFact: opRef("withdraw_person_fact"),
  withdrawRelation: opRef("withdraw_relation"),
};
