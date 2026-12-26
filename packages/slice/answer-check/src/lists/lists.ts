// What a language's lists of words hold. A sentence is judged by the lists of the language it is written in, and one in
// a language that has none is judged by nobody.

/** How sentences of one language are put together, as far as words tell. */
export type Grammar = {
  /** A word in the one of its forms by which it is known: "paid", "payment" and "pays" are one. */
  readonly stem: (word: string) => string;
  readonly denies: ReadonlySet<string>;
  /** Words that join others and still tell something: when, how much, which of several. */
  readonly telling: ReadonlySet<string>;
  /** Words by which something is allowed, demanded or foretold, each with which of them. */
  readonly modals: ReadonlyMap<string, string>;
  /** Of those the ones that a denial takes back, and turns into no ban: "isn't required to". */
  readonly demands: ReadonlySet<string>;
  /** Each word that keeps what stands beside it from being said outright, with the kind it is of. */
  readonly turns: ReadonlyMap<string, string>;
  /** Words at which one clause ends and another begins. */
  readonly joints: ReadonlySet<string>;
  /** Of those the ones that add a statement of its own, where one of `begins` follows. */
  readonly adds: ReadonlySet<string>;
  readonly begins: ReadonlySet<string>;
  /** Of `adds` the ones that take something out instead, where none of `begins` follows: "all but one". */
  readonly excepts: ReadonlySet<string>;
  readonly be: ReadonlySet<string>;
  /** Beside those of `be`, by which a stretch of words is known to say something. */
  readonly has: ReadonlySet<string>;
  readonly by: ReadonlySet<string>;
  readonly of: ReadonlySet<string>;
  /** Of the places below, the ones that say when or where, each as well as another. */
  readonly where: ReadonlySet<string>;
  /** Words that begin when, where or to whom. */
  readonly places: ReadonlySet<string>;
  /** Words that name only what a figure measures. */
  readonly measures: ReadonlySet<string>;
  /** Whoever speaks, is spoken to or was named before: no source says a thing of them. */
  readonly persons: ReadonlySet<string>;
  /** Whether a word after one of `be` tells what was done to what stands before it. */
  /** Words that make another of what they stand before: "former", "deputy", "draft". */
  readonly others: ReadonlySet<string>;
  /** At the end of what stands before a figure or a date: that it is not the very one. */
  readonly bounds: RegExp;
  /** At the beginning of what follows a figure: how often it falls due. */
  readonly rates: RegExp;
  /** What is only allowed by one is named by it too: "the permit was denied". */
  readonly named: ReadonlySet<string>;
  /** Words before "of" that take some of what follows, and not all. */
  readonly some: ReadonlySet<string>;
  /** Words for all there are, which a denial before them leaves some of. */
  readonly whole: ReadonlySet<string>;
  /** Verbs that only help another, but where a thing follows them. */
  readonly does: ReadonlySet<string>;
  /** Words that say no more than where a thing stands: "an item appearing on the agenda". */
  readonly stands: ReadonlySet<string>;
  /** Words that begin what tells of the word before them alone. */
  readonly asides: ReadonlySet<string>;
  /** Verbs before "that" which say what is so. */
  readonly shows: ReadonlySet<string>;
  /** The end of a name of an act, by which nobody is told that it was done: "a vote on approval". */
  readonly acts: RegExp;
  readonly participle: (word: string) => boolean;
};

/** The words that tell what a sentence does, in one language. Each pattern is matched against a sentence in the one
 *  form and in small letters, with its quotes taken out. */
export type WordLists = {
  /** How a sentence is put together, by which two are told to say the same. */
  readonly grammar: Grammar;
  readonly language: string;
  /** Whether words are written in this language: enough of them are among its common words, and no run of them is in
   *  another. */
  readonly reads: (words: readonly string[]) => boolean;
  /** Words that name nobody and nothing, so that one with a capital is no name. */
  readonly common: ReadonlySet<string>;
  /** Whether a word is one of those, in any of its forms. */
  readonly known: (word: string) => boolean;
  /** Of the words that tie others together, those by which somebody says or does a thing. */
  readonly acting: ReadonlySet<string>;
  /** Words by which one thing is put before another, or set against it. */
  readonly ranking: ReadonlySet<string>;
  /** Words that only join others: they say nothing of what was read, and no word that denies is one. */
  readonly joining: ReadonlySet<string>;
  /** Words of the sentences that tie others together: those that join, and those that speak of the answer itself, its
   *  documents, its order and its looks. */
  readonly tying: ReadonlySet<string>;
  /** Words that tell how a look came out. */
  readonly looking: ReadonlySet<string>;
  /** What begins or ends a sentence and says only where its words stand: "the report says that". */
  readonly frame: RegExp;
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
  /** What puts all that follows it in its clause as supposed, a cause joined by "because" as well. */
  readonly supposing: RegExp;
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
  /** All that a look bears out: that a thing was not found, or is not held. What was looked for is `of`, and where,
   *  `where`. */
  readonly notFound: readonly RegExp[];
  /** That a look was made, and where. */
  readonly lookMade: RegExp;
  /** That the team or its record hold nothing, which a look at the open web can't tell. */
  readonly ours: RegExp;
  /** Where a look was made, by which level it is of. */
  readonly web: RegExp;
  readonly content: RegExp;
  readonly meaning: RegExp;
  /** A place that no look is of by itself, as one site. */
  readonly elsewhere: RegExp;
  readonly rule: RegExp;
  /** Where a question begins that asks, and is not put behind a statement ("..., right?"). */
  readonly asks: RegExp;
  /** A question that takes what it asks about for so. */
  readonly presumes: RegExp;
  /** It tells what is asked, and nothing of the answer, without a question's mark. */
  readonly wonders: RegExp;
  /** It says back to whoever asked what they asked. */
  readonly speaksToAsker: RegExp;
};
