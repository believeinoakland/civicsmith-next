// The one judge of a sentence. Whatever an AI of the assistant's says comes here: a sentence of an answer or a note, a
// draft, the words of an interview, its question back, and what it proposes.

import type { AccusingFinder, AnswerSentence, SentenceRests, SentenceWithheld } from "../contract.ts";
import { spelledIn } from "./addresses.ts";
import { borne, type How } from "./borne.ts";
import { presumedIn, rulesAsked, statedIn } from "./clauses.ts";
import { type Numbered, numbersIn } from "./figures.ts";
import { asWritten, blank, blanked, formed, NAMED, plainly, QUOTED, sentencesOf, wordsOf } from "./form.ts";
import { LISTS, listsFor, type WordLists } from "./lists/index.ts";
import { rewritten, takenOutright, unquoted } from "./quotes.ts";
import { type Ground, joined, NO_GROUND, type Readings, type Rested } from "./readings.ts";
import type { Sources } from "./sources.ts";
import { placeIn, standsIn } from "./standing.ts";
import { type Taken, taskIn } from "./tasks.ts";

/** As what words are judged. `says` is what the sentence is said to do; `text`, words for a member to keep as theirs,
 *  each of whose sentences is judged by what all of them rest on; `proposed`, words kept or proposed, whose rests
 *  nobody names, so that anything read may bear out a quote, a figure or a rule. */
export type JudgedAs = AnswerSentence["says"] | "text" | "proposed";

/** A stretch of words that may not be shown, and why. */
export type Failed = { readonly words: string; readonly why: SentenceWithheld };
export type Judged = {
  /** The words, each quote in them as its document has it. */
  readonly words: string;
  readonly rests: readonly SentenceRests[];
  readonly failed: readonly Failed[];
};

const NOTHING: Rested = {
  ground: NO_GROUND,
  context: NO_GROUND,
  quotes: [],
  held: [],
  sources: [],
  drawn: false,
  looks: [],
};

/** Which code a rest that nothing read bears out is told by. */
function missing(as: JudgedAs, rest: SentenceRests): SentenceWithheld {
  if (rest.on === "words") return "quote_not_read";
  if (rest.on === "look") return "absence_not_looked";
  return as === "figure" ? "figure_not_read" : as === "rule" ? "rule_not_read" : "rests_on_nothing";
}

const has = (like: RegExp, text: string): boolean => text.search(like) !== -1;
const allOf = (like: RegExp, text: string): string[] => [...text.matchAll(like)].map((m) => m[0]);

// ---- one sentence ----

type Asking = {
  readonly as: JudgedAs;
  readonly rested: Rested;
  readonly readings: Readings;
  /** The sentences that may say what it says. */
  readonly sources: readonly Sources[];
  /** What the figures, the dates and the numbers of things may be borne out by. */
  readonly figures: Ground;
  readonly numbers: Ground;
};
/** One sentence: with its quotes taken out, and as it was. */
type Sentence = { readonly text: string; readonly whole: string };

function numberFails(found: Numbered, asking: Asking, back: boolean): SentenceWithheld | null {
  const { as, readings, figures, numbers } = asking;
  const borne = (ground: Ground, keys: readonly string[]): boolean => {
    if (found.is === "figure") return keys.every((key) => ground.keys.has(key));
    const [key = ""] = keys;
    if (found.is !== "contact" || !/^c:\d+ /u.test(key)) return ground.keys.has(key);
    return ground.keys.has(key) || ground.texts.some((text) => text.includes(key.slice(2)));
  };
  const ground = found.is === "figure" ? figures : numbers;
  if (borne(ground, found.keys)) return null;
  // What the member said is theirs, and none of the machine's own knowledge, where it is said back to them.
  if (back && borne(readings.asked, found.keys)) return null;
  if (as === "joins" && found.is !== "figure" && borne(readings.asked, found.keys)) return null;
  if (as === "rule" && found.is !== "figure") return "rule_not_read";
  // It was read, and the sentence doesn't say that it rests on it; or it names a thing that nothing read names.
  if (found.is === "contact" || (found.is === "name" && as !== "figure") || borne(readings.ground, found.keys))
    return "rests_on_nothing";
  return "figure_not_read";
}

/** Takes one sentence, and returns why it may not be shown, `null` where it may. */
function judgeOne(sentence: Sentence, asking: Asking, quoting = false): SentenceWithheld | null {
  const why = failsBy(sentence, asking, quoting);
  if (why !== null || asking.as === "rule") return why;
  const low = plainly(sentence.text);
  const lists = listsFor(wordsOf(low).map(({ word }) => word));
  // That somebody did wrong is a verdict whoever says it, but in a quote; or in a question, which only puts it back.
  const isPutBack = lists === null || has(lists.asks, low) || has(lists.speaksToAsker, low);
  return !isPutBack && has(lists.accuses, low) ? "verdict_given" : null;
}

