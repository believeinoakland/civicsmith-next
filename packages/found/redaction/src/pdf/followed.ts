// What a line of a PDF's page tells of how wide the words were that an area took out: by the letters that stay right after
// them, which is told, and by the black drawn over them, which is made wider. Asked of the page before it is written again.
import type { Followed } from "../../contract.ts";
import { type Area, type Rect, Shown, Walk, walkContent } from "./content.ts";
import type { Graph } from "./graph.ts";
import { contentOf } from "./redact.ts";

const SAME = [1, 0, 0, 1, 0, 0] as const;
/** How many letters' widths on a letter still follows, and how far apart those of a column's cells stand at least. */
const NEAR = 2;
/** How many letters' widths may part two words of one line, where its words are set wide to fill it. */
const APART = 4;

/** A letter by where it stands along its line, in the way it is read, and across it. */
type Letter = { readonly from: number; readonly to: number; readonly low: number; readonly high: number };
type Line = { readonly letters: Letter[]; low: number; high: number };

/** A rectangle of the page by the way its lines run: along from the first two, across from the others; and back. */
type Turned = { readonly along: (rect: Rect) => Letter; readonly rect: (one: Letter) => Rect };
const TURNED: Readonly<Record<number, Turned>> = {
  0: {
    along: ([x0, y0, x1, y1]) => ({ from: x0, to: x1, low: y0, high: y1 }),
    rect: ({ from, to, low, high }) => [from, low, to, high],
  },
  90: {
    along: ([x0, y0, x1, y1]) => ({ from: y0, to: y1, low: x0, high: x1 }),
    rect: ({ from, to, low, high }) => [low, from, high, to],
  },
  180: {
    along: ([x0, y0, x1, y1]) => ({ from: -x1, to: -x0, low: y0, high: y1 }),
    rect: ({ from, to, low, high }) => [-to, low, -from, high],
  },
  270: {
    along: ([x0, y0, x1, y1]) => ({ from: -y1, to: -y0, low: x0, high: x1 }),
    rect: ({ from, to, low, high }) => [low, -to, high, -from],
  },
};

const isOnLine = (a: { readonly low: number; readonly high: number }, b: typeof a): boolean =>
  Math.min(a.high, b.high) - Math.max(a.low, b.low) > Math.min(a.high - a.low, b.high - b.low) / 2;

/** The lines a page's letters stand on, each from its beginning. */
function linesOf(letters: readonly Letter[]): readonly Line[] {
  const lines: Line[] = [];
  for (const one of [...letters].sort((a, b) => a.low - b.low)) {
    // Sorted across, only the last few lines can hold it.
    const line = lines.slice(-4).find((its) => isOnLine(its, one));
    if (line === undefined) lines.push({ letters: [one], low: one.low, high: one.high });
    else {
      line.letters.push(one);
      line.low = Math.min(line.low, one.low);
      line.high = Math.max(line.high, one.high);
    }
  }
  for (const { letters: its } of lines) its.sort((a, b) => a.from - b.from);
  return lines;
}
const widthOf = ({ letters }: Line): number => {
  const widths = letters.map(({ from, to }) => to - from).sort((a, b) => a - b);
  return widths[Math.floor(widths.length / 2)] ?? 0;
};

/** The steps that the ends of a black box stand at, in points, and the least it is wide: an inch and two. */
const STEP = 72;
const LEAST = 2 * STEP;
/** The black drawn over an area: from one step to another, so that it doesn't tell where a name began or ended, but no
 *  further than the letters that stay at either side of it. */
function widened(cut: Letter, stay: readonly Letter[], page: Letter): Letter {
  const beside = stay.filter((one) => isOnLine(cut, one));
  const before = beside.filter(({ from }) => from < cut.from).map(({ to }) => to);
  const after = beside.filter(({ to }) => to > cut.to).map(({ from }) => from);
  const from = Math.max(Math.floor(cut.from / STEP) * STEP, page.from, ...before);
  const to = Math.min(Math.max(Math.ceil(cut.to / STEP) * STEP, from + LEAST), page.to, ...after);
  // What a letter beside it reaches into it stays as it is.
  return { ...cut, from: Math.min(from, cut.from), to: Math.max(to, cut.to) };
}

/** What `gapsOn` tells: `followed`, and the black to draw over each of the areas, in their order. */
export type Gaps = { readonly followed: readonly Followed[]; readonly boxes: readonly Rect[] };
/** The places among `areas` after which letters of the same line stay close by, each with the rest of that line; but not
 *  where those begin as a column of the lines beside it does, since the gap then ends where the column begins. And the
 *  black over each area: wider where it was made to fit some words (`isFitted`), and as it is where somebody drew it. */
export async function gapsOn(
  g: Graph,
  page: number,
  number: number,
  { box: sheet, turn }: { readonly box: Rect; readonly turn: number },
  areas: readonly Area[],
  isFitted: (place: number) => boolean,
): Promise<Gaps> {
  const shown = new Shown(true);
  const plain = await contentOf(g, page);
  const way = TURNED[turn] ?? TURNED[0];
  if (plain === null || way === undefined) return { followed: [], boxes: areas.map(({ rect }) => rect) };
  await walkContent(new Walk(g, null), plain, g.inherited(page, "Resources"), SAME, [], shown);
  const letters = (shown.placed ?? []).flatMap(({ from, to, box }) =>
    box === null || shown.text.slice(from, to).trim() === "" ? [] : [way.along(box)],
  );
  const lines = linesOf(letters);
  const cuts = areas.map(({ rect, place }) => ({ ...way.along(rect), place }));
  const isCut = (one: Letter): boolean =>
    cuts.some((cut) => isOnLine(cut, one) && Math.min(cut.to, one.to) - Math.max(cut.from, one.from) > 0);
  /** Where the words of a line begin that stand apart from those before them, as a column's do. */
  const begin = (line: Line): readonly number[] => {
    const apart = NEAR * widthOf(line);
    return line.letters.flatMap(({ from }, n, { [n - 1]: before }) =>
      before === undefined || from - before.to >= apart ? [from] : [],
    );
  };
  const found: Followed[] = [];
  for (const [n, line] of lines.entries()) {
    const width = widthOf(line);
    const stay = line.letters.filter((one) => !isCut(one));
    for (const cut of cuts.filter((one) => isOnLine(one, line))) {
      const next = stay.findIndex(({ from }) => from >= cut.to - width / 2);
      const first = stay[next];
      if (first === undefined || first.from - cut.to >= NEAR * width) continue;
      const isColumn = [lines[n - 1], lines[n + 1]].some(
        (other) => other !== undefined && begin(other).some((from) => Math.abs(from - first.from) < width / 4),
      );
      if (isColumn) continue;
      let last = first;
      for (const one of stay.slice(next + 1)) {
        if (one.from - last.to >= APART * width || cuts.some((other) => other.from >= last.to && other.to <= one.from))
          break;
        last = one;
      }
      const by = (line.high - line.low) * 0.12;
      const rect = way.rect({ from: first.from, to: last.to, low: line.low + by, high: line.high - by });
      found.push({
        place: cut.place,
        rest: {
          kind: "pdf-page",
          ref: `page ${number + 1}`,
          page: number,
          rect: [...rect] as [number, number, number, number],
        },
      });
    }
  }
  const kept = letters.filter((one) => !isCut(one));
  const boxes = cuts.map((cut, n) => {
    const own = (areas[n] as Area).rect;
    return isFitted(cut.place) ? way.rect(widened(cut, kept, way.along(sheet))) : own;
  });
  return { followed: found, boxes };
}
