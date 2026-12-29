// The phrasings by which a sentence is pointed out, held for each language, which a profile may extend and never cut.
// A match decides nothing: the member resolves it. A language with no list here is told as not looked through, never as
// clear. None names a place, an office or a person. The phrasings that ask
// for the team's own benefit are few, so that none of them can be the remedy of a harm.

/** What the phrasings of one language read as. Words that a rule was broken are none of them: `accusing.ts` finds those,
 *  and nothing resolves them. */
export type Phrasings = {
  readonly position: readonly string[];
  readonly own_benefit_ask: readonly string[];
};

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
    ],
    own_benefit_ask: ["pay us", "pay our", "fund our", "hire us", "contract with us", "donate to us"],
  },
};
