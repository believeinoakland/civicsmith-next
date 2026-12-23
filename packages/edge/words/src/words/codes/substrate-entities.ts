// The words of `substrate/entities`'s codes.

import type * as Entities from "@civicsmith/substrate-entities";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Entities.UncheckedBound, "within">
  | Entities.EntityKind
  | Entities.ResolutionMethod
  | At<Entities.IdentifierFound, "found">
  | Entities.RelationKind
>;

export const entities = vocabulary<Met>()({
  undetermined: "Undetermined",
  source: "Source",
  institution: "Institution",
  office: "Office",
  movement: "Movement",
  person: "Person",
  body: "Body",
  ordinance: "Ordinance",
  parcel: "Parcel",
  contract: "Contract",
  fund: "Fund",
  proceeding: "Proceeding",
  source_identifier: "by the source's own identifier",
  exact_identifier: "by the same identifier",
  correspondence: "by a table that joins two lists",
  testimony: "by a member's word",
  entity: "Found",
  none: "Nothing here has it",
  unpublished_at_source: "This body publishes no number for it.",
  proxy_for: "Stands in for",
  member_of: "Member of",
  overlaps: "Overlaps",
});
