// Which letters of a page can be seen. A member who marks a place by eye covers what shows there; where that is a
// picture or a drawing, the page may hold the same words again as letters that show nothing, set off from it: a scan's
// layer of read words, or words beneath a picture. A page is gone through once for what it paints and in which order, and
// of each letter it is told whether it shows, does not, or can't be told. No picture's points are looked at: ink that is
// dark is taken to show on one.

import { Room, unproven, unreadable } from "../refusal.ts";
import type { Area, Matrix, Rect } from "./content.ts";
import { isEmptyGlyph, readTrueType } from "./font-file.ts";
import type { Font } from "./fonts.ts";
import { type Dict, type Graph, isStream, nameOf, type PdfValue, ref, refOf } from "./graph.ts";
import { type Operation, operations } from "./syntax.ts";

type Point = readonly [number, number];
/** A colour as red, green and blue, from 0 to 1; `null` where it can't be told. */
type Tone = readonly [number, number, number] | null;
/** How the numbers of a colour are read: grey, red green and blue, cyan to black, or one ink from none to all of it. */
type Space = 1 | 3 | 4 | "ink" | null;
type Shows = "yes" | "no" | "unsure";

/** What is painted within: nothing past `outer`, and everything in `inner`, `null` where that can't be told. */
interface Clip {
  readonly outer: Rect;
  readonly inner: Rect | null;
}

/** What of a content's state decides whether what it paints is seen. */
export interface Look {
  readonly fill: Tone;
  readonly stroke: Tone;
  readonly fillBy: Space;
  readonly strokeBy: Space;
  readonly fillAlpha: number;
  readonly strokeAlpha: number;
  /** What the groups it stands in leave of it. */
  readonly veil: number;
  /** Whether it is mixed with what lies beneath so that this only darkens; or in a way not followed here, or by a mask. */
  readonly isDarkening: boolean;
  readonly isMixed: boolean;
  readonly isMasked: boolean;
  /** Whether it stands in a group of which one of these holds, or is clipped by letters. */
  readonly isLost: boolean;
  readonly width: number;
  readonly clip: Clip;
}

interface Paint {
  readonly clip: Clip;
  readonly box: Rect;
  /** Whether a point is painted, `null` where only the box is known. */
  readonly holds: ((p: Point) => boolean) | null;
  readonly tone: Tone;
  /** Whether nothing shows through it; and whether dark letters beneath it do. */
  readonly isSolid: boolean;
  readonly isClear: boolean;
}

interface Letter {
  readonly box: Rect;
  readonly at: readonly Point[];
  readonly look: Look;
  readonly mode: number;
  /** How many paintings came before it. */
  readonly after: number;
  readonly layer: Shows;
  readonly isBlank: boolean;
  readonly isSpace: boolean;
  readonly says: string | null;
}

/** What of a page's letters and pictures can be seen: the words of the letters that show nothing, and how many letters
 *  those are, spaces apart; how many more there are of which it can't be told; and so of its pictures. */
export interface Unshown {
  readonly words: string;
  readonly letters: number;
  readonly unsure: number;
  readonly pictures: number;
  readonly unsurePictures: number;
}

const BLACK: Tone = [0, 0, 0];
const WHITE = [1, 1, 1] as const;
/** A letter smaller than this, in points, is no more than a speck. */
const SPECK = 1;
/** By how much a colour must differ from what is beneath it to be seen; and from white, where what is beneath isn't known. */
const FAINT = 0.1;
const DARK = 0.4;
/** A line thinner than this, in points, hides no letter. */
const THICK = 3;
/** Of the five points at which a letter is looked at, how many settle it: a rule struck through it hides one. */
const MOST = 3;

