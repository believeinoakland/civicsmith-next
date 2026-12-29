// What a page of a PDF would tell of how wide the words were that an area takes out. The black drawn over them goes on to
// what stays beside it, whatever words went. Whatever stays close behind them, or a line that isn't level, still shows it,
// and is told: with no exception for what may stand there by chance, since telling too often costs a look, and too seldom
// an address.
import { type Area, alongOf, isFittedTo, type Letter, meets, type Rect, Shown, Walk, walkContent } from "./content.ts";
import type { Graph } from "./graph.ts";
import { annotationsOf, contentOf, type Sheet } from "./redact.ts";

const SAME = [1, 0, 0, 1, 0, 0] as const;
/** How near what follows words is held to stand where they ended, in heights of a capital: about two letters' widths. */
const NEAR = 1.5;
/** How high a drawing, a comment or a field on a line of words is at most, in the same: a higher one is a page's or a
 *  table's own. */
const LOW = 3;

/** Which way a letter's line goes on along an axis of the page: as the pen does; where letters stand one beneath another,
 *  down as the letter stands; and the other way in a script written from the right. */
function goesOf({ pen: [x, y], isFromRight }: Letter, along: 0 | 1): 1 | -1 {
  const [own, down] = along === 0 ? [x, y] : [y, -x];
  const by = Math.abs(own) >= Math.abs(down) ? own : down;
  return by < 0 === isFromRight ? 1 : -1;
}

/** The areas of a page, each that was made to fit some words (`isFitted`) with the black that covers it: along its line
 *  from what stays before it to what stays after it, or to the page's edge where nothing does. So it is the same whatever
 *  words went, and covers nothing beside them that stays, but what a picture that they stand on shows there. An area that
 *  somebody drew is as they drew it. And the places by which the page still tells how wide the words were. */
export async function withBlack(
  g: Graph,
  page: number,
  sheet: Sheet,
  areas: readonly Area[],
  isFitted: (place: number) => boolean,
): Promise<{ readonly areas: readonly Area[]; readonly followed: readonly number[] }> {
  const plain = await contentOf(g, page);
  if (plain === null || !areas.some(({ place }) => isFitted(place))) return { areas, followed: [] };
  const shown = new Shown("marks");
  await walkContent(new Walk(g, null), plain, g.inherited(page, "Resources"), SAME, [], shown);
  const { letters, drawn } = shown.marks!;
  const laid = annotationsOf(g, page).flatMap((a): Rect[] => {
    const r = g.numbers(g.dict(a)?.Rect);
    if (r?.length !== 4) return [];
    const [x0, y0, x1, y1] = r as unknown as Rect;
    return [[Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]];
  });
  const lines = areas.map(({ rect, place }) => {
    if (!isFitted(place)) return null;
    const gone = letters.filter(({ box }) => meets(box, rect));
    const along = gone.length > 0 ? alongOf(gone) : rect[2] - rect[0] >= rect[3] - rect[1] ? 0 : 1;
    return { gone, along, goes: gone[0] ? goesOf(gone[0], along) : 1 } as const;
  });
  // What goes with an area, with this one or another, stops no black: it would end where the words did.
  const stays = (box: Rect): boolean => !areas.some(({ rect }) => meets(box, rect));
  const kept = letters.filter(({ box }) => stays(box));
  const shapes = drawn.filter((box) => stays(box) && !lines.some((l, i) => l && isFittedTo(box, areas[i]!.rect, l)));
  const beside = [...shapes, ...laid.filter(stays)];
  const told = new Set<number>();
  const all = areas.map((area, i): Area => {
    const line = lines[i];
    if (!line) return area;
    const { rect } = area;
    const { along, goes, gone } = line;
    let [from, to] = [Math.min(sheet.box[along], rect[along]), Math.max(sheet.box[along + 2]!, rect[along + 2]!)];
    const band: Rect = along === 0 ? [-1e9, rect[1], 1e9, rect[3]] : [rect[0], -1e9, rect[2], 1e9];
    const onLine = kept.filter(({ box }) => isOnLine(box, rect, along));
    for (const one of [...onLine.map(({ box }) => box), ...beside.filter((box) => meets(box, band))]) {
      // One that reaches a hair into the area stands beside it all the same.
      if (one[along] < rect[along]) from = Math.max(from, Math.min(one[along + 2]!, rect[along]));
      else to = Math.min(to, Math.max(one[along]!, rect[along + 2]!));
    }
    if (isSlanted(rect, along, gone) || isFollowed(rect, line, onLine, beside)) told.add(i);
    const black: Rect = along === 0 ? [from, rect[1], to, rect[3]] : [rect[0], from, rect[2], to];
    return { ...area, line: { along, goes, black } };
  });
  // Words that go right after others on their line leave one gap with them, and tell nothing of their own: figures are as
  // wide whichever they were. So what stays close behind the last of them tells of each.
  for (let had = -1; had < told.size; ) {
    had = told.size;
    for (const [i, line] of lines.entries()) {
      if (!line || told.has(i)) continue;
      const { rect } = areas[i]!;
      const isNext = (at: number): boolean =>
        isOnLine(areas[at]!.rect, rect, line.along) && isBehind(areas[at]!.rect, rect, line.along, line.goes);
      if ([...told].some(isNext)) told.add(i);
    }
  }
  return { areas: all, followed: areas.flatMap(({ place }, i) => (told.has(i) ? [place] : [])) };
}

