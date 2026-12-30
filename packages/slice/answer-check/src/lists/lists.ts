// What a language's lists of words hold. A sentence is judged by the lists of the language it is written in, and one in
// a language that has none is judged by nobody.

/** How sentences of one language are put together, as far as words tell. */
export type Grammar = {
  /** Words that stand for somebody or something not named, or for a place: "it", "others", "here". Where one tells of the
   *  thing right after it ("this lease") it stands for nothing. */
  readonly standing: ReadonlySet<string>;
  /** Of those the ones that may tell of the thing after them. */
  readonly determines: ReadonlySet<string>;
  /** Those that stand for what was named before, or are of it: "it", "his". */
  readonly before: ReadonlySet<string>;
  /** What is under way and not done: "is being closed". */
  readonly underway: ReadonlySet<string>;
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
  /** What only says which thing it is, by a word of those that turns nothing there: "the lease he had asked for". */
  readonly tellsWhich: RegExp;
  /** A sentence that was done to its first words with a word that leads, which stands last: "the roof was paid for". The
   *  first group is that word. */
  readonly ledLast: RegExp;
  /** Words at which one clause ends and another begins. */
  readonly joints: ReadonlySet<string>;
  /** Of those the ones that add a statement of its own, where one of `begins` follows. */
  readonly adds: ReadonlySet<string>;
  readonly begins: ReadonlySet<string>;
  /** Words between things of which only one is meant: "or". */
  readonly alternatives: ReadonlySet<string>;
  /** Of `adds` the ones that take something out instead, where none of `begins` follows: "all but one". */
  readonly excepts: ReadonlySet<string>;
  readonly be: ReadonlySet<string>;
  /** Beside those of `be`, by which a stretch of words is known to say something. */
  readonly has: ReadonlySet<string>;
  readonly by: ReadonlySet<string>;
  readonly of: ReadonlySet<string>;
  /** Of the places below, the ones that say when or where, each as well as another. */
  readonly where: ReadonlySet<string>;
  /** Of the words that lead to a thing, the ones that may be left out before it: "paid to Acme", "paid Acme". */
  readonly slight: ReadonlySet<string>;
  /** Of those the ones by which a figure is what was reached, and not by how much: "rose to $5". */
  readonly reaching: ReadonlySet<string>;
  /** Words that begin when, where or to whom. */
  readonly places: ReadonlySet<string>;
  /** Those of `places` and `of`, and others that lead to a thing named: "about". */
  readonly leading: ReadonlySet<string>;
  /** The word by which something is said to have been done to a thing. */
  readonly wasDone: string;
  /** Words that name only what a figure measures. */
  readonly measures: ReadonlySet<string>;
  /** Words for what a figure is counted in. */
  readonly units: ReadonlySet<string>;
  /** Whoever speaks, is spoken to or was named before: no source says a thing of them. */
  readonly persons: ReadonlySet<string>;
  /** Words that make another of what they stand before: "former", "deputy", "draft". */
  readonly others: ReadonlySet<string>;
  /** At the end of what stands before a figure or a date: that it is not the very one. */
  readonly bounds: RegExp;
  /** Of the words there the ones that tell nothing else: "least". */
  readonly bounding: ReadonlySet<string>;
  /** At the beginning of what follows a figure: how often it falls due, for each of what, or that it is not all. */
  readonly rates: RegExp;
  /** What is only allowed by one is named by it too: "the permit was denied". */
  readonly named: ReadonlySet<string>;
  /** Words before "of" that take some of what follows, and not all. */
  readonly some: ReadonlySet<string>;
  /** Words for all there are, which a denial before them leaves some of. */
  readonly whole: ReadonlySet<string>;
  /** Verbs that only help another, but where a thing follows them. */
  readonly does: ReadonlySet<string>;
  /** Words of a heading before a statement that say nobody else made it: "item 5: ...". */
  readonly headings: ReadonlySet<string>;
  /** Words that say no more than where a thing stands: "an item appearing on the agenda". */
  readonly stands: ReadonlySet<string>;
  /** Words that begin what tells of the word before them alone. */
  readonly asides: ReadonlySet<string>;
  /** Verbs before "that" which say what is so. */
  readonly shows: ReadonlySet<string>;
  /** The end of a name of an act, by which nobody is told that it was done: "a vote on approval". */
  readonly acts: RegExp;
  /** Whether a word after one of `be` tells what was done to what stands before it. */
  readonly participle: (word: string) => boolean;
  /** Whoever speaks and is spoken to. */
  readonly speakers: ReadonlySet<string>;
  /** Words by which a sentence points to what it names: "here is the contract". */
  readonly pointers: ReadonlySet<string>;
  /** Words that ask who did a thing, or which of several, and so take for so that it was done. */
  readonly whoever: ReadonlySet<string>;
  /** Words that begin a clause within another: "how", "because". */
  readonly clauses: ReadonlySet<string>;
  /** Of those the ones that leave open what follows: "whether". */
  readonly opens: ReadonlySet<string>;
  /** Verbs before "that" by which somebody has a thing in mind. */
  readonly minds: ReadonlySet<string>;
  /** Words that stand for a thing by themselves: "is this about ...". */
  readonly pointing: ReadonlySet<string>;
  readonly isAux: (word: string) => boolean;
  /** Verbs of what was that say nothing without what it was done to: "the council approved". */
  readonly needsWhat: ReadonlySet<string>;
  /** Whether a verb in this form goes with a word such as "was" or "has": "taken", and not "took". */
  readonly goesWith: (aux: string, word: string) => boolean;
  /** Words that say of a few of a kind, or of more without saying how many: "some members" are not "the members". */
  readonly counts: ReadonlySet<string>;
  /** Words that say how a thing stands, and mostly for whom or when alone: "closed to trucks". */
  readonly limited: ReadonlySet<string>;
  /** What puts all beside it under a condition, but by one word: "as long as", "had the vendor paid". */
  readonly conditions: RegExp;
  /** Whether a word tells by its form that something was, as "signed" and "took" do. */
  readonly isPast: (word: string) => boolean;
  /** Whether a word tells, by its form alone, that a stretch of words says something. */
  readonly isFinite: (word: string) => boolean;
  /** Verbs in the form of what is, but for those that a noun is written like. */
  readonly now: ReadonlySet<string>;
  /** Words by which the verb after them is of what is or was. */
  readonly tenses: ReadonlyMap<string, "present" | "past" | "perfect">;
  /** Words that may stand before a sentence and say nothing. */
  readonly leads: ReadonlySet<string>;
};

