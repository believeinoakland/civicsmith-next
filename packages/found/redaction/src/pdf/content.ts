// The walk of what a page paints. It follows each letter, picture and shape to its place on the page, reads the page's
// text and which codes of each font show, and, where areas are given, writes the content again without what is in them:
// a letter goes and those after it stay where they were, how far it reached told only by them, and what was written for it
// alone with it; a picture is cut (`pictures.ts`); a shape goes whole. Of a line that `widths.ts` closed up all letters go,
// and it is written once, as it was set there, where the first that stays of it came.

import { type PdfValue, pdfWeight } from "@civicsmith/found-formats-pdf";
import { bytesOf, concat, latin1 } from "../platform.ts";
import { Room, unproven } from "../refusal.ts";
import { BOTTOM, type Code, Font, TOP } from "./fonts.ts";
import {
  compressed,
  copyOf,
  type Dict,
  dict,
  type Graph,
  isStream,
  list,
  matrixText,
  nameOf,
  nameText,
  numberText,
  placeText,
  ref,
  refOf,
  type Stream,
  steady,
  steadyText,
  stringText,
  textOf,
  valueText,
} from "./graph.ts";
import { DESCRIBES } from "./scrub.ts";
import type { Look, Sight } from "./sight.ts";
import { type Operation, operations } from "./syntax.ts";

/** A transformation, as a PDF writes one. */
export type Matrix = readonly [number, number, number, number, number, number];
/** A rectangle, its corners in order. */
export type Rect = readonly [number, number, number, number];

/** An area of a page whose content goes, and the index of the place that names it; and the line it lies on, where it was
 *  made to fit some words. */
export interface Area {
  readonly rect: Rect;
  readonly place: number;
  readonly line?: Line;
}
/** The line of the words that an area was made to fit: whether it runs across the page (0) or up and down it (1), and which
 *  way it goes on there; and `black`, which is drawn over the area and goes from a picture beneath it, and doesn't tell how
 *  wide the words were. */
export interface Line {
  readonly along: 0 | 1;
  readonly goes: 1 | -1;
  readonly black: Rect;
  readonly stretch?: Stretch;
}

/** The part of a line of a page on which an area's words stood, from one thing that stays in its place to the next, or to
 *  the page's edges: the axis it runs along and which way the pen went; how far its letters may stand (`from`, `to`), off the page too, and how
 *  far of that shows (`shows`); the `strip` that
 *  meets the letters of no other line, and the `band` as high as the areas; and how large its letters are, in ems. `set` is what is written in it, with a black mark for each place covered, where words
 *  stood beside those covered, or black alone; `null` where none did. */
export interface Stretch {
  readonly along: 0 | 1;
  readonly goes: 1 | -1;
  readonly from: number;
  readonly to: number;
  readonly shows: readonly [from: number, to: number];
  readonly strip: readonly [low: number, high: number];
  readonly band: readonly [low: number, high: number];
  readonly size: number;
  readonly set: { readonly letters: readonly SetLetter[]; readonly marks: readonly Rect[] } | null;
}
/** A letter of a line that is set anew: where it goes, by a matrix of the page; whether that is where the one before it
 *  ends; and what it is written as. */
export interface SetLetter {
  readonly to: Matrix;
  readonly isNext: boolean;
  readonly says: string;
  readonly as: AsWritten;
  readonly use: FontUse;
}

/** What a letter is written as: its bytes, its font as the content names it, and its ink. */
export interface AsWritten {
  readonly raw: Uint8Array;
  readonly code: number;
  readonly width: number;
  readonly font: PdfValue;
  readonly ink: Ink;
}
/** A colour, as operators that fill set it: the space it is of, where one was named, and its numbers. */
export interface Ink {
  readonly space: PdfValue | null;
  readonly by: string;
}
const BLACK: Ink = { space: null, by: "0 g" };

/** A letter where it stands: its rectangle, how far the pen went over it, whether its script is written from the right,
 *  what leads from its own space to the page, and what it says; how many letters and drawings came before it; whether
 *  neither its way of painting, a clip nor a layer hides it; and, where that was asked, what it is written as. */
export interface Letter {
  readonly box: Rect;
  readonly pen: readonly [number, number];
  readonly isFromRight: boolean;
  readonly em: Matrix;
  readonly says: string;
  readonly order: number;
  readonly isSeen: boolean;
  readonly isLayered: boolean;
  /** The innermost mark it stands in that a copy keeps though it holds nothing, by a number of its own. */
  readonly mark: number | null;
  readonly as: AsWritten | null;
}
/** Something painted that is no letter. */
export interface Drawn {
  readonly box: Rect;
  readonly order: number;
  readonly is: "picture" | "filled" | "stroked";
}

/** How large a letter is, in ems, across its line. */
export const sizeOf = (box: Rect, along: 0 | 1): number =>
  (along === 0 ? box[3] - box[1] : box[2] - box[0]) / (TOP - BOTTOM);
/** Whether a letter is of a line's stretch: written the same way on, on its strip, and not much larger. */
export function isIn(s: Stretch, em: Matrix, box: Rect): boolean {
  const across = s.along === 0 ? 1 : 0;
  const middle = (box[s.along] + box[s.along + 2]!) / 2;
  return (
    goesAlong(em, s) &&
    meetsStrip(box, s.strip, across) &&
    sizeOf(box, s.along) <= LARGE * s.size &&
    middle > s.from &&
    middle < s.to
  );
}
/** A letter past so many times its line's size is a drawing beside it, as a chapter's first is. */
export const LARGE = 2.5;
export const goesAlong = (em: Matrix, { along, goes }: Pick<Stretch, "along" | "goes">): boolean =>
  em[along] * goes > 0 && Math.abs(em[along === 0 ? 1 : 0]) < Math.abs(em[along]) / 20;
export const meetsStrip = (box: Rect, [low, high]: readonly [number, number], across: 0 | 1): boolean =>
  box[across] < high && box[across + 2]! > low;
/** Whether a drawing on the line of a stretch that is set anew goes with it: a low one that begins or ends in it, as the
 *  line beneath some of its words or the ground behind them does. */
export function goesWith(s: Stretch, box: Rect): boolean {
  const across = s.along === 0 ? 1 : 0;
  const high = s.band[1] - s.band[0];
  if (s.set === null) return false;
  if (box[across] >= s.band[1] + high || box[across + 2]! <= s.band[0] - high) return false;
  if (box[across + 2]! - box[across] > 3 * high) return false;
  return endsIn(s, box);
}
/** Whether a drawing begins or ends within a stretch, and not only where that does, as a table's lines do. */
const endsIn = ({ along, shows: [from, to] }: Stretch, box: Rect): boolean =>
  [box[along], box[along + 2]!].some((n) => n > from + 1 && n < to - 1);
const FROM_RIGHT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;

/** Whether a line of letters runs across the page or up and down it: by where its first and last stand, and of one alone by
 *  the pen, since a figure is higher than it is wide. */
export function alongOf(letters: readonly Pick<Letter, "box" | "pen">[]): 0 | 1 {
  const [a, b] = [letters[0], letters.at(-1)];
  if (a === undefined || b === undefined) return 0;
  const apart = (k: 0 | 1): number => Math.abs(b.box[k] + b.box[k + 2]! - a.box[k] - a.box[k + 2]!);
  const [x, y] = apart(0) + apart(1) > SLACK ? [apart(0), apart(1)] : [Math.abs(a.pen[0]), Math.abs(a.pen[1])];
  return x >= y ? 0 : 1;
}

/** What becomes of a picture that reaches into an area and beyond it: the stream that stands in its place. */
export type PictureCut = (picture: Stream, toPage: Matrix, areas: readonly Area[]) => Promise<Stream>;

/** The codes of a font shown before, each with the bytes it is written in, in the order in which each first came, and
 *  after, whose difference a font left whole would tell; whether a letter was taken out in it; and the font read again. */
export interface FontUse {
  isCut: boolean;
  readonly font: () => Promise<Font>;
  readonly before: Map<number, number>;
  readonly after: Set<number>;
}

/** What a walk may hold of fonts to be met again, of those that what is being walked shows text in, and until its end of
 *  the codes shown in each: an eighth of a Worker's memory for each. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const FONTS_MOST = 16 * 1024 * 1024;
const HELD_MOST = 16 * 1024 * 1024;
const CODE_WEIGHT = 100;
/** What the contents walked at one time, one in another, may hold together: their resources, and the states they saved. */
const SCOPE_MOST = 16 * 1024 * 1024;
const STATE_WEIGHT = 200;

