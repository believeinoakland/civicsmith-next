// An instruction: a sentence that only says what is to be done to find something out. It states nothing, and names the
// things it is done with: what it takes for so of them is found here, to be borne out as any statement is.

import {
  asideOf,
  beneath,
  type Clause,
  clausesOf,
  isOfOffice,
  namedBeneath,
  spokenOf,
  unlicensed,
  type Word,
} from "./clauses.ts";
import { numbersIn } from "./figures.ts";
import { blank, plainly } from "./form.ts";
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
  for (const { from, to } of numbers)
    whole = whole.slice(0, from) + whole.slice(from, to).replace(/[,.]/gu, " ") + whole.slice(to);
  whole = whole.replace(tasks.lasting, (word) => " ".repeat(word.length));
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
  /** Whether what was named last is only sought, so that what follows tells which: "any invoice that names Acme". */
  let isSought = false;
  /** Whether it says who has something that is no paper, or that it was done before. */
  let isRefused = false;
  /** Whether what was last handed over is paper, which "it" then is. */
  let isHanded = false;

  /** Whether it isn't said that there is such a thing: "any invoice", "invoices". */
  const isOpen = ([first]: readonly Word[]): boolean =>
    first === undefined || tasks.open.has(first.word) || !grammar.begins.has(first.word);
  const isClosed = (words: readonly Word[]): boolean => {
    const [first] = words;
    if (first === undefined || words.every(isNumber)) return true;
    if (words.length === 1 && tasks.asker.has(first.word)) return true;
    if (!isOpen(words))
      return isOfOffice(words, lists) || (words.length === 2 && tasks.parts.has(words[1]?.word ?? ""));
    if (words.some(({ word }) => tasks.oneMore.has(word)) && !words.some(({ word }) => tasks.vague.has(word)))
      return words.every(({ word }) => tasks.open.has(word));
    const listed = [
      tasks.offices,
      tasks.having,
      tasks.topics,
      tasks.open,
      tasks.papers,
      tasks.people,
      tasks.plain,
      tasks.dated,
    ];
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
    let does = "";
    /** Whether the thing is told, or asked about; and whether it is got or asked for. */
    let [isTold, isAbout, isGot] = [false, false, false];
    const mayStand = (): boolean =>
      isOpen(thing) &&
      isClosed(thing) &&
      (!isTold ||
        thing.some(({ word }) => tasks.any.has(word)) ||
        (!isAbout && tasks.made.has(thing.at(-1)?.word ?? "")));
    const close = (): void => {
      const isThere = isClosed(thing);
      if (isGot && thing.length > 0) {
        const isIt = thing.length === 1 && tasks.asker.has(thing[0]?.word ?? "");
        const isWhom = isIt ? isHanded || !/^(?:it|them)$/u.test(thing[0]?.word ?? "") : isNamed(thing);
        const end = thing.findIndex(({ word }) => grammar.leading.has(word));
        const head = (end === -1 ? thing : thing.slice(0, end)).findLast((one) => !isNumber(one))?.word ?? "";
        if (tasks.handed.has(head)) isHanded = true;
        else if (!isWhom && !(isThere && !isOpen(thing) && tasks.offices.has(head))) isRefused = true;
      }
      if (thing.length > 0)
        isSought = isThere && isOpen(thing) && (mayStand() || thing.some(({ word }) => tasks.people.has(word)));
      const own = thing.findIndex(({ word }) => !tasks.open.has(word));
      const isMore = thing.some(({ word }) => tasks.oneMore.has(word));
      if (!isThere) things.push(spokenOf(text, isMore ? thing.slice(Math.max(own, 0)) : thing));
      thing = [];
    };
    const act = (): void => {
      const { word = "" } = words[n] ?? {};
      does = word;
      [isTold, isAbout, isGot] = [tasks.tells.has(word), false, tasks.hands.has(word)];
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
      // "Add the payment to the mayor to the list": the last is the act's, but of "for" and "about".
      const isLast =
        tasks.about.has(one.word) ||
        tasks.asksForBy.has(one.word) ||
        !words.some(
          ({ word }, at) => at > n && word === one.word && !(tasks.toInfinitive.has(word) && isActAt(words, at + 1)),
        );
      const lead = isLast ? leads.findIndex((set) => set.has(one.word)) : -1;
      if (lead !== -1 || grammar.leading.has(one.word) || grammar.by.has(one.word)) {
        const isDue = tasks.dueBy.has(one.word) && next !== undefined && isNumber(next);
        const isLead = lead !== -1 && (!isTold || thing.length === 0 || !isOpen(thing) || mayStand());
        const isPart = !isOpen(thing) && thing.length === 2 && tasks.parts.has(thing[1]?.word ?? "");
        // "The city's rules on records": it has some, and what they are on is judged by itself.
        const isHad =
          (tasks.about.has(one.word) || tasks.asksForBy.has(one.word)) && !isOpen(thing) && isOfOffice(thing, lists);
        if (isLead || isDue || isPart || isHad || (mayStand() && !tasks.opposed.has(one.word))) {
          if (lead !== -1) {
            leads.splice(lead, 1);
            isAsked = false;
          }
          close();
          isGot = tasks.asksFor.has(does) && tasks.asksForBy.has(one.word);
          if (lead !== -1) [isTold, isAbout] = [tasks.tells.has(does), false];
          if (
            (isHad && lead === -1) ||
            (tasks.about.has(one.word) && !grammar.of.has(one.word) && !grammar.where.has(one.word))
          )
            [isTold, isAbout] = [true, true];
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
  const isNamed = (words: readonly Word[]): boolean => words.every(({ from }) => /^\p{Lu}/u.test(text.slice(from)));
  const isSaying = ({ words }: Clause): boolean => words.some(({ word }) => grammar.isFinite(word));

  /** Whether a word such as "whether" stands alone before this clause, as in "whether and when". */
  let isLeftOpen = false;
  for (const [n, clause] of clauses.entries()) {
    const { joint } = clause;
    const before = clauses[n - 1];
    const after = clause.words.slice(1);
    const [isBare, wasAsked] = [joint === "" || grammar.adds.has(joint) || grammar.alternatives.has(joint), isAsked];
    let words = joint === "" ? clause.words : after;
    while (grammar.leads.has(words[0]?.word ?? "")) words = words.slice(1);
    if (n === 0 && (joint !== "" || !isActAt(words, 0))) return null;
    const isOpened: boolean = grammar.opens.has(joint) || (isLeftOpen && joint !== "" && after.length > 0);
    isLeftOpen = after.length === 0 && (grammar.opens.has(joint) || (isLeftOpen && grammar.adds.has(joint)));
    if (!isOpened && words.some(({ word }) => tasks.again.has(word))) return null;
    if (isBare && isActAt(words, 0)) {
      read(words, 0);
      if (isRefused) return null;
      // Of a name one part may be written like a verb: "Dana Reed".
      if (!isNamed(words.slice(1))) told.push(...unlicensed(text, words.slice(1), lists));
      continue;
    }
    isAsked = false;
    const isKind = isSought;
    isSought = false;
    if (isLeftOpen) continue;
    if (isOpened) {
      loose.push(...after.map(({ word }) => word));
      told.push(...beneath(text, grammar.opens.has(joint) ? clause.words : after, lists));
      things.push(...namedBeneath(text, after, lists));
      continue;
    }
    // Which of a kind is sought says of none that it is there.
    if (isKind && grammar.asides.has(joint) && tasks.relates.has(after[0]?.word ?? "")) {
      let at = 1;
      while (tasks.relatesBy.has(after[at]?.word ?? "")) at += 1;
      read(after.slice(at), 0);
      continue;
    }
    const who = after[0]?.word ?? "";
    const seen = after.findIndex(({ word }) => tasks.meets.has(word));
    if (joint !== "" && (grammar.speakers.has(who) || grammar.persons.has(who)) && seen > 0)
      if (after.slice(1, seen).every(({ word }) => tasks.meeting.has(word))) {
        read(after.slice(seen + 1), 0);
        continue;
      }
    // "How to file a request" asks for the way alone.
    if (wasAsked && tasks.toInfinitive.has(who) && isActAt(after, 1)) {
      read(after, 1);
      if (isRefused) return null;
      continue;
    }
    // When it ends, who owns it and how such are approved is so of each: what is named there is all that is taken for so.
    if (wasAsked && !tasks.why.has(joint) && (grammar.asides.has(joint) || grammar.clauses.has(joint))) {
      const own = after.findIndex(
        ({ word }, n) =>
          tasks.ordinary.has(word) ||
          (tasks.is.has(word) && (n + 1 === after.length || tasks.routine.has(after[n + 1]?.word ?? ""))),
      );
      const isDone = tasks.is.has(after[own]?.word ?? "");
      const rest = after.slice(own + (isDone ? 2 : 1));
      const before = after.slice(tasks.howMuch.has(who) ? 1 : 0, Math.max(own, 0));
      if (
        own !== -1 &&
        !(isDone && rest.length > 0) &&
        ![...before, ...rest].some(({ word }) => grammar.isFinite(word))
      ) {
        read(before, 0);
        read(rest, 0);
        continue;
      }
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
    const isLately = (one: Word): boolean => tasks.lately.has(one.word);
    const said = wasAsked
      ? words.filter((one, n) => !isLately(one) && !(n === 0 && tasks.howMuch.has(one.word)))
      : words;
    told.push([spokenOf(text, words), said.map((one) => text.slice(one.from, one.to)).join(" ")]);
  }
  return { things, told, done, loose };
}
