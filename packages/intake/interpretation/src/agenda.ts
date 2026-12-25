// Where the items of an agenda begin and end, and which of them something that stands in the text belongs to.
import type { Extent } from "@civicsmith/found-passages";

/** A spot in a document's text: its page or paragraph, the run of that, and how far into the run. */
export type Spot = readonly [element: number, run: number, offset: number];
/** From one spot to another, that one not included but where it is the first. */
export type Range = readonly [Spot, Spot];
export const AT_END = Number.MAX_SAFE_INTEGER;

const compare = (a: Spot, b: Spot): number => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const isBefore = (a: Spot, b: Spot): boolean => compare(a, b) < 0;

/** The page or the paragraph a place is on, `null` for a place of any other kind, where no agenda's text stands. */
export const elementOf = (place: Extent | null): number | null =>
  place?.kind === "pdf-page" ? place.page : place?.kind === "doc-para" ? place.para : null;
export function spotOf(place: Extent | null, offset: number): Spot | null {
  const element = elementOf(place);
  if (element === null || place === null) return null;
  return [element, "run" in place && typeof place.run === "number" ? place.run : 0, offset];
}

/** Where a number of an agenda gives an item: where the line of its subject begins, `null` where nothing says; where
 *  the line of its number begins, and ends; and, of the last alone, where another item's subject begins after it.
 *  `subject` is whether any subject line stands before the number: one does and `opens` is `null` where two do. */
export type Stretch = {
  readonly item: number;
  readonly opens: Spot | null;
  readonly keyed: Spot;
  readonly lineEnds: Spot;
  readonly ends: Spot | null;
  readonly subject: boolean;
};
/** What is known of the text besides: whether the document is a web page, and whether text of a page or paragraph is
 *  missing, or may be. */
export type Around = { readonly isWeb: boolean; readonly isGap: (element: number) => boolean };

/** A stretch of the text: from its first spot on up to the next one's, and the item it is of; `null` for before the first
 *  item, `undefined` where two items may hold what stands there. */
type Region = { readonly from: Spot; readonly item: number | null | undefined };
const START: Spot = [Number.NEGATIVE_INFINITY, 0, 0];

function gapWithin(isGap: Around["isGap"], from: Spot, to: Spot): boolean {
  for (let element = Math.max(0, from[0]); element <= to[0]; element += 1) if (isGap(element)) return true;
  return false;
}

/** Says which item what stands in a range belongs to: its number, `null` for none, and `undefined` where nothing tells,
 *  which is so wherever two items may hold it. */
export function itemsOf(stretches: readonly Stretch[], { isWeb, isGap }: Around) {
  const sorted = [...stretches].sort((a, b) => compare(a.keyed, b.keyed));
  const regions: Region[] = [{ from: START, item: null }];
  for (const [n, { item, opens, keyed, subject }] of sorted.entries()) {
    // Text missing between a subject and a number may have held another item's number, whose subject it then is.
    const begins = opens !== null && !gapWithin(isGap, opens, keyed) ? opens : null;
    const before = sorted[n - 1];
    // With no one subject line between two numbers, what stands there may be the files of the first or of the second.
    if (begins === null && before !== undefined) regions.push({ from: before.lineEnds, item: undefined });
    // Nor, before the first number, do two such lines, or one with a gap after it, tell whose it is.
    else if (begins === null && subject) regions.push({ from: opens ?? START, item: undefined });
    regions.push({ from: begins ?? keyed, item });
  }
  const last = sorted.at(-1);
  // Nothing says where a web page's last item ends, and its foot may stand after it.
  if (last !== undefined && isWeb) regions.push({ from: last.lineEnds, item: undefined });
  else if (last?.ends != null) regions.push({ from: last.ends, item: undefined });

  return ([from, to]: Range): number | null | undefined => {
    let at = 0;
    while (at + 1 < regions.length && !isBefore(from, (regions[at + 1] as Region).from)) at += 1;
    const region = regions[at] as Region;
    const next = regions[at + 1];
    if (next !== undefined && isBefore(next.from, to)) return undefined;
    // What is missing before it may have held the number of an item that begins there.
    return gapWithin(isGap, region.from, to) ? undefined : region.item;
  };
}
