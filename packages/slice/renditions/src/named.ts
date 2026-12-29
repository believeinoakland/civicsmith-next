// The names of the people a document lists, looked for in its other texts: whole words in any order, with no more than a
// blank, a sign or an initial between them.
import type { Stretch } from "@civicsmith/found-redaction";

type Word = Stretch & { readonly is: string; readonly isInitial: boolean };

/** What may part two words of one name, or two parts of one number. */
const BETWEEN = /^[\s.,'’()/#\-\u2010-\u2015]*$/u;
/** The most words of a name; what has more is a sentence. */
const MOST = 8;
/** The fewest digits of a number that is told from chance by itself. */
const DIGITS = /(?:\d.*){5}/;

const plain = (word: string): string =>
  word
    .normalize("NFKD")
    .replace(/[\p{M}'’]/gu, "")
    .toLowerCase();
function wordsOf(text: string): readonly Word[] {
  return [...text.matchAll(/[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}]|['’](?=\p{L}))*/gu)].map(({ 0: word, index }) => ({
    from: index,
    to: index + word.length,
    is: plain(word),
    isInitial: /^\p{L}\p{M}*$/u.test(word),
  }));
}
const keyOf = (words: readonly string[]): string => [...words].sort().join(" ");

/** The words of a name by which it is looked for, without its initials unless it has nothing else. */
function soughtIn(name: string): readonly string[] {
  const words = wordsOf(name);
  const whole = words.filter(({ isInitial }) => !isInitial);
  return (whole.length > 0 ? whole : words).map(({ is }) => is);
}

/** Whether words tell of one person or thing by themselves: two or more, or a number of enough digits. */
const isEnough = (words: readonly string[]): boolean =>
  words.length > 1 ? words.length <= MOST : DIGITS.test(words[0] ?? "");

/** Names, each by the words it is made of. */
export class Names {
  readonly #keys = new Set<string>();
  readonly #sizes = new Set<number>();

  /** Adds a name whose words are looked for together, one word alone among them. */
  add(name: string): void {
    this.#hold(soughtIn(name));
  }
  #hold(words: readonly string[]): void {
    if (words.length === 0) return;
    this.#keys.add(keyOf(words));
    this.#sizes.add(words.length);
  }
  /** Adds what one cell says, whole and each part of it that a sign or a line's end sets off, but no word that stands
   *  alone. */
  addCell(cell: string, conjunction: RegExp): void {
    const parts = cell.split(/[\n;|&]|\s\/\s/u).flatMap((part) => part.split(conjunction));
    for (const part of [cell, ...parts, ...parts.flatMap((one) => one.split("/"))]) {
      const words = soughtIn(part);
      if (isEnough(words)) this.#hold(words);
    }
  }
  /** Adds a name whose words stand in several cells of a row beside each other. */
  addAcross(cells: readonly string[]): void {
    const short = cells.map((cell) => {
      const words = soughtIn(cell);
      return words.length > 2 || words.some((one) => /\p{N}/u.test(one)) ? [] : words;
    });
    for (const [n, first] of short.entries()) {
      const [second = [], third = []] = short.slice(n + 1);
      for (const some of [
        [first, second],
        [first, third],
        [first, second, third],
      ])
        if (some.every((one) => one.length > 0)) this.#hold(some.flat());
    }
  }

  get isEmpty(): boolean {
    return this.#keys.size === 0;
  }

  /** Where one of them stands in a text, each stretch once, the longest first where two begin alike; with an initial that
   *  stands beside it. */
  in(text: string): readonly Stretch[] {
    if (this.#keys.size === 0) return [];
    const words = wordsOf(text);
    const sizes = [...this.#sizes].sort((a, b) => b - a);
    const found: Stretch[] = [];
    for (let i = 0; i < words.length; i++) {
      const first = words[i] as Word;
      if (first.isInitial && !this.#keys.has(first.is)) continue;
      const run: Word[] = [];
      const some: Word[] = [];
      for (let j = i; j < words.length && some.length < (sizes[0] ?? 0); j++) {
        const one = words[j] as Word;
        const before = run.at(-1);
        if (before !== undefined && !BETWEEN.test(text.slice(before.to, one.from))) break;
        run.push(one);
        if (!one.isInitial || (some.length === 0 && this.#keys.has(one.is))) some.push(one);
        else if (run.length - some.length > MOST) break;
      }
      const size = sizes.find((n) => n <= some.length && this.#keys.has(keyOf(some.slice(0, n).map(({ is }) => is))));
      const last = size === undefined ? undefined : some[size - 1];
      if (last === undefined) continue;
      const before = /\p{Lu}\.\s*$/u.exec(text.slice(Math.max(0, first.from - 4), first.from))?.[0].length ?? 0;
      const after =
        /^[\s,]{1,3}\p{Lu}(?:\.|(?=\s*(?:$|[,;)])))/u.exec(text.slice(last.to, last.to + 8))?.[0].length ?? 0;
      found.push({ from: first.from - before, to: last.to + after });
      i = words.indexOf(last, i);
    }
    return found;
  }
}

/** Names that a member gave, of which it is told which stand in no text. */
export class Given {
  /** Those not met yet, by the first word of each. */
  readonly #left = new Map<string, { readonly index: number; readonly name: Names }[]>();
  constructor(all: readonly string[]) {
    for (const [index, one] of all.entries()) {
      const name = new Names();
      name.add(one);
      const [first = ""] = soughtIn(one);
      this.#left.set(first, [...(this.#left.get(first) ?? []), { index, name }]);
    }
  }
  meet(text: string): void {
    if (this.#left.size === 0) return;
    for (const { is } of wordsOf(text)) {
      const some = this.#left.get(is);
      const left = some?.filter(({ name }) => name.in(text).length === 0) ?? [];
      if (left.length > 0) this.#left.set(is, left);
      else this.#left.delete(is);
    }
  }
  /** The first that was met nowhere, by its index; `null` for none. */
  get unmet(): number | null {
    const all = [...this.#left.values()].flat().map(({ index }) => index);
    return all.length === 0 ? null : Math.min(...all);
  }
}

/** Single words of names, which are told where they stand and not covered. */
export class Singles {
  readonly #words = new Set<string>();
  /** Takes the words of what tells who somebody is; one with a digit among them is no name. */
  add(cell: string): void {
    if (/\p{N}/u.test(cell)) return;
    for (const { is, isInitial } of wordsOf(cell)) if (!isInitial) this.#words.add(is);
  }
  /** Those that stand in a text as a name is written, by a capital where the letters have them. */
  in(text: string): readonly Stretch[] {
    if (this.#words.size === 0) return [];
    return wordsOf(text).filter(({ from, is }) => this.#words.has(is) && !/^\p{Ll}/u.test(text.slice(from, from + 2)));
  }
}
