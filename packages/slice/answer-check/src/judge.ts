// The one judge of a sentence. Whatever an AI of the assistant's says comes here: a sentence of an answer or a note, a
// draft, the words of an interview, its question back, and what it proposes.

import type { AnswerSentence, SentenceRests, SentenceWithheld } from "../contract.ts";
import { spelledIn } from "./addresses.ts";
import { type Numbered, numbersIn } from "./figures.ts";
import { asWritten, blanked, type Formed, formed, NAMED, QUOTED, sentencesOf, standsIn, wordsOf } from "./form.ts";
import { listsFor, type WordLists } from "./lists/index.ts";
import { type Ground, joined, NO_GROUND, type Readings, type Rested } from "./readings.ts";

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

const NOTHING: Rested = { ground: NO_GROUND, quotes: [], held: [], sourced: [], drawn: false, looks: [], about: [] };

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
    if (parts.every((part): part is { from: number; to: number; words: string } => part.words !== null)) {
      written.push(...parts);
      text = blank(text, m.index, m.index + m[0].length);
    } else if (m[1] !== undefined || /\S\s+\S/u.test(inside)) {
      stray.push({ from: m.index, to: m.index + m[0].length, words: inside.replace(/^\s+|[\s.,;:?!]+$/gu, "") });
    }
  }
  return { text, written, stray };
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
  /** What the figures, the dates and the numbers of things may be borne out by. */
  readonly figures: Ground;
  readonly numbers: Ground;
};