function failsBy(sentence: Sentence, asking: Asking, quoting: boolean): SentenceWithheld | null {
  const { as, rested, readings, sources } = asking;
  const written = sentence.text;
  if (spelledIn(written).length > 0) return "address_apart";

  const numbers = numbersIn(written);
  // A name that was read is a name, though a word of it says something elsewhere: "Fair Political Practices Commission".
  let text = written;
  const wide = [...readings.ground.texts, ...readings.asked.texts];
  for (const m of written.matchAll(
    /(?<![\p{L}\p{N}])\p{Lu}[\p{L}'-]*(?: (?:of|the|and|for|de|la|del) (?=\p{Lu})| (?=\p{Lu})|\p{Lu}[\p{L}'-]*)+/gu,
  )) {
    const name = m[0].trim();
    const dated = numbers.some(({ from, to }) => from < m.index + name.length && to > m.index);
    if (!dated && name.includes(" ") && isOnlyName(name) && wide.some((of) => of.includes(name.toLowerCase()))) {
      text = blank(text, m.index, m.index + name.length, NAMED);
    }
  }
  const numberless = blanked(text, numbers, " ");

  const said = wordsOf(numberless).filter(({ word }) => /\p{L}/u.test(word));
  const lists = listsFor(
    said
      .filter(({ word, from }) => {
        const first = numberless[from] ?? "";
        // A name is of no language; the first word of a sentence has its capital whatever it is.
        return first === first.toLowerCase() || from === said[0]?.from || !/\p{Script=Latin}/u.test(word);
      })
      .map(({ word }) => word),
  );
  // Letters set apart are read as a word by whoever reads them, and by no list.
  if (lists === null || /(?<![\p{L}\p{N}])(?:\p{L}[ .*_-]){3,}\p{L}(?![\p{L}\p{N}])/u.test(written)) {
    return "language_unlisted";
  }

  const low = plainly(text)
    .replace(lists.set, (found) => NAMED.repeat(found.length))
    .trim();
  const free = as === "joins" || as === "proposed";
  /** Where a question begins, or whether it is said back to whoever asked: what of it states nothing. */
  const question = low.search(lists.asks);
  const asks = question !== -1;
  const back = asks || has(lists.speaksToAsker, low);
  const wonders = has(lists.wonders, low);
  const stands = (from: readonly Sources[], more: Partial<How> = {}, whole = sentence.whole): boolean =>
    borne(
      whole.replace(framesOf(lists), (frame) => " ".repeat(frame.length)),
      from,
      lists,
      {
        beside: NO_WORDS,
        cause: null,
        rule: false,
        names: false,
        asAsked: false,
        ...more,
      },
    );
  /** Words of what the member asked, put back to them, state none of what they say. */
  const putBack = (cues: readonly string[]): boolean =>
    back &&
    cues.every((cue) => readings.asked.texts.some((of) => of.includes(cue))) &&
    stands([readings.said], { beside: lists.tying, asAsked: true });

  if (has(lists.act, low)) return "act_claimed";
  if (as !== "text" && has(lists.actOfSpeaker, low)) return "act_claimed";
  if (free && !asks && has(lists.actBare, low)) return "act_claimed";

  // A rule may forbid what is unlawful, or speak of everybody: its own words say so, and nobody judges by them.
  const ofRule = (cues: readonly string[]): boolean =>
    cues.length === 0 ||
    (as === "rule" && cues.every((cue) => wordsOf(cue).every(({ word }) => rested.ground.words.has(word))));
  // A word parted by a dash is the word.
  const unparted = low.replace(/(?<=\p{L})-(?=\p{L})/gu, "");
  const likelihoods = [...allOf(lists.likelihood, low), ...(as === "proposed" ? [] : allOf(lists.maybe, low))];
  if (
    !ofRule([...allOf(lists.verdict, low), ...likelihoods]) ||
    (unparted !== low && !ofRule(allOf(lists.verdict, unparted)))
  )
    return "verdict_given";
  if (has(lists.significance, low)) return "significance_stated";
  if (!rested.drawn && !ofRule(allOf(lists.population, low))) return "significance_stated";

  const open = low.replace(lists.causeOpen, (found) => NAMED.repeat(found.length));
  const causes = [...allOf(lists.cause, open), ...(asks || (wonders && free) ? [] : allOf(lists.causeNamed, open))];
  let isDenialBorne = false;
  if (causes.length > 0 && !putBack(causes)) {
    isDenialBorne = as === "proposed" && deniesAsSourced(sentence.whole, open, lists, sources);
    const sourced =
      as === "proposed" ? isDenialBorne || putAsSupposed(lists, open) : !free && stands(sources, { cause: causes });
    if (!sourced) return "cause_not_sourced";
  }

  const task = (free || as === "text") && !quoting ? taskIn(sentence.whole, lists) : null;
  // What is to be done if there is no answer says of none that there is none.
  const stated = task === null ? open : statedIn(open, lists, NAMED);
  const absent = allOf(lists.absence, stated);
  if (as === "not_held") {
    const why = absenceFails(open, lists, asking, sources);
    if (why !== null) return why;
  } else if ((absent.length > 0 || has(lists.nowhere, stated)) && !putBack(absent)) {
    // That a source tells of something absent is that source's to say; that a source doesn't tell of it is a look's.
    const looked =
      absenceFails(open, lists, asking, sources) === null ||
      (as !== "joins" && stands(sources, { rule: as === "rule" }));
    if (!looked) return as === "rule" ? "rule_not_read" : "absence_not_looked";
  }

  for (const number of numbers) {
    if (free && countsWhatWasRead(number, text, lists, asking)) continue;
    const why = numberFails(number, asking, back);
    if (why !== null) return why;
  }

  const rules = allOf(lists.rule, rulesAsked(open, lists, asks, NAMED));
  if ((as === "rule" || rules.length > 0) && !putBack(rules)) {
    if (as === "joins" || !stands(sources, { rule: rules.length > 0 || as !== "rule" })) return "rule_not_read";
  }

  if (as === "not_held") return null;
  if (task !== null && taskStands(task, lists, asking)) return null;
  // "The cause of the delay is not established" names what has no cause yet, and says nothing else of it.
  let rest = sentence.whole;
  for (const m of low.length === text.length ? low.matchAll(lists.causeOpen) : []) {
    const isKnown = (part: string): boolean => lists.known(part) || lists.tying.has(part);
    if (wordsOf(m[0]).every(({ word }) => each(word, isKnown))) rest = blank(rest, m.index, m.index + m[0].length, " ");
  }
  // A question said to rest on something puts its answer in a reader's mind and says it nowhere.
  if (!free && as !== "text" && /\?["')\]\s]*$/u.test(low)) return "rests_on_nothing";
  if (free) {
    // A question may ask for what nobody said yet; what it takes for so, and what stands before it, was read or said.
    if (asks || (as === "proposed" && (has(lists.maybe, low) || has(lists.supposed, low)))) {
      if (!presumedStands(sentence.whole, lists, asking, asks)) return "rests_on_nothing";
      const known = (word: string): boolean => lists.tying.has(word) || namedBy(readings, word);
      const may = (word: string): boolean => known(word) || (!has(lists.presumes, low) && lists.known(word));
      const before = asks ? wordsOf(numberless.slice(0, question)) : [];
      return wordsOf(numberless).every(({ word }) => each(word, may)) && before.every(({ word }) => each(word, known))
        ? null
        : "rests_on_nothing";
    }
    // What is quoted is judged with the words it is quoted by (`quotingFails`), and a denied cause was judged whole.
    if (isDenialBorne || (quoting && as === "proposed")) return null;
    return tiesOnly(rest, lists, asking, back) || (as === "proposed" && isThingRead(rest, lists, asking))
      ? null
      : "rests_on_nothing";
  }
  if (quoting || wordsOf(rest).length === 0) return null;
  return stands(sources, {}, rest) ? null : "rests_on_nothing";
}
const NO_WORDS: ReadonlySet<string> = new Set();
/** A frame may be written with a capital, or with letters that are taken for others. */
const framesOf = (lists: WordLists): RegExp => new RegExp(lists.frame.source, "giu");
const each = (word: string, is: (part: string) => boolean): boolean => is(word) || word.split(/[-./:&]/u).every(is);
const namedBy = (readings: Readings, word: string): boolean =>
  readings.ground.words.has(word) || readings.asked.words.has(word);

/** A count of the documents themselves, "the two reports", no higher than how many were read; or, in a question, "which
 *  of the two". */
function countsWhatWasRead(number: Numbered, text: string, lists: WordLists, { readings }: Asking): boolean {
  if (!/^\p{L}+$/u.test(text.slice(number.from, number.to))) return false;
  const next = wordsOf(text.slice(number.to))[0]?.word;
  // "The second", of things just named, puts them in order.
  if (/^w:/u.test(number.keys[0] ?? "") && next === undefined) return true;
  const [, count] = /^([2-9])\|$/u.exec(number.keys[0] ?? "") ?? [];
  if (count === undefined || Number(count) > Math.max(2, readings.all.length)) return false;
  return has(lists.asks, text.toLowerCase()) || next === undefined || lists.tying.has(next);
}

/** Whether what a question or a supposition takes for so was read, or is what the member said. */
function presumedStands(sentence: string, lists: WordLists, asking: Asking, asks: boolean): boolean {
  const { readings } = asking;
  const { flat, passing, done, things } = presumedIn(sentence, lists, asks);
  const how: How = { beside: lists.beside, cause: null, rule: false, names: false, asAsked: false };
  const stands = (text: string, more: Partial<How> = {}): boolean =>
    wordsOf(plainly(text)).every(({ word }) => lists.tying.has(word)) ||
    borne(
      text,
      readings.all.map((one) => one.sources),
      lists,
      { ...how, ...more },
    ) ||
    borne(text, [readings.said], lists, { ...how, names: more.names === true, asAsked: true });
  /** What the member named so themselves is put back to them. */
  const isAsked = (thing: string): boolean =>
    readings.asked.texts.some((of) => standsIn(thing.toLowerCase(), formed(of)) !== null);
  // Of "it", or of whoever it was done to, a question needn't say who or what that is.
  const isOpen = (text: string): boolean =>
    lists.grammar.be.has(wordsOf(text)[0]?.word ?? "") ||
    wordsOf(plainly(text)).some(({ word }) => lists.grammar.before.has(word));
  return (
    flat.every((text) => tiesOnly(text, lists, asking, asks)) &&
    passing.every((forms) => forms.some((text) => stands(text))) &&
    things.every((text) => stands(text, { names: true }) || isAsked(text)) &&
    done.every((text) => stands(text, isOpen(text) ? { names: true } : { anybody: true }))
  );
}

/** Whether all that an instruction takes for so was read, or is what the member said. */
function taskStands({ things, told, done, loose }: Taken, lists: WordLists, asking: Asking): boolean {
  const { as, rested, readings, sources } = asking;
  const ground = as === "text" ? rested.ground : readings.ground;
  const how: How = { beside: lists.beside, cause: null, rule: false, names: false, asAsked: false };
  const stands = (text: string, more: Partial<How> = {}): boolean =>
    borne(text, sources, lists, { ...how, ...more }) ||
    borne(text, [readings.said], lists, { ...how, ...more, asAsked: true });
  const isRead = (word: string): boolean => ground.words.has(word) || readings.asked.words.has(word);
  /** A name alone, as it was read. */
  const isName = (thing: string): boolean =>
    thing.split(" ").every((word) => /^\p{Lu}/u.test(word)) &&
    wordsOf(thing).every(({ word }) => each(word, isRead)) &&
    [...ground.texts, ...readings.asked.texts].some((text) => standsIn(thing.toLowerCase(), formed(text)) !== null);
  // The answer's own documents and their order are nothing of the world.
  const isPointed = (thing: string): boolean => wordsOf(plainly(thing)).every(({ word }) => lists.pointing.has(word));
  return (
    things.every(
      (thing) =>
        isPointed(thing) || isName(thing) || (isTogether(thing, lists, readings) && stands(thing, { names: true })),
    ) &&
    told.every((forms) => forms.some((text) => stands(text))) &&
    done.every((text) => stands(text, { anybody: true })) &&
    loose.every((word) =>
      each(
        word,
        (part) => [lists.tying, lists.tasks.words].some((set) => set.has(part)) || lists.known(part) || isRead(part),
      ),
    )
  );
}

/** A name alone, with the numbers and the words that names have in them: "Municipal Code § 3.04", "City of Port Ellery". */
const NAME_ALONE =
  /^(?=.*\p{Lu}\p{L})(?:\p{Lu}[\p{L}'.-]*,?|§+|&|\d[\d.,()/-]*|(?:of|the|and|for|de|la|del)(?! *$))(?: (?:\p{Lu}[\p{L}'.-]*,?|§+|&|\d[\d.,()/-]*|(?:of|the|and|for|de|la|del)(?! *$)))*$/u;
