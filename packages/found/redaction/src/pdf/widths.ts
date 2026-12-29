// What a page of a PDF would tell of how wide the words were that an area takes out: by the black drawn over them, which
// goes on to what stays beside it, whatever words went; and by the letters that stay close behind them, which is told.
import { type Area, meets, type Rect, Shown, Walk, walkContent } from "./content.ts";
import type { Graph } from "./graph.ts";
import { annotationsOf, contentOf, type Sheet } from "./redact.ts";

const SAME = [1, 0, 0, 1, 0, 0] as const;
/** How near a letter follows, in heights of a capital: about two letters' widths. A column's cells stand further apart. */
const NEAR = 1.5;
/** How far off a line beside another may stand, in the same. */
const BESIDE = 4;

/** Which way an area's line runs over the page: a line set upright has its letters one above another. */
const alongOf = ([x0, y0, x1, y1]: Rect): 0 | 1 => (x1 - x0 >= y1 - y0 ? 0 : 1);

/** The areas of a page, each that was made to fit some words (`isFitted`) with the black that covers it: along its line
 *  from what stays before it to what stays after it, or to the page's edge where nothing does. So it is the same whatever
 *  words went, and covers nothing beside them that stays, but what a picture that they stand on shows there. An area that
 *  somebody drew is as they drew it. And the places right after which a letter stays, so that the gap tells how wide they
 *  were. */
export async function withBlack(
  g: Graph,
  page: number,
  { box: sheet, turn }: Sheet,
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
  const kept = letters.filter((one) => !areas.some(({ rect }) => meets(one, rect)));
  const others = [...drawn, ...laid];
  const followed: number[] = [];
  const all = areas.map((area): Area => {
    if (!isFitted(area.place)) return area;
    const { rect } = area;
    const along = alongOf(rect);
    let [from, to] = [Math.min(sheet[along], rect[along]), Math.max(sheet[along + 2]!, rect[along + 2]!)];
    const band: Rect = along === 0 ? [-1e9, rect[1], 1e9, rect[3]] : [rect[0], -1e9, rect[2], 1e9];
    for (const one of [...kept, ...others]) {
      if (!meets(one, band) || meets(one, rect)) continue;
      // One that reaches a hair into the area stands beside it all the same.
      if (one[along] < rect[along]) from = Math.max(from, Math.min(one[along + 2]!, rect[along]));
      else to = Math.min(to, Math.max(one[along]!, rect[along + 2]!));
    }
    if (isFollowed(rect, along, turn >= 180, kept, letters)) followed.push(area.place);
    return { ...area, black: along === 0 ? [from, rect[1], to, rect[3]] : [rect[0], from, rect[2], to] };
  });
  return { areas: all, followed };
}

/** Whether a letter of its line stays close behind an area; but not where it begins as a column of the lines beside does,
 *  since the gap then ends where the column begins. */
function isFollowed(
  rect: Rect,
  along: 0 | 1,
  isBackwards: boolean,
  kept: readonly Rect[],
  letters: readonly Rect[],
): boolean {
  const across = along === 0 ? 1 : 0;
  const high = rect[across + 2]! - rect[across];
  const starts = (r: Rect): number => (isBackwards ? -r[along + 2]! : r[along]);
  const ends = (r: Rect): number => (isBackwards ? -r[along] : r[along + 2]!);
  const isOnLine = (a: Rect, b: Rect): boolean =>
    Math.min(a[across + 2]!, b[across + 2]!) - Math.max(a[across], b[across]) > high / 2;
  const isNear = (one: Rect, before: Rect): boolean =>
    starts(one) > starts(before) && starts(one) - ends(before) < NEAR * high;
  const next = kept
    .filter((one) => isOnLine(one, rect) && starts(one) >= ends(rect) - high / 2 && isNear(one, rect))
    .reduce<Rect | null>((first, one) => (first === null || starts(one) < starts(first) ? one : first), null);
  if (next === null) return false;
  return !letters.some(
    (one) =>
      Math.abs(starts(one) - starts(next)) < high / 5 &&
      !isOnLine(one, rect) &&
      Math.abs(one[across] - next[across]) < BESIDE * high &&
      !letters.some((before) => before !== one && isOnLine(before, one) && isNear(one, before)),
  );
}
