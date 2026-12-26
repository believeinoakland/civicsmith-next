// The sentences by which another may be borne out, each with who says it and how; found by the words in them, so that of
// a document of any length only the few that could say a thing are read closely.

import { plainly, wordsOf } from "./form.ts";
import type { WordLists } from "./lists/index.ts";
import { type Parsed, parsed } from "./parsed.ts";

export type Source = {
  /** Who says it: a document; a thing the record holds; a label in one, which says no sentence and is read with the
   *  names of the fields it stands among; or the member. */
  readonly by: "document" | "record" | "label" | "member";
  /** The record holds it as asked or supposed. */
  readonly supposed: boolean;
  /** It may state a cause: a source does, or a finding that is concluded. */
  readonly states: boolean;
  readonly text: string;
  /** What of the sentence was quoted, where not all of it was: only its words count, but what turns them counts too. */
  readonly inside: { readonly from: number; readonly to: number } | null;
};

export class Sources {
  readonly all: readonly Source[];
  readonly #names: string;
  #named: ReadonlySet<string> | null = null;
  readonly #parsed = new Map<Source, Parsed>();
  /** Where each word stands, by its stem: the numbers of the sentences, each higher than the one before. */
  #places: ReadonlyMap<string, readonly number[]> | null = null;

  constructor(all: readonly Source[], names = "") {
    // What a source says twice it says no more truly.
    const once = new Map<string, Source>();
    for (const one of all) {
      const key = `${one.by} ${one.supposed} ${one.states} ${one.inside?.from} ${one.inside?.to} ${one.text}`;
      if (!once.has(key)) once.set(key, one);
    }
    this.all = [...once.values()];
    this.#names = names;
  }

  /** The names of the fields that its things have, by their stems. */
  named(lists: WordLists): ReadonlySet<string> {
    this.#named ??= new Set(wordsOf(plainly(this.#names)).map(({ word }) => lists.grammar.stem(word)));
    return this.#named;
  }

  /** Takes stems, and returns the sentences that hold every one of them. */
  holding(stems: readonly string[], lists: WordLists): readonly Source[] {
    if (stems.length === 0) return this.all;
    if (this.#places === null) {
      const places = new Map<string, number[]>();
      for (const [n, source] of this.all.entries()) {
        for (const { word } of wordsOf(plainly(source.text))) {
          const stem = lists.grammar.stem(word);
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
