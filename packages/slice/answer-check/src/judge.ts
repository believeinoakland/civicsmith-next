// The one judge of a sentence. Whatever an AI of the assistant's says comes here: a sentence of an answer or a note, a
// draft, the words of an interview, its question back, and what it proposes.

import type { AnswerSentence, SentenceRests, SentenceWithheld } from "../contract.ts";
import { spelledIn } from "./addresses.ts";
import { borne, type How, mayLeaveOut, turnsIt } from "./borne.ts";
import { type Numbered, numbersIn } from "./figures.ts";
import {
  asWritten,
  blanked,
  type Formed,
  formed,
  NAMED,
  placeIn,
  plainly,
  QUOTED,
  sentencesOf,
  standsIn,
  wordsOf,
} from "./form.ts";
import { listsFor, type WordLists } from "./lists/index.ts";
import { type Ground, joined, NO_GROUND, type Readings, type Rested } from "./readings.ts";
import type { Sources } from "./sources.ts";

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
const blank = (text: string, from: number, to: number, by = QUOTED): string =>
  text.slice(0, from) + by.repeat(to - from) + text.slice(to);

// ---- quotes ----

type Quoting = {
  /** The text with each quote that was borne out taken out, as long as before. */
  readonly text: string;
  /** Each such quote, as its document has it. */
  readonly written: readonly { readonly from: number; readonly to: number; readonly words: string }[];
  /** Where words stand in quotation marks that nothing bears out. */
  readonly stray: readonly { readonly from: number; readonly to: number; readonly words: string }[];
};

/** Takes out the quotes of a text. What is quoted is judged as nothing else, so it goes by its marks alone, or as the
 *  whole of the words: a quote's words that stand in a sentence with no marks are the sentence's own. */