/** Whether what is written as a name, whatever its capitals, says nothing: it has no verb ("Mayor Took Bribes"), nor who
 *  did what to whom ("Payment To The Mayor"), nor after a comma what somebody is ("Bell, Convicted Felon"), and accuses
 *  nobody ("Corrupt Mayor"), where a body may be named by what it deals with ("Fraud Prevention Unit"). Too few words tell
 *  of what language they are, so each is asked. */
function isOnlyName(name: string): boolean {
  return !LISTS.some(({ inNames, grammar, verdict, accuses }) => {
    const bare = inNames.bare(plainly(name));
    return inNames.tells(name, grammar) || has(verdict, bare) || has(accuses, bare);
  });
}
/** Whether words that name one thing and say nothing of it were read as they stand, capitals and all: what a text says
 *  in small letters is no name because the AI writes it so. */
function isNameRead(name: string, readings: Readings): boolean {
  if (!isOnlyName(name) || sentencesOf(formed(name)).length > 1) return false;
  return readings.all.some(({ wording }) =>
    wording.some(({ text }) => {
      for (let at = placeIn(name, text); at !== null; at = placeIn(name, text, at + 1)) {
        // "The former Mayor Tom Reed" is no Mayor Tom Reed.
        const before = wordsOf(plainly(text.slice(Math.max(0, at - 30), at))).at(-1)?.word ?? "";
        if (!LISTS.some(({ grammar }) => grammar.others.has(before))) return true;
      }
      return false;
    }),
  );
}
/** Whether words with no verb name one thing that was read, with all that they tell of it: "lease with Acme". */
function isThingRead(words: string, lists: WordLists, { readings }: Asking): boolean {
  const { grammar } = lists;
  if (wordsOf(plainly(words)).some(({ word }) => grammar.isFinite(word) || grammar.isAux(word))) return false;
  const how: How = { beside: lists.beside, cause: null, rule: false, names: true, asAsked: false };
  const from = readings.all.map((one) => one.sources);
  return isTogether(words, lists, readings) && borne(words, from, lists, how);
}
/** Whether the words of a thing that nothing joins stand together where they were read or said: "the council approved the lease"
 *  tells of no council lease. */
