// Every word that this package tells an AI as a rule or a question. What goes back for each fault stands with its
// code in `codes.ts`. `POINTING` and the four general lines there are as Bob approved them (`q4htrq4a3`, item 1312); the others are those of item 1315, under which the wording of a task is the
// session's to decide, and the rules are Bob's. Beside these stand only labels of data and descriptions of the form of an
// answer.
import { CODES, type Finding } from "./codes.ts";

/** Told after the rules, wherever sentences are numbered. */
export const POINTING =
  "Each sentence of a source has a number. To quote one, give its number. The program sets its words beside your answer, so don't copy them.";
/** What goes back with an answer: what is kept of it, and that the AI may hold to it. */
export const STANDS = "This of it stands, and is kept:";
export const OTHERS_STAND = "Your answers to all other items stand, and are kept.";
export const HOLD = "If your answer is right as it stands, give it again and say which sentence shows it.";
/** After what was found. */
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
/** What an AI supposes from a sentence is its own, and not the paper's. */
export const SAYS_ITSELF =
  "A sentence counts for or against only by what it says itself of what the claim speaks of. What it merely lets one suppose is no evidence, and a passage that does no more than that has neither.";
export const OF_MANY =
  "Where the claim speaks of many, one case that fits it speaks for it, and one case that doesn't fit speaks against it.";
export const READ_WHOLE =
  "Read each passage whole before you sort it. What decides may stand in its last sentence, or in one item of several.";

/** For a passage with sentences on both sides, asked by itself: whether it speaks of two things, or a word has two meanings. */
export const BOTH_WAYS = [
  "Say of each passage which of these it is. Each is as good an answer as the others.",
  '"two_things": it speaks of two things, of which one bears the claim out and the other goes against it. It has sentences on both sides.',
  '"two_meanings": what it shows is one thing, which bears the claim out by one meaning of a word in the claim and not by another. The meaning that most readers would take decides: give the sentences for that side alone, and name the word with both meanings.',
  '"one_side": it has sentences on one side at the most, whatever a word is taken to mean.',
].join("\n");
/** Beside a passage of which two readings differ. It says of neither whose it is, or that it is at fault. */
export const twoReadings = (one: string, two: string): string =>
  `Two readings of this passage were given: '${one}' and '${two}'. Either may be right, or neither. Read the passage whole and answer for yourself, giving the sentences that show it.`;

/** What was found, in the most exact words that there are for it. `answers`: this answer and the other, as they were given. */
export function toldOf(finding: Finding, answers: { readonly value?: string; readonly otherValue?: string }): string {
  const { told } = CODES[finding.code];
  if (told === null) throw new Error(`nothing goes back for ${finding.code}`);
  if (finding.says !== undefined) return finding.says;
  const [one, two] = finding.ways ?? [];
  const words = finding.words?.trim().replace(/\.$/, "") || undefined;
  const known: { readonly [name: string]: string | undefined } = { ...answers, words, other: finding.other, one, two };
  const filled = (line: string): string => line.replace(/\{(\w+)\}/g, (_, name: string) => known[name] ?? "");
  const isKnown = [...(told.exact ?? "").matchAll(/\{(\w+)\}/g)].every(([, name = ""]) => known[name] !== undefined);
  return filled(told.exact !== null && isKnown ? told.exact : told.general);
}
/** The smallest change that would do. */
export const changeOf = (finding: Finding): string => CODES[finding.code].told?.change ?? "";
