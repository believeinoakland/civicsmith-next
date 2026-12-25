// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as capture from "@civicsmith/intake-capture";
import type * as find from "@civicsmith/slice-find";
import type * as following from "@civicsmith/slice-following";
import type * as registers from "@civicsmith/slice-registers";
import type * as entities from "@civicsmith/substrate-entities";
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
  Pick<typeof time, "eventsFor" | "readEvent"> &
  Pick<typeof traverse, "explore"> &
  Pick<typeof capture, "heldDocument"> &
  Pick<typeof find, "search"> &
  Pick<typeof following, "followSubject" | "follows"> &
  Pick<typeof registers, "identifierSubject" | "registers">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  addAlias: opRef("add_alias"),
  claimIdentity: opRef("claim_identity"),
  concerns: opRef("documents_concerning"),
  createEntity: opRef("create_entity"),
  declareRelation: opRef("declare_relation"),
  deriveThrough: opRef("derive_connections_through"),
  entityDirectory: opRef("entity_directory"),
  eventsFor: opRef("events_for"),
  explore: opRef("explore"),
  expunge: opRef("expunge_organisations_item"),
  follows: opRef("follows"),
  followSubject: opRef("follow_subject"),
  heldDocument: opRef("held_document"),
  holderAt: opRef("holder_at"),
  identifierSubject: opRef("register_identifier_subject"),
  identityOf: opRef("identity_of"),
  labelsOf: opRef("labels_of"),
  linesOf: opRef("lines_of_entity"),
  namingDocuments: opRef("documents_naming"),
  personAt: opRef("person_at"),
  personFactsOf: opRef("person_facts_of"),
  readEntity: opRef("read_entity"),
  readEvent: opRef("read_event"),
  recordLine: opRef("record_line"),
  recordPersonFact: opRef("record_person_fact"),
  registers: opRef("registers"),
  relationsOf: opRef("relations_of"),
  reportWrongResolution: opRef("report_wrong_resolution"),
  resolutionsFor: opRef("resolutions_for"),
  resolve: opRef("resolve_references"),
  samePersonCandidates: opRef("same_person_candidates"),
  search: opRef("search"),
  staffingAt: opRef("staffing_at"),
  structureAt: opRef("structure_at"),
  subjectsNamed: opRef("subjects_named"),
  testify: opRef("testify_resolution"),
  withdrawAlias: opRef("withdraw_alias"),
  withdrawIdentityClaim: opRef("withdraw_identity_claim"),
  withdrawLine: opRef("withdraw_line"),
  withdrawPersonFact: opRef("withdraw_person_fact"),
  withdrawRelation: opRef("withdraw_relation"),
};
