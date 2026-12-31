// Every word that this package tells an AI as a rule or a question. `POINTING` and the four lines of `toldOf` are as Bob
// approved them (`q4htrq4a3`, item 1312); the others are those of item 1315, under which the wording of a task is the
// session's to decide, and the rules are Bob's. Beside these stand only labels of data and descriptions of the form of an
// answer.
import { CODES, type Finding } from "./codes.ts";

/** Told after the rules, wherever sentences are numbered. */
export const POINTING =
  "Each sentence of a source has a number. To quote one, give its number. The program sets its words beside your answer, so don't copy them.";
/** After what was wrong. */
export const AGAIN =
  "Answer this item again, as far as the sources go. If they leave something open, say what, beside your answer and not in its place.";
/** In place of `LOOKS`, where nothing is to be searched for. */
export const SORTS =
  "This step sorts what is shown below. All that it needs is there, and there is nothing to look up.";
export const LOOKS =
  "This step looks: it searches and reads with the tools offered, and notes what is there and what is not.";
/** For work that sorts evidence: the claim, with what the question itself says of it. */
export const claimed = (claim: string, remarks: string): string =>
  [
    `Here is a claim: '${claim.trim().replace(/\.$/, "")}'.`,
    ...(remarks.trim() === "" ? [] : [remarks.trim()]),
    "For each passage, say which of its sentences speak for the claim, and which speak against it. Go by what the passage itself shows.",
  ].join(" ");
export const SIDES =
  "For: the sentence bears the claim out. Against: the sentence goes against it. One passage may have both. A passage that speaks of the same subject and shows neither has none: give it with both lists empty.";
export const OF_MANY =
  "Where the claim speaks of many, one case that fits it speaks for it, and one case that doesn't fit speaks against it.";
export const READ_WHOLE =
  "Read each passage whole before you sort it. What decides may stand in its last sentence, or in one item of several.";

/** What was wrong, in one of the four lines. */
export function toldOf(finding: Finding): string {
  const { words: at = "", other = "", ways = ["", ""] } = finding;
  const words = at.trim().replace(/\.$/, "");
  const line = CODES[finding.code].told;
  if (line === null) throw new Error(`nothing goes back for ${finding.code}`);
  return {
    not_in_source: `This figure, day or name isn't in the source you gave: '${words}'.`,
    contradicts: `It doesn't agree with your answer to "${other}".`,
    no_answer: "You gave no answer to this item.",
    two_ways: `It can be read in two ways: ${ways[0]} or ${ways[1]}.`,
  }[line];
}
