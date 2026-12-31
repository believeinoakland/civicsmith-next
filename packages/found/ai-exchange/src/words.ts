// Every word that this package tells an AI as a rule or a question, letter for letter as Bob approved it for the trial of
// 31 December 2026 (`q4htrq4a3`, item 1312). A new one, or a change to one, comes to him first. Beside these stand only
// labels of data and descriptions of the form of an answer.
import { CODES, type Finding } from "./codes.ts";

/** Told after the rules, wherever sentences are numbered. */
export const POINTING =
  "Each sentence of a source has a number. To quote one, give its number. The program sets its words beside your answer, so don't copy them.";
/** The second look. */
export const LOOK =
  "Here is one sentence, and the sentences of the sources that it rests on. Go by these alone. Choose one: they say it; the sentence goes beyond them; they say otherwise; they don't speak of it. Unless they say it, give the words of the sentence that are at fault.";
export const FELL_SHORT = "Your answer to this item fell short.";
export const AGAIN = "Answer this item again. If the sources don't settle it, say so.";

/** What was wrong, in one of the seven lines. */
export function toldOf(finding: Finding): string {
  const { words: at = "", other = "", ways = ["", ""] } = finding;
  const words = at.trim().replace(/\.$/, "");
  const line = CODES[finding.code].told;
  if (line === null) throw new Error(`nothing goes back for ${finding.code}`);
  return {
    beyond: `It says more than its source: '${words}'.`,
    otherwise: "Its source says otherwise.",
    not_spoken: "Its source doesn't speak of this.",
    not_in_source: `This figure, day or name isn't in the source you gave: '${words}'.`,
    contradicts: `It doesn't agree with your answer to "${other}".`,
    no_answer: "You gave no answer to this item.",
    two_ways: `It can be read in two ways: ${ways[0]} or ${ways[1]}.`,
  }[line];
}
