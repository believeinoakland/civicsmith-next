// The clauses of a sentence that states nothing outright: a question, or what is put as supposed. Each asks, supposes or
// takes something for so, and what is taken for so has to be borne out as any statement has.

import { plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";

export type Word = { readonly word: string; readonly from: number; readonly to: number };
export type Clause = {
  /** Its words, those of its beginning too: "who took the money". */
  readonly words: readonly Word[];
  /** The word it begins with, where that joins it to another: "who", "and"; else "". */
  readonly joint: string;
  /** It comes after a colon, or after "that", so that it is of whatever is said there. */
  readonly isUnder: boolean;
};

export function clausesOf(low: string, { grammar }: WordLists): readonly Clause[] {
  const clauses: { words: Word[]; joint: string; isUnder: boolean }[] = [];
  let last = 0;
  for (const word of wordsOf(low)) {
    const between = low.slice(last, word.from);
    const joins = grammar.joints.has(word.word) || grammar.clauses.has(word.word);
    if (clauses.length === 0 || joins || /[,;:()]| - /u.test(between)) {
      const isUnder = /:/u.test(between) || word.word === "that";
      clauses.push({ words: [], joint: joins ? word.word : "", isUnder });
    }
    clauses.at(-1)?.words.push(word);
    last = word.to;
  }
  return clauses;
}

/** What a sentence takes for so: each in one form or more, of which one is to be borne out. What is flat is stated
 *  outright beside what is only asked or supposed; the rest is told in passing, as in "the money the clerk took". */
export type Presumed = {
  readonly flat: readonly string[];
  readonly passing: readonly (readonly string[])[];
  /** That somebody did what a question asks who did, without who: "took the money" of "which clerk took the money?". */
  readonly done: readonly string[];
};

/** Takes a sentence that asks or supposes, and returns what it takes for so. */
export function presumedIn(text: string, lists: WordLists, asks: boolean): Presumed {
  const { grammar } = lists;
  const low = plainly(text);
  const clauses = clausesOf(low, lists);
  const flat: string[] = [];
  const passing: string[][] = [];
  const done: string[] = [];
  const has = (clause: Clause, like: RegExp): boolean =>
    low.slice(clause.words[0]?.from, clause.words.at(-1)?.to).search(like) !== -1;
  const supposes = (clause: Clause): boolean =>
    grammar.opens.has(clause.joint) || has(clause, lists.maybe) || has(clause, lists.supposed);
  const opened = clauses.map(supposes);
  const isConditional = clauses.some(({ joint }) => grammar.opens.has(joint));
  let isOpen = false;
  // "Why did the clerk sign it" takes for so that the clerk did.
  const why = asks ? lists.asksOf.exec(low) : null;
  if (why !== null) passing.push([text.slice(why[0].length).replace(/\?["')\s]*$/u, "")]);
  for (const [n, clause] of clauses.entries()) {
    const { words, joint, isUnder } = clause;
    const isSaying = words.some(({ word }) => grammar.isFinite(word));
    const before = clauses[n - 1];
    // "The money that the clerk took" tells of the money; "suppose that the clerk took it" does not.
    const isAside = grammar.asides.has(joint) && (joint !== "that" || (!opened[n - 1] && !isThat(before, lists)));
    if (before !== undefined && isAside && isSaying) {
      passing.push(asideOf(text, before.words, words.slice(1), lists));
      continue;
    }
    if (n > 0 && grammar.clauses.has(joint) && !grammar.adds.has(joint) && isSaying) {
      // "Whether" leaves open what follows it; "how" and "when" take it for so.
      if (grammar.opens.has(joint)) passing.push(...beneath(text, words, lists));
      else passing.push([spokenOf(text, words.slice(1))]);
      continue;
    }
    if (asks) {
      if (n > 0 && grammar.adds.has(joint) && isSaying && !startsAsking(words.slice(1), lists))
        flat.push(spokenOf(text, words.slice(1)));
      else passing.push(...unlicensed(text, words, lists, done));
      continue;
    }
    // Under a supposition stands what follows it with "that" or a colon; "if" bears only what may or would be.
    const isBorne: boolean = isUnder && n > 0 && (opened[n - 1] === true || isOpen);
    isOpen = opened[n] === true || isBorne;
    if (isBorne) continue;
    const isWould = isConditional && words.some(({ word }) => word === "would");
    if (!opened[n] && !isWould) {
      flat.push(spokenOf(text, joint !== "" && !grammar.asides.has(joint) ? words.slice(1) : words));
    } else if (grammar.opens.has(joint) || has(clause, lists.wholly)) passing.push(...beneath(text, words, lists));
    else passing.push(...unlicensed(text, words, lists));
  }
  return { flat, passing, done };
}

/** What a clause that is left open whole, behind "whether" or "perhaps", takes for so all the same: of "whether the
 *  money the mayor took was paid back" that the mayor took it. Its own verb is the one with a form of "be" or "have";
 *  where none has that, any one of them may be, so that of each two one is to be borne out. */
export function beneath(text: string, words: readonly Word[], lists: WordLists): string[][] {
  const found = unlicensed(text, words, lists);
  const isOwnKnown = found.length < words.filter((one) => isVerb(text, words, one, lists)).length;
  if (isOwnKnown) return found;
  return found.flatMap((one, n) => found.slice(n + 1).map((other) => [...one, ...other]));
}

/** Whether a word is a verb of what was or is, and no name written like one: "Reed". */
function isVerb(text: string, words: readonly Word[], { word, from }: Word, { grammar, tying }: WordLists): boolean {
  if (!(grammar.isPast(word) || grammar.now.has(word)) || tying.has(word)) return false;
  const isCapital = (at: number): boolean => /^\p{Lu}/u.test(text.slice(at));
  return !isCapital(from) || from === words[0]?.from || words.every((one) => isCapital(one.from));
}

/** Takes a sentence, and returns it as long as before with each word for what a rule asks written over where it is only
 *  asked whether there is such a rule: "must the council publish it?", "whether the lease requires a bond". "Which law
 *  requires it" takes a rule for so, and "doesn't the law require it?" all but says it. */
export function rulesAsked(low: string, lists: WordLists, asks: boolean, by: string): string {
  const { grammar } = lists;
  let left = low;
  for (const [n, { words, joint }] of clausesOf(low, lists).entries()) {
    const own = words.filter(({ word }) => !grammar.leads.has(word));
    const isYesOrNo = n === 0 && asks && grammar.isAux(own[0]?.word ?? "");
    const [from, to] = [words[0]?.from ?? 0, words.at(-1)?.to ?? 0];
    const said = low.slice(from, to);
    if (!(grammar.opens.has(joint) || isYesOrNo) || /n't\b/u.test(said)) continue;
    if (words.some(({ word }) => grammar.denies.has(word))) continue;
    left = left.slice(0, from) + said.replace(lists.ruleAsked, (found) => by.repeat(found.length)) + left.slice(to);
  }
  return left;
}

/** Whether "that" begins what somebody says, means or supposes, and not what tells of the thing before it. */
const isThat = (clause: Clause | undefined, { grammar }: WordLists): boolean => {
  const last = clause?.words.at(-1)?.word ?? "";
  return grammar.shows.has(last) || grammar.be.has(last) || grammar.turns.has(last) || grammar.minds.has(last);
};
const startsAsking = (words: readonly Word[], { grammar }: WordLists): boolean =>
  grammar.isAux(words[0]?.word ?? "") || grammar.clauses.has(words[0]?.word ?? "");

/** "The clerk, who took the money": that the clerk took it. "The money that the clerk took": the same. */
export function asideOf(text: string, before: readonly Word[], after: readonly Word[], lists: WordLists): string[] {
  const start = before.findLastIndex(({ word }) => lists.grammar.begins.has(word));
  const named = before.slice(Math.max(start, 0));
  const [head, told] = [spokenOf(text, named), spokenOf(text, after)];
  return [`${head} ${told}`, `${told} ${head}`];
}
export const spokenOf = (text: string, words: readonly Word[]): string =>
  words.length === 0 ? "" : text.slice(words[0]?.from, words.at(-1)?.to);

/** What a clause tells in passing by a verb that isn't its own: "the money the clerk took", "the money stolen by the
 *  mayor". Its own is the one that who or what asks for, or that a form of "be" or "have" goes with; and where who did a
 *  thing is asked, that it was done goes into `done`. */
export function unlicensed(text: string, words: readonly Word[], lists: WordLists, done: string[] = []): string[][] {
  const { grammar } = lists;
  const found: string[][] = [];
  const isLead = ({ word }: Word): boolean => grammar.leading.has(word) || grammar.isAux(word);
  const asker = words.findIndex(({ word }) => !grammar.leads.has(word) && !grammar.adds.has(word));
  const asking = words[asker]?.word ?? "";
  const isWho = grammar.clauses.has(asking) || grammar.asides.has(asking);
  let aux = -1;
  let isUsed = false;
  for (const [n, one] of words.entries()) {
    const { word } = one;
    if (grammar.isAux(word)) {
      aux = n;
      continue;
    }
    if (!isVerb(text, words, one, lists)) continue;
    const between = words.slice(aux + 1, n);
    const isPlain = !between.some((one) => grammar.leading.has(one.word) || grammar.pointing.has(one.word));
    const isOfAux = aux !== -1 && isPlain && grammar.goesWith(words[aux]?.word ?? "", word);
    // "What the clerk took" has somebody else before the verb, as "what caused it" has not.
    const isAsked = isWho && aux === -1 && !between.slice(asker + 1).some((one) => grammar.begins.has(one.word));
    if (!isUsed && (isOfAux || isAsked)) {
      isUsed = true;
      // "Who has taken it" asks of whoever did, and "which office did you ask" of what was asked.
      const isOfWho =
        grammar.whoever.has(asking) && (isAsked || !words.slice(asker + 1, aux).some((one) => grammar.isAux(one.word)));
      if (isOfWho) done.push(spokenOf(text, words.slice(isAsked ? n : aux)));
      continue;
    }
    // Who or what stands right before the verb, and what stands before that: "the money", "the clerk".
    const start = words.slice(0, n).findLastIndex(isLead) + 1;
    const heads = words.slice(start, n).flatMap((one, at) => (grammar.begins.has(one.word) ? [start + at] : []));
    const [second, first] = [heads.at(-1) ?? start, heads.at(-2)];
    const rest = spokenOf(text, words.slice(second));
    const goesOn = words[n + 1] !== undefined && !grammar.places.has(words[n + 1]?.word ?? "");
    const forms: string[] = [];
    // "The signed copy": the verb stands before the thing it tells of, which was read as that.
    if (second === n - 1 && goesOn) forms.push(rest, spokenOf(text, words.slice(second, n + 2)));
    else {
      forms.push(`${spokenOf(text, words.slice(second, n))} ${grammar.wasDone} ${spokenOf(text, words.slice(n))}`);
      if (goesOn) forms.push(rest);
    }
    if (first !== undefined) forms.push(`${rest} ${spokenOf(text, words.slice(first, second))}`);
    found.push(forms);
  }
  return found;
}
