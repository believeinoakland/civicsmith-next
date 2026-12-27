// How much of one text lies in another, told without keeping a word of either: from the numbers of some of its runs of
// letters, sealed by a secret, since whoever could number a run themselves could test what the text says. Whoever has
// the secret too can test a guess, but only of a whole run: no two that are kept have a letter in common, and letters
// lie between them of which nothing is kept, so none is won by trying one letter after another.
// Two files of one text differ in page numbers, running heads, line breaks and what stands around it, and yet have most
// of their runs in common, which two texts written apart never have. Pure.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";

/** The letters and the numerals of the pieces of a text, in one form and one case, so that how a file breaks its lines,
 *  and which marks it writes, tell nothing. */
export const lettersOf = (pieces: Iterable<string>): readonly string[] =>
  [...pieces].map((one) =>
    one
      .normalize("NFKC")
      .replace(/[^\p{L}\p{M}\p{N}]/gu, "")
      .toLowerCase(),
  );

/** The characters of a text digested at once. */
const PIECE = 65_536;
/** The digest of a text by its letters, `null` for one that has none: piece by piece, each of one length wherever the
 *  file ends its own. */
export function digestOf(letters: readonly string[]): Sha256Hex | null {
  let [digest, said]: [Sha256Hex | null, string] = [null, ""];
  const take = (length: number) => {
    digest = sha256(`${digest ?? ""}${said.slice(0, length)}`);
    said = said.slice(length);
  };
  for (const one of letters) {
    said += one;
    while (said.length >= PIECE) take(PIECE);
  }
  if (said !== "") take(said.length);
  return digest;
}

/** How many characters a run has: few enough that most of a page's runs outlive a number or a head set in between, and
 *  enough that half of a text's runs stand in no text but one that has it. */
const RUN = 16;
const BASE = 0x01000193;

/** Gives a run its number, which can't be told without the secret it was made from. */
export type Seal = (run: number) => number;
/** The rounds of the block cipher Speck, of 64 bits a block and a key of 128: a digest a run would take too long. */
const ROUNDS = 27;
/** The seal of a secret: of a run's block enciphered, the half. */
export function sealOf(secret: Sha256Hex): Seal {
  const word = (at: number) => Number.parseInt(secret.slice(at * 8, at * 8 + 8), 16) | 0;
  let [key, x, y] = [word(0), 0, 0];
  const round = (by: number) => {
    x = (((x >>> 8) | (x << 24)) + y) ^ by;
    y = ((y << 3) | (y >>> 29)) ^ x;
  };
  const rest = [word(1), word(2), word(3)];
  const keys = new Int32Array(ROUNDS);
  for (let i = 0; i < ROUNDS; i++) {
    keys[i] = key;
    [x, y] = [rest[i % 3] ?? 0, key];
    round(i);
    [rest[i % 3], key] = [x, y];
  }
  return (run) => {
    [x, y] = [0, run];
    for (const by of keys) round(by);
    return x >>> 0;
  };
}

const [GONE, ALL] = [Array.from({ length: RUN }).reduce((n: number) => Math.imul(n, BASE), 1), 0xffffffff];

/** Gives the number of every run of a text with where it begins, each one character after the one before. */
function eachRun(letters: readonly string[], seal: Seal, take: (run: number, from: number) => void): void {
  const last = new Uint16Array(RUN);
  let [rolling, at] = [0, 0];
  for (const piece of letters)
    for (let i = 0; i < piece.length; i++, at++) {
      const [came, went] = [piece.charCodeAt(i) + 1, last[at % RUN] ?? 0];
      last[at % RUN] = came;
      rolling = (Math.imul(rolling, BASE) + came - Math.imul(went, GONE)) | 0;
      if (at >= RUN - 1) take(seal(rolling), at - RUN + 1);
    }
}

/** Some runs of a text by their numbers, which stand for all of it: of every one chosen (`chosenOf`), those up to
 *  `below`. A run's number is as good as drawn at random, so what share of them another text has tells what share it has
 *  of the text. */
export type Sample = { readonly runs: ReadonlySet<number>; readonly below: number };
/** How far apart two chosen runs begin at the least: one's letters, and half as many again of which nothing is kept. */
const APART = RUN + RUN / 2;
/** How far from a run kept of another document a new one begins at the least. Where two texts differ, a run kept of the
 *  one may not be found in the other and yet have letters in common with a new one there. The runs beside it are found,
 *  and begin less than twice `APART` from it, so that what keeps this far from them keeps clear of it. */
const CLEAR = 3 * APART - 1;
/** The runs kept already: of the text itself, or of another document's. */
export type Kept = ReadonlyMap<number, "here" | "elsewhere">;
/** Of a text of more letters than this only the runs with the lowest numbers are looked at, about so many. */
const LOOKED_AT = 1 << 20;