function isTogether(thing: string, { grammar }: WordLists, readings: Readings): boolean {
  if (/[,:;()]| - |[–—]/u.test(thing.trim().replace(/[.,;:]+$/u, ""))) return false;
  const pieces: string[][] = [[]];
  for (const { word, from, to } of wordsOf(plainly(thing)))
    if (grammar.leading.has(word) || grammar.by.has(word)) pieces.push([]);
    else if (!grammar.begins.has(word)) pieces.at(-1)?.push(plainly(thing).slice(from, to));
  const texts = [...readings.all.flatMap(({ wording }) => wording.map(({ text }) => text)), ...readings.asked.texts];
  return pieces
    .filter((piece) => piece.length > 1)
    .every((piece) => texts.some((text) => placeIn(piece.join(" "), plainly(text)) !== null));
}

/** What ties others together says nothing of its own. Its words are those that do so, and of what was read or asked it
 *  names a thing as one sentence there has it. That a named thing is this, did it or has it is told of it, so a sentence
 *  that says so is borne out whole. */
function tiesOnly(sentence: string, lists: WordLists, asking: Asking, back: boolean): boolean {
  const { as, readings } = asking;
  const from = [...readings.all.map((one) => one.sources), readings.said];
  const { beside, pointing, grammar } = lists;
  const how: How = { beside, cause: null, rule: false, names: as === "joins", asAsked: back };
  // Each thing named is judged by itself; what is told of one is told by the words that stand with it.
  const phrases = sentence.split(/[,:;](?= |$)| (?=(?:and|or|but) )/u).filter((phrase) => wordsOf(phrase).length > 0);
  const ownIn = (phrase: string): readonly string[] => {
    const numbers = numbersIn(phrase);
    return wordsOf(plainly(phrase))
      .filter(({ word, from: at }) => !beside.has(word) && !numbers.some((one) => one.from <= at && one.to > at))
      .map(({ word }) => word);
  };
  const named = (phrase: string): boolean => {
    const own = ownIn(phrase);
    if (own.length === 0) return true;
    // One thing alone is named and nothing is told of it.
    if (as === "joins" && own.length === 1)
      return own.every((one) => each(one, (word) => beside.has(word) || namedBy(readings, word)));
    return borne(phrase, from, lists, how);
  };
  const low = plainly(sentence);
  // "You asked whether the mayor took it, and so he did": what is told beside what was said back is told by nobody.
  const beyond = back ? low.search(lists.beyond) : -1;
  if (beyond > 0 && !has(lists.asks, low))
    return (
      tiesOnly(sentence.slice(0, beyond), lists, asking, true) &&
      tiesOnly(sentence.slice(beyond).replace(/^\W*\p{L}+ /u, ""), lists, asking, false)
    );
  if (!back) {
    // "Yes", "he did" and "it was him" answer whoever asked, and say so of nothing that was read.
    if (has(lists.answers, low)) return false;
    const all = wordsOf(low);
    if (all.length > 0 && ownIn(sentence).length === 0 && !all.some(({ word }) => lists.speaksOf.has(word)))
      return false;
  }
  if (!back && ownIn(sentence).length > 0) {
    const words = wordsOf(plainly(sentence)).map(({ word }) => word);
    // "The mayor said this" tells of the mayor, where "the report says this" tells of nobody; and "here is the contract"
    // points to it, where "it was the mayor" tells who.
    const leads = words.find((word) => !grammar.leads.has(word)) ?? "";
    const isPointed = grammar.pointers.has(leads);
    const tells = words.some(
      (word, n) =>
        // "You may want to look at the lease" tells what the asker may do.
        (!pointing.has(word) &&
          beside.has(word) &&
          !(isPointed && grammar.be.has(word)) &&
          !grammar.speakers.has(words[n - 1] ?? "")) ||
        (lists.acting.has(word) && n > 0 && !beside.has(words[n - 1] ?? "")) ||
        // "The city paid the vendor" tells what was done; "the paid vendor" only names one.
        (n > 0 &&
          grammar.isFinite(word) &&
          !beside.has(word) &&
          !grammar.isAux(word) &&
          !grammar.begins.has(words[n - 1] ?? "")),
    );
    // Of "the clerk was there" the clerk alone is anywhere to be read.
    if (tells && words.filter((word) => !pointing.has(word) && !grammar.isAux(word)).length < 2) return false;
    if (tells) return borne(sentence, from, lists, { ...how, names: false, beside: pointing });
  }
  return phrases.every(named);
}

