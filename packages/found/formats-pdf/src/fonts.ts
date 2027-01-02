// A font's decoding facts: its `/ToUnicode` map (the only way a code becomes a character here; nothing is guessed),
// its code width and codespace ranges, whether it is composite, a name to report, and its advance widths in text space
// so the pen has a position. Widths that cannot be read are null, and the pen goes unknown with them: a width is never
// filled in from a default, an average or the font size.

import type { PdfDictMap } from "../contract.ts";
import { CMAP_RANGES_MAX, getBound } from "./bounds.ts";
import { binaryString } from "./bytes.ts";
import type { PdfDoc } from "./document.ts";
import { Kept } from "./kept.ts";
import { isArr, isRef, isStream, mapOf, nameIn, type Obj } from "./values.ts";

/** UTF-16BE hex as text; a single-byte target is one code point. */
function hexToUnicode(hex: string): string {
  if (hex.length <= 2) return String.fromCharCode(Number.parseInt(hex || "0", 16));
  let out = "";
  for (let i = 0; i + 4 <= hex.length; i += 4) out += String.fromCharCode(Number.parseInt(hex.slice(i, i + 4), 16));
  if (hex.length % 4 === 2) out += String.fromCharCode(Number.parseInt(hex.slice(hex.length - 2), 16));
  return out;
}

/** The incrementing `bfrange` form: the last 16-bit unit of a UTF-16BE target plus `off`. */
function unicodeIncr(hex: string, off: number): string {
  const units: number[] = [];
  for (let i = 0; i + 4 <= hex.length; i += 4) units.push(Number.parseInt(hex.slice(i, i + 4), 16));
  if (units.length === 0) return String.fromCharCode((Number.parseInt(hex || "0", 16) + off) & 0xffff);
  units[units.length - 1] = (units[units.length - 1]! + off) & 0xffff;
  return String.fromCharCode(...units);
}

/** A `/ToUnicode` map: single codes, a `bfrange` up to the ceiling expanded, a larger one kept as its arithmetic, so
 *  `get` answers what full expansion in the map's own order would. */
export class ToUnicodeMap {
  readonly map = new Map<number, string>();
  private readonly ranges: { lo: number; hi: number; dst: string }[] = [];
  /** How many entries were gone through to make it. */
  made = 0;
  /** How many characters its entries have together. */
  chars = 0;

  get size(): number {
    return this.map.size + this.ranges.length;
  }

  set(code: number, text: string): void {
    this.map.set(code, text);
    this.chars += text.length;
  }

  get(code: number): string | undefined {
    const u = this.map.get(code);
    if (u !== undefined) return u;
    for (let i = this.ranges.length - 1; i >= 0; i--) {
      const r = this.ranges[i]!;
      if (code >= r.lo && code <= r.hi) return unicodeIncr(r.dst, code - r.lo);
    }
    return undefined;
  }

  /** A range too large to expand: it replaces the earlier entries inside it, as expansion would. */
  addRange(lo: number, hi: number, dst: string): void {
    this.made += this.map.size;
    for (const k of [...this.map.keys()]) if (k >= lo && k <= hi) this.map.delete(k);
    this.ranges.push({ lo, hi, dst });
  }
}

/** Codespace ranges of more than one width: each range, and the widths in order. */
export interface Spaces {
  readonly list: readonly { readonly n: number; readonly lo: number; readonly hi: number }[];
  readonly widths: readonly number[];
}

/** Parses a `/ToUnicode` CMap's text: its map, its code width, and its codespace ranges when they are of several
 *  widths (every range honoured, so codes of different widths in one map are each read at their own). */
