// A matter made into jobs: the sizes of a part, how things are put into parts, and what came of each. What fits one message is one
// job, and only what doesn't is cut (item 1344).

import { type Finding, inLine, type Job, type JsonValue } from "@civicsmith/found-ai-exchange";
import type { Came, Made, Part, Quote } from "../contract.ts";
import { aiWords, faultOf, faultsOf } from "./found.ts";
import { beyond, handedIn, numbered, type Paper, type Read } from "./laid.ts";
import { isAfterEmptyLine, isHeading, type Unnumbered } from "./sentences.ts";

/** The most of a matter that one message takes whole, beside the documents and characters that `laidOut` holds it to. Some of it is
 *  more than was ever tried. */
export const AT_ONCE = { points: 20, sentences: 120 } as const;
/** The most of a part, where a matter is cut: the sizes that were tried, but for the sentences of an edition. */
export const OF_A_PART = { documents: 28, text: 64_000, points: 8, sentences: 120 } as const;
/** The most characters of a matter in parts, so that nothing larger is read at all. */
export const TEXT_IN_PARTS = 40 * OF_A_PART.text;

/** Puts things into parts in their order: each goes into the part at hand while that is still one that `fits`, else a new one is
 *  begun, and none goes back into an earlier one. A thing that doesn't fit by itself has a part of its own: whether there is one,
 *  the caller asks first. */
export function inParts<One>(
  all: readonly One[],
  fits: (some: readonly One[]) => boolean,
): readonly (readonly One[])[] {
  const parts: (readonly One[])[] = [];
  for (const one of all) {
    const last = parts.at(-1);
    const more = [...(last ?? []), one];
    if (last !== undefined && fits(more)) parts[parts.length - 1] = more;
    else parts.push([one]);
  }
  return parts;
}

/** Whether one message takes papers, by the limits that a whole matter has. `beside` is every other text shown with them, and
 *  `addedTo` says how many characters the program adds to them. */
export function fitsOne(
  reads: readonly Read[],
  beside: readonly string[],
  addedTo: (papers: readonly Paper[]) => number,
): boolean {
  const documents = reads.map(({ document }) => document);
  if (beyond("documents", documents.length) !== null || beyond("text", handedIn(documents, beside)) !== null)
    return false;
  const { papers, length } = numbered(reads, beside);
  return beyond("text", length + addedTo(papers)) === null;
}

/** A paper, or a piece of one, and how many characters it takes in a part: its title, its sentences with the longest numbers
 *  that they can get there, and what the program adds. */
export type Piece = Read & { readonly size: number };
/** The number of a part's last document, which is the longest. */
const LAST = `P${OF_A_PART.documents}`;
/** Where a piece ends that has room for the sentences from `from` to before `to`. In their second half, or where it is full: before
 *  the last that is a heading; with none, before the last that follows an empty line; with none, where it is full. Not behind a
 *  sentence that leads to the next by a colon, nor within one that was cut, as long as there is another place. */
function endOf(text: string, sentences: readonly Unnumbered[], from: number, to: number): number {
  const places: { readonly at: number; readonly next: Unnumbered }[] = [];
  for (let at = to; at >= from + Math.ceil((to - from) / 2); at--) {
    const [last, next] = [sentences[at - 1], sentences[at]];
    if (last === undefined || next === undefined) continue;
    if (!last.line.endsWith(":") && last.whole.from !== next.whole.from) places.push({ at, next });
  }
  const best =
    places.find(({ next }) => isHeading(text, next)) ??
    places.find(({ next }) => isAfterEmptyLine(text, next)) ??
    places[0];
  return best?.at ?? to;
}
/** A paper whole, where a part has `room` for it, and else cut into pieces, each of the paper's own sentences. `added` has the
 *  characters that the program adds to each piece, and to a sentence by the number that it may get. One sentence stands in a
 *  piece even where there is no room for it: whoever cuts looks at the sizes. A paper without words has no piece. */
export function piecesOf(
  { document, sentences }: Read,
  room: number,
  added: { readonly toPiece: number; readonly toSentence?: (one: Unnumbered, at: string) => number },
): readonly Piece[] {
  const pieces: Piece[] = [];
  for (let from = 0; from < sentences.length; ) {
    // The size with none of the sentences, with the first, with the first two, and so on.
    const sizes = [inLine(document.title).length + added.toPiece];
    for (let place = from; place < sentences.length; place++) {
      const one = sentences[place];
      if (one === undefined) break;
      const at = `${LAST}.${sizes.length}`;
      const size = (sizes.at(-1) ?? 0) + at.length + one.line.length + (added.toSentence?.(one, at) ?? 0);
      if (sizes.length > 1 && size > room) break;
      sizes.push(size);
    }
    const full = from + sizes.length - 1;
    const to = full === sentences.length ? full : endOf(document.text, sentences, from, full);
    pieces.push({ document, sentences: sentences.slice(from, to), size: sizes[to - from] ?? 0 });
    from = to;
  }
  return pieces;
}
export const longestOf = (pieces: readonly Piece[]): number =>
  pieces.reduce((most, { size }) => Math.max(most, size), 0);
/** Whether these may stand in one part, which has room for so many and so long ones. Two pieces of one paper never do. */
export const fitTogether = (
  some: readonly Piece[],
  most: { readonly documents: number; readonly text: number },
): boolean =>
  some.length <= most.documents &&
  some.reduce((all, { size }) => all + size, 0) <= most.text &&
  new Set(some.map(({ document }) => document)).size === some.length;

/** Things without those that say the same as an earlier one, as two pieces of a paper may. */
export const onceEach = <One>(all: readonly One[]): readonly One[] => [
  ...new Map(all.map((one) => [JSON.stringify(one), one] as const)).values(),
];

/** Whether each job of a list has come to its end. */
export const haveEnded = (jobs: readonly Job[], came: readonly Came[]): boolean =>
  jobs.every((_, n) => (came[n]?.ended ?? null) !== null);
/** A matter whose first list is all that is asked. */
export const inOneList = <Result>(
  jobs: readonly Job[],
  resultOf: (first: readonly Came[]) => Result,
): Made<Result> => ({
  ...{ ok: true, jobs, mostMore: 0 },
  more: (first) => (haveEnded(jobs, first) ? [] : null),
  resultOf: (first) => resultOf(first),
});

/** What came to one element of a job. */
export type Answer = {
  readonly value: JsonValue;
  readonly open: string | null;
  readonly findings: readonly Omit<Finding, "says">[];
  /** `false` where the job asks about it and no reply came. */
  readonly isReached: boolean;
};
const NOTHING = { value: null, open: null, findings: [] } as const;
/** What came to each element of a job, by its id. Of what the job doesn't ask about, or where there is no job, nothing came and
 *  nothing is said. */
export function answersOf(job: Job | undefined, came: Came | undefined): (id: string) => Answer {
  const asked = new Set(job?.elements.map(({ id }) => id));
  const answers = new Map((came?.elements ?? []).map((one) => [one.id, one] as const));
  return (id) => {
    if (!asked.has(id)) return { ...NOTHING, isReached: true };
    const one = answers.get(id);
    return one === undefined ? { ...NOTHING, isReached: false } : { ...one, isReached: true };
  };
}
/** What stands in a result beside an answer: what the exchange found of it, or that nothing came, and what it leaves open. */
export const besideOf = (
  { open, findings, isReached }: Answer,
  quoteOf: (at: string) => Quote | null,
  idOf: (element: string) => string,
): Part => ({
  faults: isReached ? faultsOf(findings, quoteOf, idOf) : [faultOf("not_reached")],
  open: aiWords(open),
});