/** Takes a sentence, and what another says, and returns what the first says that is less than all of it, as the sentence
 *  with the rest written over by blanks, so that each word stands where it stood. `has` tells whether the other says any
 *  of a stretch, or all of it, which is then kept; `isDone`, that it tells what was done and not by whom; `isTurned`, that something
 *  keeps the sentence from being said outright, so that nothing less is said but one of several things that one did. */
export type Less = (
  text: string,
  said: {
    readonly has: (stretch: string, isWhole?: boolean) => boolean;
    readonly isDone: boolean;
    readonly isTurned: boolean;
  },
) => readonly string[];

/** The words of a sentence that only says what is to be done to find something out. */
export type Tasks = {
  /** Each act that such a sentence may begin with, and the words that lead from it to what it is done with: one of each
   *  set may follow, once. */
  readonly acts: ReadonlyMap<string, readonly ReadonlySet<string>[]>;
  /** Of those the ones that a noun is written like. */
  readonly nouns: ReadonlySet<string>;
  /** What may stand before the first act: "please". */
  readonly opening: RegExp;
  /** Words that go with an act right after it: "find out". */
  readonly particles: ReadonlySet<string>;
  /** The word before another act, for which the first is done: "read the minutes to see". */
  readonly toInfinitive: ReadonlySet<string>;
  /** Acts by which a thing is told to somebody, so that one named there without "any" is said to be there. */
  readonly tells: ReadonlySet<string>;
  /** Acts by which a thing is got or handed over, so that somebody is said to have it. */
  readonly hands: ReadonlySet<string>;
  /** Acts by which somebody is asked for a thing, and the word before that. */
  readonly asksFor: ReadonlySet<string>;
  readonly asksForBy: ReadonlySet<string>;
  /** What may be got or asked for so: paper and information, of which nobody is told anything by who has it. */
  readonly handed: ReadonlySet<string>;
  readonly offices: ReadonlySet<string>;
  /** What each office or body has: "the city's website". */
  readonly having: ReadonlySet<string>;
  /** By which one office is told from another: "the parks department". */
  readonly topics: ReadonlySet<string>;
  /** People who may be met with no word that there is one. */
  readonly people: ReadonlySet<string>;
  /** Kinds of paper and information that may be sought with no word that they are there. */
  readonly papers: ReadonlySet<string>;
  /** Words before a thing by which it isn't said to be there: "any". */
  readonly open: ReadonlySet<string>;
  /** Of those the ones that leave it open even where the thing is told or asked about. */
  readonly any: ReadonlySet<string>;
  /** What a member writes themselves, so that it is no news where it is told of: "write a letter to". */
  readonly made: ReadonlySet<string>;
  /** Verbs by which somebody has something in mind that is so: "whether they know the clerk left". */
  readonly knows: ReadonlySet<string>;
  /** How old a thing is, which tells one office from another. */
  readonly dated: ReadonlySet<string>;
  /** Words by which there was one before: "another". Before one of `oneMoreThan` they count: "more than". */
  readonly oneMore: ReadonlySet<string>;
  readonly oneMoreThan: ReadonlySet<string>;
  /** Words by which the same was so before, or of another: "again", "too". */
  readonly again: ReadonlySet<string>;
  /** What there may be more of with none before: "more information". */
  readonly vague: ReadonlySet<string>;
  /** Words that set what is sought against somebody: "evidence against the mayor". */
  readonly opposed: ReadonlySet<string>;
  /** Words beside such a thing that tell nothing of it. */
  readonly plain: ReadonlySet<string>;
  /** Whoever speaks or is spoken to, or was named before, alone. */
  readonly asker: ReadonlySet<string>;
  /** Acts after which whoever is asked stands, and then the question: "ask the clerk who signed it". */
  readonly answering: ReadonlySet<string>;
  /** What says only that there was something: "tell us what happened". */
  readonly happened: ReadonlySet<string>;
  /** That a thing says something, which tells nothing: "check what the lease says about rent". */
  readonly saying: ReadonlySet<string>;
  readonly about: ReadonlySet<string>;
  /** By which it is told which of a kind is sought, and the words that may lead on from it: "people who live near". */
  readonly relates: ReadonlySet<string>;
  readonly relatesBy: ReadonlySet<string>;
  /** What whoever does it comes to know by it: "write down what you see". */
  readonly meets: ReadonlySet<string>;
  readonly meeting: ReadonlySet<string>;
  /** What of such a thing is always so, by which its question takes nothing for so: "when it ends", "who owns it". */
  readonly ordinary: ReadonlySet<string>;
  /** What is done with paper everywhere, after one of `is`: "how invoices are approved". */
  readonly routine: ReadonlySet<string>;
  readonly is: ReadonlySet<string>;
  /** The word that asks for a reason, and takes for so what it asks it of. */
  readonly why: ReadonlySet<string>;
  /** Words that "how" goes with. */
  readonly howMuch: ReadonlySet<string>;
  /** What each thing has, which tells nothing of it: "the date of", "the page". */
  readonly parts: ReadonlySet<string>;
  /** Words of a question that ask which time of several: "when it was last inspected". */
  readonly lately: ReadonlySet<string>;
  /** "Still", where it only asks whether a thing stands: "still in force". */
  readonly lasting: RegExp;
  /** Words of what may be asked behind "whether", beside those that every sentence may have. */
  readonly words: ReadonlySet<string>;
  /** Verbs of what is that a noun may be written like, before which a thing ends: "whether the invoice matches". */
  readonly verbs: ReadonlySet<string>;
  /** Before a date: when something is to be done, whatever stands before it. */
  readonly dueBy: ReadonlySet<string>;
};

