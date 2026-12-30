// What a page of a PDF would tell of how wide the words were that an area takes out. Where other words stand on their line
// it is closed up: these are set again one after another, with a mark of one length for each place covered, and nothing
// that was reckoned with the words that went is kept. Where nothing else stands there, the black goes on to what ends the
// line, whatever words went. What can't be closed up without moving what stays, a column, a box, a line that isn't level,
// is told (`followed`): too often costs a look, and too seldom an address.

import {
  type Area,
  alongOf,
  type Drawn,
  type FontUse,
  goesAlong,
  goesWith,
  isFittedTo,
  isIn,
  LARGE,
  type Letter,
  meets,
  meetsStrip,
  type Rect,
  type SetLetter,
  Shown,
  type Stretch,
  sizeOf,
  Walk,
  walkContent,
} from "./content.ts";
import type { Graph, PdfValue } from "./graph.ts";
import { annotationsOf, contentOf, type Sheet } from "./redact.ts";
import { Sight } from "./sight.ts";

const SAME = [1, 0, 0, 1, 0, 0] as const;
/** How near what follows words is held to stand where they ended, in heights of a capital: about two letters' widths. */
const NEAR = 1.5;
/** How high a drawing, a comment or a field on a line of words is at most, in the same: a higher one is a page's or a
 *  table's own. */
export const LOW = 3;
/** In ems: how far apart two letters are for a blank to stand between them, for more than one blank to, and for what
 *  follows to stand by itself; how near the rows of a table are; how far off a line's foot
 *  what is raised on it stands; and how wide are written a blank, what parts a mark from
 *  a sign that stood right beside what it covers, and a mark. */
const BLANK = 0.15;
const WIDE = 0.4;
const APART = 1;
const NEARBY = 8;
const RAISED = 0.8;
const SPACE = 0.33;
const CLOSE = 0.08;
const MARK = 2;
/** How far from a line's end something else is held to stand there because of it, as a column or the side of a box is. */
const BESIDE = 3;
/** By how much a letter's own line leans, for one of its length, for it to count as level: any more would show in where the
 *  letters behind stand. */
const LEVEL = 1e-6;
/** How far across a page its lines begin at most, where that is its margin. */
const MARGIN = 0.2;
/** How close two blanks of a line are that a program meant to be one, in ems; a font may draw letters nearer by as much. */
const EVEN = 0.06;
/** How close two places are that a program meant to be one, in points. */
const SAME_PLACE = 0.5;
/** How far off the page letters of a line may stand, in points. */
const OFF = 1e6;
/** Signs that a line is filled up with. */
const FILLS = /^[^\p{L}\p{N}\s]$/u;
/** What stands before each part of a list. */
const SIGN = /^(?:[^\p{L}\p{N}\s]|\(?(?:\p{N}{1,3}|\p{L}|[ivx]{2,5})[.)]?)$/iu;

/** An annotation, where it lies: whether it is a form's field; one that strikes words out; and one that goes with a line that
 *  is set anew: a link, what marks words by their places, and any low one. */
interface Laid {
  readonly box: Rect;
  readonly isField: boolean;
  readonly isStrike: boolean;
  readonly isOfWords: boolean;
}
function laidOf(g: Graph, annotation: PdfValue): Laid | null {
  const d = g.dict(annotation);
  const r = g.numbers(d?.Rect);
  const kind = g.name(d?.Subtype) ?? "";
  if (r?.length !== 4 || kind === "Popup") return null;
  const [x0, y0, x1, y1] = r as unknown as Rect;
  return {
    box: [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)],
    isField: kind === "Widget",
    isStrike: kind === "StrikeOut",
    isOfWords: kind === "Link" || d!.QuadPoints !== undefined,
  };
}
/** Whether an annotation goes with a line that is set anew, wherever the words covered stood in it. */
export function liesOn(g: Graph, annotation: PdfValue, areas: readonly Area[]): boolean {
  const one = laidOf(g, annotation);
  return one !== null && areas.some(({ line }) => line?.stretch?.set != null && isOnStretch(one, line.stretch));
}
function isOnStretch({ box, isField, isOfWords }: Laid, { along, from, to, strip, band }: Stretch): boolean {
  const across = along === 0 ? 1 : 0;
  if (isField || !meetsStrip(box, strip, across) || box[along] >= to || box[along + 2]! <= from) return false;
  return isOfWords || box[across + 2]! - box[across] <= LOW * (band[1] - band[0]);
}

/** Which way a letter's line goes on along an axis of the page: as the pen does; where letters stand one beneath another,
 *  down as the letter stands; and the other way in a script written from the right. */
function goesOf({ pen: [x, y], isFromRight }: Letter, along: 0 | 1): 1 | -1 {
  const [own, down] = along === 0 ? [x, y] : [y, -x];
  const by = Math.abs(own) >= Math.abs(down) ? own : down;
  return by < 0 === isFromRight ? 1 : -1;
}

/** A line by the letters covered on it: `at` is its foot. */
type Frame = Pick<Stretch, "along" | "goes" | "strip" | "band" | "size"> & { readonly at: number };

/** The line that the letters of an area stand on, or null where they stand on none that is level, or on several. */
function frameOf(rect: Rect, gone: readonly Letter[]): Frame | null {
  const [first] = gone;
  if (first === undefined) return null;
  const { em } = first;
  const along = Math.abs(em[0]) >= Math.abs(em[1]) ? 0 : 1;
  const across = along === 0 ? 1 : 0;
  const goes = em[along] > 0 ? 1 : -1;
  const at = em[4 + across]!;
  const size = sizeOf(first.box, along);
  const isOne = gone.every(
    (one) => goesAlong(one.em, { along, goes }) && Math.abs(one.em[4 + across]! - at) < 0.35 * size,
  );
  if (!isOne || (gone.length > 1 && alongOf(gone) !== along) || isMirrored(em) || isSlanted(rect, along, gone))
    return null;
  const up = em[2 + across]! > 0 ? 1 : -1;
  const [a, b] = [at + 0.15 * up * size, at + 0.45 * up * size];
  return { along, goes, at, size, strip: [Math.min(a, b), Math.max(a, b)], band: [rect[across], rect[across + 2]!] };
}
const isLevel = ({ em }: Letter, along: 0 | 1): boolean =>
  Math.abs(em[along === 0 ? 1 : 0]) <= LEVEL * Math.abs(em[along]);
