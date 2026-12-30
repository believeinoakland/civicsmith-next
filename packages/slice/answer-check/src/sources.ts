// The sentences by which another may be borne out, each with who says it and how; found by the words in them, so that of
// a document of any length only the few that could say a thing are read closely.

import { type Cell, type ReadCell, readCells } from "./cells.ts";
import { asWritten, plainly, type Stretch, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";
import { type Parsed, parsed } from "./parsed.ts";

export type Source = {
  /** Who says it: a document; a thing the record holds; or the member. */
  readonly by: "document" | "record" | "member";
  /** The record holds it as asked or supposed. */
  readonly supposed: boolean;
  /** It may state a cause: a source does, or a finding that is concluded. */
  readonly states: boolean;
  readonly text: string;
  /** Where its sentence stands in what was read. */
  readonly at: Stretch;
  /** What of the sentence was quoted, where not all of it was: only its words count, but what turns them counts too. */
  readonly inside: { readonly from: number; readonly to: number } | null;
  /** What stands about it and may take it back, without which nobody may be told it: until then it is `supposed`. */
  readonly unless: readonly Beside[];
};
/** Words beside a sentence or a field, and whether they are told only right after it. */
export type Beside = { readonly words: string; readonly follows: boolean };
/** The words of a text one after another, by which it is told that one text goes on with another's. */
export const running = (text: string): string =>
  ` ${wordsOf(plainly(text))
    .map(({ word }) => word)
    .join(" ")} `;

export class Sources {
  readonly all: readonly Source[];
  readonly #cells: readonly Cell[];
  #read: readonly ReadCell[] | null = null;
  readonly #parsed = new Map<Source, Parsed>();
  /** Where each word stands, by its stem: the numbers of the sentences, each higher than the one before. */
  #places: ReadonlyMap<string, readonly number[]> | null = null;

  constructor(all: readonly Source[], cells: readonly Cell[] = []) {
    // What a source says twice it says no more truly.
    const once = new Map<string, Source>();
    for (const one of all) {
      const key = `${one.by} ${one.supposed} ${one.states} ${one.inside?.from} ${one.inside?.to} ${one.unless.map(({ words }) => words)} ${asWritten(one.at.of, one.at.from, one.at.to)}`;
      if (!once.has(key)) once.set(key, one);
    }
    this.all = [...once.values()];
    this.#cells = cells;
  }

  /** The fields that its things have. */
  cells(lists: WordLists): readonly ReadCell[] {
    this.#read ??= readCells(
      this.#cells.filter(({ unless }) => unless.length === 0),
      lists,
    );
    return this.#read;
  }

  /** Takes a text and where a sentence of it stands, and returns these with what that text tells along taken for told. */
  toldWith(text: string, from: number, to: number): Sources {
    const waits = ({ unless }: { readonly unless: readonly Beside[] }): boolean => unless.length > 0;
    if (!this.all.some(waits) && !this.#cells.some(waits)) return this;
    const [all, own, after] = [running(text), running(text.slice(from)), running(text.slice(to))];
    const isTold = (one: Beside, its = ""): boolean =>
      one.follows
        ? after.startsWith(running(one.words)) || own.includes(running(`${its} ${one.words}`))
        : all.includes(running(one.words));
    return new Sources(
      this.all.map((one) =>
        waits(one) && one.unless.every((beside) => isTold(beside, one.text))
          ? { ...one, supposed: false, unless: [] }
          : one,
      ),
      this.#cells.map((cell) => ({ ...cell, unless: cell.unless.filter((beside) => !isTold(beside)) })),
    );
  }

  /** Takes stems, and returns the sentences that hold every one of them. */
  holding(stems: readonly string[], lists: WordLists): readonly Source[] {
    if (stems.length === 0) return this.all;
    if (this.#places === null) {
      const places = new Map<string, number[]>();
      // A word of a long text comes again and again.
      const stems = new Map<string, string>();
      for (const [n, source] of this.all.entries()) {
        for (const { word } of wordsOf(plainly(source.text))) {
          const stem = stems.get(word) ?? lists.grammar.stem(word);
          stems.set(word, stem);
          const at = places.get(stem);
          if (at === undefined) places.set(stem, [n]);
          else if (at.at(-1) !== n) at.push(n);
        }
      }
      this.#places = places;
    }
    const known = this.#places;
    const [least = [], ...others] = [...new Set(stems)]
      .map((stem) => known.get(stem) ?? [])
      .sort((a, b) => a.length - b.length);
    const next = others.map(() => 0);
    const all = least.filter((n) =>
      others.every((at, k) => {
        let from = next[k] ?? 0;
        // Steps that double, and then the half between, so that a long list costs little beside a short one.
        let step = 1;
        while ((at[from + step] ?? n) < n) step *= 2;
        let to = Math.min(from + step, at.length);
        while (from < to) {
          const half = (from + to) >> 1;
          if ((at[half] ?? n) < n) from = half + 1;
          else to = half;
        }
        next[k] = from;
        return at[from] === n;
      }),
    );
    return all.flatMap((n) => this.all[n] ?? []);
  }

  parsed(source: Source, lists: WordLists): Parsed {
    const known = this.#parsed.get(source) ?? parsed(source.text, lists, source.inside);
    this.#parsed.set(source, known);
    return known;
  }
}
