// What the AI under test is told beside the words a member's run would tell it, which the caller gives: the form of the
// answer it owes, and what the item's own tools answer. Then what several items ask in the same words.

import type { AnswerField } from "../contract.ts";
import { type MoreTold, tellAnswer } from "./answer.ts";

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
export const tell = (words: string, answer: readonly AnswerField[], more?: MoreTold): string =>
  `${words}\n\n${tellAnswer(answer, more)}`;

/** Sent once when an answer is not of the shape asked for. */
export const PUT_RIGHT =
  "That was not one JSON object with exactly the fields asked for, each filled as asked. Send your answer again in that form, and nothing else.";

/** What a tool answers to a call it cannot serve. */
export const REFUSED = "Refused: no such tool, or not the arguments it takes.";
/** What a tool answers where the whole passage was read before. */
export const READ_BEFORE = "You have read this passage already; it is above.";
export const NO_PASSAGE = "There is no passage of that id.";
export const REQUESTED = "The request was noted.";

export const DIFFERENCES =
  "Raise each pair of passages that give different values for the same fact, where no passage explains the change. Two different facts are not a difference: an amount paid is not an amount approved.";
export const DEPARTURES =
  "Raise each pair of passages where the total paid is above the amount approved, or where a thing was completed after the day it was due. Raise nothing else.";
/** Said where the step only looks, whose rules don't tell it. */
export const NO_VERDICT = "Say what each passage shows, and don't say that anyone did wrong or broke a rule.";
/** What an investigation asks beside its question. */
export const SEARCHING = "Search more than once, and read what you find.";
export const TO_CITE =
  "Propose for citing each one that states an amount approved or paid, and name each organization and each person who has a part in it, as the passages name them. Propose nothing where there is nothing.";
