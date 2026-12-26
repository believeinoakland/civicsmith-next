// What stands about an English sentence and may make nothing of it: the sentence after it, the heading over it, and what
// is noted beside a thing.

import { formed, plainly, sentencesOf, wordsOf } from "../form.ts";
import { ENGLISH_GRAMMAR } from "./english-grammar.ts";
import { DENIES, isVerb, tellsAnother } from "./english-whole.ts";
import type { Around } from "./lists.ts";

const { isAux, turns } = ENGLISH_GRAMMAR;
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
const ALONE = /^(?:this|that|which) (?=([\p{L}']+))/iu;
const NAMES_AGAIN = /^(?:it|these|those|they|(?:this|that|such) \p{L}+)(?!\p{L})/iu;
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
    const after = ALONE.exec(text)?.[1]?.toLowerCase() ?? "";
    if (isVerb(after) || isAux(after) || /ly$|^(?:never|also|later|all|too)$/u.test(after))
      return !tellsAnother(text.replace(ALONE, "The lease "));
    return turned && NAMES_AGAIN.test(text);
  },
  empties: (heading) => wordsOf(plainly(heading)).some(({ word }) => EMPTY.has(word)),
  leavesWhole: (note) => {
    const of = formed(note);
    return sentencesOf(of).every(({ from, to }) => tellsAnother(of.text.slice(from, to)));
  },
};