/** Whether the words of an area stood on a line that isn't level: the longer they were, the higher the area is. */
function isSlanted(rect: Rect, along: 0 | 1, gone: readonly Letter[]): boolean {
  const [first, last] = [gone[0], gone.at(-1)];
  if (first === undefined || last === undefined) return false;
  const across = along === 0 ? 1 : 0;
  const high = rect[across + 2]! - rect[across];
  const [x, y] = [Math.abs(first.pen[0]), Math.abs(first.pen[1])];
  const rise = (Math.min(x, y) / Math.max(x, y, 1e-9)) * (rect[along + 2]! - rect[along]);
  return rise > high / 20 || Math.abs(first.box[across] - last.box[across]) > high / 4;
}

/** Whether a letter stands on the line of an area, not on one set so close that the two reach into each other. */
function isOnLine(box: Rect, rect: Rect, along: 0 | 1): boolean {
  const across = along === 0 ? 1 : 0;
  const [low, high] = [Math.max(box[across], rect[across]), Math.min(box[across + 2]!, rect[across + 2]!)];
  return high - low > Math.min(box[across + 2]! - box[across], rect[across + 2]! - rect[across]) / 2;
}

/** Whether a rectangle begins close behind an area, the way a line goes on. */
function isBehind(box: Rect, rect: Rect, along: 0 | 1, goes: 1 | -1): boolean {
  const across = along === 0 ? 1 : 0;
  const high = rect[across + 2]! - rect[across];
  const gap = goes > 0 ? box[along] - rect[along + 2]! : rect[along] - box[along + 2]!;
  return gap > -high / 20 && gap < NEAR * high;
}

/** Whether a letter of its line, or a low drawing, comment or field on it or by it, begins close behind an area. */
function isFollowed(
  rect: Rect,
  { along, goes: own }: { readonly along: 0 | 1; readonly goes: 1 | -1 },
  onLine: readonly Letter[],
  beside: readonly Rect[],
): boolean {
  const across = along === 0 ? 1 : 0;
  const high = rect[across + 2]! - rect[across];
  const isLow = (box: Rect): boolean =>
    box[across] < rect[across + 2]! + high &&
    box[across + 2]! > rect[across] - high &&
    box[across + 2]! - box[across] <= LOW * high;
  // A letter goes by its own way: words written from the right stand to the left of a street's name that they follow.
  return (
    onLine.some((one) => isBehind(one.box, rect, along, goesOf(one, along))) ||
    beside.some((box) => isLow(box) && isBehind(box, rect, along, own))
  );
}