/** What the letters and paintings of one page may weigh, and how often one may be held against another. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const PAGE_MOST = 32 * 1024 * 1024;
const WEIGHT = 400;
const STEPS_MOST = 3e8;

const has = (r: Rect, [x, y]: Point): boolean => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
const meet = (a: Rect, b: Rect): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const both = (a: Rect, b: Rect): Rect => [
  Math.max(a[0], b[0]),
  Math.max(a[1], b[1]),
  Math.min(a[2], b[2]),
  Math.min(a[3], b[3]),
];
const boundsOf = (points: readonly Point[]): Rect => {
  const out: [number, number, number, number] = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
  for (const [x, y] of points) {
    out[0] = Math.min(out[0], x);
    out[1] = Math.min(out[1], y);
    out[2] = Math.max(out[2], x);
    out[3] = Math.max(out[3], y);
  }
  return out;
};
/** Whether a letter stands off the one before it, as words do that no space is written between. */
const isApart = (before: Rect, next: Rect): boolean => {
  const high = Math.max(before[3] - before[1], 0.1);
  const gap = next[0] - before[2];
  return Math.abs(next[1] - before[1]) > high / 2 || gap > high * 0.15 || gap < -high;
};
const on = (m: Matrix, x: number, y: number): Point => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const cornersOf = (m: Matrix, [x0, y0, x1, y1]: Rect): readonly Point[] => [
  on(m, x0, y0),
  on(m, x1, y0),
  on(m, x1, y1),
  on(m, x0, y1),
];
const isUpright = (points: readonly Point[]): boolean =>
  (points.length === 4 || points.length === 5) &&
  points.every((p, i) => {
    const q = points[(i + 1) % points.length]!;
    return Math.abs(p[0] - q[0]) < 0.01 || Math.abs(p[1] - q[1]) < 0.01;
  });
const clipped = (clip: Clip, outer: Rect, inner: Rect | null): Clip => ({
  outer: both(clip.outer, outer),
  inner: clip.inner && inner && both(clip.inner, inner),
});
const contrast = (a: NonNullable<Tone>, b: NonNullable<Tone>): number =>
  Math.max(...a.map((one, i) => Math.abs(one - b[i]!)));

/** One page's letters and paintings, in the order in which they are met; and then, met in that order again, which of the
 *  letters are to go. */
export class Sight {
  /** What a content begins with. */
  readonly start: Look;
  private readonly g: Graph;
  private readonly letters: Letter[] = [];
  private readonly paints: Paint[] = [];
  private readonly pictures: Rect[] = [];
  /** Of each picture, its box, what it is painted within, how many paintings there were once it was painted, `null` where
   *  it paints nothing, and whether nothing but those may hide any of it: no mask, layer or mixing. */
  private readonly painted: {
    readonly box: Rect;
    readonly clip: Clip;
    readonly after: number | null;
    readonly isPlain: boolean;
  }[] = [];
  private readonly room = new Room(PAGE_MOST);
  private readonly blanks = new WeakMap<Font, (code: number, letters: string | null) => boolean>();
  private readonly layers: Shows[] = [];
  private isClipping = false;
  /** How many letters are the page's own, which an annotation's follow. */
  private own: number | null = null;
  private goes: Uint8Array | null = null;
  private next = 0;

  constructor(g: Graph, sheet: Rect) {
    this.g = g;
    this.start = {
      fill: BLACK,
      stroke: BLACK,
      fillBy: 1,
      strokeBy: 1,
      fillAlpha: 1,
      strokeAlpha: 1,
      veil: 1,
      isDarkening: false,
      isMixed: false,
      isMasked: false,
      isLost: false,
      width: 1,
      clip: { outer: sheet, inner: sheet },
    };
  }

  /** Ends the page's own content. */
  ends(): void {
    this.own = this.letters.length;
    this.layers.length = 0;
  }

  /** Whether as many letters were met again as at first. */
  get isAll(): boolean {
    return this.next === this.own;
  }

  // ---- what is met ----

