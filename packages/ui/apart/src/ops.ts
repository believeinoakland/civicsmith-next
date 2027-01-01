// The ops by which people of one name are told apart, each named once, with its types from its owner's contract. All are
// looks: nothing is written from here.

import type * as review from "@civicsmith/intake-review";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as people from "@civicsmith/substrate-people";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof entities, "labelsOf" | "readEntity" | "subjectsNamed"> &
  Pick<typeof organisations, "holderAt" | "linesOf" | "structureAt"> &
  Pick<typeof people, "personAt"> &
  Pick<typeof review, "heldDocument">;

/** An op under each name its owner's contract has it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  heldDocument: opRef("held_document"),
  holderAt: opRef("holder_at"),
  labelsOf: opRef("labels_of"),
  linesOf: opRef("lines_of_entity"),
  personAt: opRef("person_at"),
  readEntity: opRef("read_entity"),
  structureAt: opRef("structure_at"),
  subjectsNamed: opRef("subjects_named"),
};
