// The lines of a graph and the words beside them: each line runs clear of every thing it doesn't join and of the words
// under each, and its word and its grade stand clear of all else. Only a line may cross a line.

/** A place in the picture, in pixels. */
export type Point = readonly [x: number, y: number];
/** A part of the picture that something fills. */
export type Box = readonly [left: number, top: number, right: number, bottom: number];
/** A thing as it stands: its middle; how far its shape reaches from there, whether that is round, and so has no corners;
 *  and the words under the shape. */
export type Body = { readonly at: Point; readonly reach: number; readonly round: boolean; readonly words: Box };
/** A step to be drawn: the keys of the two it joins, whether a point shows where it goes to, how wide its word is, and
 *  where along it the word stands best, from 0 at its start to 1 at its end. */
export type Line = {
  readonly from: string;
  readonly to: string;
  readonly pointed: boolean;
  readonly wide: number;
  readonly along: number;
};
/** A line that bends evenly: where it starts, where it is drawn towards, and where it ends. */
export type Curve = readonly [start: Point, towards: Point, end: Point];
/** A step where it is drawn: its line, the middle of its grade, and the middle of its word and that word's baseline. */
export type Run = { readonly curve: Curve; readonly grade: Point; readonly word: Point };

/** All that is drawn of a graph where it stands: its things by their keys, the one that several lines join to the center,
 *  its steps, and what all of it fills. */
export type Picture = {
  readonly bodies: ReadonlyMap<string, Body>;
  readonly multiple: string | null;
  readonly runs: readonly Run[];
  readonly filled: readonly Box[];
};

type Laid = Omit<Picture, "bodies" | "multiple">;

/** How far a line stays from what it doesn't join, and what a word or a grade keeps free around it. */
const [CLEAR, AROUND] = [6, 5];
/** What is free between a line's end and the shape it leads to, and the least of a line that is seen. */
const [END, SEEN] = [3, 40];
/** How long the point at a line's end is, and how far it reaches to each side. */
const [POINT_LONG, POINT_WIDE] = [12, 7];
/** How tall a shape with corners is at most, against its width. */
export const SQUAT = 0.85;
/** Half the size of a grade, and half the height of a word. */
const [GRADE_WIDE, GRADE_TALL, WORD_TALL] = [9, 8, 8];
/** How far a word's near corner stands from its line, the nearest first. */
const ASIDE = [8, 14, 20];
/** How far a bend may stand from the straight line, against that line's length; and how far apart the bends tried are,
 *  and those of lines that join the same two, at most. */
const [BENT_MOST, BENDS, PARALLEL] = [0.9, 0.04, 0.11];
/** How many times as far apart lines that join the same two are tried, the least first. */
const SPREADS = [1, 2, 3.5, 5];
/** Into how many straight pieces a line is taken apart to see what it meets. */
const PIECES = 16;

const meets = (one: Box, other: Box): boolean =>
  one[0] < other[2] && other[0] < one[2] && one[1] < other[3] && other[1] < one[3];