  /** What a content is seen by after an operation. */
  after(look: Look, o: Operation, resource: (kind: string, key: PdfValue | undefined) => PdfValue | undefined): Look {
    const n = o.args.filter((v) => typeof v === "number");
    switch (o.op) {
      case "g":
      case "rg":
      case "k":
        return { ...look, fill: toneOf(spaceBy[o.op]!, n), fillBy: spaceBy[o.op]! };
      case "G":
      case "RG":
      case "K":
        return { ...look, stroke: toneOf(spaceBy[o.op]!, n), strokeBy: spaceBy[o.op]! };
      case "cs":
      case "CS": {
        const by = this.spaceOf(o.args[0], resource);
        const first = by === null ? null : BLACK;
        return o.op === "cs" ? { ...look, fillBy: by, fill: first } : { ...look, strokeBy: by, stroke: first };
      }
      case "sc":
      case "scn":
        return { ...look, fill: toneOf(look.fillBy, n) };
      case "SC":
      case "SCN":
        return { ...look, stroke: toneOf(look.strokeBy, n) };
      case "w":
        return { ...look, width: n[0] ?? 0 };
      case "gs":
        return this.stated(look, this.g.dict(resource("ExtGState", o.args[0])) ?? {});
      case "sh":
        // It fills all it is clipped to, but may leave out what its own lines don't reach.
        this.paint(look, look.clip.outer, null, null, look.fillAlpha);
        return look;
      case "BMC":
      case "BDC":
        this.layers.push(
          this.under(nameOf(o.args[0]) === "OC" ? this.layerOf(resource("Properties", o.args[1])) : "yes"),
        );
        return look;
      case "EMC":
        this.layers.pop();
        return look;
      case "ET":
        if (!this.isClipping) return look;
        this.isClipping = false;
        return { ...look, isLost: true };
      default:
        return look;
    }
  }

  private stated(look: Look, state: Readonly<Dict>): Look {
    const { g } = this;
    const alpha = (k: string, was: number): number => g.number(state[k]) ?? was;
    const blend = g.name(g.array(state.BM)?.[0] ?? state.BM);
    const mask = g.get(state.SMask);
    return {
      ...look,
      fillAlpha: alpha("ca", look.fillAlpha),
      strokeAlpha: alpha("CA", look.strokeAlpha),
      width: alpha("LW", look.width),
      isMasked: mask === null ? look.isMasked : nameOf(mask) !== "None",
      isDarkening: blend === null ? look.isDarkening : /^(?:Multiply|Darken)$/.test(blend),
      isMixed: blend === null ? look.isMixed : !/^(?:Normal|Compatible|Multiply|Darken)$/.test(blend),
    };
  }

  private spaceOf(
    key: PdfValue | undefined,
    resource: (kind: string, key: PdfValue | undefined) => PdfValue | undefined,
  ): Space {
    const { g } = this;
    const v = g.get(resource("ColorSpace", key)) ?? key;
    const items = g.array(v);
    switch (nameOf(v) ?? g.name(items?.[0])) {
      case "DeviceGray":
      case "CalGray":
        return 1;
      case "DeviceRGB":
      case "CalRGB":
        return 3;
      case "DeviceCMYK":
        return 4;
      case "ICCBased": {
        const many = g.number(g.dict(items?.[1])?.N);
        return many === 1 || many === 3 || many === 4 ? many : null;
      }
      case "Separation":
        return /^(?:Black|All)$/.test(g.name(items?.[1]) ?? "") ? "ink" : null;
      default:
        return null;
    }
  }

  /** What a drawn group is seen by, painted by a content of this look; `enters` before it and `leaves` after. */
  within(look: Look, form: Readonly<Dict>, m: Matrix): Look {
    const { g } = this;
    const box = g.numbers(form.BBox);
    const corners = box?.length === 4 ? cornersOf(m, box as unknown as Rect) : null;
    const bounds = corners && boundsOf(corners);
    const inside = bounds ? { ...look, clip: clipped(look.clip, bounds, isUpright(corners!) ? bounds : null) } : look;
    if (g.name(g.dict(form.Group)?.S) !== "Transparency") return inside;
    return {
      ...inside,
      veil: look.veil * look.fillAlpha,
      fillAlpha: 1,
      strokeAlpha: 1,
      isLost: look.isLost || look.isMixed || look.isMasked || look.isDarkening,
      isMixed: false,
      isMasked: false,
      isDarkening: false,
    };
  }

  enters(form: Readonly<Dict>): number {
    const had = this.layers.length;
    this.layers.push(this.under(this.layerOf(form.OC)));
    return had;
  }

  leaves(had: number): void {
    this.layers.length = had;
  }