/** Why it can't be said that something is absent, `null` where it can: each part of the sentence says that a thing
 *  wasn't found, or that a look was made, where a look at that place came back empty; or it is borne out as any is. */
function absenceFails(
  text: string,
  lists: WordLists,
  asking: Asking,
  sources: readonly Sources[],
): SentenceWithheld | null {
  const { rested, readings } = asking;
  const covered = (where: string, whole: string): boolean => {
    if (has(lists.elsewhere, where) || has(lists.elsewhere, whole)) return false;
    const at = (levels: readonly string[]): boolean =>
      rested.looks.some(({ level, found }) => !found && levels.includes(level));
    if (has(lists.web, where) && !at(["internet"])) return false;
    if (has(lists.content, where) && !at(["content", "meaning"])) return false;
    if (has(lists.meaning, where) && !at(["meaning"])) return false;
    if ([lists.web, lists.content, lists.meaning].some((like) => has(like, where))) return true;
    return at(["meaning", "content", "documents", ...(has(lists.ours, whole) ? [] : ["internet"])]);
  };
  let absent = false;
  let told: SentenceWithheld | null = null;
  // A list of places is one with what was sought there, so a part is what stands between two statements.
  for (const part of text.split(/(?<=[,:;]) (?=(?:and|but|no|nothing) )/u)) {
    const found = lists.notFound.map((like) => like.exec(part)).find((one) => one !== null) ?? null;
    const made = found === null ? lists.lookMade.exec(part) : null;
    const { of = "", where = "", for: about = "", held, has: isHad } = (found ?? made)?.groups ?? {};
    if (made !== null || (found !== null && !has(lists.nowhere, part))) {
      if (!covered(where, part)) return "absence_not_looked";
      // "No meeting was held" and "the mayor was not found" tell what no look can.
      if (
        found !== null &&
        !isSought(of, held !== undefined ? lists.kept : isHad !== undefined ? lists.had : lists.sought, lists)
      )
        return "absence_not_looked";
      const known = (word: string): boolean =>
        !/\p{L}/u.test(word) || lists.known(word) || lists.tying.has(word) || namedBy(readings, word);
      if (!wordsOf(`${of} ${about}`).every(({ word }) => each(word, known))) return "rests_on_nothing";
      if (found !== null) absent = true;
      continue;
    }
    const how: How = { beside: NO_WORDS, cause: null, rule: false, names: false, asAsked: false };
    if (sources.length > 0 && borne(part, sources, lists, how)) continue;
    told ??= has(lists.absence, part) || has(lists.nowhere, part) ? "absence_not_looked" : "rests_on_nothing";
  }
  return told ?? (absent ? null : "rests_on_nothing");
}

