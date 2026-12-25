// The words of `slice/question-keeping`'s codes. It answers no member itself: what its refusals tell is passed on by the
// packages that act on a question.

import { vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text it is about, or which place on a question. The contract has no
 *  type of the first. */
type Told =
  "question" | "note" | "statement" | "description" | "claim" | "falsifier" | "reason" | "words" | "surfaced_why";

export const questionKeeping = vocabulary<Told>()({
  question: "The question",
  note: "The note",
  statement: "What makes the reasons enough",
  description: "The description",
  claim: "The claim",
  falsifier: "What would overturn it",
  reason: "The reason",
  words: "Its words",
  surfaced_why: "Why the assistant raised it",
});