/** What stands about a sentence and may make nothing of it. */
export type Around = {
  /** Whether the sentence after another speaks of what that one says: "this was a lie", "but the check bounced". */
  readonly speaksOfLast: (next: string) => boolean;
  /** Whether what stands under a heading is told as no fact: "Rumors". */
  readonly empties: (heading: string) => boolean;
  /** Whether what is noted beside a thing is known to leave the thing's other fields as they are. */
  readonly leavesWhole: (note: string) => boolean;
};

/** The words that tell what a sentence does, in one language. Each pattern is matched against a sentence in the one
 *  form and in small letters, with its quotes taken out. */
export type WordLists = {
  /** How a sentence is put together, by which two are told to say the same. */
  readonly grammar: Grammar;
  readonly less: Less;
  readonly tasks: Tasks;
  readonly around: Around;
  /** The same as a sentence says, put otherwise, none where nothing of it can be. */
  readonly alike: (text: string) => readonly string[];
  /** What a sentence says of each cause where it sets one apart from another ("caused by rain, not by the vendor"), each
   *  as a sentence of its own, with the stretch of the given one that tells it; none where it does nothing of the kind. */
  readonly apart: (text: string) => readonly { readonly text: string; readonly from: number; readonly to: number }[];
  /** Where a sentence may break off: each stretch of it, to its end or to a comma or a bracket, whose last word is an
   *  article or leads to another. One that leads may come last where what it leads to stands before it, in a question
   *  (`isAsked`: "who was it paid to?") or in words that rest on nothing named (`isFree`: "the lease you asked for"),
   *  and before a colon with something below it (`isFollowed`). */
  readonly breaksOff: (
    text: string,
    how: { readonly isAsked: boolean; readonly isFollowed: boolean; readonly isFree: boolean },
  ) => readonly { readonly from: number; readonly to: number }[];
  /** Whether a source's sentence has such a stretch end as this one does, with nothing that it leads to: "the vendor was
   *  written to on March 3". */
  readonly endsSo: (stretch: string, source: string) => boolean;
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
  /** Words that only join others: they say nothing of what was read, and no word that denies is one. */
  readonly joining: ReadonlySet<string>;
  /** Words of the sentences that tie others together: those that join, and those that speak of the answer itself, its
   *  documents, its order and its looks. */
  readonly tying: ReadonlySet<string>;
  /** Of those the ones that may stand beside a thing named: none that would put one before another, or deny it. */
  readonly beside: ReadonlySet<string>;
  /** Of those the ones that only point to what is named: none by which anything is told of it. */
  readonly pointing: ReadonlySet<string>;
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
  /** Of words written as a name: whether they tell something, by a verb, by who did what to whom, or by what somebody is
   *  after a comma; and, in small letters, the name without what says nothing of anybody in one: "Fraud Prevention Unit",
   *  "Best Street"; what somebody is, or is called by, before their own name; and the bodies that others belong to. */
  readonly inNames: {
    readonly titles: ReadonlySet<string>;
    readonly bodies: ReadonlySet<string>;
    readonly tells: (name: string, grammar: Grammar) => boolean;
    readonly bare: (low: string) => string;
  };
  /** Other words of the kind, which a question may put back to whoever used them. */
  readonly accuses: RegExp;
  /** The word behind which it is left open whether a rule was followed, as the finder of such words has it. */
  readonly leavesOpen: RegExp;
  readonly likelihood: RegExp;
  /** That a thing may be so: a likelihood, but in what is put as supposed. */
  readonly maybe: RegExp;
  /** Of those, and of the other words below, the ones that put the whole of a clause as supposed. */
  readonly wholly: RegExp;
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
  /** That something was not the cause, by the word for it: what is denied there is a cause that is told of. */
  readonly causeDenied: RegExp;
  /** That a cause isn't established, which states none. */
  readonly causeOpen: RegExp;
  readonly absence: RegExp;
  /** That something is nowhere, or never was, which no look can say. */
  readonly nowhere: RegExp;
  /** All that a look bears out: that a thing was not found, or is not held. What was looked for is `of`, and where,
   *  `where`; `held` and `has` say that it is told by a word that is said of a meeting and of a person too. */
  readonly notFound: readonly RegExp[];
  /** What a look looks for: something written, or something that is told there. Nobody finds by it whether a meeting was
   *  held or where a person is. */
  readonly sought: ReadonlySet<string>;
  /** Of those the ones that are kept and do not happen, so that "not held" says nothing else of them. */
  readonly kept: ReadonlySet<string>;
  /** Of those the ones that are nothing but paper: a team that "has no permit" has no leave. */
  readonly had: ReadonlySet<string>;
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
  /** Of those the ones by which it may be asked whether there is such a rule. */
  readonly ruleAsked: RegExp;
  /** Where a question begins that asks, and is not put behind a statement ("..., right?"). */
  readonly asks: RegExp;
  /** A question that takes what it asks about for so, in words that say it otherwise than it was: "how could". */
  readonly presumes: RegExp;
  /** The beginning of a question after which stands what it takes for so: "why did the clerk sign it". */
  readonly asksOf: RegExp;
  /** It tells what is asked, and nothing of the answer, without a question's mark. */
  readonly wonders: RegExp;
  /** It answers whoever asked, or says that they are right: "yes", "he did", "as you say". */
  readonly answers: RegExp;
  /** Words for an answer's own parts, its documents and their order: what ties others together speaks of one of these. */
  readonly speaksOf: ReadonlySet<string>;
  /** Where a statement of its own follows what was said back: "..., and so he did". */
  readonly beyond: RegExp;
  /** Words of a field's name that say its value is not yet, no longer or not quite so: "planned", "estimated". */
  readonly unsettled: ReadonlySet<string>;
  /** Words of a field's name that say nothing of what its value is of: "status", "amount". */
  readonly plain: ReadonlySet<string>;
  /** It says back to whoever asked what they asked. */
  readonly speaksToAsker: RegExp;
};