/** Whether what was looked for is something that a look can find: the thing it names, before "of" or "for" what it is. One
 *  that isn't named ("nothing was found") is whatever was looked for. */
function isSought(of: string, among: ReadonlySet<string>, { grammar, sought }: WordLists): boolean {
  const words = wordsOf(of).map(({ word }) => word);
  if (words.length === 0) return among === sought && !of.includes(NAMED);
  const end = words.findIndex((word, n) => n > 0 && (grammar.places.has(word) || grammar.of.has(word)));
  const head = words[(end === -1 ? words.length : end) - 1] ?? "";
  return among.has(head);
}

/** Whether what is proposed puts its cause as supposed: right before it, in the same clause; or before a clause joined
 *  by a word such as "because", over all of it. */
function putAsSupposed(lists: WordLists, text: string): boolean {
  const over = [...text.matchAll(lists.supposing)].map((m) => m.index + m[0].length);
  const near = [lists.maybe, lists.supposed].flatMap((like) => [...text.matchAll(like)].map((m) => m.index));
  const reaches = (from: number, to: number): boolean =>
    from <= to && !/[,;:]/u.test(text.slice(from, to).replace(/^[\s,:]+/u, ""));
  const named = [...text.matchAll(lists.causeNamed)].map((m) => m.index);
  const joined = [...text.matchAll(lists.cause)].map((m) => m.index);
  return (
    named.every((at) => [...over, ...near].some((from) => reaches(from, at))) &&
    joined.every((at) => over.some((from) => reaches(from, at)))
  );
}

/** Whether all that is proposed of a cause is that something was not it, and a source denies the same. That something was
 *  the cause is not proposed so, whoever says it, but in a quote. */
function deniesAsSourced(whole: string, low: string, lists: WordLists, sources: readonly Sources[]): boolean {
  const denied = allOf(lists.causeDenied, low);
  const rest = low.replace(lists.causeDenied, (found) => NAMED.repeat(found.length));
  if (denied.length === 0 || has(lists.cause, rest) || has(lists.causeNamed, rest)) return false;
  // "Not caused by the vendor but by rain" says what the cause was.
  if (lists.apart(whole).length > 0) return false;
  const cause = denied.flatMap((words) => [...allOf(lists.cause, words), ...allOf(lists.causeNamed, words)]);
  return borne(whole, sources, lists, { beside: NO_WORDS, cause, rule: false, names: false, asAsked: false });
}

