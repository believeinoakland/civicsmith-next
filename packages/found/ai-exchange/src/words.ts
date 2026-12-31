// Every word that this package tells an AI as a rule or a question. What goes back for each fault stands with its
// code in `codes.ts`. `POINTING` and the four general lines there are as Bob approved them (`q4htrq4a3`, item 1312); the others are those of item 1315, under which the wording of a task is the
// session's to decide, and the rules are Bob's. Beside these stand only labels of data and descriptions of the form of an
// answer.
import { CODES, type Finding } from "./codes.ts";
import type { Reading } from "./readings.ts";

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
export const OF_MANY =
  "Where the claim speaks of many, one case that fits it speaks for it, and one case that doesn't fit speaks against it.";
export const READ_WHOLE =
  "Read each passage whole before you sort it. What decides may stand in its last sentence, or in one item of several.";

/** Asked before the work, with no paper: which words of a claim can be read in two ways. */
export const asksReadings = (claim: string, remarks: string): string =>
  [
    [`Here is a claim: '${claim.trim().replace(/\.$/, "")}'.`, ...(remarks.trim() === "" ? [] : [remarks.trim()])].join(
      " ",
    ),
    "Passages are to be sorted by it: those that speak for the claim, and those that speak against it. They aren't shown here.",
    "Which words of the claim can be read in two ways, so that a passage could fall on one side by the one reading, and not on that side by the other? Name at most three. Leave out a word whose meaning is already settled above. Where there is no such word, name none: that is a full answer. The claim itself stays as it is.",
    `Answer with one JSON object and nothing else, with exactly this field:
- "readings": [], or a list of {"word": the word, or the few words, as they stand in the claim, "plainest": in a few words, what most readers would take it to mean, "other": in a few words, the second way to read it}`,
  ].join("\n\n");
/** Told with the claim: by which reading the work is done, and what to name beside it. */
export const readAs = ({ word, plainest, other }: Reading, field: string): string =>
  `'${word}' is read here as: ${plainest}. Name in "${field}" each passage that would fall on another side if it were read as: ${other}, with that side.`;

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
