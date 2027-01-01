// The phrasings by which a sentence is pointed out, held for each language, which a profile may extend and never cut.
// A match decides nothing: the member resolves it. A language with no list here is told as not looked through, never as
// clear. None names a place, an office or a person. The phrasings that ask
// for the team's own benefit are few, so that none of them can be the remedy of a harm.

import { unquoted } from "./values.ts";

const plain = (words: string): string =>
  words.normalize("NFC").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/gu, " ");
const LETTER = "[\\p{L}\\p{M}\\p{N}_]";
/** What finds a phrase as whole words, in any case. */
export function finderOf(phrase: string): (sentence: string) => boolean {
  const escaped = plain(phrase.trim()).replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");
  const finds = new RegExp(`(?<!${LETTER})${escaped}(?!${LETTER})`, "u");
  return (sentence) => finds.test(plain(sentence));
}
/** The same for a position, which is none of whoever quotes it: what a rule or a letter says in quotation marks is left out. */
// canon:n32n8k — In testimony prepared as the team's act, a sentence stating a policy position is pointed out for removal
export function positionFinder(phrase: string): (sentence: string) => boolean {
  const finds = finderOf(phrase);
  return (sentence) => finds(unquoted(sentence));
}

/** What the phrasings of one language read as. Words that a rule was broken are none of them: `accusing.ts` finds those,
 *  and nothing resolves them. */
export type Phrasings = {
  readonly position: readonly string[];
  readonly own_benefit_ask: readonly string[];
};

/** What a sentence of policy calls those who govern: by what they are, and never by the name of one. */
const GOVERNING = [
  ...["agency", "authority", "board", "board of supervisors", "board of trustees", "city", "city council"],
  ...["commission", "committee", "council", "county", "county council", "department", "district", "government"],
  ...["legislature", "school board", "selectboard", "state", "town", "town council", "village"],
];
/** What they should or shouldn't do. It may tell of a rule too ("the town must not meet in secret"), and the member says so. */
const OUGHT = ["ought to", "should never", "should not", "shouldn't", "must not", "mustn't"];

/** The phrasings held, by a language's primary subtag. */
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
// canon:n32n8k — In testimony prepared as the team's act, a sentence stating a policy position is pointed out for removal
// canon:xnx12s — A notice or demand asks only for what the rule requires, the remedy and the legal routes, and the system drafts nothing for the team's benefit
export const PHRASINGS: Readonly<Partial<Record<string, Phrasings>>> = {
  en: {
    position: [
      "we support",
      "we oppose",
      "we endorse",
      "should adopt",
      "should pass",
      "should reject",
      "vote yes",
      "vote no",
      "vote for",
      "vote against",
      // Alone these stand in many a sentence that says nothing of policy ("this should not be taken as advice").
      ...GOVERNING.flatMap((body) => OUGHT.map((says) => `the ${body} ${says}`)),
    ],
    own_benefit_ask: ["pay us", "pay our", "fund our", "hire us", "contract with us", "donate to us"],
  },
};