const grown = ([left, top, right, bottom]: Box, by: number): Box => [left - by, top - by, right + by, bottom + by];
const around = ([x, y]: Point, wide: number, tall: number): Box => [x - wide, y - tall, x + wide, y + tall];
/** The box that holds all the given points. */
export const holding = (points: readonly Point[]): Box => {
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
/** The two parts of the picture a thing fills: its shape, and its words. */
export const filledBy = ({ at, reach, words }: Body): readonly Box[] => [around(at, reach, reach), words];

const pointOn = ([[ax, ay], [bx, by], [cx, cy]]: Curve, part: number): Point => {
  const [a, b, c] = [(1 - part) ** 2, 2 * part * (1 - part), part ** 2];
  return [a * ax + b * bx + c * cx, a * ay + b * by + c * cy];
};
/** The piece of a line between two of its parts. */
function between(curve: Curve, from: number, to: number): Curve {
  const [a, b, c] = [(1 - from) * (1 - to), from + to - 2 * from * to, from * to];
  const towards = ([0, 1] as const).map((n) => a * curve[0][n] + b * curve[1][n] + c * curve[2][n]);
  return [pointOn(curve, from), towards as unknown as Point, pointOn(curve, to)];
}

/** Whether a straight piece touches a box. */
function touches([ax, ay]: Point, [bx, by]: Point, [left, top, right, bottom]: Box): boolean {
  let [enters, leaves] = [0, 1];
  for (const [from, goes, least, most] of [
    [ax, bx - ax, left, right],
    [ay, by - ay, top, bottom],
  ] as const) {
    if (goes === 0) {
      if (from < least || from > most) return false;
      continue;
    }
    const [one, other] = [(least - from) / goes, (most - from) / goes];
    enters = Math.max(enters, Math.min(one, other));
    leaves = Math.min(leaves, Math.max(one, other));
  }
  return enters <= leaves;
}

/** A line taken apart, with the box that holds it all, by which most of what it doesn't meet is passed over. */
type Traced = { readonly points: readonly Point[]; readonly within: Box };
const traced = (curve: Curve): Traced => ({
  points: Array.from({ length: PIECES + 1 }, (_, nth) => pointOn(curve, nth / PIECES)),
  within: holding(curve),
});
const crosses = ({ points, within }: Traced, box: Box): boolean =>
  // A line that runs straight across or down fills no box, so its own is given some size.
  meets(grown(within, 1), box) && points.some((to, nth) => nth > 0 && touches(points[nth - 1] as Point, to, box));

/** How far about a place is from a line. */
const farFrom = ([x, y]: Point, { points }: Traced): number =>
  Math.min(...points.map(([px, py]) => Math.hypot(px - x, py - y)));

/** What is seen of a line between two things: from where it leaves the one, its words too, to where it meets the other;
 *  or null where too little is. */
function seen(curve: Curve, from: Body, to: Body): Curve | null {
  const within = ([x, y]: Point, box: Box): boolean => {
    const [left, top, right, bottom] = grown(box, END);
    return x > left && x < right && y > top && y < bottom;
  };
  const inside = ({ at, reach, round, words }: Body, point: Point): boolean =>
    Math.hypot(point[0] - at[0], point[1] - at[1]) < reach + END ||
    (!round && within(point, around(at, reach, reach * SQUAT))) ||
    within(point, words);
  const FINE = 100;
  let [start, end] = [FINE, 0];
  while (start > 0 && !inside(from, pointOn(curve, start / FINE))) start -= 1;
  while (end < FINE && !inside(to, pointOn(curve, end / FINE))) end += 1;
  if (start >= end) return null;
  const piece = between(curve, (start + 1) / FINE, (end - 1) / FINE);
  const [[x1, y1], , [x2, y2]] = piece;
  return Math.hypot(x2 - x1, y2 - y1) < SEEN ? null : piece;
}

/** The point of a line: where its one side begins, where it meets the line's end, and where its other side ends. */
export function pointOf([, [bx, by], end]: Curve): Curve {
  const length = Math.hypot(end[0] - bx, end[1] - by) || 1;
  const [dx, dy] = [(end[0] - bx) / length, (end[1] - by) / length];
  const side = (which: 1 | -1): Point => [
    end[0] - dx * POINT_LONG - dy * which * POINT_WIDE,
    end[1] - dy * POINT_LONG + dx * which * POINT_WIDE,
  ];
  return [side(-1), end, side(1)];
}

const pairOf = ({ from, to }: Line): string => JSON.stringify([from, to].sort());

/** The line of each step, as straight as leaves it clear, or null where one has no way through. */
function routed(bodies: ReadonlyMap<string, Body>, lines: readonly Line[], spread: number): readonly Curve[] | null {
  const filled = [...bodies].map(([key, body]) => [key, filledBy(body).map((box) => grown(box, CLEAR))] as const);
  // So many bends are tried that the things and the other lines can't stand in the way of all of them.
  const step = Math.min(BENDS, BENT_MOST / (bodies.size + lines.length));
  const together = new Map<string, number>();
  for (const line of lines) together.set(pairOf(line), (together.get(pairOf(line)) ?? 0) + 1);
  const taken = new Map<string, number[]>();
  const curves: Curve[] = [];
  for (const line of lines) {
    const pair = pairOf(line);
    const [first = "", second = ""] = [line.from, line.to].sort();
    const [[ax, ay], [bx, by]] = [(bodies.get(first) as Body).at, (bodies.get(second) as Body).at];
    const others = filled.flatMap(([key, boxes]) => (key === first || key === second ? [] : boxes));
    const used = taken.get(pair) ?? [];
    const count = together.get(pair) ?? 1;
    const apart = spread * Math.min(PARALLEL, 0.4 / count);
    const best = (used.length - (count - 1) / 2) * apart;
    const way = (bend: number): Curve | null => {
      if (Math.abs(bend) > BENT_MOST || used.some((one) => Math.abs(one - bend) < apart * 0.99)) return null;
      const towards: Point = [(ax + bx) / 2 - 2 * bend * (by - ay), (ay + by) / 2 + 2 * bend * (bx - ax)];
      const whole: Curve = [(bodies.get(line.from) as Body).at, towards, (bodies.get(line.to) as Body).at];
      const piece = seen(whole, bodies.get(line.from) as Body, bodies.get(line.to) as Body);
      if (piece === null) return null;
      const trace = traced(piece);
      return others.some((box) => crosses(trace, box)) ? null : piece;
    };
    let found: Curve | null = null;
    for (let nth = 0; found === null && nth * step <= 2 * BENT_MOST; nth += 1)
      for (const bend of nth === 0 ? [best] : [best + nth * step, best - nth * step]) {
        found = way(bend);
        if (found === null) continue;
        taken.set(pair, [...used, bend]);
        break;
      }
    if (found === null) return null;
    curves.push(found);
  }
  return curves;
}

/** The parts of a line, those nearest a given one first. */
const nearest = (part: number): readonly number[] =>
  Array.from({ length: 31 }, (_, nth) => 0.05 + nth * 0.03).sort((a, b) => Math.abs(a - part) - Math.abs(b - part));

/** Takes the things where they stand and the steps between them, and returns each step as it is drawn, with what all of
 *  it fills; or null where the things stand too close for that. */
export function laid(bodies: ReadonlyMap<string, Body>, lines: readonly Line[]): Laid | null {
  const alone = new Set(lines.map(pairOf)).size === lines.length;
  for (const spread of alone ? [1] : SPREADS) {
    const curves = routed(bodies, lines, spread);
    const found = curves === null ? null : worded(bodies, lines, curves);
    if (found !== null) return found;
  }
  return null;
}

/** The same, for lines that are already laid. */
function worded(bodies: ReadonlyMap<string, Body>, lines: readonly Line[], curves: readonly Curve[]): Laid | null {
  const traces = curves.map(traced);
  const filled = [
    ...[...bodies.values()].flatMap(filledBy),
    // Each point has its place before any grade or word is given one.
    ...curves.flatMap(([, , end], nth) => (lines[nth]?.pointed ? [around(end, POINT_WIDE, POINT_WIDE)] : [])),
  ];
  const free = (box: Box, own: number | null): boolean => {
    const wide = grown(box, AROUND);
    return !filled.some((other) => meets(wide, other)) && !traces.some((one, nth) => nth !== own && crosses(one, wide));
  };
  const runs: Run[] = [];
  const pairs = lines.map(pairOf);
  for (const [nth, { wide, along }] of lines.entries()) {
    const curve = curves[nth] as Curve;
    // Of several lines that join the same two, the middle of a word stands nearest to its own.
    const others = traces.filter((_, other) => other !== nth && pairs[other] === pairs[nth]);
    const isOwn = (middle: Point): boolean =>
      others.every((one) => farFrom(middle, traces[nth] as Traced) < farFrom(middle, one));
    const grade = nearest(0.5)
      .map((part) => pointOn(curve, part))
      .find((point) => free(around(point, GRADE_WIDE, GRADE_TALL), nth));
    if (grade === undefined) return null;
    filled.push(around(grade, GRADE_WIDE, GRADE_TALL));
    const beside = (part: number, aside: number): Point | undefined => {
      const [x, y] = pointOn(curve, part);
      const [[ax, ay], [bx, by]] = [pointOn(curve, part - 0.01), pointOn(curve, part + 0.01)];
      const length = Math.hypot(bx - ax, by - ay) || 1;
      const [nx, ny] = [(by - ay) / length, (ax - bx) / length];
      const off = aside + (Math.abs(nx) * wide) / 2 + Math.abs(ny) * WORD_TALL;
      // Above its line, or to the right of one that stands upright, where there is room.
      const side = ny < -0.1 || (ny < 0.1 && nx > 0) ? 1 : -1;
      return [side, -side]
        .map((one): Point => [x + nx * one * off, y + ny * one * off])
        .find((point) => isOwn(point) && free(around(point, wide / 2, WORD_TALL), null));
    };
    let word: Point | undefined;
    for (const aside of ASIDE) for (const part of nearest(along)) word ??= beside(part, aside);
    if (word === undefined) return null;
    filled.push(around(word, wide / 2, WORD_TALL));
    // The letters stand on a line a little under the middle of their height.
    runs.push({ curve, grade, word: [word[0], word[1] + 4] });
  }
  return { runs, filled: [...filled, ...traces.map(({ points }) => holding(points))] };
}
