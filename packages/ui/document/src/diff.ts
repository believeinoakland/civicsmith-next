// Which words of two texts differ, so that two copies can be read beside each other. It says where the words differ and
// nothing of what that means: what changed between two copies is `compareCaptures`' to say.

import type { Stretch } from "@civicsmith/ui-shell";

/** The most words by which two texts are told apart word for word; beyond it they are too different for marks to help. */
const MOST_EDITS = 400;

/** The words of a text and the marks between them, each with the space before it, so that joined they are the text. */
const wordsOf = (text: string): readonly string[] => text.match(/\s*(?:[\p{L}\p{N}]+|\S)|\s+$/gu) ?? [];

/** A shortest set of words taken out and put in (Myers' greedy method): for each number of edits, how far each diagonal
 *  reached, from which the way back is read. */
function edits(before: readonly string[], after: readonly string[]): readonly ("same" | "removed" | "added")[] | null {
  const same = (x: number, y: number): boolean => before[x]?.trim() === after[y]?.trim();
  const reached: Map<number, number>[] = [];
  let far = new Map<number, number>([[1, 0]]);
  const down = (from: ReadonlyMap<number, number>, k: number, d: number): boolean =>
    k === -d || (k !== d && (from.get(k - 1) ?? -1) < (from.get(k + 1) ?? -1));
  for (let d = 0; d <= MOST_EDITS; d += 1) {
    reached.push(far);
    const next = new Map(far);
    for (let k = -d; k <= d; k += 2) {
      let x = down(far, k, d) ? (far.get(k + 1) ?? 0) : (far.get(k - 1) ?? 0) + 1;
      while (x < before.length && x - k < after.length && same(x, x - k)) x += 1;
      next.set(k, x);
      if (x >= before.length && x - k >= after.length) return wayBack(reached, before.length, after.length, down);
    }
    far = next;
  }
  return null;
}

function wayBack(
  reached: readonly ReadonlyMap<number, number>[],
  before: number,
  after: number,
  down: (from: ReadonlyMap<number, number>, k: number, d: number) => boolean,
): readonly ("same" | "removed" | "added")[] {
  const steps: ("same" | "removed" | "added")[] = [];
  let [x, y] = [before, after];
  for (let d = reached.length - 1; d >= 0; d -= 1) {
    const from = reached[d] as ReadonlyMap<number, number>;
    const k = x - y;
    const added = down(from, k, d);
    const beforeK = added ? k + 1 : k - 1;
    const beforeX = d === 0 ? 0 : (from.get(beforeK) ?? 0);
    const start = d === 0 ? 0 : added ? beforeX : beforeX + 1;
    for (; x > start; x -= 1, y -= 1) steps.push("same");
    if (d === 0) break;
    steps.push(added ? "added" : "removed");
    [x, y] = [beforeX, beforeX - beforeK];
  }
  return steps.reverse();
}

/** One side's words, those marked that the other lacks, in paragraphs. */
function paragraphs(words: readonly string[], marked: readonly boolean[], is: "added" | "removed") {
  const all: Stretch[][] = [[]];
  words.forEach((word, at) => {
    const differs = marked[at] === true;
    for (const [index, line] of word.split(/\n{2,}/).entries()) {
      if (index > 0 && (all.at(-1) as Stretch[]).length > 0) all.push([]);
      if (line === "") continue;
      const last = all.at(-1) as Stretch[];
      const before = last.at(-1);
      if (before !== undefined && (before.is !== undefined) === differs)
        last[last.length - 1] = { ...before, text: before.text + line };
      else last.push({ text: line, ...(differs && { is }) });
    }
  });
  return all.filter((one) => one.length > 0);
}

/** Two texts as they are to be read beside each other, the earlier first: each in paragraphs, what the other lacks
 *  marked. `cut` says that either goes on beyond what is given, so that what differs at the very end is not marked, as it
 *  may only be further on in the other. `told` is whether anything is marked at all: not where the two are too different
 *  for marks to help. */
export function toldApart(
  earlier: string,
  later: string,
  cut: boolean,
): { readonly earlier: readonly Stretch[][]; readonly later: readonly Stretch[][]; readonly told: boolean } {
  const [before, after] = [wordsOf(earlier), wordsOf(later)];
  const steps = edits(before, after);
  const marks = { removed: [] as boolean[], added: [] as boolean[] };
  const lastSame = steps?.lastIndexOf("same") ?? -1;
  steps?.forEach((step, at) => {
    const counts = !cut || at < lastSame;
    if (step !== "added") marks.removed.push(step === "removed" && counts);
    if (step !== "removed") marks.added.push(step === "added" && counts);
  });
  return {
    earlier: paragraphs(before, marks.removed, "removed"),
    later: paragraphs(after, marks.added, "added"),
    told: steps !== null,
  };
}