/** The runs chosen of a text, by their numbers alone, so that two files of one text have the same: the lowest, then the
 *  next that stands clear of it wherever either is found, and so on. A run of `kept` comes before any other, so that
 *  what is kept of several texts together has no letter twice either. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function chosenOf(letters: readonly string[], seal: Seal, kept: Kept = new Map()): Sample {
  const length = letters.reduce((sum, { length }) => sum + length, 0);
  const below = length <= LOOKED_AT ? ALL : Math.floor((ALL / length) * LOOKED_AT);
  // Each run with where it begins in one number, the run's in its higher half, so that they sort by that.
  const found = new BigUint64Array(Math.min(length, 2 * LOOKED_AT));
  const halves = new Uint32Array(found.buffer);
  let count = 0;
  eachRun(letters, seal, (run, from) => {
    if (count === found.length || (run > below && !kept.has(run))) return;
    [halves[2 * count], halves[2 * count + 1]] = [from, run];
    count++;
  });
  found.subarray(0, count).sort();
  const taken = new Uint8Array(length);
  const runs = new Set<number>();
  const choose = (isKept: boolean): void => {
    for (let first = 0, next = 0; first < count; first = next) {
      const run = halves[2 * first + 1] ?? 0;
      let isClear = true;
      for (next = first; next < count && halves[2 * next + 1] === run; next++)
        isClear &&= taken[halves[2 * next] ?? 0] === 0;
      if (kept.has(run) !== isKept || !(isKept || isClear)) continue;
      runs.add(run);
      const reach = kept.get(run) === "elsewhere" ? CLEAR : APART;
      for (let one = first; one < next; one++) {
        const from = halves[2 * one] ?? 0;
        taken.fill(1, Math.max(0, from - reach + 1), from + reach);
      }
    }
  };
  if (kept.size > 0) choose(true);
  choose(false);
  return { runs, below };
}

/** The most runs that stand for a text, and the fewest: a shorter text, of some 200 letters, is known by the digest of
 *  the whole alone. */
const [MOST, FEWEST] = [4096, 5];
const standing = ({ runs, below }: Sample): Sample => {
  const lowest = Uint32Array.from(runs)
    .sort()
    .filter((run) => run <= below)
    .subarray(0, MOST);
  return { runs: new Set(lowest), below: lowest.length < MOST ? below : (lowest.at(-1) ?? below) };
};
export const sampleOf = (letters: readonly string[], seal: Seal): Sample => standing(chosenOf(letters, seal));
/** Of the runs chosen of a whole document, what stands for a part of it; none where the part is too short. */
export function sampleIn(chosen: Sample, letters: readonly string[], seal: Seal): Sample {
  const { runs, below } = standing({ ...chosen, runs: runsIn(letters, seal, chosen.runs) });
  return { runs: runs.size < FEWEST ? new Set() : runs, below };
}
/** A sample as it is kept, in no order of the text's, and read back; `''` for one of no runs. */
export const written = ({ runs, below }: Sample): string =>
  runs.size === 0 ? "" : [below, ...Uint32Array.from(runs).sort()].map((run) => run.toString(36)).join(" ");
export function readBack(kept: string): Sample {
  const [below = ALL, ...runs] = kept === "" ? [] : kept.split(" ").map((run) => Number.parseInt(run, 36));
  return { runs: new Set(runs), below };
}

/** Of these runs, those that a text has. */
export function runsIn(letters: readonly string[], seal: Seal, among: ReadonlySet<number>): ReadonlySet<number> {
  const found = new Set<number>();
  if (among.size === 0) return found;
  eachRun(letters, seal, (run) => {
    if (among.has(run)) found.add(run);
  });
  return found;
}

/** Whether so many of a text's runs may be half of it or more. Those that stand for it never fall evenly, so it takes
 *  fewer than half, and the fewer there are the fewer: what is wrongly taken for half is held back, and no more. */
const isHalf = (shared: number, of: number): boolean => shared > 0 && shared >= 0.4 * of - 1;
/** Whether at least half of a norm's text lies in another, or half of that in it: `common` is each run of the norm's
 *  sample that the other has. What is free, by its runs, counts for neither: not in what they share, nor in what that
 *  is measured against. */
export function isLike(
  norm: Sample,
  other: Sample,
  common: ReadonlySet<number>,
  free: ReadonlySet<number> = new Set(),
): boolean {
  const count = (runs: ReadonlySet<number>, below: number) =>
    [...runs].filter((run) => run <= below && !free.has(run)).length;
  const shared = new Set([...norm.runs].filter((run) => common.has(run)));
  // Both are chosen as thickly, so that the runs of the norm's that the other has stand for as much of the other's.
  const below = Math.min(norm.below, other.below);
  return (
    isHalf(count(shared, norm.below), count(norm.runs, norm.below)) ||
    isHalf(count(shared, below), count(other.runs, below))
  );
}
/** How much of a text is nearly all of it: page numbers, running heads and a cover set around one took no more than a
 *  fourteenth of its runs in trials, and one with a fifth cut away never kept so many. */
const NEARLY = 0.9;
/** Whether nearly all of a norm's text lies in another: `false` where less than half of it does, and `null` between the
 *  two or where no run stands for it. `common` is each run of the norm's sample that the other has; what is free, by its
 *  runs, counts for neither. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isNearlyAll(
  { runs }: Sample,
  common: ReadonlySet<number>,
  free: ReadonlySet<number> = new Set(),
): boolean | null {
  if (runs.size === 0) return null;
  const all = [...runs].filter((run) => !free.has(run));
  const shared = all.filter((run) => common.has(run)).length;
  if (all.length === 0) return false;
  return shared >= NEARLY * all.length ? true : isHalf(shared, all.length) ? null : false;
}