const isMirrored = (em: Letter["em"]): boolean => em[0] * em[3] - em[1] * em[2] <= 0;

/** Letters that stand together, from the first's beginning to the last's end, the way their line goes. */
interface Run {
  readonly from: number;
  readonly to: number;
}
/** What parts two words of a line, from the end of the one to the beginning of the other: `isEven` where another there, or
 *  most of the page's, is as wide, or half as wide and the one ends a sentence, as a program parts the words of one. */
interface Blank extends Run {
  readonly wide: number;
  readonly isEven: boolean;
}
interface Row {
  readonly at: number;
  readonly runs: readonly Run[];
  readonly blanks: readonly Blank[];
  /** Whether something on it is covered, so that its place may rest on that. */
  readonly isCut: boolean;
}
/** Where a letter begins and ends, the way its line goes. */
const beginOf = (one: Letter, { along, goes }: Pick<Frame, "along" | "goes">): number => goes * one.em[4 + along]!;
const endOf = (one: Letter, by: Pick<Frame, "along" | "goes">): number =>
  beginOf(one, by) + Math.abs(one.pen[by.along]);

/** The blanks between letters in their order on a line; `usual` is how wide most of the page's are, in ems. */
function blanksOf(
  letters: readonly Letter[],
  by: Pick<Frame, "along" | "goes">,
  usual: number | null = null,
): readonly Blank[] {
  const all: (Run & { readonly wide: number; readonly isStop: boolean })[] = [];
  let [to, says] = [Number.POSITIVE_INFINITY, ""];
  for (const one of letters) {
    const from = beginOf(one, by);
    const wide = (from - to) / sizeOf(one.box, by.along);
    if (wide > BLANK) all.push({ from: to, to: from, wide, isStop: /[.?!:]["'\u201d\u2019)]?$/.test(says) });
    to = to === Number.POSITIVE_INFINITY ? endOf(one, by) : Math.max(to, endOf(one, by));
    says = says.slice(-1) + one.says;
  }
  return all.map((one) => {
    const { from, to, wide, isStop } = one;
    const isAs = (other: number): boolean =>
      Math.abs(wide - other) <= EVEN || (isStop && Math.abs(wide - 2 * other) <= EVEN);
    const isShared = (usual !== null && isAs(usual)) || all.some((other) => other !== one && isAs(other.wide));
    return { from, to, wide, isEven: isShared && wide <= (isStop ? 2 : 1) * APART };
  });
}
/** What most of some blanks measure, in ems. */
function usualOf(rows: readonly Pick<Row, "blanks">[]): number | null {
  const all = rows.flatMap(({ blanks }) => blanks.map(({ wide }) => wide)).sort((a, b) => a - b);
  let [most, usual, from]: [number, number | null, number] = [0, null, 0];
  for (const [i, wide] of all.entries()) {
    while (wide - all[from]! > EVEN) from++;
    if (i - from >= most) [most, usual] = [i - from + 1, (wide + all[from]!) / 2];
  }
  return usual;
}

/** The rows of a page's letters that are written one way. */
function rowsOf(
  letters: readonly Letter[],
  by: Pick<Frame, "along" | "goes">,
  gone: ReadonlySet<Letter>,
): readonly Row[] {
  const across = by.along === 0 ? 1 : 0;
  const foot = (one: Letter): number => one.em[4 + across]!;
  const rows: Letter[][] = [];
  for (const one of letters.filter(({ em }) => goesAlong(em, by)).sort((a, b) => foot(a) - foot(b))) {
    const row = rows.at(-1);
    if (row && foot(one) - foot(row[0]!) <= 0.3 * sizeOf(one.box, by.along)) row.push(one);
    else rows.push([one]);
  }
  for (const row of rows) row.sort((a, b) => beginOf(a, by) - beginOf(b, by));
  const usual = usualOf(rows.map((row) => ({ blanks: blanksOf(row, by) })));
  return rows.map((row) => {
    const runs: { from: number; to: number }[] = [];
    const blanks = blanksOf(row, by, usual);
    const even = new Set(blanks.flatMap(({ to, isEven }) => (isEven ? [to] : [])));
    for (const one of row) {
      const [last, from, to] = [runs.at(-1), beginOf(one, by), endOf(one, by)];
      if (last && (from - last.to <= APART * sizeOf(one.box, by.along) || even.has(from)))
        last.to = Math.max(last.to, to);
      else runs.push({ from, to });
    }
    return { at: foot(row[0]!), runs, blanks, isCut: row.some((one) => gone.has(one)) };
  });
}

/** Of a page's rows those next to a line, up and down, as far as to the first that runs on as a sentence does past where
 *  something may stand by it (`low` to `high`), or as far as the page's go: what is beyond isn't of one table with it. And how
 *  far that is. */
function rowsBy(
  rows: readonly Row[],
  { at: foot, size }: Frame,
  { from: low, to: high }: Run,
): { readonly by: readonly Row[]; readonly under: number; readonly over: number } {
  const near = BESIDE * size;
  const { from: first, to: last } = reachOf(rows);
  const isPast = ({ runs: [one, ...more], blanks }: Row): boolean =>
    more.length === 0 &&
    one!.from <= Math.min(low, Math.max(low - near, first)) + SAME_PLACE &&
    one!.to >= Math.max(high, Math.min(high + near, last)) - SAME_PLACE &&
    blanks.every(({ from, to, isEven }) => isEven || to < low - near || from > high + near);
  // They come from the lowest up.
  const past = rows.filter(isPast).map(({ at }) => at);
  const under = past.findLast((at) => at < foot) ?? Number.NEGATIVE_INFINITY;
  const over = past.find((at) => at > foot) ?? Number.POSITIVE_INFINITY;
  return { by: rows.filter(({ at }) => at > under && at < over), under, over };
}
/** From where to where the rows of a page reach. */
const reachOf = (rows: readonly Row[]): Run => ({
  from: Math.min(...rows.map(({ runs }) => runs[0]!.from)),
  to: Math.max(...rows.map(({ runs }) => runs.at(-1)!.to)),
});

const isNear = (a: number, b: number): boolean => Math.abs(a - b) <= SAME_PLACE;
const middleOfRun = ({ from, to }: Run): number => (from + to) / 2;

/** Whether a column begins between two runs of a line, some way apart: by what stands on the other rows. `isEven` says whether
 *  the blank between them is as wide as others, and is null behind the sign before a part of a list. */
function isColumn(
  rows: readonly Row[],
  { to: low }: Run,
  { from: high, to: end, firstTo }: Run & { readonly firstTo: number },
  isEven: boolean | null,
  { at: foot, size }: Frame,
): boolean {
  const gap = high - low;
  if (gap <= BLANK * size) return false;
  let [many, near] = [0, 0];
  for (const { at, runs, blanks } of rows) {
    // Another row leaves as much room at the same place.
    if (
      gap > APART * size &&
      runs.some((one, i) => i > 0 && Math.min(one.from, high) - Math.max(runs[i - 1]!.to, low) > 0)
    )
      return true;
    // What stands apart on its own row and begins behind the one and before the other's first word ends, as the head of
    // a column does wherever in that it is set, needs no second.
    const isHead = (one: Run, i: number): boolean =>
      i > 0 && one.from >= low - SAME_PLACE && one.from <= firstTo + SAME_PLACE;
    if (runs.some(isHead)) return true;
    // Nor does what begins, or ends its first word, where a word near it does, if one of the two is parted from what is
    // before it otherwise than words are: the sums of a table that has two rows alone.
    const isPlace = ({ to, isEven: isWords }: Blank, i: number): boolean =>
      !(isEven && isWords) && (isNear(to, high) || isNear(blanks[i + 1]?.from ?? runs.at(-1)!.to, firstTo));
    const isNearby = Math.abs(at - foot) <= NEARBY * size;
    if (isEven !== null && isNearby && blanks.some(isPlace)) return true;
    // Where the two stand no further apart than words do, only what follows something else on its row is a column's.
    const isShared = (one: Run, i: number): boolean =>
      (isNear(one.from, high) && (i > 0 || gap > WIDE * size)) ||
      (gap > WIDE * size && (isNear(one.to, low) || (isNear(one.to, end) && one.from >= low - SAME_PLACE)));
    if (runs.some(isShared)) many++;
    // A table's cells may stand as close as words on some of its rows.
    else if (isNearby && blanks.some(({ to }) => isNear(to, high))) near++;
    if (many === 2 || (many === 1 && near > 0)) return true;
  }
  return false;
}

/** A side of something that stays on a line and ends it, the way that goes; `isLow` for a drawing of the line's own height. */
interface Side {
  readonly at: number;
  readonly isLow: boolean;
  readonly of: Run;
}

/** What a page paints and has laid on it. */
interface Page {
  readonly letters: readonly Letter[];
  readonly drawn: readonly Drawn[];
  readonly clips: readonly Rect[];
  readonly laid: readonly Laid[];
  readonly sheet: Rect;
  /** The letters covered, each with the areas that cover it; and the areas that somebody drew. */
  readonly gone: ReadonlyMap<Letter, readonly Area[]>;
  readonly byHand: readonly Rect[];
  readonly rows: (by: Frame) => readonly Row[];
  readonly isCleared: boolean;
}

interface Found {
  readonly stretch: Omit<Stretch, "set">;
  /** All that stands in it, in its order; those covered among them. */
  readonly items: readonly Letter[];
  /** From where to where they stood, the way their line goes. */
  readonly old: Run;
  /** Whether something that stays ends it, on either side, and whether the words stand on a picture. */
  readonly isEnded: boolean;
  /** Whether what stands before a part of a list begins it. */
  readonly isSigned: boolean;
  readonly isScan: boolean;
}
/** What ends a line; `isSign` where it is what stands before a part of a list, whose width no words set. */
type End = Run & { readonly isSign?: boolean };

/** Whether what stands before the first blank of a line is the sign of a part of a list. */
const isSign = (letters: readonly Letter[], { gone }: Pick<Page, "gone">): boolean =>
  letters.length < 6 && !letters.some((one) => gone.has(one)) && SIGN.test(letters.map(({ says }) => says).join(""));

/** From the letters of `area` outward, all that stands on their line up to what ends it on either side. */
function stretchOf(page: Page, area: Area, own: readonly Letter[], frame: Frame): Found {
  const { along, goes, size, strip, band } = frame;
  const across = along === 0 ? 1 : 0;
  const high = band[1] - band[0];
  const spanOf = (box: Rect): Run =>
    goes > 0 ? { from: box[along], to: box[along + 2]! } : { from: -box[along + 2]!, to: -box[along] };
  const middleOf = (one: Letter): number => (beginOf(one, frame) + endOf(one, frame)) / 2;
  const holds = (box: Rect, one: Letter): boolean => {
    const { from, to } = spanOf(box);
    return meetsStrip(box, strip, across) && from <= middleOf(one) && to >= middleOf(one);
  };
  const isScan = page.drawn.some(({ is, box }) => is === "picture" && own.some((one) => holds(box, one)));
  const onLine = page.letters.filter((one) => goesAlong(one.em, frame) && meetsStrip(one.box, strip, across));
  const isLarge = (one: Letter): boolean => sizeOf(one.box, along) > LARGE * size;
  const items = onLine
    .filter((one) => !isLarge(one) && (isScan || one.isSeen || page.gone.has(one)))
    .sort((a, b) => beginOf(a, frame) - beginOf(b, frame));

  const sides: Side[] = [];
  const whole = spanOf(page.sheet);
  const add = (box: Rect, isLow: boolean): void => {
    const of = spanOf(box);
    // As wide as the sheet, it is its ground.
    if (!meetsStrip(box, strip, across) || of.to - of.from >= 0.9 * (whole.to - whole.from)) return;
    sides.push({ at: of.from, isLow, of }, { at: of.to, isLow, of });
  };
  const isLow = (box: Rect): boolean => box[across + 2]! - box[across] <= LOW * high;
  for (const { is, box } of page.drawn) add(box, is !== "picture" && isLow(box));
  for (const box of page.clips) if (!isLow(box)) add(box, false);
  for (const one of page.laid) if (one.isField || (!one.isOfWords && !isLow(one.box))) add(one.box, false);
  for (const box of page.byHand) add(box, false);
  for (const one of onLine) if (isLarge(one)) add(one.box, false);

  // An upright line of a table's cell, however close words come to it.
  const isDivider = ({ of }: Side): boolean => of.to - of.from < size / 4;
  const rows = page.rows(frame).filter(({ at }) => !isOwn(at, frame));
  const isTogether = (a: Letter, b: Letter): boolean =>
    page.gone.get(a)?.some((one) => page.gone.get(b)?.includes(one)) ?? false;
  // What ends the line between one letter and the next; each side of it by itself, where it is a drawing.
  const runs = runsOf(items, frame);
  const blanks = new Map(blanksOf(items, frame).map((one) => [one.to, one]));
  // Between which two letters each side stands, by the first of them.
  let far = Number.NEGATIVE_INFINITY;
  const middles = items.map((one) => (far = Math.max(far, middleOf(one))));
  const between = new Map<number, Side[]>();
  for (const side of sides) {
    let [low, top] = [0, middles.length];
    while (low < top) {
      const half = (low + top) >> 1;
      if (middles[half]! < side.at) low = half + 1;
      else top = half;
    }
    between.set(low - 1, [...(between.get(low - 1) ?? []), side]);
  }
  const firstWordTo = (i: number): number => {
    let to = endOf(items[i]!, frame);
    for (const one of items.slice(i + 1)) {
      if (beginOf(one, frame) - to > BLANK * size) break;
      to = Math.max(to, endOf(one, frame));
    }
    return to;
  };
  const isDot = ({ of, isLow }: Side): boolean =>
    isLow && of.to - of.from < size / 2 && !sides.some(({ at }) => at < of.from) && beginOf(items[0]!, frame) > of.to;
  const endBetween = (i: number): End | null => {
    const [a, b] = [items[i]!, items[i + 1]!];
    if (isTogether(a, b)) return null;
    const run = { from: runs[i]!.reached, to: beginOf(b, frame) };
    const gap = run.to - run.from;
    const here = (between.get(i) ?? []).filter((side) => !side.isLow || gap > WIDE * size || isDivider(side));
    if (here.length > 0)
      return { from: Math.min(...here.map(({ at }) => at)), to: Math.max(...here.map(({ at }) => at)) };
    const [before, after] = [
      { from: runs[i]!.began, to: run.from },
      { from: run.to, to: runs[i + 1]!.ends, firstTo: firstWordTo(i + 1) },
    ];
    // A blank as wide as others parts words, unless the rows next to it say otherwise.
    const isEven = blanks.get(run.to)?.isEven ?? false;
    const by = isEven ? rowsBy(rows, frame, run).by : rows;
    const isListed = isSign(items.slice(0, i + 1), page);
    if (!isColumn(by, before, after, isListed ? null : isEven, frame)) return null;
    const at = run.to - Math.min(gap / 2, SPACE * size);
    return { from: at, to: at, isSign: isListed };
  };
  const [one, last] = [items.indexOf(own[0]!), items.indexOf(own.at(-1)!)];
  let [i, k] = [Math.min(one, last), Math.max(one, last)];
  let [before, after]: [End | null, End | null] = [null, null];
  while (i > 0 && !(before = endBetween(i - 1))) i--;
  while (k < items.length - 1 && !(after = endBetween(k))) k++;
  const here = items.slice(i, k + 1);
  const [begins, ends] = [beginOf(here[0]!, frame), Math.max(...here.map((x) => endOf(x, frame)))];
  // Past the last letter, a low drawing that ends with the words was made to fit them, and goes.
  const isFitted = ({ from, to }: Run): boolean =>
    (to > begins && to <= ends + high) || (from > begins + high / 2 && from < ends);
  const outer = sides.filter((side) => !side.isLow || !isFitted(side.of));
  const [low, top] = [middleOf(here[0]!), middleOf(here.at(-1)!)];
  const nearest = (isAfter: boolean): Side | undefined =>
    outer.filter(({ at }) => (isAfter ? at > top : at < low)).sort((a, b) => (isAfter ? a.at - b.at : b.at - a.at))[0];
  const [left, right] = [before ? undefined : nearest(false), after ? undefined : nearest(true)];
  const [first, end] = [before?.to ?? left?.at ?? null, after?.from ?? right?.at ?? null];
  const isSigned = before?.isSign ?? (left !== undefined && left.of.to === left.at && isDot(left));
  const [from, to] = [first ?? whole.from - OFF, end ?? whole.to + OFF];
  const shows = [Math.max(from, whole.from), Math.min(to, whole.to)] as const;
  const covered = here.flatMap((x) => page.gone.get(x) ?? []);
  const reach = [area, ...covered].map(({ rect }) => rect);
  return {
    stretch: {
      ...{ along, goes, strip, size },
      ...(goes > 0 ? { from, to, shows } : { from: -to, to: -from, shows: [-shows[1], -shows[0]] as const }),
      band: [Math.min(...reach.map((r) => r[across])), Math.max(...reach.map((r) => r[across + 2]!))],
    },
    items: here,
    old: { from: begins, to: ends },
    isEnded: (first !== null && !isSigned) || end !== null,
    isSigned,
    isScan,
  };
}
/** Whether a row's foot is that of a line, or of what is raised or lowered on it. */
const isOwn = (at: number, frame: Frame): boolean => Math.abs(at - frame.at) <= 0.4 * frame.size;

/** Of each letter of a line, where the run it stands in began, how far the line had come after it, and where that run ends. */
function runsOf(items: readonly Letter[], frame: Frame): readonly { began: number; reached: number; ends: number }[] {
  const out: { began: number; reached: number; ends: number }[] = [];
  const isApart = (i: number): boolean =>
    i === 0 || beginOf(items[i]!, frame) - out[i - 1]!.reached > APART * frame.size;
  for (const [i, one] of items.entries()) {
    const [from, to] = [beginOf(one, frame), endOf(one, frame)];
    const last = isApart(i) ? null : out[i - 1]!;
    out.push({ began: last?.began ?? from, reached: Math.max(last?.reached ?? to, to), ends: 0 });
  }
  for (let i = items.length - 1; i >= 0; i--)
    out[i]!.ends = i + 1 < items.length && !isApart(i + 1) ? out[i + 1]!.ends : out[i]!.reached;
  return out;
}

/** A line set anew from its beginning on: each letter by how far on it stands, and each mark. */
interface Setting {
  readonly letters: readonly { readonly one: Letter; readonly at: number }[];
  readonly marks: readonly Run[];
  readonly wide: number;
}

/** Sets a line's words one after another by their font's own widths, or answers null where they lie over each other. */
function setAnew(items: readonly Letter[], gone: Page["gone"], frame: Frame): Setting | null {
  const letters: { one: Letter; at: number }[] = [];
  const marks: Run[] = [];
  // Signs that a font has no letters for all say the same, and are alike only where they are written alike.
  const isAlike = (a: Letter | undefined, b: Letter): boolean => a?.says === b.says && a.as?.code === b.as?.code;
  let pen = 0;
  // The last letter that stays, where nothing covered stands behind it; and how far the line had come.
  let last: { readonly one: Letter; readonly at: number } | null = null;
  let [reached, isMarked, alike] = [Number.NEGATIVE_INFINITY, false, 0];
  for (const [i, one] of items.entries()) {
    const [from, to] = [beginOf(one, frame), endOf(one, frame)];
    if (gone.has(one)) {
      if (!isMarked) {
        if (last !== null) pen += (from - reached > BLANK * frame.size ? SPACE : CLOSE) * frame.size;
        marks.push({ from: pen, to: pen + MARK * frame.size });
        pen += MARK * frame.size;
      }
      [isMarked, last, reached] = [true, null, to];
      continue;
    }
    const size = Math.max(sizeOf(one.box, frame.along), last ? sizeOf(last.one.box, frame.along) : 0);
    const gap = from - reached;
    alike = last && isAlike(last.one, one) && FILLS.test(one.says) ? alike + 1 : 1;
    if (alike === 1 && FILLS.test(one.says)) {
      let many = i;
      while (isAlike(items[many], one) && !gone.has(items[many]!)) many++;
      if (many - i < 4) alike = Number.NEGATIVE_INFINITY;
    }
    if (alike > 3) {
      reached = Math.max(reached, to);
      continue;
    }
    let at = pen;
    if (last !== null) {
      const over = endOf(last.one, frame) - from;
      const least = Math.min(endOf(last.one, frame) - beginOf(last.one, frame), to - from);
      if (over > least / 2) {
        // An accent, or a letter printed twice to be bold: any other two were never read as one line.
        const isWord = [last.one, one].every(({ says }) => /[\p{L}\p{N}]/u.test(says));
        if (isWord && last.one.says !== one.says) return null;
        at = last.at + from - beginOf(last.one, frame);
      } else if (gap > BLANK * size) at = pen += (gap > APART * size ? 1 : SPACE) * size;
    } else if (isMarked) at = pen += (gap > BLANK * size ? SPACE : CLOSE) * size;
    last = { one, at };
    letters.push(last);
    isMarked = false;
    pen = Math.max(pen, at + one.as!.width * heightOf(one, frame));
    reached = Math.max(reached, to);
  }
  return { letters, marks, wide: pen };
}
/** How high a letter's own unit is, across its line. */
const heightOf = ({ em }: Letter, { along }: Pick<Frame, "along">): number => Math.abs(em[along === 0 ? 3 : 2]);

/** Where a line that is set anew begins. Of where it had begun, ended and had its middle, that stays which most other rows
 *  share, by their places; and where none shares any, it begins as the page does. `isWeak` where that may be chance, or a
 *  block's that is as wide as its longest line. */
function beginningOf(
  { from, to }: Run,
  items: Run,
  wide: number,
  rows: readonly Row[],
  sheet: Run,
): { readonly at: number; readonly isBegun: boolean; readonly isWeak: boolean } {
  const within = rows.flatMap(({ runs, isCut }) =>
    isCut ? [] : [runs.filter((one) => one.from >= from - SAME_PLACE && one.to <= to + SAME_PLACE)],
  );
  const least = Math.min(...within.flat().map((one) => one.from));
  const places: readonly ((one: Run) => number)[] = [(one) => one.from, (one) => one.to, middleOfRun];
  const ways = places.map((place) => {
    const shared = within.flatMap((runs) =>
      runs
        .map(place)
        .filter((at) => isNear(at, place(items)))
        .slice(0, 1),
    );
    return { many: shared.length, at: Math.min(...shared) };
  });
  // One that begins as the page does goes on doing so, whatever else it shares.
  const isPages = ways[0]!.many > 0 && ways[0]!.at <= least + SAME_PLACE;
  const others = within.flat();
  const isBegun = (one: Run): boolean => isNear(one.from, items.from);
  // A block set in the middle of the page, or at its right, begins the page's lines where nothing else stands on it; and what
  // is set over the middle or the end of a line, and begins elsewhere, may be the head of a column as wide as it.
  const isLongest = !others.some((one) => isBegun(one) && one.to >= items.to - SAME_PLACE);
  const isHeaded =
    !others.some((one) => isBegun(one) && isNear(one.to, items.to)) &&
    others.some((one) => !isBegun(one) && (isNear(one.to, items.to) || isNear(middleOfRun(one), middleOfRun(items))));
  const isMiddle = [sheet, ...(rows.length > 0 ? [reachOf(rows)] : [])].some((one) =>
    isNear(middleOfRun(items), middleOfRun(one)),
  );
  const isBlocks = items.from > sheet.from + MARGIN * (sheet.to - sheet.from) || (isLongest && isMiddle) || isHeaded;
  const most = Math.max(...ways.map(({ many }) => many));
  const way = isPages ? 0 : ways.findIndex(({ many }) => many === most);
  if (most === 0)
    return { at: Number.isFinite(least) ? least : from + (to - from) / 10, isBegun: false, isWeak: false };
  const { at } = ways[way]!;
  return { at: at - [0, wide, wide / 2][way]!, isBegun: way === 0, isWeak: way === 0 ? isBlocks : most === 1 };
}

/** Whether a line is shown to stand free on its page, so that nothing around it may stand as it does because of how long the
 *  line was. Up and down from it each row is looked at, to the first that runs on past its end as a sentence does: on none of
 *  them does anything begin behind that end, or, where the line doesn't begin as others do (`isBegun`), end before it did.
 *  And past such rows too no column, and no side of a drawing, is near either. */
function isFree(
  page: Page,
  { stretch, old, items }: Pick<Found, "old" | "items"> & { readonly stretch: Stretch },
  frame: Frame,
  isBegun: boolean,
  shapes: readonly Rect[],
): boolean {
  const { along, goes, at: foot, size } = frame;
  const across = along === 0 ? 1 : 0;
  const near = BESIDE * size;
  const isAfter = (at: number): boolean => at >= old.to - SAME_PLACE;
  const isBefore = (at: number): boolean => !isBegun && at <= old.from + SAME_PLACE;
  const isAtEnd = (at: number): boolean => isAfter(at) && at <= old.to + near;
  const isAtStart = (at: number): boolean => isBefore(at) && at >= old.from - near;
  const rows = page.rows(frame).filter(({ at }) => !isOwn(at, frame));
  const isColumns = ({ runs, blanks }: Row): boolean =>
    runs.some((one, i) => i > 0 && (isAtEnd(one.from) || isAtStart(runs[i - 1]!.to))) ||
    blanks.some((one) => !one.isEven && (isAtEnd(one.to) || isAtStart(one.from)));
  if (rows.some((row) => Math.abs(row.at - foot) <= NEARBY * size && isColumns(row))) return false;
  // Shorter words of a column set to the right begin behind these and end with them, though the next column stands no further
  // off than a word: so on the next row, up or down, that goes on past the line.
  const isSetRight = ({ runs, blanks }: Row): boolean =>
    runs[0]!.from > old.from + SAME_PLACE && blanks.some((one) => isNear(one.from, old.to));
  const onward = rows.filter(({ runs }) => runs.at(-1)!.to > old.to + size);
  if (
    [onward.findLast(({ at }) => at < foot), onward.find(({ at }) => at > foot)].some((row) => row && isSetRight(row))
  )
    return false;
  // What is set to the middle of the page, or to its right margin, goes by the sheet.
  const middle = middleOfRun(sheetRun(page.sheet, frame));
  const text = reachOf(rows);
  const isSheets = (one: Run): boolean =>
    Math.abs(middleOfRun(one) - middle) < size / 3 ||
    (isNear(one.to, text.to) && Math.abs(middleOfRun(text) - middle) < size / 3);
  const { by, under, over } = rowsBy(rows, frame, isBegun ? { from: old.to, to: old.to } : old);
  const isLoose = (row: Row): boolean =>
    !(row.runs.length === 1 && isSheets(row.runs[0]!)) && row.runs.some((one) => isAfter(one.from) || isBefore(one.to));
  if (by.some((row) => isColumns(row) || isLoose(row))) return false;
  // Nor does a column go on past them, over the line and beneath it, as a table's does whose groups have heads of their own.
  const columnsOn = (side: 1 | -1): readonly number[] => {
    const beyond = rows.filter(({ at }) => side * (at - foot) > 0 && Math.abs(at - foot) <= 3 * NEARBY * size);
    const all = beyond.flatMap(({ runs }) => runs.filter((one, i) => i > 0 && isAfter(one.from) && !isSheets(one)));
    return [...new Set(all.flatMap(({ from, to }) => [Math.round(from * 10), Math.round(to * 10)]))];
  };
  const above = columnsOn(1);
  if (columnsOn(-1).some((one) => above.some((other) => isNear(one / 10, other / 10)))) return false;
  // Nor may the side of a drawing that doesn't go by the sheet, nor beneath or behind some words of another line. One in the
  // middle of the sheet may be as wide as some words all the same, but for one half as wide as that.
  const isRule = (one: Run): boolean =>
    isSheets(one) && one.to - one.from >= (page.sheet[along + 2]! - page.sheet[along]) / 2;
  const isOfWords = (box: Rect, { from, to }: Run): boolean =>
    rows.some(
      ({ at, runs, blanks }) =>
        at >= box[across] - size &&
        at <= box[across + 2]! + size &&
        (runs.some((one) => isNear(one.from, from)) || blanks.some((one) => isNear(one.to, from))) &&
        (runs.some((one) => isNear(one.to, to)) || blanks.some((one) => isNear(one.from, to))),
    );
  const isDrawnBy = (box: Rect): boolean => {
    if (goesWith(stretch, box)) return false;
    const [a, b] = [goes * box[along], goes * box[along + 2]!];
    const one = { from: Math.min(a, b), to: Math.max(a, b) };
    const isOn = (low: number, high: number): boolean => box[across + 2]! >= low && box[across]! <= high;
    if (isOn(foot - NEARBY * size, foot + NEARBY * size) && [a, b].some((at) => isAtEnd(at) || isAtStart(at)))
      return true;
    return isOn(under, over) && (isAfter(one.to) || isBefore(one.from)) && !isRule(one) && !isOfWords(box, one);
  };
  const own = new Set(items);
  // A program that shrinks words to fit their cell tells by their size how long they were.
  const isSized = page.letters.some(
    (one) =>
      !own.has(one) &&
      goesAlong(one.em, frame) &&
      Math.abs(sizeOf(one.box, along) - sizeOf(items[0]!.box, along)) < size / 200,
  );
  const isEven = blanksOf(items, frame, usualOf(page.rows(frame))).every(
    (one) =>
      one.isEven ||
      isSign(
        items.filter((letter) => beginOf(letter, frame) < one.from),
        page,
      ),
  );
  return isSized && isEven && !shapes.some(isDrawnBy);
}
/** Whether a letter raised or lowered too far to be of a line stands by some of it, as the number of a note may. */
function isRaisedBy({ letters }: Page, { from, to }: Run, frame: Frame): boolean {
  const { along, at, size, strip } = frame;
  const across = along === 0 ? 1 : 0;
  return letters.some(
    (one) =>
      Math.abs(one.em[4 + across]! - at) <= RAISED * size &&
      goesAlong(one.em, frame) &&
      !meetsStrip(one.box, strip, across) &&
      beginOf(one, frame) < to + size / 2 &&
      endOf(one, frame) > from,
  );
}

/** What a page is clipped to that several parts of it are, one over or beside another, as the cells of a column are. */
function cellsOf(clips: readonly Rect[]): readonly Rect[] {
  const by = new Map<string, Rect[]>();
  for (const box of clips)
    for (const k of [0, 1] as const) {
      const key = `${k} ${Math.round(box[k])} ${Math.round(box[k + 2]!)}`;
      const had = by.get(key) ?? [];
      if (had.length < 2 && !had.some((one) => isNear(one[1 - k]!, box[1 - k]!))) by.set(key, [...had, box]);
    }
  return [...by.values()].flatMap((all) => (all.length > 1 ? all : []));
}

/** A page's sheet from side to side, the way a line goes. */
const sheetRun = (sheet: Rect, { along, goes }: Frame): Run =>
  goes > 0 ? { from: sheet[along], to: sheet[along + 2]! } : { from: -sheet[along + 2]!, to: -sheet[along] };

/** What is written in a stretch where words stand beside those covered: them, or black alone where they can't be set anew
 *  and still say what they said. */
async function settingOf(
  page: Page,
  { stretch, items, old, isScan }: Found,
  frame: Frame,
  fontOf: (v: PdfValue) => Promise<FontUse | null>,
): Promise<NonNullable<Stretch["set"]>> {
  const { along, goes, band, strip } = stretch;
  const across = along === 0 ? 1 : 0;
  const [low, top] = stretch.shows;
  const bounds: Run = goes > 0 ? { from: low, to: top } : { from: -top, to: -low };
  const rectOf = ({ from, to }: Run, [low, high] = band): Rect => {
    const [a, b] = goes > 0 ? [from, to] : [-to, -from];
    return along === 0 ? [a, low, b, high] : [low, a, high, b];
  };
  const black = { letters: [], marks: [rectOf(bounds)] };
  const seen = items.filter((one) => one.isSeen || page.gone.has(one));
  const others = seen.filter((one) => !page.gone.has(one));
  const isOver = ({ box }: Pick<Drawn, "box">, one: Letter): boolean => {
    const middle = (one.box[along] + one.box[along + 2]!) / 2;
    return meetsStrip(box, strip, across) && box[along] <= middle && box[along + 2]! >= middle;
  };
  // Words struck through, or with something laid over them, would be shown as if they weren't.
  const isStruck = page.drawn.some((d) => {
    const high = d.box[across + 2]! - d.box[across];
    const isLaid = d.is !== "stroked" || high <= LOW * (band[1] - band[0]);
    return others.some((one) => isOver(d, one) && (high < stretch.size / 4 || (isLaid && d.order > one.order)));
  });
  const isUnfit =
    isScan ||
    page.isCleared ||
    isStruck ||
    isRaisedBy(page, old, frame) ||
    page.laid.some((one) => one.isStrike && meets(one.box, rectOf(bounds, strip))) ||
    items.some((one) => one.isFromRight || one.isLayered || isMirrored(one.em) || !isLevel(one, along)) ||
    others.some((one) => one.as === null);
  const setting = isUnfit ? null : setAnew(seen, page.gone, frame);
  if (setting === null || setting.wide > bounds.to - bounds.from) return black;
  const { at } = beginningOf(
    bounds,
    old,
    setting.wide,
    page.rows(frame).filter((row) => !isOwn(row.at, frame)),
    sheetRun(page.sheet, frame),
  );
  const begin = Math.min(Math.max(at, bounds.from), bounds.to - setting.wide);
  // Pale letters stood on a ground that goes with the line.
  const probe: Stretch = { ...stretch, set: black };
  const grounds = page.drawn.filter((d) => d.is === "filled" && goesWith(probe, d.box));
  const letters: SetLetter[] = [];
  let ended: number | null = null;
  for (const { one, at: on } of setting.letters) {
    const as = one.as!;
    const use = await fontOf(as.font);
    if (use === null) return black;
    const { em, says } = one;
    const [high, place] = [goes * heightOf(one, frame), goes * (begin + on)];
    const to: SetLetter["to"] =
      along === 0 ? [high, 0, em[2], em[3], place, em[5]] : [0, high, em[2], em[3], em[4], place];
    const ink = grounds.some((d) => isOver(d, one)) ? { space: null, by: "0 g" } : as.ink;
    const last = letters.at(-1);
    const isNext = ended === on && last!.to.every((n, i) => i === 4 + along || n === to[i]);
    ended = on + as.width * heightOf(one, frame);
    letters.push({ to, isNext, says, as: { ...as, ink }, use });
  }
  const marks = setting.marks.map(({ from, to }) => rectOf({ from: begin + from, to: begin + to }));
  return { letters, marks };
}

/** The areas of a page, each that was made to fit some words (`isFitted`) with what covers it and what becomes of its line.
 *  Where other words stand on that, up to a column, a drawing or a field beside them, they are set anew, or go under the
 *  black with it where they can't be; else the black goes along the line as far, whatever words went. An area that somebody
 *  drew is as they drew it. And the places by which the page still tells how wide the words were, and whether letters that
 *  show nothing went with a line. */
export async function withBlack(
  walk: Walk,
  page: number,
  { box: sheet }: Sheet,
  areas: readonly Area[],
  isFitted: (place: number) => boolean,
  isCleared: boolean,
): Promise<{ readonly areas: readonly Area[]; readonly followed: readonly number[]; readonly isLess: boolean }> {
  const { graph: g } = walk;
  const plain = await contentOf(g, page);
  const fitted = areas.filter(({ place }) => isFitted(place));
  if (plain === null || fitted.length === 0) return { areas, followed: [], isLess: false };
  const sight = new Sight(g, sheet);
  const shown = new Shown("marks", {
    isWanted: (box) =>
      fitted.some(({ rect: r }) => (box[0] < r[2] && box[2] > r[0]) || (box[1] < r[3] && box[3] > r[1])),
    isHidden: (layer) => sight.layerOf(layer) !== "yes",
  });
  await walkContent(new Walk(g, null), plain, g.inherited(page, "Resources"), SAME, [], shown);
  const { letters, drawn } = shown.marks!;
  const laid = annotationsOf(g, page).flatMap((a) => laidOf(g, a) ?? []);
  // What holds all that is written, and is as large as a page's middle, is no box: a browser clips a page to its margins.
  const clips = shown.marks!.clips.filter(
    (box) =>
      ([0, 1] as const).some((k) => box[k + 2]! - box[k] < (sheet[k + 2]! - sheet[k]) / 2) ||
      letters.some(({ box: one }) => one[2] <= box[0] || one[0] >= box[2] || one[3] <= box[1] || one[1] >= box[3]),
  );
  const gone = new Map<Letter, readonly Area[]>();
  for (const one of letters) {
    const by = fitted.filter(({ rect }) => meets(one.box, rect));
    if (by.length > 0) gone.set(one, by);
  }
  const rows = new Map<string, readonly Row[]>();
  const all: Page = {
    ...{ letters, drawn, clips, laid, sheet, gone, isCleared },
    byHand: areas.flatMap(({ rect, place }) => (isFitted(place) ? [] : [rect])),
    rows: (by) => {
      const key = `${by.along} ${by.goes}`;
      const had = rows.get(key) ?? rowsOf(letters, by, new Set(gone.keys()));
      rows.set(key, had);
      return had;
    },
  };
  const fontOf = async (v: PdfValue): Promise<FontUse | null> => (await walk.font(v))?.use ?? null;

  const lines = areas.map(({ rect, place }) => {
    if (!isFitted(place)) return null;
    const own = letters.filter(({ box }) => meets(box, rect));
    const along = own.length > 0 ? alongOf(own) : rect[2] - rect[0] >= rect[3] - rect[1] ? 0 : 1;
    const isHands = all.byHand.some((box) => meets(box, rect));
    const isHeld = all.byHand.some((r) => r[0] <= rect[0] && r[1] <= rect[1] && r[2] >= rect[2] && r[3] >= rect[3]);
    const goes = own[0] ? goesOf(own[0], along) : 1;
    return { own, along, goes, isHeld, frame: isHands ? null : frameOf(rect, own) } as const;
  });
  // What goes with an area, with this one or another, stops no black: it would end where the words did.
  const stays = (box: Rect): boolean => !areas.some(({ rect }) => meets(box, rect));
  const kept = letters.filter(({ box }) => stays(box));
  const shapes = drawn.flatMap(({ box }) =>
    stays(box) && !lines.some((l, i) => l && isFittedTo(box, areas[i]!.rect, l)) ? [box] : [],
  );
  const beside = [...shapes, ...laid.flatMap(({ box }) => (stays(box) ? [box] : []))];
  // A browser breaks the line beneath words where a letter reaches below them, and its page tells that though the line goes.
  const isUnderlined = (own: readonly Letter[], { along, at, size }: Frame): boolean => {
    const across = along === 0 ? 1 : 0;
    const up = own[0]!.em[2 + across]! > 0 ? 1 : -1;
    return drawn.some(({ box }) => {
      const [a, b] = [up * (box[across] - at), up * (box[across + 2]! - at)];
      const isLine = Math.abs(b - a) < size / 4 && Math.max(a, b) <= size / 20 && Math.min(a, b) >= -0.35 * size;
      const isGround = box[along + 2]! - box[along] >= 0.9 * (sheet[along + 2]! - sheet[along]);
      return (
        isLine && !isGround && own.some((one) => box[along] < one.box[along + 2]! && box[along + 2]! > one.box[along])
      );
    });
  };
  // Of words that are parts of the file's structure by themselves the empty parts stay, and tell how many went.
  const isMarkedApart = (own: readonly Letter[]): boolean => new Set(own.map(({ mark }) => mark)).size > 1;
  const notes = laid.flatMap(({ box, isOfWords }) => (!isOfWords && stays(box) ? [box] : []));
  const sidesBeside = [...shapes, ...cellsOf(clips), ...notes];
  const told = new Set<number>();
  // By each letter covered what became of its stretch: several places may stand in one.
  const done = new Map<Letter, { readonly stretch: Stretch; readonly isTold: boolean; readonly isAlone: boolean }>();
  const out: Area[] = [];
  for (const [i, area] of areas.entries()) {
    const line = lines[i];
    if (!line) {
      out.push(area);
      continue;
    }
    const { rect } = area;
    const { along, goes, own, isHeld, frame } = line;
    if (isMarkedApart(own)) told.add(i);
    if (frame) {
      let had = done.get(own[0]!);
      if (!had) {
        const found = stretchOf(all, area, own, frame);
        const isAlone = found.items.every((one) => gone.has(one));
        const made = isAlone ? null : await settingOf(all, found, frame, fontOf);
        const to: Stretch = { ...found.stretch, set: made };
        const whole = sheetRun(sheet, frame);
        const others = all.rows(frame).filter((row) => !isOwn(row.at, frame));
        // Where nothing ends the line it may stand anywhere on the sheet.
        const { isBegun, isWeak } = beginningOf(whole, found.old, 0, others, whole);
        const isTold =
          found.isEnded ||
          isWeak ||
          (found.isSigned && !isBegun) ||
          isUnderlined(own, frame) ||
          isRaisedBy(all, found.old, frame) ||
          !own.every((one) => isLevel(one, along)) ||
          !isFree(all, { ...found, stretch: to }, frame, isBegun, sidesBeside);
        had = { stretch: to, isTold, isAlone };
        for (const one of found.items) if (gone.has(one)) done.set(one, had);
      }
      const { stretch, isTold, isAlone } = had;
      const across = along === 0 ? 1 : 0;
      const band = isAlone ? ([rect[across], rect[across + 2]!] as const) : stretch.band;
      let [from, to] = stretch.shows;
      let isNoted = false;
      if (isAlone)
        for (const { box } of laid) {
          if (!stays(box) || !meetsStrip(box, band, across)) continue;
          isNoted = true;
          if (box[along] < rect[along]) from = Math.max(from, Math.min(box[along + 2]!, rect[along]));
          else to = Math.min(to, Math.max(box[along], rect[along + 2]!));
        }
      const black: Rect = along === 0 ? [from, band[0], to, band[1]] : [band[0], from, band[1], to];
      if (isTold || isNoted || (isAlone && isFollowed(rect, line, [], beside))) told.add(i);
      out.push({ ...area, line: { along, goes, black, stretch } });
      continue;
    }
    let [from, to] = [Math.min(sheet[along], rect[along]), Math.max(sheet[along + 2]!, rect[along + 2]!)];
    const band: Rect = along === 0 ? [-1e9, rect[1], 1e9, rect[3]] : [rect[0], -1e9, rect[2], 1e9];
    const onLine = kept.filter(({ box }) => isOnLine(box, rect, along));
    const ends = [...onLine.map(({ box }) => box), ...beside.filter((box) => meets(box, band))];
    for (const one of ends) {
      // One that reaches a hair into the area stands beside it all the same.
      if (one[along] < rect[along]) from = Math.max(from, Math.min(one[along + 2]!, rect[along]));
      else to = Math.min(to, Math.max(one[along], rect[along + 2]!));
    }
    // On a line that isn't level, on several or with letters one beneath another, nothing is closed up or shown.
    if ((own.length > 0 && !isHeld) || isSlanted(rect, along, own) || isFollowed(rect, line, onLine, beside))
      told.add(i);
    const black: Rect = along === 0 ? [from, rect[1], to, rect[3]] : [rect[0], from, rect[2], to];
    out.push({ ...area, line: { along, goes, black } });
  }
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
  const isLess = letters.some(
    (one) =>
      !one.isSeen && !gone.has(one) && out.some(({ line }) => line?.stretch && isIn(line.stretch, one.em, one.box)),
  );
  return { areas: out, followed: areas.flatMap(({ place }, i) => (told.has(i) ? [place] : [])), isLess };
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
