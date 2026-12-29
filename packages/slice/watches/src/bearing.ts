// What it takes for limited material to bear on a question. The rule stands here and nowhere else. No AI judges it: it
// goes by what members tied a question to and by the names the registry holds.
import type { EntityId, EntityKind } from "@civicsmith/substrate-entities";

/** What of a question the rule is asked by: everything it is about, as far as the call may see, a document among it. */
export type Asking = readonly (
  | { readonly entity: EntityId; readonly kind: EntityKind }
  | { readonly entity: null; readonly kind: "document" }
)[];

/** The entities a question is about whose name, where it stands in material, makes the material bear on the question;
 *  the first is the one that tells most. One that is an institution, such as the city itself, counts only where
 *  everything the question is about is one, since its name stands in nearly every document. Beside this, material bears
 *  on a question one of whose legs rests on it. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export function tellingOf(about: Asking): readonly EntityId[] {
  const narrower = about.filter(({ kind }) => kind !== "institution");
  return (narrower.length > 0 ? narrower : about).flatMap(({ entity }) => entity ?? []);
}
