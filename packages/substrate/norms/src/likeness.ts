// How much of one text lies in another, told without keeping a word of either: from the numbers of its runs of letters.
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
const [GONE, ALL] = [Array.from({ length: RUN }).reduce((n: number) => Math.imul(n, BASE), 1), 0xffffffff];

/** Gives the number of every run of a text, in order, each begun one character after the one before. */
function eachRun(letters: readonly string[], take: (run: number) => void): void {
  const last = new Uint16Array(RUN);
  let [rolling, at] = [0, 0];
  for (const piece of letters)
    for (let i = 0; i < piece.length; i++, at++) {
      const [came, went] = [piece.charCodeAt(i) + 1, last[at % RUN] ?? 0];
      last[at % RUN] = came;
      rolling = (Math.imul(rolling, BASE) + came - Math.imul(went, GONE)) | 0;
      if (at < RUN - 1) continue;
      let run = Math.imul(rolling ^ (rolling >>> 16), 0x85ebca6b);
      run = Math.imul(run ^ (run >>> 13), 0xc2b2ae35);
      take((run ^ (run >>> 16)) >>> 0);
    }
}

/** The runs of a text by their numbers, each once: all of them, or, of a long text, the lowest, up to `below`. A run's
 *  number is as good as drawn at random, so that these stand for all. */
export type Sample = { readonly runs: ReadonlySet<number>; readonly below: number };
/** The most runs that stand for a text. */
const MOST = 4096;
const sampled = (runs: ReadonlySet<number>): Sample => {
  if (runs.size < MOST) return { runs, below: ALL };
  const lowest = Uint32Array.from(runs).sort().subarray(0, MOST);
  return { runs: new Set(lowest), below: lowest.at(-1) ?? ALL };
};
export function sampleOf(letters: readonly string[]): Sample {
  let [runs, below] = [new Set<number>(), ALL];
  eachRun(letters, (run) => {
    if (run > below) return;
    runs.add(run);
    if (runs.size === 2 * MOST) ({ runs, below } = sampled(runs) as { runs: Set<number>; below: number });
  });
  return sampled(runs);
}
/** A sample as it is kept, and read back. */
export const written = ({ runs }: Sample): string => [...runs].map((run) => run.toString(36)).join(" ");
export const readBack = (kept: string): Sample =>
  sampled(new Set(kept === "" ? [] : kept.split(" ").map((run) => Number.parseInt(run, 36))));

/** Of these runs, those that a text has. */
export function runsIn(letters: readonly string[], among: ReadonlySet<number>): ReadonlySet<number> {
  const found = new Set<number>();
  eachRun(letters, (run) => {
    if (among.has(run)) found.add(run);
  });
  return found;
}

/** Whether at least half of the one text lies in the other, or half of that in it: `common` is each run of the first's
 *  sample that the other has. */
export function isLike(one: Sample, other: Sample, common: ReadonlySet<number>): boolean {
  const shared = [...one.runs].filter((run) => common.has(run));
  if (one.runs.size === 0 || shared.length === 0) return false;
  if (shared.length * 2 >= one.runs.size) return true;
  const below = Math.min(one.below, other.below);
  const both = [...other.runs].filter((run) => run <= below);
  return both.filter((run) => common.has(run) && one.runs.has(run)).length * 2 >= both.length && both.length > 0;
}
