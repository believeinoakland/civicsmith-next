// What it takes for limited material to bear on a question. The rule stands here and nowhere else, that by
// which what an AI judged and the names that the registry holds go together among it.
import type { EntityId } from "@civicsmith/substrate-entities";

/** What of a question the rule is asked by: everything it is about, as far as the call may see, a document among it, whose
 *  `entity` is `null`; and of each whether it is a government (`GovernmentReader`). */
export type Asking = readonly { readonly entity: EntityId | null; readonly isGovernment: boolean }[];

/** The entities a question is about whose name, where it stands in material, makes the material bear on the question;
 *  the first is the one that tells most. A government, such as the city itself, counts only where everything the question
 *  is about is one, since its name stands in nearly every document. Any other name counts always, a company's, a
 *  nonprofit's and a court's among them. Beside this, material bears on a question one of whose legs rests on it. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export function tellingOf(about: Asking): readonly EntityId[] {
  const narrower = about.filter(({ isGovernment }) => !isGovernment);
  return (narrower.length > 0 ? narrower : about).flatMap(({ entity }) => entity ?? []);
}

/** What an AI judged of a document beside a question, of the text and the words as they stand now: that it bears on it,
 *  wherever in the document; that no part of it does, all of it being read; or `null` for all else: a part not read, a
 *  question left out of an answer, or read in other words, closed or kept to some projects since, and a document that no
 *  AI may read or whose holder wants none to. That nothing was judged is never a no. */
export type Judged = "bears" | "no" | null;

/** By what a document bears on a question, or `null` where it doesn't. The one place where what an AI judged and the
 *  names meet.
 *
 *  | a leg of the question rests on it | an AI judged | a telling name stands in it | it bears |
 *  |---|---|---|---|
 *  | yes | anything | either | as cited |
 *  | no | that it bears | either | as read |
 *  | no | that it doesn't, all of it being read | either | not |
 *  | no | nothing, or not all of it | yes | by name |
 *  | no | nothing, or not all of it | no | not | */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export function wayOf(isCited: boolean, judged: Judged, isNamed: boolean): "cited" | "read" | "named" | null {
  if (isCited) return "cited";
  if (judged === "bears") return "read";
  return judged === null && isNamed ? "named" : null;
}
