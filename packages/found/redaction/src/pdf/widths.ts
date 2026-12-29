// What a page of a PDF would tell of how wide the words were that an area takes out: by the black drawn over them, which
// goes on to what stays beside it, whatever words went; and by what stays close behind them, or by a line that isn't
// level, which is told.
import { type Area, alongOf, isFittedTo, type Letter, meets, type Rect, Shown, Walk, walkContent } from "./content.ts";
import type { Graph } from "./graph.ts";
import { annotationsOf, contentOf, type Sheet } from "./redact.ts";

const SAME = [1, 0, 0, 1, 0, 0] as const;
/** How near a letter follows, in heights of a capital: about two letters' widths. A column's cells stand further apart. */
const NEAR = 1.5;
/** How far off a line beside another may stand, in the same. */
const BESIDE = 4;
/** How wide a blank between two words is at most, in the same: no column begins so close behind words. */
const BLANK = 0.6;
/** How many letters are asked whether a column begins with them. */
const ASKED = 50;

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
  const others = [...kept.map(({ box }) => box), ...shapes, ...laid.filter(stays)];
  const followed: number[] = [];
  const all = areas.map((area, i): Area => {
    const line = lines[i];
    if (!line) return area;
    const { rect } = area;
    const { along, goes, gone } = line;
    let [from, to] = [Math.min(sheet.box[along], rect[along]), Math.max(sheet.box[along + 2]!, rect[along + 2]!)];
    const band: Rect = along === 0 ? [-1e9, rect[1], 1e9, rect[3]] : [rect[0], -1e9, rect[2], 1e9];
    for (const one of others) {
      if (!meets(one, band)) continue;
      // One that reaches a hair into the area stands beside it all the same.
      if (one[along] < rect[along]) from = Math.max(from, Math.min(one[along + 2]!, rect[along]));
      else to = Math.min(to, Math.max(one[along]!, rect[along + 2]!));
    }
    if (isSlanted(rect, along, gone) || isFollowed(rect, line, kept, shapes, letters)) followed.push(area.place);
    const black: Rect = along === 0 ? [from, rect[1], to, rect[3]] : [rect[0], from, rect[2], to];
    return { ...area, line: { along, goes, black } };
  });
  return { areas: all, followed };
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

/** Whether a letter of its line, or a drawing no larger than one, stays close behind an area; but not where it begins as a
 *  column of the lines beside does, since the gap then ends where the column begins. */
function isFollowed(
  rect: Rect,
  { along, goes: own }: { readonly along: 0 | 1; readonly goes: 1 | -1 },
  kept: readonly Letter[],
  shapes: readonly Rect[],
  letters: readonly Letter[],
): boolean {
  const across = along === 0 ? 1 : 0;
  const high = rect[across + 2]! - rect[across];
  const isOnLine = (a: Rect, b: Rect): boolean =>
    Math.min(a[across + 2]!, b[across + 2]!) - Math.max(a[across], b[across]) > high / 2;
  const isSmall = (one: Rect): boolean =>
    one[across + 2]! - one[across] < 2 * high &&
    one[along + 2]! - one[along] < 2 * high &&
    one[along + 2]! - one[along] > high / 4;
  // A letter goes by its own way: words written from the right stand to the left of a street's name that they follow.
  const beside = [
    ...kept.map((one) => ({ box: one.box, goes: goesOf(one, along) })),
    ...shapes.filter(isSmall).map((box) => ({ box, goes: own })),
  ].filter(({ box }) => isOnLine(box, rect));
  return ([1, -1] as const).some((goes) => {
    const starts = (r: Rect): number => (goes > 0 ? r[along] : -r[along + 2]!);
    const ends = (r: Rect): number => (goes > 0 ? r[along + 2]! : -r[along]);
    const isNear = (one: Rect, before: Rect): boolean =>
      starts(one) > starts(before) && starts(one) - ends(before) < NEAR * high;
    const next = beside
      .filter((one) => one.goes === goes && starts(one.box) >= ends(rect) - high / 2 && isNear(one.box, rect))
      .reduce<Rect | null>((first, { box }) => (first === null || starts(box) < starts(first) ? box : first), null);
    if (next === null) return false;
    if (starts(next) - ends(rect) < BLANK * high) return true;
    return !letters
      .filter(
        ({ box }) =>
          Math.abs(starts(box) - starts(next)) < high / 5 &&
          !isOnLine(box, rect) &&
          Math.abs(box[across] - next[across]) < BESIDE * high,
      )
      .slice(0, ASKED)
      .some(({ box }) => !letters.some((before) => isOnLine(before.box, box) && isNear(box, before.box)));
  });
}
