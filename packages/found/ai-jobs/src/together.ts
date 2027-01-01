// Which papers are put to an AI together, where another account is looked for in more than one message takes: such an account
// may need two of them, and two that name the same number or person are likeliest to belong together.

import { idsIn, namesIn } from "./names.ts";
import type { Piece } from "./parts.ts";

/** A name has two words at the least, and a number is one. */
const isName = (key: string): boolean => key.includes(" ");
const byLetters = (one: string, other: string): number => (one < other ? -1 : one > other ? 1 : 0);

/** Puts papers into parts that `fits` holds to their size. `papers` has the pieces of each, in the order handed in; `shared` are
 *  the texts that every part is shown, whose numbers and names join nothing.
 *
 *  A number or name that two papers or more have brings all of them together, with what they were together with, where that fits
 *  one part, and else none of them. The rarest goes first, then numbers before names, then what an earlier paper has. A paper
 *  that was cut is brought together with none. What is together then goes into the first part that has room. */
export function together(
  papers: readonly (readonly Piece[])[],
  shared: readonly string[],
  fits: (some: readonly Piece[]) => boolean,
): readonly (readonly Piece[])[] {
  const keysIn = (text: string): readonly string[] => [...idsIn(text), ...namesIn(text)];
  // Each between spaces, so that a name is also found within a longer one: "Works Board" in "Elm Works Board".
  const known = shared
    .flatMap(keysIn)
    .map((key) => ` ${key} `)
    .join("");
  const holders = new Map<string, { readonly key: string; readonly first: number; readonly all: Piece[] }>();
  for (const [first, [piece, ...others]] of papers.entries()) {
    if (piece === undefined || others.length > 0) continue;
    for (const key of keysIn(piece.document.text)) {
      const held = holders.get(key);
      if (held === undefined) holders.set(key, { key, first, all: [piece] });
      else held.all.push(piece);
    }
  }
  const joining = [...holders.values()]
    .filter(({ key, all }) => all.length > 1 && !known.includes(` ${key} `))
    .sort(
      (one, other) =>
        one.all.length - other.all.length ||
        Number(isName(one.key)) - Number(isName(other.key)) ||
        one.first - other.first ||
        byLetters(one.key, other.key),
    );

  const pieces = papers.flat();
  const groupOf = new Map<Piece, readonly Piece[]>(pieces.map((piece) => [piece, [piece]]));
  for (const { all } of joining) {
    const joined = [...new Set(all.map((piece) => groupOf.get(piece) ?? []))].flat();
    if (fits(joined)) for (const piece of joined) groupOf.set(piece, joined);
  }
  const parts: (readonly Piece[])[] = [];
  for (const group of new Set(pieces.map((piece) => groupOf.get(piece) ?? []))) {
    const at = parts.findIndex((part) => fits([...part, ...group]));
    if (at < 0) parts.push(group);
    else parts[at] = [...(parts[at] ?? []), ...group];
  }
  return parts;
}