export function parseToUnicodeCMap(text: string): {
  map: ToUnicodeMap;
  width: number;
  spaces: Spaces | null;
  over: boolean;
} {
  let over = false;
  const map = new ToUnicodeMap();
  let width: number | null = null;
  const spaces: { n: number; lo: number; hi: number }[] = [];
  for (const blk of text.matchAll(/begincodespacerange([\s\S]*?)endcodespacerange/g)) {
    const toks = blk[1]!.match(/<([0-9a-fA-F]+)>/g) ?? [];
    for (let i = 0; i + 1 < toks.length; i += 2) {
      const lo = toks[i]!.slice(1, -1);
      const hi = toks[i + 1]!.slice(1, -1);
      const n = Math.max(1, Math.round(lo.length / 2));
      const l = Number.parseInt(lo, 16);
      const h = Number.parseInt(hi, 16);
      if (Number.isFinite(l) && Number.isFinite(h)) spaces.push({ n, lo: l, hi: h });
    }
    if (width === null && toks.length) width = Math.max(1, Math.round((toks[0]!.length - 2) / 2));
  }
  for (const m of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    const toks = m[1]!.match(/<([0-9a-fA-F]*)>/g) ?? [];
    for (let i = 0; i + 1 < toks.length; i += 2) {
      const src = toks[i]!.replace(/[<>]/g, "");
      const dst = toks[i + 1]!.replace(/[<>]/g, "");
      if (!src) continue;
      map.set(Number.parseInt(src, 16), hexToUnicode(dst));
      if (width === null) width = Math.max(1, Math.round(src.length / 2));
    }
  }
  // One budget for the whole map, so many ranges each under the ceiling cannot expand without end.
  const budget = { codes: getBound("bfrange_codes"), ranges: CMAP_RANGES_MAX };
  for (const m of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    const whole = parseBfrange(m[1]!, map, budget, (w) => {
      if (width === null) width = w;
    });
    if (!whole) {
      over = true;
      break;
    }
  }
  map.made += map.size;
  const widths = [...new Set(spaces.map((s) => s.n))].sort((a, b) => a - b);
  return { map, width: width ?? 1, spaces: widths.length > 1 ? { list: spaces, widths } : null, over };
}

/** How many characters one map's entries may have together: each code of a range has all that its target has. */
const CHARS_MAX = 4_000_000;
/** How many of them weigh as much as a code. */
const CHARS_A_CODE = 32;

type RangeToken = { readonly t: "hex"; readonly v: string } | { readonly t: "arr"; readonly v: readonly string[] };

// A `bfrange` block: triples of a low code, a high code, and an incrementing target or an array of targets. Ranges are
// expanded while the map's budget of codes lasts, then kept as their arithmetic while its budget of ranges lasts; past
// both, the block is read no further (false), and the codes it would have mapped are unmapped, never guessed.
function parseBfrange(
  blk: string,
  cmap: ToUnicodeMap,
  budget: { codes: number; ranges: number },
  seenWidth: (w: number) => void,
): boolean {
  const tokens: RangeToken[] = [];
  let i = 0;
  while (i < blk.length) {
    const c = blk[i];
    if (c === "<") {
      const j = blk.indexOf(">", i);
      if (j === -1) break;
      tokens.push({ t: "hex", v: blk.slice(i + 1, j).replace(/[^0-9a-fA-F]/g, "") });
      i = j + 1;
    } else if (c === "[") {
      const j = blk.indexOf("]", i);
      if (j === -1) break;
      const arr = (blk.slice(i + 1, j).match(/<([0-9a-fA-F]*)>/g) ?? []).map((h) => h.replace(/[<>]/g, ""));
      tokens.push({ t: "arr", v: arr });
      i = j + 1;
    } else i++;
  }
  for (let k = 0; k + 2 < tokens.length; k += 3) {
    const lo = tokens[k]!;
    const hi = tokens[k + 1]!;
    const dst = tokens[k + 2]!;
    if (lo.t !== "hex" || hi.t !== "hex") {
      k -= 1;
      continue;
    }
    const loN = Number.parseInt(lo.v, 16);
    const hiN = Number.parseInt(hi.v, 16);
    seenWidth(Math.max(1, Math.round(lo.v.length / 2)));
    if (!(hiN >= loN)) continue;
    const span = hiN - loN + 1;
    if (dst.t === "arr") {
      const n = Math.min(span, dst.v.length);
      if (n > budget.codes) return false;
      budget.codes -= n;
      for (let idx = 0; idx < n; idx++) cmap.set(loN + idx, hexToUnicode(dst.v[idx]!));
    } else if (span <= budget.codes) {
      budget.codes -= span;
      if (cmap.chars + (span * dst.v.length) / 4 > CHARS_MAX) return false;
      for (let off = 0; off < span; off++) cmap.set(loN + off, unicodeIncr(dst.v, off));
    } else {
      if (budget.ranges <= 0) return false;
      budget.ranges--;
      cmap.addRange(loN, hiN, dst.v);
    }
  }
  return true;
}