  /** A picture, painted on the unit square of `m`. */
  picture(look: Look, m: Matrix, d: Readonly<Dict>): void {
    if (this.goes) return;
    const { g } = this;
    const shown = this.under(this.layerOf(d.OC));
    const box = boundsOf(cornersOf(m, [0, 0, 1, 1]));
    if (shown === "no") {
      this.room.take(WEIGHT);
      this.painted.push({ box, clip: look.clip, after: null, isPlain: true });
      return;
    }
    this.pictures.push(box);
    const isStencil = g.get(d.ImageMask) === true || g.get(d.IM) === true;
    const isUnmasked = ["SMask", "Mask"].every((k) => g.get(d[k]) === null) && !g.number(d.SMaskInData);
    const isWhole = !isStencil && isUnmasked;
    const det = m[0] * m[3] - m[1] * m[2];
    const holds = ([x, y]: Point): boolean => {
      const [dx, dy] = [x - m[4], y - m[5]];
      const [u, v] = [(dx * m[3] - dy * m[2]) / det, (dy * m[0] - dx * m[1]) / det];
      return u >= 0 && u <= 1 && v >= 0 && v <= 1;
    };
    const before = this.paints.length;
    this.paint(look, box, isWhole && shown === "yes" && Math.abs(det) > 1e-9 ? holds : null, null, look.fillAlpha);
    const after = this.paints.length > before ? this.paints.length : null;
    // A stencil is painted in the ink of letters, which may be as pale as what lies beneath it.
    const isInked = !isStencil || (look.fill !== null && contrast(look.fill, WHITE) * look.fillAlpha >= DARK);
    const isPlain =
      shown === "yes" && isUnmasked && isInked && !look.isLost && !look.isMasked && !look.isMixed && look.veil >= FAINT;
    this.painted.push({ box, clip: look.clip, after, isPlain });
  }

  /** The shapes one operator paints, and clips by; answers what the content is seen by after. `scale` is how long a unit
   *  of its lines is. */
  shapes(
    look: Look,
    shapes: readonly { readonly points: readonly Point[]; readonly curved: boolean }[],
    paint: string,
    isClip: boolean,
    scale: number,
  ): Look {
    if (this.goes) return look;
    const boxes = shapes.map((s) => boundsOf(s.points));
    const upright = shapes.map((s) => !s.curved && isUpright(s.points));
    if (/[fFbB]/.test(paint))
      for (const [i, box] of boxes.entries()) {
        // Where two of one painting meet, what is in both may be left out.
        const isAlone = boxes.length === 1 || (boxes.length <= 64 && boxes.every((b, k) => k === i || !meet(b, box)));
        if (box[2] - box[0] > 0.5 && box[3] - box[1] > 0.5)
          this.paint(look, box, upright[i] && isAlone && look.fill ? () => true : null, look.fill, look.fillAlpha);
      }
    const thick = look.width * scale;
    if (/[SsbB]/.test(paint) && thick >= THICK)
      for (const [n, { points, curved }] of shapes.entries())
        for (let i = 1; i <= points.length; i++) {
          const [p, q] = [points[i - 1]!, points[i % points.length]!];
          if (i === points.length && !upright[n] && !/[sb]/.test(paint)) break;
          const [x0, y0, x1, y1] = boundsOf([p, q]);
          const half = thick / 2;
          const isStraight = !curved && (x1 - x0 < 0.01 || y1 - y0 < 0.01);
          const box: Rect = [x0 - half, y0 - half, x1 + half, y1 + half];
          this.paint(look, box, isStraight && look.stroke ? () => true : null, look.stroke, look.strokeAlpha);
        }
    if (!isClip) return look;
    const bounds = boundsOf(
      boxes.flatMap(([x0, y0, x1, y1]): Point[] => [
        [x0, y0],
        [x1, y1],
      ]),
    );
    return { ...look, clip: clipped(look.clip, bounds, shapes.length === 1 && upright[0] ? bounds : null) };
  }

  /** Learns which codes of a font show nothing. */
  async reads(font: Font): Promise<void> {
    if (!this.goes && !this.blanks.has(font)) this.blanks.set(font, await blankOf(this.g, font));
  }

  /** Meets a letter: whether it is to go, once that is settled. `em` leads from its own space to the page. */
  letter(
    look: Look,
    em: Matrix,
    box: Rect,
    mode: number,
    font: Font,
    { code, width, letters }: { readonly code: number; readonly width: number | null; readonly letters: string | null },
  ): boolean {
    if (this.goes) return this.goes[this.next++] === 1;
    if (mode >= 4) this.isClipping = true;
    this.room.take(WEIGHT);
    const wide = Math.max(width ?? 0, 0.2);
    const point = (x: number, y: number): Point => on(em, x * wide, y);
    this.letters.push({
      box,
      at: [point(0.5, 0.35), point(0.2, 0.1), point(0.8, 0.1), point(0.2, 0.6), point(0.8, 0.6)],
      look,
      mode,
      after: this.paints.length,
      layer: this.under("yes"),
      isBlank:
        Math.min(Math.hypot(em[0], em[1]), Math.hypot(em[2], em[3])) < SPECK ||
        (this.blanks.get(font)?.(code, letters) ?? false),
      isSpace: letters?.trim() === "",
      says: letters,
    });
    return false;
  }

