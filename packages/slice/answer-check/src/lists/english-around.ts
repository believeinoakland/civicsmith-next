// What stands about an English sentence and may make nothing of it: the sentence after it, the heading over it, and what
// is noted beside a thing.

import { formed, plainly, sentencesOf, wordsOf } from "../form.ts";
import { ENGLISH_GRAMMAR } from "./english-grammar.ts";
import { DENIES, isVerb, tellsAnother, tellsMore } from "./english-whole.ts";
import type { Around } from "./lists.ts";

const { isAux, turns, places, joints } = ENGLISH_GRAMMAR;
const any = (text: string): string => `(?:${text.trim().split(/\s+/u).join("|")})(?![\\p{L}\\p{N}'-])`;

const ADDS = new RegExp(`^(?:and|also|then|moreover|later|indeed|so far)(?!\\p{L}),? `, "iu");
/** By these a sentence is set against the one before. */
const AGAINST = new RegExp(
  `^(?:${any("but however yet nevertheless nonetheless actually instead still though rather")}|in (?:actual )?${any("fact truth reality actuality")}|on the contrary),? `,
  "iu",
);
/** What was said, and not what it was said of. */
const SAID = new RegExp(
  `^(?:(?:all|none|nothing|some|much|most|half|part|any|neither|both|little) of (?:this|that|it|these|those)|no such)(?!\\p{L})|^(?:the|this|that|these|those|such) (?:\\p{L}+ )?${any(
    "story stories tale tales claim claims allegation allegations rumor rumors accusation accusations version sentence passage paragraph above foregoing",
  )}`,
  "iu",
);
/** These point back wherever they stand, but in "this year". */
const POINTS =
  /(?<![\p{L}\p{N}'-])(?:(?:it|they|them|these|those)(?![\p{L}\p{N}-])|this(?![\p{L}\p{N}-])(?! (?:year|month|week|morning|afternoon|evening|time)(?!\p{L}))|so(?=[^\p{L}\p{N}]*$))|^(?:which|such)(?!\p{L})/iu;
/** "That" points back too, but where it leads to a statement ("said that the road") or tells of the noun before it ("the
 *  road that was closed"). */
const THAT = /(?<![\p{L}\p{N}'-])that(?![\p{L}\p{N}-])/giu;
const LED_TO =
  /^ (?:\p{Lu}|\d|\$|(?:the|an?|its|their|his|her|our|my|your|he|she|we|i|you|there|all|every|each|some|any|no|nobody|nothing)(?!\p{L}))/u;
function thatPoints(text: string): boolean {
  return [...text.matchAll(THAT)].some(({ index }) => {
    const rest = text.slice(index + 4);
    if (index > 0 && LED_TO.test(rest)) return false;
    const last = /([\p{L}\p{N}'-]+) $/u.exec(text.slice(0, index))?.[1]?.toLowerCase() ?? "";
    const next = /^ ([\p{L}']+)/u.exec(rest)?.[1]?.toLowerCase() ?? "";
    const isOfNoun = last !== "" && !isVerb(last) && !isAux(last) && !places.has(last) && !joints.has(last);
    return !(isOfNoun && (isVerb(next) || isAux(next)));
  });
}
/** A sentence that points back with what it may point to in its place: a thing, or whoever did something. */
const pointedTo = (text: string): readonly string[] =>
  ["the lease", "the council"].map((what) =>
    text
      .replace(/(?<![\p{L}\p{N}'-])(?:this|that|these|those) (?=(\p{L}+))/giu, (all, after: string) =>
        isVerb(after.toLowerCase()) || isAux(after.toLowerCase()) || places.has(after.toLowerCase()) ? all : "the ",
      )
      .replace(/(?<![\p{L}\p{N}'-])(?:it|they|them|this|that|these|those)(?![\p{L}\p{N}'-])/giu, what),
  );
const IS_A = /^it (?:is|was)(?: \p{L}+ly)? (?:an?|all|only|just|merely|pure|made|invented)(?!\p{L})/iu;
const EMPTY = new Set(
  `made-up invented imagined imaginary fiction fictional fake false untrue tale tales rumor rumors gossip hearsay alleged
  allegation allegations accusation accusations hypothetical hypotheticals myth myths hoax hoaxes satire parody joke jokes
  lies misinformation disinformation scenario scenarios simulation mock`.split(/\s+/u),
);

export const around: Around = {
  speaksOfLast: (next) => {
    let text = next.replace(/^[^\p{L}\p{N}]+/u, "");
    let isAgainst = false;
    for (let left = ""; left !== text; ) {
      left = text;
      isAgainst ||= AGAINST.test(text);
      text = text.replace(ADDS, "").replace(AGAINST, "");
    }
    const words = wordsOf(plainly(text)).map(({ word }) => word);
    const turned = DENIES.test(text) || words.some((word) => turns.has(word));
    if (isAgainst && !tellsAnother(text)) return true;
    if (SAID.test(text) || IS_A.test(text)) return true;
    // "Not true.", "So he said.", "They never did."
    if (turned && (words.length <= 3 || /^(?:or )?so /iu.test(text))) return true;
    if (!POINTS.test(text) && !thatPoints(text)) return false;
    return !pointedTo(text).some((told) => tellsAnother(told) || tellsMore(told));
  },
  empties: (heading) => wordsOf(plainly(heading)).some(({ word }) => EMPTY.has(word)),
  leavesWhole: (note) => {
    const of = formed(note);
    return sentencesOf(of).every(({ from, to }) => tellsAnother(of.text.slice(from, to)));
  },
};