/** What a walk of a file's pages finds. */
export class Walk {
  readonly graph: Graph;
  readonly cut: PictureCut | null;
  /** By the font's object, or, where it is written in another, by what it says: its values may be read anew at each
   *  asking, and two that say the same are one, as one object that two pages name is. */
  readonly fonts = new Map<number | string, FontUse>();
  /** The pictures and drawn groups met, and those still painted as they were, by their object. */
  readonly met = new Set<number>();
  readonly painted = new Set<number>();
  /** The parts of fonts that were written anew or left out, by their object, once that is done. */
  readonly spent = new Set<number>();
  /** Whether a content could not be read, so that what it paints is not known. */
  partial = false;
  /** What the contents that are being walked, one in another, may still hold. */
  readonly scope = new Room(SCOPE_MOST);
  /** The pictures cut or taken out, by their object, with the place that names them. */
  readonly cutPictures = new Map<number, number>();
  /** The places a picture was in, whose words are not read. */
  readonly pictured = new Set<number>();
  /** The words taken out, by the place that names them. */
  readonly words = new Map<number, Shown>();
  /** The places at which something was found. */
  readonly found = new Set<number>();
  /** The lines set anew that were written. */
  readonly written = new Set<Stretch>();
  /** Whether each layer being painted in may be hidden, for a walk that is asked of its letters. */
  readonly layers: boolean[] = [];
  /** For such a walk, the marks that a letter stands in, each by a number of its own; one that a copy drops where it holds
   *  nothing (`isPlainMark`) by that of the one around it. */
  readonly marks: (number | null)[] = [];
  marked = 0;
  /** Whether a shape or a small picture reached past an area it was in. */
  cutShapes = false;
  /** Whether a removed passage's descriptions were taken out of the content. */
  cutDescriptions = false;
  /** How many pictures were painted, whose words are not read. */
  pictures = 0;
  /** The words that glyphs drawn by contents of their own show, whatever letters they stand for. */
  readonly inGlyphs: string[] = [];
  /** The fonts read, let go together where the next has no room with them, and read anew as they are met again. */
  private readonly read = new Map<number | string, Font>();
  private fontsRoom = new Room(FONTS_MOST);
  /** Those that a content being walked shows text in, or will once it restores a state, by how many states hold each. */
  private readonly inHand = new Map<Font, number>();
  private readonly handRoom = new Room(FONTS_MOST);
  private readonly said = new WeakMap<object, string>();
  /** The contents walked once, by their object, with the pictures in each. */
  private readonly drawn = new Map<number | Stream, number>();
  /** Of those and of the fonts, by the same, the ones that were not read whole: so is each page that paints them. */
  private readonly unread = new Set<number | string | Stream>();
  /** What is held until the walk's end. */
  readonly held = new Room(HELD_MOST);
  private readonly weights = new WeakMap<object, number>();

  constructor(graph: Graph, cut: PictureCut | null) {
    this.graph = graph;
    this.cut = cut;
  }

  async font(v: PdfValue | undefined): Promise<{ font: Font; use: FontUse } | null> {
    const d = this.graph.dict(v);
    if (!d) return null;
    const key = refOf(v) ?? this.saidBy(d);
    let font = this.read.get(key);
    if (!font) {
      font = await Font.read(this.graph, d);
      if (!this.fontsRoom.fits(font.weight)) {
        this.read.clear();
        this.fontsRoom = new Room(FONTS_MOST);
      }
      this.fontsRoom.take(font.weight);
      this.read.set(key, font);
      const { partial } = this;
      this.partial = false;
      // Glyphs drawn by contents of their own may paint pictures and groups.
      if (font.kind === "type3") {
        this.hold(font);
        for (const p of Object.values(this.graph.dict(d.CharProcs) ?? {})) {
          const [shown, pictures] = [new Shown(), this.pictures];
          await this.once(p, d.Resources, shown);
          if (shown.text.trim()) {
            this.held.take(LETTER_WEIGHT + 2 * shown.text.length);
            this.inGlyphs.push(shown.text);
          }
          // A glyph kept as points is a letter, and read by the letter it stands for.
          this.pictures = pictures;
        }
        this.letGo(font);
      }
      if (this.partial) this.unread.add(key);
      this.partial = partial;
    }
    this.partial ||= this.unread.has(key);
    let use = this.fonts.get(key);
    if (!use) {
      // One that is written in another is held by what it says, and with it.
      if (typeof key === "string") this.held.take(key.length + pdfWeight(dict(d)));
      const again = (): Promise<Font> => Font.read(this.graph, this.graph.dict(v) ?? {});
      this.fonts.set(key, (use = { font: again, isCut: false, before: new Map(), after: new Set() }));
    }
    return { font, use };
  }

  /** Whether a page shows text in the font `d`, whose object is `n` where it is one. */
  hasShown(n: number | null, d: Readonly<Dict>): boolean {
    return this.fonts.has(n ?? this.saidBy(d));
  }

  /** Whether every letter that was shown in the font `d`, written where it is used, was taken out. */
  isGone(d: Readonly<Dict>): boolean {
    const use = this.fonts.get(this.saidBy(d));
    return use !== undefined && use.isCut && use.after.size === 0;
  }

  /** Counts the letters that `seen` met as shown here before, and taken out. */
  takeOut(seen: Walk): void {
    for (const [key, use] of seen.fonts) {
      const held = this.fonts.get(key);
      const into = held ?? { ...use, before: new Map<number, number>(), after: new Set<number>() };
      if (!held) this.fonts.set(key, into);
      into.isCut = true;
      for (const [code, bytes] of use.before) this.note(into, code, bytes);
    }
  }

  /** Counts a picture as painted as it is, and what masks it with it. */
  paint(n: number | null, picture: Stream): void {
    if (n !== null) this.painted.add(n);
    for (const mask of masksOf(this.graph, picture)) this.painted.add(mask);
  }

  /** Counts a font as held by one state more. */
  hold(font: Font): void {
    const times = this.inHand.get(font) ?? 0;
    if (times === 0) this.handRoom.take(font.weight);
    this.inHand.set(font, times + 1);
  }

  /** Counts it as held by one state less. */
  letGo(font: Font): void {
    const times = (this.inHand.get(font) ?? 0) - 1;
    if (times > 0) {
      this.inHand.set(font, times);
      return;
    }
    this.inHand.delete(font);
    this.handRoom.give(font.weight);
  }

  /** Counts a code of a font as shown, written in so many bytes. */
  note(use: FontUse, code: number, bytes: number): void {
    if (!use.before.has(code)) this.held.take(CODE_WEIGHT);
    use.before.set(code, bytes);
  }

  private saidBy(d: Readonly<Dict>): string {
    let said = this.said.get(d);
    if (said === undefined) this.said.set(d, (said = valueText(dict(d), (n) => n)));
    return said;
  }

  /** What a content of the resources `v` holds while it is walked. */
  weightOf(v: PdfValue | undefined): number {
    const own = this.graph.dict(v);
    const objects = this.graph.dict(own?.XObject);
    return (own ? this.weigh(own) : 0) + (objects ? this.weigh(objects) : 0);
  }

  private weigh(map: Readonly<Dict>): number {
    let weight = this.weights.get(map);
    if (weight === undefined) this.weights.set(map, (weight = pdfWeight(dict(map))));
    return weight;
  }

  /** Walks, once, a content that a page paints otherwise than in its place: a pattern, a mask, a glyph. */
  async once(v: PdfValue | undefined, resources: PdfValue | undefined, shown: Shown, depth = 0): Promise<void> {
    const s = this.graph.get(v);
    if (!isStream(s)) return;
    const number = refOf(v);
    if (number !== null) this.painted.add(number);
    const by = s.from ?? s;
    const before = this.drawn.get(by);
    this.pictures += before ?? 0;
    this.partial ||= this.unread.has(by);
    if (before !== undefined) return;
    this.drawn.set(by, 0);
    const [had, { partial }] = [this.pictures, this];
    this.partial = false;
    const plain = await this.graph.plain(s);
    const within = s.dict.Resources ?? resources;
    if (plain && this.isEnterable(depth, within))
      await walkContent(this, plain, within, SAME, [], shown.marks ? new Shown() : shown, depth + 1);
    else this.partial = true;
    this.drawn.set(by, this.pictures - had);
    if (this.partial) this.unread.add(by);
    this.partial ||= partial;
  }

