// A sentence taken apart as far as it takes to tell whether another says the same: its words in the order of who does
// what to whom, what it denies, and what it allows, demands or leaves open.

import { type Numbered, numbersIn } from "./figures.ts";
import { plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";

/** A word that says something, that denies, or a figure or date, at its place in the order of the sentence. */
export type Token = {
  readonly is: "word" | "denies" | "number";
  readonly stem: string;
  readonly word: string;
  readonly number: Numbered | null;
  /** It has what follows for its own: "the mayor's aide". */
  readonly owns: boolean;
  /** It stands after "of", and says whose or what kind the word before that is: nothing is said of it alone. */
  readonly under: boolean;
  /** Words with nothing between them have one number here, and `ends` is the last of them. */
  readonly run: number;
  readonly ends: boolean;
  /** Which part of the sentence it is in, of those that say something each for itself. */
  readonly clause: number;
  readonly inside: boolean;
};
export type Parsed = {
  readonly tokens: readonly Token[];
  /** What is allowed, demanded or foretold, by clause. */
  readonly modals: readonly { readonly clause: number; readonly as: string }[];
  /** What keeps the whole of it from being said outright: a condition, who says it, that it was only tried. */
  readonly turns: ReadonlySet<string>;
};

type Item = {
  readonly at: "token" | "be" | "by" | "of" | "place" | "joint";
  readonly token: Token | null;
};

/** "The price of the contract" as "the contract's price", where nothing but the end or a word that is no verb of its own
 *  follows, so that it is plain how far the name goes. */
function turnedRound(items: readonly Item[]): Item[] {
  const own: Item[] = [];
  for (let n = 0; n < items.length; n++) {
    const item = items[n] as Item;
    const head = own.at(-1);
    let to = n + 1;
    while (items[to]?.token?.is === "word" && items[to]?.token?.run === items[n + 1]?.token?.run) to += 1;
    const held = items.slice(n + 1, to);
    const last = held.at(-1)?.token;
    const follows = items[to];
    if (item.at !== "of" || head?.token?.is !== "word" || !last || (follows !== undefined && follows.at === "token")) {
      own.push(item);
      continue;
    }
    own.splice(-1, 1, ...held.slice(0, -1), { at: "token", token: { ...last, owns: true, under: false } }, head);
    n = to - 1;
  }
  return own;
}

/** Puts a clause in the order of one who does, what is done, and to what: "the site was flooded by rain" and "rain
 *  flooded the site" are one. */
function ordered(items: readonly Item[], participle: (word: string) => boolean): Item[] {
  const own = items;
  const be = own.findIndex(({ at }, n) => {
    if (at !== "be") return false;
    const next = own.slice(n + 1).find((one) => one.token !== null && one.token.is !== "denies");
    return next?.token?.is === "word" && participle(next.token.word);
  });
  // A question puts it first: "was the grant spent".
  const asked = be === -1 && own[0]?.at === "be";
  const done = asked ? own.findLastIndex(({ token }) => token?.is === "word" && participle(token.word)) : -1;
  if (done !== -1)
    return [own[done] as Item, ...own.slice(1, done), ...own.slice(done + 1)].filter(({ token }) => token !== null);
  if (be === -1) return own.filter(({ token }) => token !== null);
  const verb = own.findIndex(({ token }, n) => n > be && token?.is === "word");
  const by = own.findIndex(({ at }, n) => n > verb && at === "by");
  let to = by === -1 ? own.length : by + 1;
  while (by !== -1 && to < own.length && own[to]?.at !== "place") to += 1;
  const doer = by === -1 || own[by + 1]?.token?.is === "number" ? [] : own.slice(by + 1, to);
  const rest = doer.length > 0 ? [...own.slice(verb + 1, by), ...own.slice(to)] : own.slice(verb + 1);
  return [...doer, ...own.slice(be + 1, verb + 1), ...own.slice(0, be), ...rest].filter(({ token }) => token !== null);
}

/** Takes a sentence in the one form, what of it counts, all where `null`, and whether "the price of the contract" is to
 *  be read as "the contract's price". */
export function parsed(
  text: string,
  lists: WordLists,
  inside: { readonly from: number; readonly to: number } | null = null,
  round = false,
): Parsed {
  const { grammar, joining } = lists;
  const low = plainly(text);
  const numbers = numbersIn(text);
  const modals: { clause: number; as: string }[] = [];
  const turns = new Set<string>();
  const segments: Item[][] = [[]];
  let clause = 0;
  let run = 0;
  let last = 0;
  let beside = false;
  /** An "of" was read, and the run of words that follows one. */
  let after = false;
  let ofRun = -1;
  let counted = -1;
  const add = (item: Item): void => {
    segments.at(-1)?.push(item);
  };
  const cut = (): void => {
    beside = false;
    if ((segments.at(-1)?.length ?? 0) > 0) segments.push([]);
  };
  /** Whether the first of the segments, up to a comma, only says when or where. */
  let opening: number | null = null;
  if (/\?["')\s]*$/u.test(low)) turns.add("asks");

  const all = wordsOf(low);
  for (const [n, { word, from, to }] of all.entries()) {
    const between = low.slice(last, from);
    last = to;
    if (/[,:()|]| - /u.test(between)) {
      const next = all[n + 1]?.word ?? "";
      if (/:/u.test(between) || (grammar.adds.has(word) && grammar.begins.has(next))) clause += 1;
      const first = segments[0]?.[0];
      if (segments.length === 1 && first?.at === "place") opening = 1;
      cut();
    } else if (!/^[\s"'\uE000]*$/u.test(between)) beside = false;

    const number = numbers.findIndex((one) => one.from <= from && one.to > from);
    const at = { clause, inside: inside === null || (from >= inside.from && to <= inside.to) };
    if (number !== -1) {
      const of = numbers[number] as Numbered;
      // "Contract 2019-044" names a contract as well.
      const label = of.is === "name" && /^\p{L}+$/u.test(word) && from === of.from;
      if (!label) {
        if (counted !== number) {
          const token = {
            is: "number",
            stem: of.keys[0] ?? "",
            word,
            number: of,
            owns: false,
            under: false,
            run: ++run,
          } as const;
          add({ at: "token", token: { ...token, ends: true, ...at } });
        }
        counted = number;
        beside = false;
        continue;
      }
    }

    const denied = grammar.denies.has(word) || (word.endsWith("n't") && word.length > 3);
    if (denied) {
      // "Wasn't approved" is "was not approved".
      if (grammar.be.has(word)) add({ at: "be", token: null });
      const modal = grammar.modals.get(word.replace(/n't$/u, "").replace(/^cannot$/u, "can"));
      if (modal !== undefined) modals.push({ clause, as: modal === "must" && /^need/u.test(word) ? "need" : modal });
      add({
        at: "token",
        token: {
          is: "denies",
          stem: "not",
          word,
          number: null,
          owns: false,
          under: false,
          run: ++run,
          ends: true,
          ...at,
        },
      });
      beside = false;
      continue;
    }
    const modal = grammar.modals.get(word);
    if (modal !== undefined) {
      // What isn't required may still be done, and what must not be done may not.
      const denies = segments.at(-1)?.at(-1)?.token?.is === "denies";
      const free = grammar.demands.has(word) && (denies || grammar.denies.has(all[n + 1]?.word ?? ""));
      modals.push({ clause, as: free ? "need" : modal });
      beside = false;
      continue;
    }
    // "All but Smith voted": what follows and begins no statement is left out of the rest.
    const leaves = grammar.adds.has(word) && grammar.excepts.has(word) && !grammar.begins.has(all[n + 1]?.word ?? "");
    const turn = leaves ? "pending" : grammar.turns.get(word);
    if (turn !== undefined) turns.add(turn);

    const joint = grammar.joints.has(word);
    if (joint) cut();
    if (grammar.be.has(word)) add({ at: "be", token: null });
    else if (grammar.by.has(word)) add({ at: "by", token: null });
    else if (grammar.of.has(word)) {
      add({ at: "of", token: null });
      after = true;
    } else if (grammar.places.has(word)) add({ at: "place", token: null });
    if (
      (joining.has(word) && !grammar.telling.has(word) && !grammar.persons.has(word)) ||
      (turn !== undefined && joint)
    ) {
      beside = false;
      continue;
    }
    if (!beside) run += 1;
    if (after) ofRun = run;
    after = false;
    const owns = low.slice(from, to).endsWith("'s") || low[to] === "'";
    add({
      at: "token",
      token: {
        is: "word",
        stem: grammar.stem(word),
        word,
        number: null,
        owns,
        under: ofRun === run,
        run,
        ends: false,
        ...at,
      },
    });
    beside = !grammar.places.has(word) && !grammar.persons.has(word) && !word.endsWith("ly");
    if (turn === "said") cut();
  }
  if (opening !== null) {
    // What only says when or where goes last, whichever end it stands at.
    const [first = []] = segments.splice(0, 1);
    segments.push(first);
  }
  const tokens = segments
    .flatMap((items) => ordered(round ? turnedRound(items) : items, grammar.participle))
    .flatMap(({ token }) => (token === null ? [] : [token]));
  const ends = new Map<number, Token>();
  for (const items of segments) for (const { token } of items) if (token !== null) ends.set(token.run, token);
  // Which word ends its run was decided by how they stood, before any was moved.
  const lastOf = new Set([...ends.values()].map((token) => `${token.run} ${token.word}`));
  return {
    tokens: tokens.map((token) =>
      token.is === "word" && lastOf.has(`${token.run} ${token.word}`) ? { ...token, ends: true } : token,
    ),
    modals,
    turns,
  };
}
