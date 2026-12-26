// What a language's lists of words hold. A sentence is judged by the lists of the language it is written in, and one in
// a language that has none is judged by nobody.

/** The words that tell what a sentence does, in one language. Each pattern is matched against a sentence in the one
 *  form and in small letters, with its quotes taken out. */
export type WordLists = {
  readonly language: string;
  /** Whether words are written in this language: enough of them are among its common words, and no run of them is in
   *  another. */
  readonly reads: (words: readonly string[]) => boolean;
  /** Words that name nobody and nothing, so that one with a capital is no name. */
  readonly common: ReadonlySet<string>;
  /** Words that only join others: they say nothing of what was read, and no word that denies is one. */
  readonly joining: ReadonlySet<string>;
  /** Words of the sentences that tie others together: those that join, and those that speak of the answer itself, its
   *  documents, its order and its looks. */
  readonly tying: ReadonlySet<string>;
  /** Words that tell how a look came out. */
  readonly looking: ReadonlySet<string>;
  /** Names of things that hold a word of a list below and do nothing of the kind: taken out before those are asked. */
  readonly set: RegExp;
  /** It says that something was done by the run, whoever is named as having done it. */
  readonly act: RegExp;
  /** The same, by a speaker who is the assistant in its own voice and a member in words written for theirs. */
  readonly actOfSpeaker: RegExp;
  /** The same, by its form alone, which may tell a fact of the record as well. */
  readonly actBare: RegExp;
  readonly verdict: RegExp;
  readonly likelihood: RegExp;
  /** That a thing may be so: a likelihood, but in what is put as supposed. */
  readonly maybe: RegExp;
  /** The other words by which a thing is put as supposed. */
  readonly supposed: RegExp;
  readonly significance: RegExp;
  readonly population: RegExp;
  /** A cause that is stated, in whatever form of sentence. */
  readonly cause: RegExp;
  /** The word itself, by which a question may ask for a cause and states none. */
  readonly causeNamed: RegExp;
  /** That a cause isn't established, which states none. */
  readonly causeOpen: RegExp;
  readonly absence: RegExp;
  /** That something is nowhere, or never was, which no look can say. */
  readonly nowhere: RegExp;
  /** That a look was made on the open web. */
  readonly web: RegExp;
  readonly rule: RegExp;
  readonly denies: RegExp;
  /** That a rule forbids. */
  readonly forbids: RegExp;
  /** It is a question. */
  readonly asks: RegExp;
  /** It tells what is asked, and nothing of the answer, without a question's mark. */
  readonly wonders: RegExp;
  /** It speaks to whoever asked, of what they asked. */
  readonly speaksToAsker: RegExp;
};