  /** Whether a content of the resources `v`, painted in others, `depth` of them, is walked: not where they would hold too
   *  much together. */
  isEnterable(depth: number, v: PdfValue | undefined): boolean {
    return depth < DEEPEST && this.scope.fits(this.weightOf(v));
  }
}

/** The pictures that mask a picture. */
const masksOf = (g: Graph, { dict: d }: Stream): number[] =>
  [d.SMask, d.Mask].flatMap((v) => (isStream(g.get(v)) ? (refOf(v) ?? []) : []));

const SAME: Matrix = [1, 0, 0, 1, 0, 0];
export const times = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[1] * b[2],
  a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2],
  a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4],
  a[4] * b[1] + a[5] * b[3] + b[5],
];
const at = (m: Matrix, x: number, y: number): readonly [number, number] => [
  m[0] * x + m[2] * y + m[4],
  m[1] * x + m[3] * y + m[5],
];
const around = (points: readonly (readonly [number, number])[]): Rect => {
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
export const boxOf = (m: Matrix, [x0, y0, x1, y1]: Rect): Rect =>
  around([at(m, x0, y0), at(m, x1, y0), at(m, x0, y1), at(m, x1, y1)]);

/** Less than this two rectangles share is not a meeting, for the rounding of the numbers they are written in. */
const SLACK = 0.01;
/** Whether two rectangles meet; one of no width or height meets what it runs through. */
export const meets = (a: Rect, b: Rect): boolean =>
  a[0] < b[2] - SLACK && b[0] < a[2] - SLACK && a[1] < b[3] - SLACK && b[1] < a[3] - SLACK;
const inside = (a: Rect, b: Rect): boolean =>
  a[0] >= b[0] - SLACK && a[1] >= b[1] - SLACK && a[2] <= b[2] + SLACK && a[3] <= b[3] + SLACK;

interface State {
  ctm: Matrix;
  font: { font: Font; use: FontUse; by: PdfValue } | null;
  /** What letters are filled with and drawn with, and what is painted is clipped to; for a walk that is asked. */
  ink: Ink;
  line: Ink;
  clip: Rect | null;
  size: number;
  spacing: number;
  wordSpacing: number;
  scale: number;
  leading: number;
  rise: number;
  mode: number;
  /** The font and its size, as the operator that set them is written. */
  as: string | null;
  /** The scale, the two spacings, the leading, the rise, the mode and the font that the copy was last told of. */
  told: readonly [
    scale: number,
    spacing: number,
    wordSpacing: number,
    leading: number,
    rise: number,
    mode: number,
    as: string | null,
  ];
  /** What it is seen by, for a walk that is asked. */
  look: Look | null;
}

/** What a content begins with. */
export const START: Omit<State, "ctm"> = {
  font: null,
  ink: BLACK,
  line: BLACK,
  clip: null,
  size: 0,
  spacing: 0,
  wordSpacing: 0,
  scale: 1,
  leading: 0,
  rise: 0,
  mode: 0,
  as: null,
  told: [1, 0, 0, 0, 0, 0, null],
  look: null,
};

/** What the letters of one text may weigh, and what each does: one whose place is kept, and any other. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const SHOWN_MOST = 16 * 1024 * 1024;
const PLACED_WEIGHT = 130;
const WRITTEN_WEIGHT = 300;
const LETTER_WEIGHT = 40;

/** Of which letters a walk that is asked is to tell what they are written as, and whether a layer may be hidden. */
export interface Asks {
  readonly isWanted: (box: Rect) => boolean;
  readonly isHidden: (layer: PdfValue | undefined) => boolean;
}

/** The text of a page as it is shown, a space where letters stand apart. */
export class Shown {
  text = "";
  /** Where each letter stands, for a walk that is asked: its stretch of the text and the rectangle that takes it and no
   *  letter of another line, or `null` where its place can't be told. */
  readonly placed:
    | { readonly from: number; readonly to: number; readonly box: Rect | null; readonly pen: Letter["pen"] }[]
    | null;
  /** What the page paints, for a walk that is asked: each letter, blanks aside; each picture and shape; and what it is
   *  clipped to. */
  readonly marks: { readonly letters: Letter[]; readonly drawn: Drawn[]; readonly clips: Rect[] } | null;
  readonly asks: Asks | null;
  private end: readonly [number, number] | null = null;
  private readonly room = new Room(SHOWN_MOST);

  constructor(asked: "places" | "marks" | null = null, asks: Asks | null = null) {
    this.placed = asked === "places" ? [] : null;
    this.marks = asked === "marks" ? { letters: [], drawn: [], clips: [] } : null;
    this.asks = asks;
  }

  /** Adds a picture or a shape, by its rectangle. */
  draw(box: Rect, is: Drawn["is"]): void {
    if (this.marks === null) return;
    this.room.take(PLACED_WEIGHT);
    this.marks.drawn.push({ box, is, order: this.order });
  }

  /** Adds what something is clipped to. */
  bound(box: Rect): void {
    if (this.marks === null) return;
    this.room.take(PLACED_WEIGHT);
    this.marks.clips.push(box);
  }

  private get order(): number {
    return this.marks!.letters.length + this.marks!.drawn.length;
  }

  add(
    letters: string,
    box: Rect,
    from: readonly [number, number],
    to: readonly [number, number],
    within: Rect | null = null,
    more: Pick<Letter, "em" | "isSeen" | "isLayered" | "mark" | "as"> | null = null,
  ): void {
    this.room.take((this.placed || this.marks ? PLACED_WEIGHT : LETTER_WEIGHT) + 2 * letters.length);
    const gap = this.end ? Math.hypot(from[0] - this.end[0], from[1] - this.end[1]) : 0;
    if (gap > 0.15 * Math.max(box[3] - box[1], 0.01)) this.text += " ";
    const pen = [to[0] - from[0], to[1] - from[1]] as const;
    this.placed?.push({ from: this.text.length, to: this.text.length + letters.length, box: within, pen });
    if (more && letters.trim() !== "" && this.marks) {
      if (more.as) this.room.take(WRITTEN_WEIGHT);
      this.marks.letters.push({
        box,
        pen,
        isFromRight: FROM_RIGHT.test(letters),
        says: letters,
        order: this.order,
        ...more,
      });
    }
    this.text += letters;
    this.end = to;
  }

  /** Adds words whose place isn't known. */
  say(words: string): void {
    this.room.take(LETTER_WEIGHT + 2 * words.length);
    this.text += words;
  }

  /** Ends a stretch of text, so that what follows does not run on from it. */
  stop(): void {
    this.room.take(LETTER_WEIGHT);
    this.text += "\n";
    this.end = null;
  }
}

/** A content written again: its bytes where areas were given, none where not, and whether there is any operation in it. */
export interface Rewritten {
  readonly bytes: Uint8Array;
  readonly isDrawn: boolean;
  readonly resources: Dict;
  readonly changed: boolean;
}

/** How high a capital or a figure stands, as a part of a letter's size: an area so high takes the letters of its line and
 *  none of the lines beside it, however close they are set. */
const CAPITAL = 0.7;
/** What stands in a text for a letter its font does not tell. */
export const UNKNOWN = "\ufffd";
/** The most forms nested one in another that are followed. */
const DEEPEST = 24;
const PAINT = /^(?:[SsFfBbn]|f\*|B\*|b\*)$/;
/** Operators that paint nothing and put nothing anywhere: how ink and lines look, and what marks a stretch of content. */
const SETS = /^(?:g|G|rg|RG|k|K|cs|CS|sc|SC|scn|SCN|w|J|j|M|d|ri|i|BX|EX)$/;
const MARKS = /^(?:BMC|BDC|EMC|MP|DP)$/;

/** What is written before the next thing that is painted, and only then: a state saved, a move of the page, a clip, the
 *  beginning of a text, how ink looks, a mark. */
interface Waiting {
  readonly is: "save" | "move" | "clip" | "text" | "set" | "mark";
  readonly bytes: Uint8Array;
  readonly by?: Matrix;
}

/** Walks a content, and writes it again without what stands in `areas`, nor the letters that `sight` says are to go. */
export async function walkContent(
  walk: Walk,
  plain: Uint8Array,
  resources: PdfValue | undefined,
  toPage: Matrix,
  areas: readonly Area[],
  shown: Shown,
  depth = 0,
  from: Omit<State, "ctm"> = START,
  sight: Sight | null = null,
): Promise<Rewritten> {
  const look = from.look ?? sight?.start ?? null;
  const c = new Content(walk, plain, resources, areas, shown, depth, { ...from, look, ctm: toPage }, sight);
  for (const o of operations(plain)) if (o.op !== "") await c.take(o);
  return c.end();
}

interface Shape {
  readonly from: number;
  to: number;
  readonly points: [number, number][];
  readonly user: [number, number][];
  curved: boolean;
}

// Bytes added one stretch after another, held as one and not each by itself.
class Written {
  private held = new Uint8Array(0);
  private length = 0;

  put(b: Uint8Array): void {
    if (this.length + b.length > this.held.length) {
      const grown = new Uint8Array(Math.max(1024, 2 * this.held.length, this.length + b.length));
      grown.set(this.held.subarray(0, this.length));
      this.held = grown;
    }
    this.held.set(b, this.length);
    this.length += b.length;
  }

  get bytes(): Uint8Array {
    return this.held.slice(0, this.length);
  }
}

class Content {
  private readonly out = new Written();
  private isDrawn = false;
  private changed = false;
  private state: State;
  private readonly stack: State[] = [];
  private line: Matrix = [1, 0, 0, 1, 0, 0];
  private pen: Matrix = [1, 0, 0, 1, 0, 0];
  // Whether the pen's place is known: a letter of unknown width loses it until it is set again.
  private placed = true;
  // Whether the copy's pen stands elsewhere than this one; and whether the last letter met was taken out.
  private isMoved = false;
  private isGone = false;
  // What waits to be written, whether anything was taken out since the first of it, and by which matrix the copy had been
  // told that the page is painted before that; and whether the copy stands within a text.
  private waiting: Waiting[] = [];
  private told: Matrix = SAME;
  private isInText = false;
  private isLess = false;
  private shapes: Shape[] = [];
  private clip: string | null = null;
  private readonly own: Dict;
  private readonly objects: Dict;
  private readonly usedObjects = new Set<string>();
  private made = 0;
  private readonly named = new Map<number | string, string>();
  private readonly weight: number;

  private readonly walk: Walk;
  private readonly plain: Uint8Array;
  private readonly areas: readonly Area[];
  private readonly shown: Shown;
  private readonly depth: number;
  private readonly sight: Sight | null;

  constructor(
    walk: Walk,
    plain: Uint8Array,
    resources: PdfValue | undefined,
    areas: readonly Area[],
    shown: Shown,
    depth: number,
    state: State,
    sight: Sight | null,
  ) {
    this.sight = sight;
    this.walk = walk;
    this.plain = plain;
    this.areas = areas;
    this.shown = shown;
    this.depth = depth;
    this.state = state;
    this.own = copyOf(walk.graph.dict(resources) ?? {});
    this.objects = copyOf(walk.graph.dict(this.own.XObject) ?? {});
    this.weight = walk.weightOf(resources);
    walk.scope.take(this.weight);
    if (state.font) walk.hold(state.font.font);
  }

  private async setFont(by: PdfValue | undefined): Promise<void> {
    const held = await this.walk.font(by);
    const font = held && { ...held, by: by! };
    if (font) this.walk.hold(font.font);
    if (this.state.font) this.walk.letGo(this.state.font.font);
    this.state.font = font;
    if (font) await this.sight?.reads(font.font);
  }

  private resource(kind: string, key: PdfValue | undefined): PdfValue | undefined {
    const n = nameOf(key);
    return n === null ? undefined : this.walk.graph.dict(this.own[kind])?.[n];
  }

  private put(s: string): void {
    this.isDrawn = true;
    if (!this.areas.length) return;
    this.settle();
    this.out.put(bytesOf(`${s}\n`));
  }

  private keep(o: { readonly from: number; readonly to: number }): void {
    this.isDrawn = true;
    if (!this.areas.length) return;
    this.settle();
    this.out.put(this.plain.subarray(o.from, o.to));
    this.out.put(NEWLINE);
  }

  /** Has an operation wait until something is painted that it is for. A program that saves its state, moves the page and
   *  begins a text for each word, or each letter, would else leave how many went, and where each stood. */
  private wait(is: Waiting["is"], bytes: Uint8Array, by?: Matrix, was = this.state.ctm): void {
    this.isDrawn = true;
    if (!this.areas.length || (this.waiting.length === 0 && is === "set")) {
      if (this.areas.length) this.out.put(concat([bytes, NEWLINE]));
      return;
    }
    if (this.waiting.length === 0) {
      this.isLess = false;
      this.told = was;
    }
    // A mark about nothing that stays would tell that something went, one for each word.
    const last = this.waiting.at(-1);
    if (is === "mark" && last?.is === "mark" && /^EMC$/.test(latin1(bytes)) && isPlainMark(last.bytes)) {
      this.walk.scope.give(STATE_WEIGHT + last.bytes.length);
      this.waiting.pop();
      return;
    }
    this.walk.scope.take(STATE_WEIGHT + bytes.length);
    this.waiting.push(by ? { is, bytes, by } : { is, bytes });
  }

  private written(o: Operation): Uint8Array {
    return this.plain.slice(o.from, o.to);
  }

  /** Writes what waits. Of several moves one after another, where something went between them, only what they come to. */
  private settle(): void {
    const { waiting } = this;
    this.waiting = [];
    for (const [i, one] of waiting.entries()) {
      this.walk.scope.give(STATE_WEIGHT + one.bytes.length);
      if (one.is === "text") this.isInText = true;
      if (this.isLess && one.by) {
        const next = waiting.slice(i + 1).find(({ is }) => is === "move" || is === "save" || is === "clip");
        if (next?.by) {
          waiting[waiting.indexOf(next)] = { ...next, by: times(next.by, one.by) };
          continue;
        }
        this.out.put(bytesOf(`${one.by.map(steadyText).join(" ")} cm\n`));
        continue;
      }
      this.out.put(concat([one.bytes, NEWLINE]));
    }
  }

  /** Forgets what waits from its place `from` on, but for marks, which stand apart from any state. */
  private forget(from: number): void {
    for (const one of this.waiting.splice(from)) {
      this.walk.scope.give(STATE_WEIGHT + one.bytes.length);
      if (one.is === "mark") this.wait(one.is, one.bytes);
    }
  }

  private hit(box: Rect): Area[] {
    return this.areas.filter((a) => meets(box, a.rect));
  }

  private mark(areas: readonly Area[]): void {
    this.changed = this.isLess = true;
    for (const a of areas) this.walk.found.add(a.place);
  }

  /** The content as written. A graphics state saved and never restored is restored, so that what follows is not in it. */
  end(): Rewritten {
    this.walk.scope.give(this.weight + STATE_WEIGHT * this.stack.length);
    for (const { font } of [...this.stack, this.state]) if (font) this.walk.letGo(font.font);
    this.flushShapes(null);
    const unsaved = this.waiting.filter(({ is }) => is === "save").length;
    this.forget(0);
    // What is left are marks.
    if (this.areas.length) this.settle();
    for (let i = this.stack.length - unsaved; i > 0; i--) this.put("Q");
    if (this.changed) {
      // A resource nothing uses any longer would carry what was removed.
      const left = Object.fromEntries(Object.entries(this.objects).filter(([k]) => this.usedObjects.has(k)));
      this.own.XObject = dict(copyOf(left));
    }
    if (this.areas.length) this.undescribe();
    return { bytes: this.out.bytes, isDrawn: this.isDrawn, resources: this.own, changed: this.changed };
  }

  // A resource may describe a stretch of text in words that repeat it.
  private undescribe(): void {
    const { graph } = this.walk;
    const described = graph.dict(this.own.Properties);
    if (!described) return;
    const left = Object.entries(described).map(([k, v]) => [k, this.withoutWords(v)] as const);
    if (left.some(([k, v]) => v !== described[k])) this.changed = true;
    this.own.Properties = dict(copyOf(Object.fromEntries(left)));
  }

  private withoutWords(v: PdfValue): PdfValue {
    const d = this.walk.graph.dict(v);
    // A word processor marks a name as of another language than the words around it.
    if (!d || !(DESCRIBES.some((k) => k in d) || "Lang" in d || "BBox" in d)) return v;
    this.walk.cutDescriptions ||= DESCRIBES.some((k) => k in d);
    // Nor how large what it marks was.
    const goes = (k: string): boolean => k === "Lang" || k === "BBox" || DESCRIBES.includes(k);
    return dict(copyOf(Object.fromEntries(Object.entries(d).filter(([k]) => !goes(k)))));
  }

  async take(o: Operation): Promise<void> {
    const { state: s } = this;
    const n = (i: number): number => (typeof o.args[i] === "number" ? (o.args[i] as number) : 0);
    if (this.sight && s.look) s.look = this.sight.after(s.look, o, (kind, key) => this.resource(kind, key));
    if (this.shape(o, n)) return;
    if (this.shown.marks) this.asked(o);
    switch (o.op) {
      case "q":
        this.walk.scope.take(STATE_WEIGHT);
        this.stack.push({ ...s });
        if (s.font) this.walk.hold(s.font.font);
        return this.wait("save", this.written(o));
      case "Q": {
        const was = this.stack.pop();
        // One restore too many would end what a caller's own content saved.
        if (!was) return;
        this.walk.scope.give(STATE_WEIGHT);
        if (s.font) this.walk.letGo(s.font.font);
        this.state = was;
        // Within a text, where the format has none, some programs put back the pen too: the copy says where it stands.
        this.isMoved = true;
        // What was only set within it is undone with it.
        const saved = this.waiting.findLastIndex(({ is }) => is === "save");
        this.forget(Math.max(0, saved));
        return saved < 0 ? this.keep(o) : undefined;
      }
      case "cm": {
        const was = s.ctm;
        s.ctm = times([n(0), n(1), n(2), n(3), n(4), n(5)], s.ctm);
        return this.wait("move", this.written(o), [n(0), n(1), n(2), n(3), n(4), n(5)], was);
      }
      case "BT":
        this.line = this.pen = [1, 0, 0, 1, 0, 0];
        this.placed = true;
        this.isMoved = false;
        return this.wait("text", this.written(o));
      case "ET": {
        const begun = this.waiting.findIndex(({ is }) => is === "text");
        if (begun < 0) {
          this.keep(o);
          this.isInText = false;
          return;
        }
        const [one] = this.waiting.splice(begun, 1);
        this.walk.scope.give(STATE_WEIGHT + one!.bytes.length);
        return;
      }
      case "Tf":
        await this.setFont(this.resource("Font", o.args[0]));
        s.size = n(1);
        if (this.areas.length) s.as = latin1(this.plain, o.from, o.to);
        return this.hold(o);
      case "Tc":
        s.spacing = n(0);
        return this.hold(o);
      case "Tw":
        s.wordSpacing = n(0);
        return this.hold(o);
      case "Tz":
        s.scale = n(0) / 100;
        return this.hold(o);
      case "TL":
        s.leading = n(0);
        return this.hold(o);
      case "Ts":
        s.rise = n(0);
        return this.hold(o);
      case "Tr":
        s.mode = n(0);
        return this.hold(o);
      case "TD":
        s.leading = -n(1);
        this.move(n(0), n(1));
        return this.hold(o);
      case "Td":
        this.move(n(0), n(1));
        return this.hold(o);
      case "T*":
        this.move(0, -s.leading);
        return this.hold(o);
      case "Tm":
        this.line = this.pen = [n(0), n(1), n(2), n(3), n(4), n(5)];
        this.placed = this.isMoved = true;
        return this.hold(o);
      case "Tj":
        return this.show(o, [o.args[0] ?? null]);
      case "TJ": {
        const items = this.walk.graph.array(o.args[0]) ?? [];
        return this.show(o, items);
      }
      case "'":
        this.move(0, -s.leading);
        return this.show(o, [o.args[0] ?? null], true);
      case '"':
        s.wordSpacing = n(0);
        s.spacing = n(1);
        this.move(0, -s.leading);
        return this.show(o, [o.args[2] ?? null], true);
      case "Do":
        return this.object(o);
      case "BI":
        return this.inline(o);
      case "gs":
        return this.graphics(o);
      case "sh": {
        const kind = this.walk.graph.number(this.walk.graph.dict(this.resource("Shading", o.args[0]))?.ShadingType);
        // A mesh paints as many points as it likes, and could be a picture of words.
        if (this.areas.length && (kind ?? 4) >= 4) throw unproven("drawing_unread", this.areas[0]!.place);
        return this.keep(o);
      }
      case "scn":
      case "SCN":
        await this.pattern(this.resource("Pattern", o.args.at(-1)));
        return this.wait("set", this.written(o));
      case "BDC":
      case "DP":
        return this.marked(o);
      default:
        if (MARKS.test(o.op)) return this.markBy(this.written(o));
        return SETS.test(o.op) ? this.wait("set", this.written(o)) : this.keep(o);
    }
  }

  private move(x: number, y: number): void {
    this.line = this.pen = times([1, 0, 0, 1, x, y], this.line);
    this.placed = this.isMoved = true;
  }

  /** Notes an operation that only says how or where the letters after it are written. The copy says it before the next
   *  that stay, and never of those that went: how far they reached tells a name about as well as its letters do. */
  private hold(o: Operation): void {
    if (this.areas.length) this.isDrawn = true;
    else this.keep(o);
  }

  // Follows what a walk that is asked tells of letters beside their places: their ink, and the layers they are on.
  private asked(o: Operation): void {
    const { state: s, walk } = this;
    const { layers } = walk;
    const isLine = /^[A-Z]/.test(o.op);
    const put = (ink: Ink): void => {
      if (isLine) s.line = ink;
      else s.ink = ink;
    };
    const numbers = o.args.every((v) => typeof v === "number") ? o.args.map((v) => numberText(v as number)) : null;
    switch (o.op.toLowerCase()) {
      case "g":
      case "rg":
      case "k":
        return put(numbers ? { space: null, by: `${numbers.join(" ")} ${o.op.toLowerCase()}` } : BLACK);
      case "cs": {
        const own = o.args[0] ?? null;
        const isPattern = nameOf(own) === "Pattern";
        return put(isPattern ? BLACK : { space: this.resource("ColorSpace", own ?? undefined) ?? own, by: "" });
      }
      case "sc":
      case "scn":
        // A pattern isn't carried to where the line is written, and shows as black.
        return put(numbers ? { ...(isLine ? s.line : s.ink), by: `${numbers.join(" ")} scn` } : BLACK);
      case "bmc":
      case "bdc":
        layers.push(
          nameOf(o.args[0]) === "OC" && (this.shown.asks?.isHidden(this.resource("Properties", o.args[1])) ?? false),
        );
        walk.marks.push(isPlainMark(this.plain.subarray(o.from, o.to)) ? (walk.marks.at(-1) ?? null) : ++walk.marked);
        return;
      case "emc":
        layers.pop();
        walk.marks.pop();
    }
  }

  // Tells the copy how letters are written now, where it was last told otherwise.
  private tell(): void {
    const { state: s } = this;
    const [scale, spacing, wordSpacing, leading, rise, mode, as] = s.told;
    if (s.as !== as && s.as !== null) this.put(s.as);
    if (s.scale !== scale) this.put(`${numberText(s.scale * 100)} Tz`);
    if (s.spacing !== spacing) this.put(`${numberText(s.spacing)} Tc`);
    if (s.wordSpacing !== wordSpacing) this.put(`${numberText(s.wordSpacing)} Tw`);
    if (s.leading !== leading) this.put(`${numberText(s.leading)} TL`);
    if (s.rise !== rise) this.put(`${numberText(s.rise)} Ts`);
    if (s.mode !== mode) this.put(`${numberText(s.mode)} Tr`);
    s.told = [s.scale, s.spacing, s.wordSpacing, s.leading, s.rise, s.mode, s.as];
  }

  // ---- text ----

  /** Shows letters, `onNext` for an operator that goes to the next line first. */
  private show(o: Operation, items: readonly PdfValue[], onNext = false): void {
    const { state: s } = this;
    const { font: held } = s;
    if (!held) {
      // Text in a font the page does not name shows in a font of the reader's choosing.
      if (this.areas.length && items.some((x) => x !== null && typeof x === "object"))
        throw unproven("letters_unplaced");
      for (const x of items) this.shown.say(textOf(this.walk.graph.get(x)) ?? "");
      return this.hold(o);
    }
    const { font, use } = held;
    // What stays of it, its bytes and how far the pen slides between them, where it is written again; where the first of
    // them stands; and how much of it there was at the last letter that shows.
    let kept: (number[] | number)[] = [];
    const from = this.pen;
    let first: Matrix | null = null;
    let last: { readonly items: number; readonly bytes: number } | null = null;
    let cut = false;
    let isGone = false;
    const blanks: number[] = [];
    const isAsked = this.areas.length > 0;
    // Writes what stays of it so far.
    const write = (): void => {
      this.changed ||= cut;
      // A blank after letters that went stands where they ended, and goes with them.
      if (last === null && (cut || this.isGone)) {
        this.changed = this.isMoved = this.isGone = true;
        return;
      }
      if (last !== null && isGone) {
        kept.length = last.items;
        (kept[last.items - 1] as number[]).length = last.bytes;
      } else for (const one of blanks) use.after.add(one);
      this.tell();
      const isAnew = cut || onNext;
      const to = isAnew ? (first ?? from) : from;
      if (this.isMoved || to !== from) this.put(`${matrixText(to, this.state.ctm)} Tm`);
      this.isMoved = this.isGone = isGone;
      if (!isAnew) return this.keep(o);
      const written = kept.map((k) =>
        typeof k === "number" ? numberText(Math.round(k * 100) / 100) : stringText(Uint8Array.from(k)),
      );
      this.put(`[${written.join(" ")}] TJ`);
    };
    const slide = (by: number): void => {
      if (!kept.length) return;
      const own = kept.at(-1);
      if (typeof own === "number") kept[kept.length - 1] = own + by;
      else kept.push(by);
    };
    for (const item of items) {
      const v = this.walk.graph.get(item);
      if (typeof v === "number") {
        slide(v);
        this.pen = times([1, 0, 0, 1, (-v / 1000) * s.size * s.scale, 0], this.pen);
        continue;
      }
      if (v === null || typeof v !== "object" || v.t !== "str") continue;
      for (const c of font.codes(v.raw)) {
        this.walk.note(use, c.code, c.raw.length);
        const wordSpace = c.raw.length === 1 && c.raw[0] === 32 ? s.wordSpacing : 0;
        const em: Matrix = times([s.size * s.scale, 0, 0, s.size, 0, s.rise], times(this.pen, s.ctm));
        const width = c.width ?? 0;
        const box = boxOf(em, [0, font.bottom, Math.max(width, 0.05), font.top]);
        const sure = this.placed && c.width !== null && !font.unplaced;
        if (this.areas.length && !sure) throw unproven("letters_unplaced", this.areas[0]!.place);
        // A space shows nothing, so it is not what an area holds; it goes with the letters around it.
        const hit = this.hit(box);
        const line = isAsked
          ? this.areas.find(({ line: one }) => one?.stretch && isIn(one.stretch, em, box))
          : undefined;
        const isUnseen = s.look !== null && (this.sight?.letter(s.look, em, box, s.mode, font, c) ?? false);
        if (hit.length && c.letters?.trim() !== "") this.mark(hit);
        if (hit.length || isUnseen || line) {
          if (line && !hit.length) {
            // Where the first letter that stays of a line comes, the whole of it is written, as it was set.
            const { stretch } = line.line!;
            if (c.letters?.trim() === "") use.after.add(c.code);
            else if (stretch!.set?.letters.length && !this.walk.written.has(stretch!)) {
              cut = isGone = true;
              write();
              [kept, first, last] = [[], null, null];
              blanks.length = 0;
              this.writeLine(stretch!);
            }
          }
          for (const a of hit) this.said(a.place, c.letters ?? UNKNOWN, em, width);
          cut = isGone = use.isCut = this.isLess = true;
          slide(s.size === 0 ? 0 : -(width * 1000 + ((s.spacing + wordSpace) * 1000) / s.size));
        } else {
          // Letters no reader sees and no search here can read would leave a passage unfound.
          if (c.letters === null && s.mode === 3 && this.walk.cut) throw unproven("letters_unknown");
          // One that shows nothing stays only with a letter after it, or with none taken out before.
          blanks.push(c.code);
          if (!this.areas.length || c.letters?.trim() !== "") for (const one of blanks.splice(0)) use.after.add(one);
          const within = this.shown.placed !== null && sure ? boxOf(em, [0, 0, Math.max(width, 0.05), CAPITAL]) : null;
          const more = this.shown.marks && this.more(c, held.by, em, box);
          this.shown.add(c.letters ?? UNKNOWN, box, at(em, 0, 0), at(em, width, 0), within, more);
          if (this.areas.length) {
            first ??= this.pen;
            const own = kept.at(-1);
            const bytes = Array.isArray(own) ? own : [];
            if (bytes !== own) kept.push(bytes);
            bytes.push(...c.raw);
            if (c.letters?.trim() !== "") {
              last = { items: kept.length, bytes: bytes.length };
              isGone = false;
            }
          }
        }
        if (c.width === null) this.placed = false;
        this.pen = times([1, 0, 0, 1, (width * s.size + s.spacing + wordSpace) * s.scale, 0], this.pen);
      }
    }
    if (!isAsked) return this.keep(o);
    write();
  }

  // What a letter is, for a walk that is asked.
  private more(
    c: Code,
    font: PdfValue,
    em: Matrix,
    box: Rect,
  ): Pick<Letter, "em" | "isSeen" | "isLayered" | "mark" | "as"> {
    const { mode, clip, ink, line } = this.state;
    const [x, y] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
    const isClipped = clip !== null && (x < clip[0] || y < clip[1] || x > clip[2] || y > clip[3]);
    const as = (): AsWritten => {
      const { raw, code, width } = c;
      // One drawn by its outline alone is filled with what that was drawn with.
      const isOutline = mode % 4 === 1;
      const own = isOutline ? line : ink;
      const painted = own.by === "" && own.space === null ? BLACK : own;
      return { raw, code, width: width ?? 0, font, ink: painted };
    };
    return {
      em,
      isSeen: mode !== 3 && mode !== 7 && !isClipped,
      isLayered: this.walk.layers.includes(true),
      mark: this.walk.marks.at(-1) ?? null,
      as: this.shown.asks?.isWanted(box) ? as() : null,
    };
  }

  // Writes a line as it was set anew, each word by a place of its own, so that nothing tells how it had been cut.
  private writeLine(stretch: Stretch): void {
    const to = inverseOf(this.waiting.length > 0 ? this.told : this.state.ctm);
    if (to === null) return;
    this.walk.written.add(stretch);
    this.isDrawn = this.changed = this.isMoved = true;
    const lines = [...(this.isInText ? ["ET"] : []), "q", "BT", "0 Tc 0 Tw 100 Tz 0 Ts 0 Tr"];
    let [font, ink] = ["", ""];
    let word: number[] = [];
    const end = (): void => {
      if (word.length > 0) lines.push(`${stringText(Uint8Array.from(word))} Tj`);
      word = [];
    };
    for (const { to: place, isNext, as, use } of stretch.set!.letters) {
      const [asFont, space] = [this.nameFor("Font", as.font), as.ink.space];
      const by = space === null ? null : (nameOf(space) ?? this.nameFor("ColorSpace", space));
      const asInk = `${by === null ? "" : `${nameText(by)} cs `}${as.ink.by}`;
      use.after.add(as.code);
      if (isNext && asInk === ink && asFont === font) {
        word.push(...as.raw);
        continue;
      }
      end();
      if (asInk !== ink) lines.push((ink = asInk));
      if (asFont !== font) lines.push(`${nameText((font = asFont))} 1 Tf`);
      const at = times(place, to).map((n) => numberText(Number(steady(n).toPrecision(7))));
      lines.push(`${at.join(" ")} Tm`);
      word.push(...as.raw);
    }
    end();
    lines.push("ET", "Q", ...this.toldAgain(), ...(this.isInText ? ["BT"] : []));
    this.out.put(bytesOf(`${lines.join("\n")}\n`));
  }

  // How letters are written as the copy was last told, once more: a program that takes the end of a state for the end of its
  // place alone, as some do, would go on by the line's own and read what follows apart, letter by letter.
  private toldAgain(): readonly string[] {
    const [scale, spacing, wordSpacing, , rise, mode, as] = this.state.told;
    return [
      ...(as === null ? [] : [as]),
      ...(scale === 1 ? [] : [`${numberText(scale * 100)} Tz`]),
      ...(spacing === 0 ? [] : [`${numberText(spacing)} Tc`]),
      ...(wordSpacing === 0 ? [] : [`${numberText(wordSpacing)} Tw`]),
      ...(rise === 0 ? [] : [`${numberText(rise)} Ts`]),
      ...(mode === 0 ? [] : [`${numberText(mode)} Tr`]),
    ];
  }

  // The name by which this content has a font or a colour space, given it now where it had none of these lines'.
  private nameFor(kind: "Font" | "ColorSpace", v: PdfValue): string {
    const by = refOf(v) ?? `${kind}${valueText(v, (n) => n)}`;
    let named = this.named.get(by);
    if (named === undefined) {
      const own = copyOf(this.walk.graph.dict(this.own[kind]) ?? {});
      do named = `Set${++this.made}`;
      while (named in own);
      own[named] = v;
      this.own[kind] = dict(own);
      this.named.set(by, named);
    }
    return named;
  }

  private said(place: number, letters: string, em: Matrix, width: number): void {
    const here = this.walk.words.get(place) ?? new Shown();
    this.walk.words.set(place, here);
    here.add(letters, boxOf(em, [0, 0, 1, 1]), at(em, 0, 0), at(em, width, 0));
  }

  // ---- pictures and forms ----

  private async object(o: Operation): Promise<void> {
    const { graph } = this.walk;
    const key = nameOf(o.args[0]) ?? "";
    const to = this.objects[key];
    const x = graph.get(to);
    if (!isStream(x)) return this.keep(o);
    const number = refOf(to);
    if (number !== null) this.walk.met.add(number);
    const use = (replaced: Stream | null): void => {
      if (!replaced) {
        this.walk.paint(number, x);
        this.usedObjects.add(key);
        return this.keep(o);
      }
      let fresh = "";
      do fresh = `Cut${++this.made}`;
      while (fresh in this.objects);
      const made = graph.add(replaced);
      this.walk.paint(made, replaced);
      this.objects[fresh] = ref(made);
      this.usedObjects.add(fresh);
      this.put(`/${fresh} Do`);
    };
    const { look } = this.state;
    if (nameOf(x.dict.Subtype) === "Image") {
      if (look) this.sight?.picture(look, this.state.ctm, x.dict);
      this.walk.pictures++;
      const box = boxOf(this.state.ctm, [0, 0, 1, 1]);
      this.shown.draw(box, "picture");
      const hit = this.hit(box);
      if (!hit.length) return use(null);
      this.mark(hit);
      for (const a of hit) this.walk.pictured.add(a.place);
      // What masks it draws a shape too, wherever else that is painted.
      for (const n of [...(number === null ? [] : [number]), ...masksOf(graph, x)])
        this.walk.cutPictures.set(n, hit[0]!.place);
      if (hit.some((a) => inside(box, a.rect))) return;
      // It loses what it shows beside words on their line too, which may be more than they were.
      if (hit.some((a) => a.line !== undefined)) this.walk.cutShapes = true;
      return use(this.walk.cut ? await this.walk.cut(x, this.state.ctm, hit) : null);
    }
    if (nameOf(x.dict.Subtype) !== "Form") {
      if (this.areas.length) throw unproven("drawing_unread", this.areas[0]!.place);
      return use(null);
    }
    const plain = await graph.plain(x);
    const resources = x.dict.Resources ?? dict(this.own);
    if (!plain || !this.walk.isEnterable(this.depth, resources)) {
      this.walk.partial = true;
      if (this.areas.length) throw unproven("drawing_unread", this.areas[0]!.place);
      return use(null);
    }
    const m = graph.numbers(x.dict.Matrix);
    const ctm = m?.length === 6 ? times(m as unknown as Matrix, this.state.ctm) : this.state.ctm;
    this.tell();
    // What it begins in is a font it can't name: the same name in it may be of another.
    const { ctm: _, ...own } = this.state;
    const [scale, spacing, wordSpacing, leading, rise, mode] = own.told;
    const text: Omit<State, "ctm"> = {
      ...own,
      as: null,
      told: [scale, spacing, wordSpacing, leading, rise, mode, null],
    };
    const { sight } = this;
    const bounds = graph.numbers(x.dict.BBox);
    const box = bounds?.length === 4 ? boxOf(ctm, bounds as unknown as Rect) : null;
    if (box && this.shown.marks) {
      text.clip = both(own.clip, box);
      this.shown.bound(box);
    }
    const [layered, marked] = [this.walk.layers.length, this.walk.marks.length];
    this.walk.layers.push(this.shown.asks?.isHidden(x.dict.OC) ?? false);
    if (sight && look) text.look = sight.within(look, x.dict, ctm);
    const layers = sight?.enters(x.dict);
    const again = await walkContent(
      this.walk,
      plain,
      resources,
      ctm,
      this.areas,
      this.shown,
      this.depth + 1,
      text,
      sight,
    );
    if (layers !== undefined) sight?.leaves(layers);
    this.walk.layers.length = layered;
    this.walk.marks.length = marked;
    if (!again.changed) return use(null);
    this.changed = true;
    const { Metadata: _m, PieceInfo: _p, ...rest } = x.dict;
    // Its bounds would tell what they were fitted to, as a clip does.
    const wider = box && this.widened(box, ctm);
    const of = wider ? { ...rest, BBox: list(wider.map((n) => Number(steadyText(n)))) } : rest;
    use(await compressed({ ...of, Resources: dict(again.resources) }, again.bytes));
  }

  // A small picture written into the page has no object of its own to be cut in, and goes whole.
  private inline(o: Operation): void {
    this.walk.pictures++;
    const box = boxOf(this.state.ctm, [0, 0, 1, 1]);
    this.shown.draw(box, "picture");
    const { look } = this.state;
    if (look) this.sight?.picture(look, this.state.ctm, entriesOf(o.args));
    const hit = this.hit(box);
    if (!hit.length) return this.keep(o);
    this.mark(hit);
    for (const a of hit) this.walk.pictured.add(a.place);
    if (!hit.some((a) => inside(box, a.rect))) this.walk.cutShapes = true;
  }

  private async graphics(o: Operation): Promise<void> {
    const { graph } = this.walk;
    const gs = graph.dict(this.resource("ExtGState", o.args[0]));
    const font = graph.array(gs?.Font);
    if (font) {
      await this.setFont(font[0]);
      this.state.size = graph.number(font[1]) ?? 0;
      // The copy is told of it by the same state.
      const told = this.state.told.slice(0, 6) as unknown as [number, number, number, number, number, number];
      this.state.told = [...told, null];
      this.state.as = null;
    }
    const group = graph.get(graph.dict(gs?.SMask)?.G);
    await this.walk.once(graph.dict(gs?.SMask)?.G, undefined, this.shown, this.depth);
    if (this.areas.length && isStream(group)) {
      const plain = await graph.plain(group);
      const m = graph.numbers(group.dict.Matrix);
      const ctm = m?.length === 6 ? times(m as unknown as Matrix, this.state.ctm) : this.state.ctm;
      const again =
        plain &&
        this.walk.isEnterable(this.depth, group.dict.Resources) &&
        (await walkContent(
          this.walk,
          plain,
          group.dict.Resources,
          ctm,
          asAsked(this.areas),
          new Shown(),
          this.depth + 1,
        ));
      if (!again || again.changed) throw unproven("drawing_unread", this.areas[0]!.place);
    }
    // One that names a font is told with it.
    if (font) this.keep(o);
    else this.wait("set", this.written(o));
  }

  // A pattern is painted over and over wherever it is used, so that words or pictures in one stand nowhere in particular.
  private async pattern(v: PdfValue | undefined): Promise<void> {
    const { graph } = this.walk;
    const p = graph.get(v);
    if (isStream(p)) await this.walk.once(v, undefined, this.shown, this.depth);
    if (!this.areas.length) return;
    if (isStream(p)) {
      const plain = await graph.plain(p);
      if (plain) {
        let plainShapes = true;
        for (const o of operations(plain)) if (/^(?:T[jJ]|['"]|Do|BI|sh)$/.test(o.op)) plainShapes = false;
        if (plainShapes) return;
      }
    } else {
      const kind = graph.number(graph.dict(graph.dict(v)?.Shading)?.ShadingType);
      if (kind === null || kind < 4) return;
    }
    throw unproven("drawing_unread", this.areas[0]!.place);
  }

  private marked(o: Operation): void {
    const d = o.args[1];
    if (!this.areas.length || d == null || typeof d !== "object" || d.t !== "dict") return this.markBy(this.written(o));
    const left = this.withoutWords(d);
    if (left === d) return this.markBy(this.written(o));
    this.changed = true;
    this.markBy(bytesOf(`${valueText(o.args[0], () => null)} ${valueText(left, () => null)} ${o.op}`));
  }

  // A mark waits with what it is of: one written before that would leave the place of a word that went. Where a text goes
  // that had marks alone in it, they stand outside of any.
  private markBy(bytes: Uint8Array): void {
    this.wait("mark", bytes);
  }

  // ---- shapes ----

  // Takes the operations that draw a path, up to the one that paints it; answers whether `o` was one.
  private shape(o: Operation, n: (i: number) => number): boolean {
    if (!this.areas.length && !this.sight && !this.shown.marks) return false;
    const last = this.shapes.at(-1);
    const point = (s: Shape, x: number, y: number): void => {
      s.points.push([...at(this.state.ctm, x, y)]);
      s.user.push([x, y]);
    };
    if (o.op === "m" || o.op === "re") {
      const s: Shape = { from: o.from, to: o.to, points: [], user: [], curved: false };
      point(s, n(0), n(1));
      if (o.op === "re") {
        point(s, n(0) + n(2), n(1));
        point(s, n(0) + n(2), n(1) + n(3));
        point(s, n(0), n(1) + n(3));
      }
      this.shapes.push(s);
      return true;
    }
    if (last && /^[lcvyh]$/.test(o.op)) {
      last.to = o.to;
      if (o.op !== "h") for (let i = 0; i + 1 < o.args.length; i += 2) point(last, n(i), n(i + 1));
      last.curved ||= o.op !== "l" && o.op !== "h";
      return true;
    }
    if (last && (o.op === "W" || o.op === "W*")) {
      this.clip = o.op;
      return true;
    }
    if (last && PAINT.test(o.op)) {
      this.flushShapes(o.op);
      return true;
    }
    return false;
  }

  // Writes the shapes drawn since the last were painted, less those in an area.
  private flushShapes(paint: string | null): void {
    const { shapes, clip } = this;
    this.shapes = [];
    this.clip = null;
    if (!shapes.length || paint === null) return;
    const { look, ctm } = this.state;
    if (this.sight && look) {
      const scale = Math.sqrt(Math.abs(ctm[0] * ctm[3] - ctm[1] * ctm[2]));
      this.state.look = this.sight.shapes(look, shapes, paint, clip !== null, scale);
    }
    const left: Shape[] = [];
    let cut = false;
    for (const s of shapes) {
      const box = around(s.points);
      if (paint !== "n") this.shown.draw(box, /[fFbB]/.test(paint) ? "filled" : "stroked");
      // A rule has no height of its own to meet an area by.
      const thick: Rect = [box[0] - 2 * SLACK, box[1] - 2 * SLACK, box[2] + 2 * SLACK, box[3] + 2 * SLACK];
      const hit = this.areas.filter(
        (a) =>
          (meets(thick, a.rect) && !plainAcross(s, box, a.rect)) ||
          (a.line !== undefined &&
            ((isFittedTo(box, a.rect, a.line) && (a.line.stretch === undefined || endsIn(a.line.stretch, box))) ||
              (a.line.stretch !== undefined && goesWith(a.line.stretch, box)))),
      );
      if (!hit.length) {
        left.push(s);
        continue;
      }
      cut = true;
      if (paint !== "n") this.mark(hit);
      if (paint !== "n" && !hit.some((a) => inside(box, a.rect))) this.walk.cutShapes = true;
    }
    if (clip && this.shown.marks) {
      const box = around(shapes.flatMap((s) => s.points));
      this.shown.bound(box);
      this.state.clip = both(this.state.clip, box);
    }
    if (!cut) {
      const drawn = (): Uint8Array =>
        concat([
          ...shapes.flatMap((s) => [this.plain.subarray(s.from, s.to), NEWLINE]),
          bytesOf(`${clip ? `${clip} ` : ""}${paint}`),
        ]);
      if (paint === "n") return this.wait("clip", drawn());
      for (const s of shapes) this.keep(s);
      return this.put(`${clip ? `${clip} ` : ""}${paint}`);
    }
    this.changed = this.isLess = true;
    if (clip) {
      // Only what is painted within the shape shows, so an outline there would tell as much as a shape: what it bounds
      // is kept, and its outline is not.
      const [x0, y0, x1, y1] = around(shapes.flatMap((s) => s.user));
      const wider = this.widened(around(shapes.flatMap((s) => s.points)), this.state.ctm);
      const [a, b, c, d] = wider ?? [x0, y0, x1, y1];
      this.wait("clip", bytesOf(`${placeText([a, b, c - a, d - b], this.state.ctm)} re W n`));
    }
    if (paint === "n" || !left.length) return;
    for (const s of left) this.keep(s);
    this.put(paint);
  }

  // A clip that ends as the words of an area do, written so that it ends where the black over them does, or as far as the
  // line that is set anew may; in the space that `ctm` leads from, and `null` for one that doesn't. Nothing that stays
  // stands between the two.
  private widened(box: Rect, ctm: Matrix): Rect | null {
    const wide = [...box] as [number, number, number, number];
    for (const { rect, line } of this.areas) {
      if (line === undefined) continue;
      const { along, goes, black, stretch } = line;
      const isOfLine = stretch !== undefined && goesWith(stretch, box);
      if (!isOfLine && !isFittedTo(box, rect, line)) continue;
      if (isOfLine || goes > 0) wide[along + 2] = Math.max(wide[along + 2]!, black[along + 2]!);
      if (isOfLine || goes < 0) wide[along] = Math.min(wide[along], black[along]);
    }
    const own = inverseOf(ctm);
    return own === null || wide.every((n, i) => n === box[i]) ? null : boxOf(own, wide);
  }
}

const NEWLINE = Uint8Array.of(10);

/** The entries of a picture written into a content, from its operands. */
const entriesOf = (args: readonly PdfValue[]): Dict =>
  copyOf(Object.fromEntries(args.flatMap((v, i) => (i % 2 === 0 ? [[nameOf(v) ?? "", args[i + 1] ?? null]] : []))));

/** Areas with nothing said of what else stood on their lines. */
const asAsked = (areas: readonly Area[]): readonly Area[] =>
  areas.map((a) => (a.line ? { ...a, line: { along: a.line.along, goes: a.line.goes, black: a.line.black } } : a));
const both = (a: Rect | null, b: Rect): Rect =>
  a === null ? b : [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
/** Whether a mark that begins a stretch of content is one that nothing else of the file names. */
const isPlainMark = (bytes: Uint8Array): boolean =>
  /(?:\bBMC|>>\s*BDC)$/.test(latin1(bytes)) && !/MCID/.test(latin1(bytes));
/** What leads back from where a matrix leads, or null where nothing does. */
function inverseOf([a, b, c, d, e, f]: Matrix): Matrix | null {
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-12) return null;
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
}

/** Whether a shape on the line of an area's words, as the line beneath them or the ground behind them, ends where they do, or
 *  begins or ends among them, and so would tell how wide they were as well as they themselves; wherever it begins before
 *  them, as one beneath the words before too does. */
export function isFittedTo(box: Rect, rect: Rect, { along, goes }: Pick<Line, "along" | "goes">): boolean {
  const across = along === 0 ? 1 : 0;
  const high = rect[across + 2]! - rect[across];
  // A box drawn about words stands off them by less than their height.
  if (box[across] >= rect[across + 2]! + high || box[across + 2]! <= rect[across] - high) return false;
  if (box[across + 2]! - box[across] > 3 * high) return false;
  // From where the words begin, on along their line.
  const [begin, end] = goes > 0 ? [rect[along], rect[along + 2]!] : [-rect[along + 2]!, -rect[along]];
  const [from, to] = goes > 0 ? [box[along], box[along + 2]!] : [-box[along + 2]!, -box[along]];
  return (to > begin && to <= end + high) || (from > begin + high / 2 && from < end - SLACK);
}

// Whether a shape is a rule or a box that runs across an area from side to side and as far again beside it, as a page's
// ground, a table's lines and the shading of a row do: it shows in the area only what is seen of it outside. A stroke of
// a letter drawn as a shape passes a line's own height by little.
function plainAcross(s: Shape, box: Rect, area: Rect): boolean {
  if (s.curved || s.points.length > 5) return false;
  const straight = s.points.every((p, i) => {
    const q = s.points[(i + 1) % s.points.length]!;
    return s.points.length < 3 || Math.abs(p[0] - q[0]) < SLACK || Math.abs(p[1] - q[1]) < SLACK;
  });
  if (!straight) return false;
  const past = (k: 0 | 1): boolean =>
    box[k] <= area[k] && box[k + 2]! >= area[k + 2]! && box[k + 2]! - box[k] >= 2 * (area[k + 2]! - area[k]);
  return past(0) || past(1);
}
