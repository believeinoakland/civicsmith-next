// An instruction: a sentence that only says what is to be done to find something out. It states nothing, and names the
// things it is done with: what it takes for so of them is found here, to be borne out as any statement is.

import { asideOf, beneath, type Clause, clausesOf, spokenOf, unlicensed, type Word } from "./clauses.ts";
import { numbersIn } from "./figures.ts";
import { blank, plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";

/** What an instruction takes for so. */
export type Taken = {
  /** Each thing named as one that is there, with what is told of it: "the lease of the pier". */
  readonly things: readonly string[];
  /** What is told in passing, each in one form or more, of which one is to be borne out: "the minutes the clerk filed". */
  readonly told: readonly (readonly string[])[];
  /** That somebody did what is asked who did. */
  readonly done: readonly string[];
  /** The words of what is asked, which may ask for what nobody said yet. */
  readonly loose: readonly string[];
};

/** Takes a sentence, and returns what it takes for so where it is an instruction, else `null`. */
export function taskIn(text: string, lists: WordLists): Taken | null {
  const { grammar, tasks } = lists;
  const [opening = ""] = tasks.opening.exec(plainly(text)) ?? [];
  const numbers = numbersIn(text).filter(({ to }) => to > opening.length);
  // The comma of "March 3, 2019" parts no clause.
  let whole = blank(text, 0, opening.length, " ");
  for (const { from, to } of numbers) whole = whole.slice(0, from) + whole.slice(from, to).replace(/[,.]/gu, " ") + whole.slice(to);
  const clauses = clausesOf(plainly(whole), lists);
  const isNumber = ({ from, to }: Word): boolean => numbers.some((one) => one.from < to && one.to > from);
  const isActAt = (words: readonly Word[], n: number): boolean => {
    const word = words[n]?.word ?? "";
    const leads = tasks.acts.get(word);
    if (leads === undefined) return false;
    if (!tasks.nouns.has(word)) return true;
    const next = words[n + 1];
    if (next === undefined) return true;
    return (
      [grammar.begins, tasks.open, tasks.asker, tasks.papers, tasks.particles, ...leads].some((set) =>
        set.has(next.word),
      ) || /^\p{Lu}/u.test(text.slice(next.from))
    );
  };

  const things: string[] = [];
  const told: (readonly string[])[] = [];
  const done: string[] = [];
  const loose: string[] = [];
  /** Whoever is asked in the clause before, and the question that may follow: "ask the clerk who signed it". */
  let isAsked = false;

  /** Whether it isn't said that there is such a thing: "any invoice", "invoices". */
  const isOpen = ([first]: readonly Word[]): boolean =>
    first === undefined || tasks.open.has(first.word) || !grammar.begins.has(first.word);
  const isClosed = (words: readonly Word[]): boolean => {
    const [first] = words;
    if (first === undefined || words.every(isNumber)) return true;
    if (words.length === 1 && tasks.asker.has(first.word)) return true;
    if (!isOpen(words))
      return words.every(
        ({ word }) =>
          tasks.offices.has(word) || grammar.of.has(word) || (grammar.begins.has(word) && !grammar.denies.has(word)),
      );
    const listed = [tasks.offices, tasks.open, tasks.papers, tasks.plain];
    const others = words.filter((one) => !isNumber(one) && !listed.some((set) => set.has(one.word)));
    if (others.length === 0) return true;
    // One word alone states nothing, nor does the one before what it is a kind of: "about rent", "any bank statements".
    const named = words.filter(({ word }) => !tasks.open.has(word));
    const [other] = named;
    const isKind = named.length === 1 || (named.length === 2 && tasks.papers.has(named[1]?.word ?? ""));
    if (other === undefined || others.length > 1 || others[0] !== other || !isKind) return false;
    if (grammar.isFinite(other.word) || grammar.denies.has(other.word)) return false;
    loose.push(other.word);
    return true;
  };
  /** Takes the words from an act or a thing on, and finds what is named there. */
  const read = (words: readonly Word[], from: number): void => {
    let n = from;
    let leads: ReadonlySet<string>[] = [];
    let thing: Word[] = [];
    const close = (): void => {
      if (!isClosed(thing)) things.push(spokenOf(text, thing));
      thing = [];
    };
    const act = (): void => {
      const { word = "" } = words[n] ?? {};
      leads = [...(tasks.acts.get(word) ?? [])];
      isAsked = true;
      n += 1;
      while (tasks.particles.has(words[n]?.word ?? "") && !grammar.begins.has(words[n]?.word ?? "")) n += 1;
      if (n < words.length) isAsked = tasks.answering.has(word);
    };
    if (isActAt(words, n)) act();
    for (; n < words.length; n++) {
      const one = words[n] as Word;
      const next = words[n + 1];
      if (tasks.toInfinitive.has(one.word) && isActAt(words, n + 1)) {
        close();
        n += 1;
        act();
        n -= 1;
        continue;
      }
      const lead = leads.findIndex((set) => set.has(one.word));
      if (lead !== -1 || grammar.leading.has(one.word) || grammar.by.has(one.word)) {
        const isDue = tasks.dueBy.has(one.word) && next !== undefined && isNumber(next);
        if (lead !== -1 || isDue || (isOpen(thing) && isClosed(thing))) {
          if (lead !== -1) {
            leads.splice(lead, 1);
            isAsked = false;
          }
          close();
        } else thing.push(one);
        continue;
      }
      // Another thing begins, but where a word leads to it from the last.
      const before = thing.at(-1);
      const begins = grammar.begins.has(one.word) || tasks.open.has(one.word);
      if (begins && before !== undefined && !grammar.leading.has(before.word) && !tasks.open.has(before.word)) close();
      thing.push(one);
    }
    close();
  };
  const isSaying = ({ words }: Clause): boolean => words.some(({ word }) => grammar.isFinite(word));

  for (const [n, clause] of clauses.entries()) {
    const { joint } = clause;
    const before = clauses[n - 1];
    const after = clause.words.slice(1);
    const [isBare, wasAsked] = [joint === "" || grammar.adds.has(joint) || grammar.alternatives.has(joint), isAsked];
    let words = joint === "" ? clause.words : after;
    while (grammar.leads.has(words[0]?.word ?? "")) words = words.slice(1);
    if (n === 0 && (joint !== "" || !isActAt(words, 0))) return null;
    if (isBare && isActAt(words, 0)) {
      read(words, 0);
      told.push(...unlicensed(text, words.slice(1), lists));
      continue;
    }
    isAsked = false;
    if (grammar.opens.has(joint)) {
      loose.push(...after.map(({ word }) => word));
      told.push(...beneath(text, clause.words, lists));
      continue;
    }
    if (!isSaying(clause)) {
      // "How to", "why the delay" and "if so" ask what isn't told apart here.
      if (!isBare && !grammar.leading.has(joint)) return null;
      read(words, 0);
      continue;
    }
    if (joint === "that") {
      told.push(wasAsked ? [spokenOf(text, after)] : asideOf(text, before?.words ?? [], after, lists));
      continue;
    }
    if (grammar.asides.has(joint) && !wasAsked) {
      told.push(asideOf(text, before?.words ?? [], after, lists));
      continue;
    }
    if (wasAsked && (grammar.asides.has(joint) || grammar.clauses.has(joint))) {
      loose.push(...after.map(({ word }) => word));
      const at = after.findIndex(({ word }) => grammar.isFinite(word));
      if (grammar.whoever.has(joint)) {
        told.push(...unlicensed(text, clause.words, lists, done));
        continue;
      }
      // "What happened", and "what the lease says about rent", take only the thing itself for so.
      if (after.length === 1 && tasks.happened.has(after[0]?.word ?? "")) continue;
      if (tasks.saying.has(after[at]?.word ?? "")) {
        const rest = after.slice(at + 1);
        if (rest.length === 0 || tasks.about.has(rest[0]?.word ?? "")) {
          read(after.slice(0, at), 0);
          read(rest.slice(1), 0);
          continue;
        }
      }
    }
    told.push([spokenOf(text, words)]);
  }
  return { things, told, done, loose };
}