/** What one code of a table costs, in bytes read. */
const CODE_COST = 2;

/** Why a font's widths are not read. */
export type WidthsWhy =
  "type3-no-font-matrix" | "no-widths-array" | "cid-encoding-not-identity" | "no-descendant-font" | "widths-over-bound";

/** A loaded font. */
export interface Font {
  readonly subtype: string | null;
  readonly isType0: boolean;
  readonly baseFont: string | null;
  readonly toUni: ToUnicodeMap | null;
  readonly width: number;
  readonly spaces: Spaces | null;
  readonly widths: ((code: number) => number) | null;
  readonly widthsWhy: WidthsWhy | null;
  /** Whether its letters stand side by side, and are as high as the size they are shown in says. */
  readonly hasEm: boolean;
  /** How many codes it holds a character or a width for. */
  readonly codes: number;
}

const numOf = (doc: PdfDoc, v: Obj | undefined): number | null => {
  const x = doc.resolve(v);
  return typeof x === "number" ? x : null;
};

// A code map or width table passed the code ceiling and was read no further. A code it lacks is marked where it is shown.
function overCodes(doc: PdfDoc): void {
  const max = getBound("bfrange_codes");
  doc.noteOnce(`over-bound:bfrange_codes:${max + 1}:${max}`, false, "over-bound:bfrange_codes");
}

/** A name value's name, references followed. */
export const nameOfIn = (doc: PdfDoc, v: Obj | undefined): string | null => nameIn(doc.resolve(v));

/** The simple fonts (ISO 32000-1 §9.6). */
const SIMPLE: ReadonlySet<string> = new Set(["Type1", "MMType1", "TrueType", "Type3"]);

/** Loads a font: its map, code width, and widths. A simple font's codes are one byte each, in whatever width its map
 *  writes them. A composite font's are 2 bytes unless its map says otherwise. One of no kind that is known is read as its
 *  map says, else by single bytes. */
export async function loadFont(doc: PdfDoc, fontVal: Obj | undefined): Promise<Font | null> {
  const map = doc.dictOf(fontVal);
  if (!map) return null;
  const subtype = nameOfIn(doc, map.Subtype);
  const isType0 = subtype === "Type0";
  const isSimple = subtype !== null && SIMPLE.has(subtype);
  let baseFont = nameOfIn(doc, map.BaseFont);
  if (!baseFont && isType0) {
    const desc = doc.resolve(map.DescendantFonts);
    if (isArr(desc) && desc.items.length) baseFont = nameOfIn(doc, doc.dictOf(desc.items[0])?.BaseFont);
  }
  let toUni: ToUnicodeMap | null = null;
  let width: number | null = null;
  let spaces: Spaces | null = null;
  const tu = doc.resolve(map.ToUnicode);
  if (isStream(tu)) {
    const data = await doc.streamDecoded(tu, "cmap");
    if (data) {
      doc.objs.spend(data.length);
      const parsed = parseToUnicodeCMap(binaryString(data));
      doc.objs.spend(CODE_COST * parsed.map.made);
      if (parsed.over) overCodes(doc);
      if (parsed.map.size) {
        toUni = parsed.map;
        width = parsed.width;
        spaces = parsed.spaces;
      }
    }
  }
  const w = fontWidths(doc, map, subtype, isType0);
  if (w.why === "widths-over-bound") overCodes(doc);
  return {
    subtype,
    isType0,
    baseFont,
    toUni,
    width: isSimple ? 1 : (width ?? (isType0 ? 2 : 1)),
    spaces: isSimple ? null : spaces,
    widths: w.widths,
    widthsWhy: w.why,
    hasEm: nameOfIn(doc, map.Encoding) !== "Identity-V" && isOfSize(doc, map, subtype),
    codes: (toUni ? toUni.size + Math.floor(toUni.chars / CHARS_A_CODE) : 0) + w.codes,
  };
}