  private paint(look: Look, box: Rect, holds: Paint["holds"], tone: Tone, stated: number): void {
    const layer = this.under("yes");
    const alpha = stated * look.veil;
    if (this.goes || layer === "no" || alpha < FAINT) return;
    this.room.take(WEIGHT);
    const isPlain = layer === "yes" && !(look.isMixed || look.isMasked || look.isLost);
    this.paints.push({
      clip: look.clip,
      box,
      holds,
      tone,
      isSolid: isPlain && alpha > 1 - FAINT && !look.isDarkening,
      isClear: isPlain && (alpha <= 0.6 || (look.isDarkening && tone !== null && Math.max(...tone) >= 0.5)),
    });
  }

  // ---- layers ----

  /** What `one` is in the layers it stands in. */
  private under(one: Shows): Shows {
    const by = this.layers.at(-1) ?? "yes";
    return by === "no" || one === "no" ? "no" : by === "unsure" ? by : one;
  }

  /** Whether a layer is shown, by what the file says of it. */
  layerOf(v: PdfValue | undefined): Shows {
    const { g } = this;
    const d = g.dict(v);
    if (!d) return "yes";
    if (g.name(d.Type) !== "OCMD") return this.isOff(v, d) ? "no" : "yes";
    const of = g.array(d.OCGs) ?? (d.OCGs === undefined ? [] : [d.OCGs]);
    if (d.VE !== undefined) return "unsure";
    const off = of.filter((one) => this.isOff(one, g.dict(one) ?? {})).length;
    if (off === 0 || of.length === 0) return /Off$/.test(g.name(d.P) ?? "") && of.length > 0 ? "no" : "yes";
    if (d.P !== undefined && g.name(d.P) !== "AnyOn") return "unsure";
    return off === of.length ? "no" : "yes";
  }

  private isOff(v: PdfValue | undefined, layer: Readonly<Dict>): boolean {
    const { g } = this;
    const by = g.dict(g.dict(g.dict(ref(g.root))?.OCProperties)?.D);
    const isIn = (k: string): boolean => (g.array(by?.[k]) ?? []).some((one) => refOf(one) === refOf(v));
    // A layer may be shown on paper alone, where the file has its layers go by that.
    if (by?.AS !== undefined && g.name(g.dict(g.dict(layer.Usage)?.View)?.ViewState) === "OFF") return true;
    return isIn("OFF") || (g.name(by?.BaseState) === "OFF" && !isIn("ON"));
  }

  // ---- what is seen ----

  /**
   * Tells which letters go, where one of `areas`, marked by sight, lies on a picture, or on nothing that is a letter seen:
   * all that show nothing, wherever they stand, each of which `letter` then answers for as it is met again. Answers how
   * many those are, spaces apart, or `null` where no such area is among them. Refuses where of a letter in none of
   * `gone`, which all go, it can't be told whether it shows.
   */
  settle(areas: readonly Area[], gone: readonly Area[]): number | null {
    const own = this.own ?? this.letters.length;
    let steps = 0;
    const shows = this.letters.map((one) => {
      steps += this.paints.length * one.at.length;
      if (steps > STEPS_MOST) throw unreadable("too_large");
      return this.isSeen(one);
    });
    const at = areas.find(
      ({ rect }) =>
        this.pictures.some((box) => meet(box, rect)) ||
        !this.letters.some((one, i) => shows[i] === "yes" && !one.isSpace && meet(one.box, rect)),
    );
    const goes = new Uint8Array(own);
    let many = 0;
    if (at)
      for (const [i, one] of this.letters.entries()) {
        if (shows[i] === "yes" || (one.isSpace && (shows[i] === "unsure" || i >= own))) continue;
        if (gone.some(({ rect }) => meet(one.box, rect))) continue;
        // An annotation's letters are not taken out one by one.
        if (shows[i] === "unsure" || i >= own) throw unproven("letters_unseen", at.place);
        goes[i] = 1;
        if (!one.isSpace) many++;
      }
    this.goes = goes;
    this.letters.length = this.paints.length = 0;
    return at ? many : null;
  }