/** The endings by which two forms of a word differ. */
const STEM = /(?:'s|ies|ied|ing|ed|es|s|e|y)$/u;
const stem = (word: string): string => (word.length > 4 ? word.replace(STEM, "") : word);
/** What share of these words stand in a text, each in any of its forms: from 0 to 1. */
function borneOut(said: readonly string[], text: string): number {
  if (said.length === 0) return 0;
  const words = new Set(wordsOf(text).flatMap(({ word }) => [word, ...word.split(/[-./]/u)].map(stem)));
  return said.filter((word) => words.has(stem(word))).length / said.length;
}

/** The words of a sentence that say something of what was read: none that joins, no figure and no word of a list. */
function saying(lists: WordLists, text: string, ...but: RegExp[]): string[] {
  let left = text;
  for (const like of but) left = left.replace(like, (found) => " ".repeat(found.length));
  return wordsOf(left)
    .map(({ word }) => word)
    .filter((word) => /\p{L}/u.test(word) && !lists.joining.has(word));
}

function numberFails(found: Numbered, asking: Asking, aside: boolean): SentenceWithheld | null {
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
  if ((aside || found.is !== "figure") && borne(readings.asked, found.keys)) return null;
  if (as === "rule" && found.is !== "figure") return "rule_not_read";
  // It was read, and the sentence doesn't say that it rests on it; or it names a thing that nothing read names.
  if (found.is === "contact" || (found.is === "name" && as !== "figure") || borne(readings.ground, found.keys))
    return "rests_on_nothing";
  return "figure_not_read";
}

/** Takes one sentence with its quotes taken out, and returns why it may not be shown, `null` where it may. */
function judgeOne(written: string, asking: Asking): SentenceWithheld | null {
  const { as, rested, readings } = asking;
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
  if (lists === null) return "language_unlisted";

  const low = text
    .toLowerCase()
    .replace(lists.set, (found) => NAMED.repeat(found.length))
    .trim();
  const asks = has(lists.asks, low);
  const aside = as === "text" || asks || has(lists.wonders, low) || has(lists.speaksToAsker, low);
  // A question that puts the member's own words back to them states none of what they say.
  const putBack = (cues: readonly string[]): boolean =>
    asks && cues.every((cue) => readings.asked.texts.some((of) => of.includes(cue)));
  const joins = as === "joins" || as === "proposed";
  const rests = rested.ground;

  if (has(lists.act, low)) return "act_claimed";
  if (as !== "text" && has(lists.actOfSpeaker, low)) return "act_claimed";
  if (joins && !asks && has(lists.actBare, low)) return "act_claimed";

  // A rule may forbid what is unlawful, or speak of everybody: its own words say so, and nobody judges by them.
  const ofRule = (cues: readonly string[]): boolean =>
    cues.length === 0 ||
    (as === "rule" && cues.every((cue) => wordsOf(cue).every(({ word }) => rests.words.has(word))));
  const likelihoods = [...allOf(lists.likelihood, low), ...(as === "proposed" ? [] : allOf(lists.maybe, low))];
  if (!ofRule([...allOf(lists.verdict, low), ...likelihoods])) return "verdict_given";
  if (has(lists.significance, low)) return "significance_stated";
  if (!rested.drawn && !ofRule(allOf(lists.population, low))) return "significance_stated";

  const open = low.replace(lists.causeOpen, (found) => NAMED.repeat(found.length));
  const causes = [
    ...allOf(lists.cause, open),
    ...(asks || has(lists.wonders, open) ? [] : allOf(lists.causeNamed, open)),
  ];
  if (causes.length > 0 && !putBack(causes) && !causeBorne(lists, open, asking)) return "cause_not_sourced";

  const absent = allOf(lists.absence, open);
  if (has(lists.nowhere, open)) return "absence_not_looked";
  if (as === "not_held" || (absent.length > 0 && as !== "rule" && !putBack(absent))) {
    const web = has(lists.web, open);
    const looked = rested.looks.some(({ level, found }) => !found && (!web || level === "internet"));
    if (!looked) return "absence_not_looked";
    // A look bears out that something wasn't found, and nothing else.
    if (as === "not_held" && absent.length === 0) return "rests_on_nothing";
  }

  const rules = allOf(lists.rule, open);
  if ((as === "rule" || rules.length > 0) && !putBack(rules) && !ruleBorne(lists, open, numbers, asking)) {
    return "rule_not_read";
  }

  for (const number of numbers) {
    // "Which of the two do you mean?" points at things that were named, and counts nothing.
    if (
      joins &&
      asks &&
      /^\p{L}+$/u.test(text.slice(number.from, number.to)) &&
      /^[2-9]\|$/u.test(number.keys[0] ?? "")
    ) {
      continue;
    }
    const why = numberFails(number, asking, aside);
    if (why !== null) return why;
  }

  // Whoever or whatever is named was read, or was named by the member.
  for (const [n, { word, from }] of said.entries()) {
    const first = numberless[from] ?? "";
    if (first === first.toLowerCase() || lists.common.has(word)) continue;
    const next = said[n + 1];
    const begins = /(?:^|[.?!;:]\s*["'(]*)$/u.test(written.slice(0, from).trimStart()) || n === 0;
    const second = next === undefined ? "" : (numberless[next.from] ?? "");
    if (begins && (next === undefined || second === second.toLowerCase() || lists.common.has(next.word))) continue;
    const parts = word.split(/[-./:&]/u);
    if (
      !parts.every(
        (part) => readings.ground.words.has(part) || readings.asked.words.has(part) || lists.common.has(part),
      )
    ) {
      return "rests_on_nothing";
    }
  }
  // Words that quote nothing, name nobody and have no word of what they are said to rest on don't rest on it.
  const quotesAlone = rested.quotes.length > 0 && rested.held.length === 0 && rested.looks.length === 0;
  if (quotesAlone && numbers.length === 0 && !low.includes(QUOTED) && !low.includes(NAMED)) {
    const own = saying(lists, low).filter((word) => !lists.tying.has(word));
    if (own.length > 0 && borneOut(own, rests.texts.join("\n")) === 0) return "rests_on_nothing";
  }
  // What only ties others together says nothing of its own: any word that isn't of that kind was read, or was asked.
  if (as === "joins" && !aside) {
    const all = wordsOf(text.toLowerCase()).filter(
      ({ from }) => !numbers.some((one) => one.from <= from && one.to > from),
    );
    const stands = (word: string): boolean =>
      lists.tying.has(word) || readings.ground.words.has(word) || readings.asked.words.has(word);
    if (!all.every(({ word }) => stands(word) || word.split(/[-./:&]/u).every(stands))) return "rests_on_nothing";
  }
  return null;
}

/** A cause stands where a source, or a finding that is concluded, states one, and the sentence says nothing beside what
 *  stands there; or, in what is proposed, where it is put as supposed before it is named. */
function causeBorne(lists: WordLists, text: string, { as, rested }: Asking): boolean {
  if (as === "joins") return false;
  if (as === "proposed") {
    const at = Math.min(...[lists.cause, lists.causeNamed].map((like) => text.search(like)).filter((n) => n !== -1));
    const supposing = [lists.maybe, lists.supposed].map((like) => text.search(like)).filter((n) => n !== -1);
    return supposing.some((n) => n < at);
  }
  // What only speaks of the source is no part of what it says; a word that denies is.
  const saidOf = saying(lists, text, lists.cause, lists.causeNamed).filter(
    (word) => !lists.tying.has(word) || has(lists.denies, word),
  );
  return rested.sourced.some(
    (of) => (has(lists.cause, of) || has(lists.causeNamed, of)) && (saidOf.length === 0 || borneOut(saidOf, of) === 1),
  );
}

/** A rule stands where what the record or a profile gave of it says, for the most part, what the sentence says: half
 *  its words or more, since a rule is rarely told in its own; denying where it denies, and forbidding where it does. */
function ruleBorne(lists: WordLists, text: string, numbers: readonly Numbered[], asking: Asking): boolean {
  const { as, rested, readings } = asking;
  if (as === "joins") return false;
  let left = text;
  for (const like of [lists.rule, lists.denies]) left = left.replace(like, (found) => " ".repeat(found.length));
  const saidOf = saying(lists, left);
  const texts = as === "proposed" ? readings.ground.texts : rested.ground.texts;
  if (texts.length === 0) return false;
  // The words of a sentence that quotes a rule may all be the rule's.
  if (saidOf.length === 0) return as !== "proposed" && (numbers.length > 0 || text.includes(QUOTED));
  const denies = has(lists.denies, text);
  const quoted = new Set(rested.quotes.map((quote) => quote.text.toLowerCase()));
  const saysSo = (of: string): boolean =>
    (!denies || has(lists.denies, of)) && (denies || !quoted.has(of) || !has(lists.forbids, of));
  if (as === "proposed") return texts.some((of) => saysSo(of) && borneOut(saidOf, of) >= 0.5);
  return texts.some(saysSo) && borneOut(saidOf, texts.join("\n")) >= 0.5;
}

/** Whether each word of a text stands in what the member said, or only joins: then it is their own. */
export function saidByAsker(words: string, readings: Readings): boolean {
  const text = formed(words).text;
  const lists = listsFor(wordsOf(text).map(({ word }) => word));
  return wordsOf(text).every(({ word }) => readings.asked.words.has(word) || lists?.joining.has(word) === true);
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

  const rested = as === "joins" ? { ...NOTHING, about: found.rested.about } : found.rested;
  const own = readings.all.flatMap((one) => one.parts.map((part) => part.words));
  const sources = as === "proposed" ? own : as === "quote" ? rested.quotes : [...rested.quotes, ...rested.held];
  const { text, written, stray } = unquoted(of, sources);
  const shown = rewritten(of, written);
  const asking: Asking = {
    as,
    rested,
    readings,
    figures: as === "proposed" ? readings.ground : rested.ground,
    numbers:
      as === "proposed" || rests.length === 0
        ? readings.ground
        : joined([rested.ground, ...rested.about.map((one) => one.ground)]),
  };

  const failed: Failed[] = [];
  for (const { from, to } of sentencesOf(text)) {
    const sentence = text.slice(from, to);
    if (wordsOf(sentence).length === 0) continue;
    const written = asWritten(of, from, to).trim();
    const loose = stray.find((quote) => quote.from < to && quote.to > from);
    if (as === "text" && loose === undefined && saidByAsker(sentence, readings) && spelledIn(sentence).length === 0) {
      continue;
    }
    const why = loose === undefined ? judgeOne(sentence, asking) : strayFails(loose.words, sentence, asking);
    if (why !== null) failed.push({ words: written, why });
  }
  return { words: shown, rests: found.rests, failed };
}

/** Why words in quotation marks that a sentence doesn't rest on are withheld: `null` where they are the member's own,
 *  put back to them, and the sentence stands otherwise. */
function strayFails(quote: string, sentence: string, asking: Asking): SentenceWithheld | null {
  const { as, readings } = asking;
  const sought = quote.toLowerCase();
  if (readings.asked.texts.some((of) => standsIn(sought, formed(of)) !== null)) {
    const low = sentence.toLowerCase();
    const lists = listsFor(wordsOf(low).map(({ word }) => word));
    if (as === "text" || (lists !== null && (has(lists.asks, low) || has(lists.speaksToAsker, low)))) {
      const at = sentence.toLowerCase().indexOf(sought);
      return judgeOne(at === -1 ? sentence : blank(sentence, at, at + sought.length), asking);
    }
  }
  const read = readings.all.some((one) => one.parts.some((part) => standsIn(quote, part.words) !== null));
  return as === "joins" && read ? "rests_on_nothing" : "quote_not_read";
}