// A simple font's glyph space is 1/1000 of text space; a Type3 font's is its own `/FontMatrix`'s.
function glyphScale(doc: PdfDoc, map: PdfDictMap, subtype: string | null): number | null {
  if (subtype !== "Type3") return 0.001;
  const fm = doc.resolve(map.FontMatrix);
  if (!isArr(fm) || fm.items.length < 6) return null;
  const a = numOf(doc, fm.items[0]);
  return a !== null && a !== 0 ? a : null;
}

/** Whether a font's letters are as high as the size they are shown in: any but a Type3 font's are, and its own where it
 *  measures as they do, give or take half. */
function isOfSize(doc: PdfDoc, map: PdfDictMap, subtype: string | null): boolean {
  if (subtype !== "Type3") return true;
  const fm = doc.resolve(map.FontMatrix);
  const up = isArr(fm) ? numOf(doc, fm.items[3]) : null;
  return up !== null && Math.abs(up) >= 0.0005 && Math.abs(up) <= 0.0015;
}

type Widths = { widths: ((code: number) => number) | null; why: WidthsWhy | null; codes: number };
const noWidths = (why: WidthsWhy): Widths => ({ widths: null, why, codes: 0 });

// A simple font's `/FirstChar` and `/Widths`, `/MissingWidth` outside them (ISO 32000-1 §9.6.2.1), in text space.
function fontWidths(doc: PdfDoc, map: PdfDictMap, subtype: string | null, isType0: boolean): Widths {
  if (isType0) return cidWidths(doc, map);
  const scale = glyphScale(doc, map, subtype);
  if (scale === null) return noWidths("type3-no-font-matrix");
  const first = numOf(doc, map.FirstChar);
  const arr = doc.resolve(map.Widths);
  if (first === null || !isArr(arr) || arr.items.length === 0) return noWidths("no-widths-array");
  const vals = arr.items.map((x) => numOf(doc, x));
  const desc = doc.dictOf(map.FontDescriptor);
  const missing = (desc ? numOf(doc, desc.MissingWidth) : null) ?? 0;
  return {
    widths: (code) => {
      const i = code - first;
      const w = i >= 0 && i < vals.length ? vals[i] : null;
      return (w ?? missing) * scale;
    },
    why: null,
    codes: vals.length,
  };
}

// A composite font's descendant CIDFont's `/DW` and `/W` (§9.7.4.3). Its codes are taken as CIDs only under an
// Identity encoding; any other yields no widths rather than widths read at the wrong index.
function cidWidths(doc: PdfDoc, map: PdfDictMap): Widths {
  const enc = nameOfIn(doc, map.Encoding);
  if (enc !== "Identity-H" && enc !== "Identity-V") return noWidths("cid-encoding-not-identity");
  const descArr = doc.resolve(map.DescendantFonts);
  const cid = isArr(descArr) && descArr.items.length ? doc.dictOf(descArr.items[0]) : null;
  if (!cid) return noWidths("no-descendant-font");
  const dw = numOf(doc, cid.DW) ?? 1000;
  const table = new Map<number, number>();
  // The entries written, over the whole array, are held to the code-map ceiling: a width table past it is not read,
  // and the pen goes unknown rather than take a default for the codes it would have given.
  let budget = getBound("bfrange_codes");
  const wArr = doc.resolve(cid.W);
  if (isArr(wArr)) {
    const items = wArr.items.map((x) => doc.resolve(x));
    let i = 0;
    while (i < items.length) {
      const c = items[i];
      if (typeof c !== "number") {
        i++;
        continue;
      }
      const next = items[i + 1];
      if (isArr(next)) {
        const list = next.items.map((x) => numOf(doc, x));
        budget -= list.length;
        if (budget < 0) return noWidths("widths-over-bound");
        for (let k = 0; k < list.length; k++) {
          const w = list[k];
          if (w !== null && w !== undefined) table.set(c + k, w);
        }
        i += 2;
        continue;
      }
      const last = typeof next === "number" ? next : null;
      const third = items[i + 2];
      const w = typeof third === "number" ? third : null;
      if (last !== null && w !== null && last >= c) {
        const codes = last - c + 1;
        budget -= codes;
        // Figures too large to be told apart leave no number of codes.
        if (!(budget >= 0)) return noWidths("widths-over-bound");
        doc.objs.spend(CODE_COST * codes);
        for (let k = 0; k < codes; k++) table.set(c + k, w);
        i += 3;
        continue;
      }
      i++;
    }
  }
  return { widths: (code) => (table.get(code) ?? dw) * 0.001, why: null, codes: table.size };
}