  /** What of all that was met a reader of the page isn't shown, or may not be. */
  unshown(): Unshown {
    let steps = 0;
    let words = "";
    let isOpen = false;
    let last: Rect | null = null;
    const many = { no: 0, unsure: 0 };
    for (const one of this.letters) {
      steps += this.paints.length * one.at.length;
      if (steps > STEPS_MOST) throw unreadable("too_large");
      // A space shows nothing, wherever it stands.
      if (one.isSpace) {
        if (isOpen) words += " ";
        continue;
      }
      const shows = this.isSeen(one);
      if (shows !== "yes") many[shows]++;
      if (last !== null && (shows !== "no" || isApart(last, one.box))) words += " ";
      last = shows === "no" ? one.box : null;
      isOpen = last !== null;
      if (isOpen) words += one.says ?? "\ufffd";
    }
    if (steps + this.painted.length * this.paints.length > STEPS_MOST) throw unreadable("too_large");
    const pictures = this.painted.map((one) => this.isPictureSeen(one));
    return {
      words: words.replace(/\s+/g, " ").trim(),
      letters: many.no,
      unsure: many.unsure,
      pictures: pictures.filter((is) => is === "no").length,
      unsurePictures: pictures.filter((is) => is === "unsure").length,
    };
  }

  /** Whether all of a picture shows: surely only where nothing hides any of it. */
  private isPictureSeen({ box, clip, after, isPlain }: Sight["painted"][number]): Shows {
    if (after === null || !meet(box, clip.outer)) return "no";
    const [x0, y0, x1, y1] = box;
    if (x1 - x0 < SPECK && y1 - y0 < SPECK) return "no";
    const middle: Point = [(x0 + x1) / 2, (y0 + y1) / 2];
    const points: readonly Point[] = [
      middle,
      ...[x0, x1].flatMap((x) => [y0, y1].map((y): Point => [x + (middle[0] - x) * 0.05, y + (middle[1] - y) * 0.05])),
    ];
    const over = this.paints.flatMap((paint, i) =>
      i >= after && !paint.isClear && meet(paint.box, box) && meet(both(paint.box, paint.clip.outer), box) ? [i] : [],
    );
    const isHidden = (p: Point): boolean =>
      !has(clip.outer, p) || over.some((i) => this.paints[i]!.isSolid && this.isPainted(i, p) === "yes");
    if (points.every(isHidden)) return "no";
    const sheet = this.start.clip.outer;
    const isPast = [clip.outer, sheet].some(
      (r) => x0 < r[0] - THICK || y0 < r[1] - THICK || x1 > r[2] + THICK || y1 > r[3] + THICK,
    );
    return !isPlain || over.length > 0 || isPast || clip.inner === null ? "unsure" : "yes";
  }

  private isSeen(one: Letter): Shows {
    const { look, mode } = one;
    if (one.layer === "no" || one.isBlank || mode === 3 || mode >= 7) return "no";
    const inks: (readonly [Tone, number])[] = [];
    if (mode % 4 !== 1) inks.push([look.fill, look.fillAlpha * look.veil]);
    if (mode % 4 !== 0) inks.push([look.stroke, look.strokeAlpha * look.veil]);
    const points = one.at.map((p) => this.isSeenAt(p, one, inks));
    const many = (is: Shows): number => points.filter((p) => p === is).length;
    if (many("no") >= MOST) return "no";
    return many("yes") >= MOST && one.layer === "yes" && !(look.isLost || look.isMasked || look.isMixed)
      ? "yes"
      : "unsure";
  }