/** Whether the member said this themself, in one sentence of theirs or in one for each part of it. */
function saidByAsker(sentence: string, { readings }: Asking): boolean {
  const lists = listsFor(wordsOf(sentence).map(({ word }) => word));
  if (lists === null) return readings.asked.texts.some((of) => standsIn(bareOf(sentence), formed(of)) !== null);
  const how: How = { beside: NO_WORDS, cause: null, rule: false, names: false, asAsked: false };
  return borne(sentence, [readings.said], lists, how);
}
const bareOf = (sentence: string): string => sentence.toLowerCase().replace(/^[\s"']+|[\s"'.,;:?!]+$/gu, "");

/** Why a sentence with words of a document in it says something else than the document does: `null` where one sentence
 *  there says all of it, the quoted words with the sentence's own. A sentence that only gives the quote says nothing of
 *  its own, but may not take it from what turns it round. */
function quotingFails({ text, whole }: Sentence, asking: Asking): SentenceWithheld | null {
  const lists = listsFor(wordsOf(text).map(({ word }) => word));
  const { as, sources } = asking;
  const quotes = [...text.matchAll(new RegExp(`${QUOTED}+`, "gu"))].map((m) =>
    whole
      .slice(m.index, m.index + m[0].length)
      .replace(/^["']|[.,;:?!]?["']$/gu, "")
      .trim(),
  );
  const all = sources.flatMap((one) => one.all);
  if (lists === null) return null;
  const unframed = text.replace(framesOf(lists), (frame) => " ".repeat(frame.length));
  const own = wordsOf(plainly(unframed)).filter(
    ({ word }) => !lists.joining.has(word) || lists.grammar.telling.has(word),
  );
  if (own.length === 0) return takenOutright(quotes, all, lists) ? null : "rests_on_nothing";
  if (as === "joins") return null;
  const sentence = whole.replace(framesOf(lists), (frame) => " ".repeat(frame.length));
  const how: How = {
    beside: as === "proposed" ? lists.beside : NO_WORDS,
    cause: null,
    rule: false,
    names: false,
    asAsked: false,
  };
  // A quote of several sentences is no part of one, so what stands beside it is judged by itself.
  const several = sentencesOf(formed(whole)).length > 1;
  if (borne(several ? unframed : sentence, sources, lists, how) && (!several || takenOutright(quotes, all, lists)))
    return null;
  const low = plainly(sentence);
  if (has(lists.cause, low) || has(lists.causeNamed, low)) return "cause_not_sourced";
  return has(lists.verdict, low) ? "verdict_given" : "rests_on_nothing";
}

type Stretch = { readonly start: number; readonly end: number };
/** The stretches in which words say whether a rule was followed (`says`), but for what stands whole in a quote, and
 *  those of the same words that leave it open, behind "whether" (`open`); `null` where no such words are held for the
 *  language. The finder is shown the text without its quotation marks: which words are a quote is told here, by what was
 *  read, so that a mark set around one word hides nothing. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
function accusedIn(
  text: string,
  unquotedText: string,
  accuses: AccusingFinder,
): { readonly says: readonly Stretch[]; readonly open: readonly Stretch[] } | null {
  const bare = text.replaceAll('"', " ");
  const found = accuses(bare);
  if (found === null) return null;
  const says = found.filter(({ start, end }) => unquotedText.slice(start, end).replaceAll(QUOTED, "") !== "");
  const opens = listsFor(wordsOf(plainly(bare)).map(({ word }) => word))?.leavesOpen;
  const stated = opens === undefined ? bare : bare.replace(opens, (word) => NAMED.repeat(word.length));
  const open =
    stated === bare
      ? []
      : (accuses(stated) ?? []).filter((one) => !found.some(({ start, end }) => start < one.end && end > one.start));
  return { says, open };
}

/** The same of words that were looked through before, and passed: they say nothing of it, and what of the lists here
 *  stands in them behind "whether" was found to be left open. */
function openIn(text: string) {
  const low = plainly(text);
  const lists = listsFor(wordsOf(low).map(({ word }) => word));
  const from = lists === null ? -1 : low.search(lists.leavesOpen);
  if (lists === null || from === -1) return { says: [], open: [] };
  const found = [...low.matchAll(lists.verdict)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  return { says: [], open: found.filter(({ start }) => start > from) };
}

/** Takes words, as what they are judged, what they are said to rest on, what was read and what finds words that say
 *  whether a rule was followed, `null` for words looked through before, and judges each sentence of them. */
export function judge(
  words: string,
  as: JudgedAs,
  rests: readonly SentenceRests[],
  readings: Readings,
  accuses: AccusingFinder | null,
): Judged {
  const of = formed(words);
  const fails = (why: SentenceWithheld): Judged => ({ words, rests, failed: [{ words, why }] });
  if (of.text.trim() === "") return fails("rests_on_nothing");
  const found = readings.rested(rests);
  if (!found.ok) return fails(missing(as, found.missing));
  if (rests.length === 0 && (as === "quote" || as === "figure" || as === "rule")) return fails("rests_on_nothing");
  if (as === "quote" && found.rested.quotes.length === 0) return fails("quote_not_read");
  if (as === "rule" && found.rested.quotes.length === 0 && found.rested.held.length === 0)
    return fails("rule_not_read");

  const rested = as === "joins" ? NOTHING : found.rested;
  const own = readings.all.flatMap((one) => one.parts.map((part) => part.words));
  const from = as === "proposed" ? own : as === "quote" ? rested.quotes : [...rested.quotes, ...rested.held];
  const { text, written, stray } = unquoted(of, from, as === "quote");
  const shown = rewritten(of, written);
  const all = as === "proposed" || as === "joins";
  const asked: Asking = {
    as,
    rested,
    readings,
    sources: all
      ? readings.all.map((one) => one.sources)
      : as === "text"
        ? [...rested.sources, readings.said]
        : rested.sources,
    figures: as === "proposed" ? readings.ground : rested.ground,
    numbers: all ? readings.ground : joined([rested.ground, rested.context]),
  };

  const accused = accuses === null ? openIn(text) : accusedIn(of.text, text, accuses);
  // A name is of no language, and states nothing.
  const isName = as === "proposed" && NAME_ALONE.test(of.text.trim());
  if (isName && (accused?.says.length ?? 0) === 0 && isNameRead(of.text.trim(), readings))
    return { words: shown, rests: found.rests, failed: [] };
  // What is left open is no verdict, by the lists here either.
  let left = text;
  for (const { start, end } of accused?.open ?? [])
    if (!text.slice(start, end).includes(QUOTED)) left = blank(left, start, end, NAMED);
  const failed: Failed[] = [];
  for (const { from, to } of sentencesOf(of, text)) {
    const sentence: Sentence = { text: left.slice(from, to), whole: of.text.slice(from, to) };
    const asking: Asking = { ...asked, sources: asked.sources.map((one) => one.toldWith(of.text, from, to)) };
    const quoting = sentence.text.includes(QUOTED);
    if (!quoting && wordsOf(sentence.text).length === 0) continue;
    // Asked first, since a text is withheld for it where the member told so themself, too.
    const isAccusing = accused?.says.some((one) => one.start < to && one.end > from) ?? false;
    if (isAccusing || (accused === null && wordsOf(sentence.text.replaceAll(QUOTED, " ")).length > 0)) {
      failed.push({
        words: asWritten(of, from, to).trim(),
        why: isAccusing ? "verdict_given" : "language_unlisted",
      });
      continue;
    }
    const loose = stray.find((quote) => quote.from < to && quote.to > from);
    const isCut = breaksOff(sentence, asking, of.text.slice(to));
    // What the member told stands as they told it, words that they quoted with it.
    if (as === "text" && !isCut && spelledIn(sentence.whole).length === 0 && saidByAsker(sentence.whole, asking))
      continue;
    const why =
      (loose === undefined
        ? (judgeOne(sentence, asking, quoting) ?? (quoting ? quotingFails(sentence, asking) : null))
        : strayFails(loose.words, sentence, asking)) ?? (isCut ? "rests_on_nothing" : null);
    // Whoever wrote a name that wasn't read is told that, and not that its language isn't known.
    if (why !== null)
      failed.push({
        words: asWritten(of, from, to).trim(),
        why: isName && why === "language_unlisted" ? "rests_on_nothing" : why,
      });
  }
  return { words: shown, rests: found.rests, failed };
}

/** Whether a sentence, a part of it or the quote that it ends with breaks off at a word that leads to another, so that
 *  what stood there may have been left out. What a source ends so is no such, nor what stands within a quote, which is
 *  as its document has it. */
function breaksOff({ text, whole }: Sentence, { as, sources, readings }: Asking, below: string): boolean {
  const marked = new RegExp(`${QUOTED}+(?=\\W*$)`, "u").exec(text);
  const isUnmarked = marked !== null && !/^["']/u.test(whole.slice(marked.index));
  const low = plainly(whole);
  const lists = listsFor(wordsOf(low).map(({ word }) => word));
  if (lists === null) return false;
  const isAsked = has(lists.asks, low) || has(lists.speaksToAsker, low);
  const isFree = as === "joins" || as === "proposed" || as === "not_held";
  const isFollowed = below.trim() !== "";
  const from = [...sources, readings.said];
  const isCut = (stretch: string): boolean => {
    const words = wordsOf(plainly(stretch)).map(({ word }) => word);
    const ends = [...new Set(words.slice(-2).map((word) => lists.grammar.stem(word)))];
    return !from.some((one) => one.holding(ends, lists).some((source) => lists.endsSo(stretch, source.text)));
  };
  const isQuoted = (at: number): boolean => text[at] === QUOTED;
  const cut = lists.breaksOff(whole, { isAsked, isFollowed, isFree }).some(({ from: start, to }) => {
    const next = wordsOf(whole.slice(to))[0];
    if (isQuoted(to - 1) && (next === undefined ? !isUnmarked : isQuoted(to + next.from))) return false;
    return isCut(whole.slice(start, to));
  });
  if (cut || marked === null || isUnmarked) return cut;
  const quote = formed(whole.slice(marked.index, marked.index + marked[0].length));
  const { from: start = 0, to = 0 } = sentencesOf(quote).at(-1) ?? {};
  const tail = quote.text.slice(start, to);
  // Points within the marks show that the quote goes on.
  if (/\.{3}\]?["'\s]*$/u.test(tail)) return false;
  const end = lists.breaksOff(tail, { isAsked: false, isFollowed, isFree: false }).at(-1);
  if (end === undefined || wordsOf(tail.slice(end.to)).length > 0) return false;
  return isCut(tail.slice(end.from, end.to));
}

/** Why words in quotation marks that a sentence doesn't rest on are withheld: `null` where they are the member's own,
 *  put back to them, and the sentence stands otherwise. */
function strayFails(quote: string, { text, whole }: Sentence, asking: Asking): SentenceWithheld | null {
  const { as, readings } = asking;
  const sought = quote.toLowerCase();
  if (readings.asked.texts.some((of) => standsIn(sought, formed(of)) !== null)) {
    const low = text.toLowerCase();
    const lists = listsFor(wordsOf(low).map(({ word }) => word));
    const back = lists !== null && (has(lists.asks, low) || has(lists.speaksToAsker, low));
    const at = low.indexOf(sought);
    if (as !== "text" && back) {
      return judgeOne({ text: at === -1 ? text : blank(text, at, at + sought.length), whole }, asking);
    }
  }
  const read = readings.all.some((one) => one.parts.some((part) => standsIn(quote, part.words) !== null));
  return as === "joins" && read ? "rests_on_nothing" : "quote_not_read";
}