function unquoted(of: Formed, from: readonly Formed[]): Quoting {
  let text = of.text;
  const written: { from: number; to: number; words: string }[] = [];
  const stray: { from: number; to: number; words: string }[] = [];
  const heldAs = (sought: string): string | null => {
    for (const source of from) {
      const words = standsIn(sought, source);
      if (words !== null) return words;
    }
    return null;
  };
  const bare = text.trim();
  const start = text.indexOf(bare);
  for (const quote of from) {
    if (bare !== "" && quote.text.trim() === bare) {
      return {
        text: blank(text, start, start + bare.length),
        written: [{ from: start, to: start + bare.length, words: quote.source.trim() }],
        stray,
      };
    }
  }
  // A whole quote first, since its own words may have marks in them.
  for (const quote of from) {
    const sought = quote.text.trim();
    if (sought === "") continue;
    for (let at = text.indexOf(sought); at !== -1; at = text.indexOf(sought, at + 1)) {
      const to = at + sought.length;
      const mark = text[at - 1];
      if (mark !== '"' && mark !== "'") continue;
      const closing = /^[.,;:?!]?(["'])/u.exec(text.slice(to));
      if (closing?.[1] !== mark) continue;
      written.push({ from: at, to, words: quote.source.trim() });
      text = blank(text, at - 1, to + closing[0].length);
    }
  }
  const marked = /"([^"]*)"|(?<![\p{L}\p{N}])'(?=\S)([^']*(?:[\p{L}\p{N}]'[\p{L}][^']*)*)'(?![\p{L}\p{N}])/gu;
  for (const m of text.matchAll(marked)) {
    const inside = m[1] ?? m[2] ?? "";
    const begins = m.index + 1;
    // What a quote leaves out is shown by points, and each part of it stands by itself.
    const parts = [...inside.matchAll(/(?:(?!\[?\.{3}\]?).)+/gu)]
      .map((part) => {
        const words = part[0].replace(/^[\s.\]]+|[\s[.,;:?!]+$/gu, "");
        const at = begins + part.index + part[0].indexOf(words);
        return { from: at, to: at + words.length, words: words === "" ? "" : heldAs(words) };
      })
      .filter((part) => part.words !== "");
    if (parts.length === 0) continue;
    const whole = parts.length === 1 ? parts : inOrder(parts, inside, begins, from);
    if (whole.every((part): part is { from: number; to: number; words: string } => part.words !== null)) {
      written.push(...whole);
      text = blank(text, m.index, m.index + m[0].length);
    } else if (m[1] !== undefined || /\S\s+\S/u.test(inside)) {
      stray.push({ from: m.index, to: m.index + m[0].length, words: inside.replace(/^\s+|[\s.,;:?!]+$/gu, "") });
    }
  }
  // A mark that nothing closes, or that opens nothing, still tells a reader that words are quoted. That of inches
  // follows its figure.
  for (const m of text.matchAll(/(?<!\d)"|(?<![\p{L}\p{N}\uE000])'(?=\p{L}{2,}\s+\p{L})(?!(?:tis|twas|em|til)\b)/gu)) {
    if (stray.some((one) => one.from <= m.index && one.to > m.index)) continue;
    stray.push({ from: m.index, to: m.index + 1, words: text.slice(m.index + 1).trim() });
  }
  return { text, written, stray };
}

type Part = { readonly from: number; readonly to: number; readonly words: string | null };
/** The parts of a quote that leaves words out, where one sentence of a source has them in this order and nothing is left
 *  out that turns the rest, else none of them. */
function inOrder(parts: readonly Part[], inside: string, begins: number, from: readonly Formed[]): readonly Part[] {
  const sought = parts.map((part) => inside.slice(part.from - begins, part.to - begins));
  const stands = from.some((source) => {
    const lists = listsFor(wordsOf(source.text).map(({ word }) => word));
    if (lists === null) return false;
    for (let at = placeIn(sought[0] ?? "", source); at !== null; at = placeIn(sought[0] ?? "", source, at + 1)) {
      let end = at + (sought[0] ?? "").length;
      const follows = sought.slice(1).every((words) => {
        const next = placeIn(words, source, end);
        if (next === null || !mayLeaveOut(source.text.slice(end, next), lists)) return false;
        end = next + words.length;
        return true;
      });
      if (follows) return true;
    }
    return false;
  });
  return stands ? parts : parts.map((part) => ({ ...part, words: null }));
}

/** The words with each quote in them as its document has it. */
function rewritten(of: Formed, written: Quoting["written"]): string {
  let words = "";
  let at = 0;
  for (const quote of [...written].sort((a, b) => a.from - b.from)) {
    words += of.source.slice(at, of.from[quote.from]) + quote.words;
    at = of.to[quote.to - 1] ?? at;
  }
  return words + of.source.slice(at);
}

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
  const { as, rested, readings, sources } = asking;
  const written = sentence.text;
  if (spelledIn(written).length > 0) return "address_apart";

  const numbers = numbersIn(written);
  // A name that was read is a name, whatever its words: "Fair Political Practices Commission".
  let text = written;
  const wide = [...readings.ground.texts, ...readings.asked.texts];
  for (const m of written.matchAll(
    /(?<![\p{L}\p{N}])\p{Lu}[\p{L}'-]*(?: (?:of|the|and|for|de|la|del) (?=\p{Lu})| (?=\p{Lu})|\p{Lu}[\p{L}'-]*)+/gu,
  )) {
    const name = m[0].trim();
    const dated = numbers.some(({ from, to }) => from < m.index + name.length && to > m.index);
    if (!dated && name.includes(" ") && wide.some((of) => of.includes(name.toLowerCase()))) {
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
  const stands = (from: readonly Sources[], more: Partial<How> = {}): boolean =>
    borne(
      sentence.whole.replace(framesOf(lists), (frame) => " ".repeat(frame.length)),
      from,
      lists,
      {
        beside: as === "text" ? lists.grammar.persons : NO_WORDS,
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
  if (causes.length > 0 && !putBack(causes)) {
    const sourced = as === "proposed" ? putAsSupposed(lists, open) : !free && stands(sources, { cause: causes });
    if (!sourced) return "cause_not_sourced";
  }

  const absent = allOf(lists.absence, open);
  if (as === "not_held") {
    const why = absenceFails(open, lists, asking, sources);
    if (why !== null) return why;
  } else if ((absent.length > 0 || has(lists.nowhere, open)) && !putBack(absent)) {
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

  const rules = allOf(lists.rule, open);
  if ((as === "rule" || rules.length > 0) && !putBack(rules)) {
    if (as === "joins" || !stands(sources, { rule: rules.length > 0 || as !== "rule" })) return "rule_not_read";
  }

  if (as === "not_held") return null;
  // A question said to rest on something puts its answer in a reader's mind and says it nowhere.
  if (!free && as !== "text" && /\?["')\]\s]*$/u.test(low)) return "rests_on_nothing";
  if (free) {
    // A question may ask for what nobody said yet; what it takes for so, and what stands before it, was read or said.
    if (asks || (as === "proposed" && (has(lists.maybe, low) || has(lists.supposed, low)))) {
      const known = (word: string): boolean => lists.tying.has(word) || namedBy(readings, word);
      const may = (word: string): boolean => known(word) || (!has(lists.presumes, low) && lists.known(word));
      const before = asks ? wordsOf(numberless.slice(0, question)) : [];
      return wordsOf(numberless).every(({ word }) => each(word, may)) && before.every(({ word }) => each(word, known))
        ? null
        : "rests_on_nothing";
    }
    // "The cause of the delay is not established" names what has no cause yet, and says nothing else of it.
    let rest = sentence.whole;
    for (const m of low.length === text.length ? low.matchAll(lists.causeOpen) : []) {
      if (!wordsOf(m[0]).every(({ word }) => each(word, (part) => lists.known(part) || lists.tying.has(part))))
        continue;
      rest = blank(rest, m.index, m.index + m[0].length, " ");
    }
    return tiesOnly(rest, lists, asking, back) ? null : "rests_on_nothing";
  }
  // One with a quote in it is judged with the quote's own words (`quotingFails`).
  return quoting || stands(sources) ? null : "rests_on_nothing";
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

/** What ties others together says nothing of its own. Its words are those that do so, and of what was read or asked it
 *  names a thing as one sentence there has it. */
function tiesOnly(sentence: string, lists: WordLists, { as, readings }: Asking, back: boolean): boolean {
  const from = [...readings.all.map((one) => one.sources), readings.said];
  const how: How = {
    beside: BESIDE.get(lists) ?? besideOf(lists),
    cause: null,
    rule: false,
    names: as === "joins",
    asAsked: back,
  };
  // Each thing named is judged by itself; what is told of one is told by the words that stand with it.
  const phrases = sentence.split(/[,:;](?= |$)| (?=(?:and|or|but) )/u).filter((phrase) => wordsOf(phrase).length > 0);
  const named = (phrase: string): boolean => {
    const numbers = numbersIn(phrase);
    const own = wordsOf(plainly(phrase)).filter(
      ({ word, from: at }) => !how.beside.has(word) && !numbers.some((one) => one.from <= at && one.to > at),
    );
    // "The mayor said this" tells of the mayor, where "the report says this" tells of nobody.
    const tells = wordsOf(plainly(phrase))
      .filter(({ word }) => !lists.joining.has(word))
      .some(({ word }, n, all) => lists.acting.has(word) && n > 0 && !how.beside.has(all[n - 1]?.word ?? ""));
    if (tells && !back) {
      return borne(phrase, from, lists, {
        ...how,
        beside: new Set([...how.beside].filter((word) => !lists.acting.has(word))),
      });
    }
    // One thing alone is named and nothing is told of it.
    if (as === "joins" && own.length === 1)
      return each(own[0]?.word ?? "", (word) => how.beside.has(word) || namedBy(readings, word));
    return own.length === 0 || borne(phrase, from, lists, how);
  };
  return phrases.every(named);
}
const BESIDE = new Map<WordLists, ReadonlySet<string>>();
/** Words that tie others together, but for those that would put one before another or deny it. */
function besideOf(lists: WordLists): ReadonlySet<string> {
  const { telling, denies, persons } = lists.grammar;
  const plain = [...lists.tying].filter((word) => !(lists.ranking.has(word) && telling.has(word)) && !denies.has(word));
  const beside = new Set([...plain, ...persons]);
  BESIDE.set(lists, beside);
  return beside;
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
    const { of = "", where = "" } = (found ?? made)?.groups ?? {};
    if (made !== null || (found !== null && !has(lists.nowhere, part))) {
      if (!covered(where, part)) return "absence_not_looked";
      const known = (word: string): boolean =>
        !/\p{L}/u.test(word) || lists.known(word) || lists.tying.has(word) || namedBy(readings, word);
      if (!wordsOf(of).every(({ word }) => each(word, known))) return "rests_on_nothing";
      if (found !== null) absent = true;
      continue;
    }
    const how: How = { beside: NO_WORDS, cause: null, rule: false, names: false, asAsked: false };
    if (sources.length > 0 && borne(part, sources, lists, how)) continue;
    told ??= has(lists.absence, part) || has(lists.nowhere, part) ? "absence_not_looked" : "rests_on_nothing";
  }
  return told ?? (absent ? null : "rests_on_nothing");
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

/** Whether the member said this themself, in one sentence of theirs or in one for each part of it. */
function saidByAsker(sentence: string, { readings }: Asking): boolean {
  const lists = listsFor(wordsOf(sentence).map(({ word }) => word));
  if (lists === null) return readings.asked.texts.some((of) => standsIn(bareOf(sentence), formed(of)) !== null);
  const how: How = { beside: lists.grammar.persons, cause: null, rule: false, names: false, asAsked: false };
  return borne(sentence, [readings.said], lists, how);
}
const bareOf = (sentence: string): string => sentence.toLowerCase().replace(/^[\s"']+|[\s"'.,;:?!]+$/gu, "");

/** Why a sentence with words of a document in it says something else than the document does: `null` where one sentence
 *  there says all of it, the quoted words with the sentence's own. A sentence that only gives the quote says nothing of
 *  its own, but may not take it from what turns it round. */
function quotingFails({ text, whole }: Sentence, asking: Asking): SentenceWithheld | null {
  const lists = listsFor(wordsOf(text).map(({ word }) => word));
  if (lists === null) return null;
  const { as, sources } = asking;
  const unframed = text.replace(framesOf(lists), (frame) => " ".repeat(frame.length));
  const own = wordsOf(plainly(unframed)).filter(
    ({ word }) => !lists.joining.has(word) || lists.grammar.telling.has(word),
  );
  if (own.length === 0) {
    const all = sources.flatMap((one) => one.all);
    for (const m of text.matchAll(new RegExp(`${QUOTED}+`, "gu"))) {
      const quote = whole.slice(m.index, m.index + m[0].length);
      const bare = quote.replace(/^["']|[.,;:?!]?["']$/gu, "").trim();
      const words = bare.split(/\[?\.{3}\]?/u)[0]?.trim() ?? "";
      const holding = words === "" ? [] : all.filter((source) => source.text.includes(words));
      if (holding.length === 0) continue;
      const outright = holding.filter((source) => {
        const before = source.text.slice(0, source.text.indexOf(words));
        const near = before.slice(Math.max(before.lastIndexOf(";"), before.lastIndexOf(":")) + 1);
        return !source.supposed && !turnsIt(near, lists);
      });
      if (outright.length === 0) return "rests_on_nothing";
      // Without marks nobody is told whose words they are, so a cause in them is stated by whoever concluded it.
      const low = plainly(bare);
      const marked = /^["']/u.test(quote);
      if (!marked && (has(lists.cause, low) || has(lists.causeNamed, low)) && !outright.some(({ states }) => states))
        return "cause_not_sourced";
    }
    return null;
  }
  if (as === "joins") return null;
  const sentence = whole.replace(framesOf(lists), (frame) => " ".repeat(frame.length));
  const how: How = {
    beside: as === "text" ? lists.grammar.persons : as === "proposed" ? besideOf(lists) : NO_WORDS,
    cause: null,
    rule: false,
    names: false,
    asAsked: false,
  };
  // A quote of several sentences is no part of one, so what stands beside it is judged by itself.
  const several = sentencesOf(formed(whole)).length > 1;
  if (borne(several ? unframed : sentence, sources, lists, how)) return null;
  const low = plainly(sentence);
  if (has(lists.cause, low) || has(lists.causeNamed, low)) return "cause_not_sourced";
  return has(lists.verdict, low) ? "verdict_given" : "rests_on_nothing";
}

/** Takes words, as what they are judged, what they are said to rest on and what was read, and judges each sentence of
 *  them. */
export function judge(words: string, as: JudgedAs, rests: readonly SentenceRests[], readings: Readings): Judged {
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
  const { text, written, stray } = unquoted(of, from);
  const shown = rewritten(of, written);
  const all = as === "proposed" || as === "joins";
  const asking: Asking = {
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

  const failed: Failed[] = [];
  for (const { from, to } of sentencesOf(of, text)) {
    const sentence: Sentence = { text: text.slice(from, to), whole: of.text.slice(from, to) };
    const quoting = sentence.text.includes(QUOTED);
    if (!quoting && wordsOf(sentence.text).length === 0) continue;
    const loose = stray.find((quote) => quote.from < to && quote.to > from);
    // What the member told stands as they told it, words that they quoted with it.
    if (as === "text" && spelledIn(sentence.whole).length === 0 && saidByAsker(sentence.whole, asking)) continue;
    const why =
      loose === undefined
        ? (judgeOne(sentence, asking, quoting) ?? (quoting ? quotingFails(sentence, asking) : null))
        : strayFails(loose.words, sentence, asking);
    if (why !== null) failed.push({ words: asWritten(of, from, to).trim(), why });
  }
  return { words: shown, rests: found.rests, failed };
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