  private isSeenAt(p: Point, { look: { clip }, after }: Letter, inks: readonly (readonly [Tone, number])[]): Shows {
    if (!has(clip.outer, p)) return "no";
    let isSure = clip.inner !== null && has(clip.inner, p);
    for (let i = after; i < this.paints.length; i++) {
      const [paint, held] = [this.paints[i]!, this.isPainted(i, p)];
      if (held === "no") continue;
      if (held === "yes" && paint.isSolid) return "no";
      if (!paint.isClear) isSure = false;
    }
    let ground: Tone = WHITE;
    for (let i = after - 1; i >= 0; i--) {
      const held = this.isPainted(i, p);
      if (held === "no") continue;
      ground = held === "yes" && this.paints[i]!.isSolid ? this.paints[i]!.tone : null;
      break;
    }
    const by = inks.map(([tone, alpha]): Shows => {
      if (alpha < FAINT) return "no";
      if (tone === null) return "unsure";
      if (ground === null) return contrast(tone, WHITE) * alpha >= DARK ? "yes" : "unsure";
      return contrast(tone, ground) * alpha >= FAINT ? "yes" : "no";
    });
    if (by.every((is) => is === "no")) return "no";
    return isSure && by.includes("yes") ? "yes" : "unsure";
  }

  /** Whether a painting reaches a point. */
  private isPainted(i: number, p: Point): Shows {
    const { box, clip, holds } = this.paints[i]!;
    if (!has(box, p) || !has(clip.outer, p)) return "no";
    if (holds && !holds(p)) return "no";
    return holds && clip.inner && has(clip.inner, p) ? "yes" : "unsure";
  }
}

const spaceBy: Readonly<Record<string, Space>> = { g: 1, G: 1, rg: 3, RG: 3, k: 4, K: 4 };

function toneOf(by: Space, n: readonly number[]): Tone {
  const at = (i: number): number => Math.min(1, Math.max(0, n[i] ?? 0));
  switch (by) {
    case 1:
      return [at(0), at(0), at(0)];
    case 3:
      return [at(0), at(1), at(2)];
    case 4:
      return [(1 - at(0)) * (1 - at(3)), (1 - at(1)) * (1 - at(3)), (1 - at(2)) * (1 - at(3))];
    case "ink":
      return [1 - at(0), 1 - at(0), 1 - at(0)];
    default:
      return null;
  }
}

const PAINTS = /^(?:[SsFfBb]|f\*|B\*|b\*|sh|Do|BI|T[jJ]|['"])$/;

// Which codes of a font draw nothing: a glyph drawn by a content that paints nothing, or of no outline in a TrueType
// program. The older programs' glyphs, and the compact ones', aren't looked into.
async function blankOf(g: Graph, font: Font): Promise<(code: number, letters: string | null) => boolean> {
  const { dict: d } = font;
  if (font.kind === "type3") {
    const glyphs = g.dict(d.CharProcs) ?? {};
    const drawn = new Set<string>();
    for (const [k, v] of Object.entries(glyphs)) {
      const s = g.get(v);
      const plain = isStream(s) ? await g.plain(s) : null;
      if (plain) for (const { op } of operations(plain)) if (PAINTS.test(op)) drawn.add(k);
    }
    const blank = new Set<number>();
    let at = 0;
    for (const x of g.array(g.dict(d.Encoding)?.Differences) ?? []) {
      const v = g.get(x);
      if (typeof v === "number") at = v;
      else if (!drawn.has(nameOf(v) ?? "")) blank.add(at++);
      else at++;
    }
    return (code) => blank.has(code);
  }
  const inner = font.kind === "composite" ? g.dict(g.array(d.DescendantFonts)?.[0]) : d;
  const file = g.get(g.dict(inner?.FontDescriptor)?.FontFile2);
  const program = isStream(file) ? await g.plain(file) : null;
  const parts = program && readTrueType(program);
  if (!parts) return () => false;
  if (font.kind === "composite") {
    const map = g.get(inner?.CIDToGIDMap);
    const mapped = isStream(map) ? await g.plain(map) : null;
    return (code) => {
      const cid = font.cid(code);
      return isEmptyGlyph(parts, mapped ? (mapped[2 * cid] ?? 0) * 256 + (mapped[2 * cid + 1] ?? 0) : cid);
    };
  }
  return (code, letters) => {
    const codes = [code, 0xf000 + code, letters?.codePointAt(0) ?? code];
    const glyphs = parts.maps.flatMap((m) => codes.flatMap((c) => m.glyphs.get(c) ?? []));
    return glyphs.length > 0 && glyphs.every((one) => isEmptyGlyph(parts, one));
  };
}