/** The fonts parsed so far by font object: a code map is the largest thing a page leaves behind. The figures are the
 *  codes held, a font counting as 64 beside its own, by those of up to `LARGE_CODES` and by the larger; one let go is
 *  parsed again when asked for. */
const SMALL_CODES_KEPT = 25_000;
const LARGE_CODES_KEPT = 100_000;
const LARGE_CODES = 2000;

export class FontCache {
  private readonly kept = new Kept<string, Font | null>(SMALL_CODES_KEPT, LARGE_CODES_KEPT);
  private readonly written = new WeakMap<PdfDictMap, string>();
  private count = 0;

  /** What a font is kept by: its object's number, or, of one written where it is named, the very dictionary, since the
   *  pages and forms of a file may each write another of the same name. Null for what is no font. */
  keyOf(font: Obj | undefined): string | null {
    if (isRef(font)) return `r${font.n}`;
    const map = mapOf(font);
    if (map === null) return null;
    let key = this.written.get(map);
    if (key === undefined) this.written.set(map, (key = `w${++this.count}`));
    return key;
  }

  get(k: string): Font | null | undefined {
    return this.kept.get(k);
  }

  set(k: string, f: Font | null): void {
    const codes = f?.codes ?? 0;
    if (codes > LARGE_CODES) this.kept.keepLarge(k, f, codes);
    else this.kept.keep(k, f, 64 + codes);
  }
}

const CODES_AT_ONCE = 65_536;

/** The character codes a shown run carries, unsigned whatever their width: cut every `width` bytes, or, with several
 *  codespace widths, each the shortest prefix lying in a range of its own width (a prefix in none at the shortest).
 *  `lens` each code's width; `leftover` the bytes of a final code that does not fit. A run of many codes is read some at
 *  a time, since its codes weigh many times its bytes: those from `from`, and where the `next` begin, null at its end. */
export function bytesToCodes(
  bytes: Uint8Array,
  width: number,
  spaces: Spaces | null,
  from: number,
): { codes: number[]; lens: number[]; leftover: number; next: number | null } {
  let i = from;
  const codes: number[] = [];
  const lens: number[] = [];
  if (!spaces) {
    const w = Math.max(1, width);
    for (; i + w <= bytes.length && codes.length < CODES_AT_ONCE; i += w) {
      let code = 0;
      for (let k = 0; k < w; k++) code = code * 256 + bytes[i + k]!;
      codes.push(code);
      lens.push(w);
    }
    const isMore = i + w <= bytes.length;
    return { codes, lens, leftover: isMore ? 0 : bytes.length - i, next: isMore ? i : null };
  }
  const codeAt = (i: number, n: number): number => {
    let code = 0;
    for (let k = 0; k < n; k++) code = code * 256 + bytes[i + k]!;
    return code;
  };
  while (i < bytes.length) {
    if (codes.length >= CODES_AT_ONCE) return { codes, lens, leftover: 0, next: i };
    let took = 0;
    let code = 0;
    for (const n of spaces.widths) {
      if (i + n > bytes.length) break;
      code = codeAt(i, n);
      if (spaces.list.some((r) => r.n === n && code >= r.lo && code <= r.hi)) {
        took = n;
        break;
      }
    }
    if (!took) {
      // The bytes left may be the start of a longer code that does not fit: misaligned, as a short final code is.
      const rem = bytes.length - i;
      const prefix = codeAt(i, rem);
      if (
        spaces.list.some(
          (r) =>
            r.n > rem &&
            prefix >= Math.floor(r.lo / 256 ** (r.n - rem)) &&
            prefix <= Math.floor(r.hi / 256 ** (r.n - rem)),
        )
      )
        break;
      const n = spaces.widths[0]!;
      if (i + n > bytes.length) break;
      code = codeAt(i, n);
      took = n;
    }
    codes.push(code);
    lens.push(took);
    i += took;
  }
  return { codes, lens, leftover: bytes.length - i, next: null };
}
