// A part whose things are more than can be held at once, read a stretch at a time. A stretch is found by reading the part
// and keeping what stands from its beginning on, until there is no room; it then ends where the reading had come to, and
// the part is read once more for what stands before that.

import type { DocumentRefusal } from "../../contract.ts";
import { Gathered } from "./parts.ts";

/** What one reading of a part for a stretch came to: how far it had come, in the numbers the stretch is counted by, when
 * it ended, and how many the part has, 0 where that is not known. */
export type Stretched<R> = { readonly read: R | DocumentRefusal; readonly reached: number; readonly total: number };

/** What a stretch may hold is this share of what may be held at once, since it is held beside what is made of it, and
 * beside what else is known of the document. */
export const SHARE = 2;

// The most a stretch may be longer than the one before it: how much room that one left tells little of what is to come.
const GROWTH = 16;

type Asked<R> =
  | { readonly is: "read"; readonly read: R; readonly total: number; readonly filled: number }
  | { readonly is: "over"; readonly refusal: DocumentRefusal; readonly reached: number; readonly total: number }
  | { readonly is: "refused"; readonly refusal: DocumentRefusal };

const fails = <R>(read: R | DocumentRefusal): read is DocumentRefusal =>
  (read as { readonly ok?: unknown } | null)?.ok === false;

/** The stretch that begins at `from`, where the next begins, null for none, and how long that one may be asked to be.
 * All of a part is one where that can be held, and is not cut; and one thing alone is held to all there may be of
 * anything. `ask` reads the part for what stands from `from` and before `to`, counting in what it is given. `most` is
 * where the stretch ends at the latest: for one that proved too much for what was to be made of it, or by how much the
 * one before it held, which spares readings that hold too much. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export function stretchFrom<R>(
  from: number,
  ask: (to: number, gathered: Gathered) => Promise<Stretched<R>>,
  most?: number,
) {
  return stretchBy(from, ask, (share, textShare) => new Gathered(share, textShare), most);
}

/** The same, counted in what `gather` makes for a share of what may be held. */
export async function stretchBy<R, G extends Gathered>(
  from: number,
  ask: (to: number, gathered: G) => Promise<Stretched<R>>,
  gather: (share: number, textShare?: number) => G,
  most = Number.POSITIVE_INFINITY,
): Promise<
  { readonly ok: true; readonly read: R; readonly next: number | null; readonly size: number } | DocumentRefusal
> {
  // One that left most of its room unused is followed by a longer one, or a place where very much stands together would
  // leave every stretch after it as short as its own.
  const sizeAfter = (length: number, filled: number): number =>
    length * Math.max(1, Math.min(GROWTH, Math.floor(1 / filled)));
  const asked = async (to: number, gathered: G): Promise<Asked<R>> => {
    const { read, reached, total } = await ask(to, gathered);
    if (gathered.deep && gathered.refusal !== null) return { is: "refused", refusal: gathered.refusal };
    if (gathered.refusal !== null) return { is: "over", refusal: gathered.refusal, reached, total };
    return fails(read) ? { is: "refused", refusal: read } : { is: "read", read, total, filled: gathered.filled };
  };
  const end = Number.POSITIVE_INFINITY;
  if (from === 0 && most === end) {
    // Its words are held beside what is made of them, so of those no more than a stretch's are.
    const all = await asked(end, gather(1, SHARE));
    if (all.is === "read") return { ok: true, read: all.read, next: null, size: 0 };
    if (all.is === "refused") return all.refusal;
  }
  for (let to = most; to > from; ) {
    const some = await asked(to, gather(SHARE));
    if (some.is === "read")
      return { ok: true, read: some.read, next: to > some.total ? null : to, size: sizeAfter(to - from, some.filled) };
    if (some.is === "refused") return some.refusal;
    // One over by what stands before the end already found, or before the stretch, is cut in half; and where the whole
    // is known, none is cut to less, since what a part tells ahead of its text may be what is over.
    const { reached, total } = some;
    const last = total > 0 ? Math.min(to, Math.max(from, total)) : to;
    // With no end known, a stretch over at its beginning is of one thing.
    const half = last === end ? from : from + Math.floor((last - from) / 2);
    to = reached < to ? Math.max(reached, half) : half;
  }
  const one = await asked(from + 1, gather(1));
  if (one.is !== "read") return one.refusal;
  if (from + 1 < one.total) return { ok: true, read: one.read, next: from + 1, size: sizeAfter(1, one.filled * SHARE) };
  // What stands after the last is placed at the last, and is of its stretch.
  const last = await asked(end, gather(1));
  return last.is === "read" ? { ok: true, read: last.read, next: null, size: 0 } : last.refusal;
}
