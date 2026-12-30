// What a font says of the codes a page shows: how many bytes each is, how wide it is, and which letters it shows.

import { type PdfValue, pdfWeight } from "@civicsmith/found-formats-pdf";
import { decodeAs, latin1 } from "../platform.ts";
import { Room } from "../refusal.ts";
import { carriedFont, carriedWidth, letterOf } from "./carried.ts";
import { type Graph, isStream, nameOf, refOf } from "./graph.ts";
import { operations } from "./syntax.ts";

/** One code of a string shown: its number, its bytes, its width in ems (`null` unknown) and its letters (`null`
 *  unknown). */
export interface Code {
  readonly code: number;
  readonly raw: Uint8Array;
  readonly width: number | null;
  readonly letters: string | null;
}

/** A code map: how many bytes codes take, and what each is mapped to. */
export interface CodeMap {
  /** The bytes of the code at `at`, 1 where no range holds it. */
  size(raw: Uint8Array, at: number): number;
  readonly texts: ReadonlyMap<number, string>;
  readonly cids: ReadonlyMap<number, number>;
  /** Every range too long to be spelled out, mapped by its arithmetic. */
  readonly runs: readonly { readonly from: number; readonly to: number; readonly text: string }[];
  /** The ranges its codes are written in, and the bytes its first code is written with, as it states them. */
  readonly spaces: readonly { readonly size: number; readonly from: number; readonly to: number }[];
  readonly written: number;
  /** What it weighs in memory, in bytes about. */
  readonly weight: number;
}

const hexNumber = (s: string): number => Number.parseInt(s || "0", 16);
const utf16 = (hex: string): string => {
  if (hex.length <= 2) return String.fromCharCode(hexNumber(hex));
  let out = "";
  for (let i = 0; i + 4 <= hex.length; i += 4) out += String.fromCharCode(hexNumber(hex.slice(i, i + 4)));
  return out;
};
const plus = (s: string, n: number): string =>
  s.slice(0, -1) + String.fromCharCode((s.charCodeAt(s.length - 1) + n) & 0xffff);

/** The highest number a glyph has in a font's collection; how wide one past it is isn't known. */
const CID_MOST = 65_535;
/** What one map may weigh. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const MAP_MOST = 16 * 1024 * 1024;
/** The most codes of ranges spelled out in one map. */
const SPELLED = 70_000;

/** Reads a code map's text. */
export function readCodeMap(source: string): CodeMap {
  const spaces: { size: number; from: number; to: number }[] = [];
  const texts = new Map<number, string>();
  const cids = new Map<number, number>();
  const runs: { from: number; to: number; text: string }[] = [];
  let left = SPELLED;
  // Weighed as it is made, however few bytes it is written in.
  const room = new Room(MAP_MOST);
  let weight = 0;
  const weigh = (one: number): void => {
    weight += one;
    room.take(one);
  };
  const tell = (code: number, letters: string): void => {
    weigh(60 + 2 * letters.length);
    texts.set(code, letters);
  };
  const blocks = /begin(codespacerange|bfchar|bfrange|cidchar|cidrange)([\s\S]*?)end\1/g;
  let first = 0;
  for (const [, kind, body] of source.matchAll(blocks)) {
    const step = kind === "bfchar" || kind === "cidchar" || kind === "codespacerange" ? 2 : 3;
    let items: { readonly hex: string; readonly many: string | undefined; readonly n: number }[] = [];
    let isFirst = kind !== "codespacerange";
    for (const m of body!.matchAll(/<([0-9a-fA-F\s]*)>|\[([^\]]*)\]|(\d+)/g)) {
      items.push({ hex: m[1]?.replace(/\s/g, "") ?? "", many: m[2], n: Number(m[3] ?? 0) });
      if (isFirst && items[0]!.hex) first ||= Math.ceil(items[0]!.hex.length / 2);
      isFirst = false;
      if (items.length < step) continue;
      const [start, second, by] = items as [(typeof items)[0], (typeof items)[0], (typeof items)[0]];
      items = [];
      const from = hexNumber(start.hex);
      const to = hexNumber(second.hex);
      if (kind === "codespacerange") {
        weigh(100);
        spaces.push({ size: Math.ceil(start.hex.length / 2), from, to });
      } else if (kind === "bfchar") tell(from, utf16(second.hex));
      else if (kind === "cidchar") {
        weigh(40);
        cids.set(from, second.n);
      } else if (kind === "bfrange" && by.many !== undefined) {
        let k = 0;
        for (const [, h] of by.many.matchAll(/<([0-9a-fA-F\s]*)>/g)) {
          if (from + k > to) break;
          tell(from + k++, utf16(h!.replace(/\s/g, "")));
        }
      } else if (kind === "bfrange" && to - from >= left) {
        const text = utf16(by.hex);
        weigh(100 + 2 * text.length);
        runs.push({ from, to, text });
      } else
        for (let c = from; c <= to && left > 0; c++, left--)
          if (kind === "bfrange") tell(c, plus(utf16(by.hex), c - from));
          else {
            weigh(40);
            cids.set(c, by.n + c - from);
          }
    }
  }
  const sizes = [...new Set(spaces.map((s) => s.size))].sort((a, b) => a - b);
  return {
    texts,
    cids,
    runs,
    spaces,
    written: first || 1,
    weight,
    size: (raw, at) => {
      if (sizes.length === 0) return first || 1;
      let code = 0;
      for (let n = 1; n <= sizes.at(-1)!; n++) {
        code = code * 256 + (raw[at + n - 1] ?? 0);
        if (spaces.some((s) => s.size === n && code >= s.from && code <= s.to)) return n;
      }
      return sizes[0]!;
    },
  };
}

const lettersIn = (m: CodeMap, code: number): string | null => {
  const t = m.texts.get(code);
  if (t !== undefined) return t;
  const r = m.runs.findLast((x) => code >= x.from && code <= x.to);
  return r ? plus(r.text, code - r.from) : null;
};

type Dict = Readonly<Record<string, PdfValue>>;

/** A font as a page shows text in it. */
export class Font {
  readonly dict: Dict;
  readonly kind: "simple" | "composite" | "type3";
  /** Written from top to bottom, or by a code map whose glyphs are not known here. */
  readonly unplaced: boolean;
  /** How far its letters reach below and above their line, in ems. */
  readonly bottom: number;
  readonly top: number;
  readonly toUnicode: CodeMap | null;
  /** What it weighs in memory, in bytes about, with all it was read from that it keeps. */
  readonly weight: number;
  /** By which map of the file's own its codes lead to its glyphs. */
  readonly encoding: CodeMap | null;
  private readonly widths: (code: number) => number | null;
  /** The letter that a code of a simple font shows by its encoding. */
  readonly named: (code: number) => string | null;

  private constructor(dict: Dict, parts: Omit<Font, "codes" | "told" | "cid" | "dict"> & Record<string, unknown>) {
    this.dict = dict;
    this.kind = parts.kind;
    this.unplaced = parts.unplaced;
    this.bottom = parts.bottom;
    this.top = parts.top;
    this.toUnicode = parts.toUnicode;
    this.weight = parts.weight + pdfWeight({ t: "dict", map: dict }) + (parts.toUnicode?.weight ?? 0);
    this.encoding = parts.encoding;
    this.widths = parts.widths as (code: number) => number | null;
    this.named = parts.named;
  }

  /** Reads a font's dictionary. */
  static async read(g: Graph, dict: Dict): Promise<Font> {
    const map = g.get(dict.ToUnicode);
    const mapBytes = isStream(map) ? await g.plain(map) : null;
    const toUnicode = mapBytes ? readCodeMap(latin1(mapBytes)) : null;
    const subtype = g.name(dict.Subtype);
    if (subtype === "Type0") return Font.composite(g, dict, toUnicode);
    const type3 = subtype === "Type3";
    const descriptor = g.dict(dict.FontDescriptor);
    const first = g.number(dict.FirstChar) ?? 0;
    const widths = g.array(dict.Widths);
    const matrix = type3 ? (g.numbers(dict.FontMatrix) ?? [0.001, 0, 0, 0.001, 0, 0]) : [0.001, 0, 0, 0.001, 0, 0];
    const base = g.name(dict.BaseFont) ?? "";
    const carried =
      descriptor && (descriptor.FontFile || descriptor.FontFile2 || descriptor.FontFile3) ? null : carriedFont(base);
    const named = simpleLetters(g, dict, type3 || (descriptor !== null && !carried));
    const reach = type3 ? await heightOf(g, dict) : null;
    return new Font(dict, {
      kind: type3 ? "type3" : "simple",
      unplaced: type3 && (matrix[1] !== 0 || matrix[2] !== 0 || !reach),
      bottom: reach ? Math.min(reach[0] * matrix[3]!, reach[1] * matrix[3]!) : BOTTOM,
      top: reach ? Math.max(reach[0] * matrix[3]!, reach[1] * matrix[3]!) : TOP,
      toUnicode,
      weight: widths && refOf(dict.Widths) !== null ? pdfWeight({ t: "arr", items: widths }) : 0,
      encoding: null,
      widths: (code: number) => {
        if (widths) {
          // A code whose width is stated nowhere is as wide as the reader's font makes it.
          const w = g.number(widths[code - first]) ?? g.number(descriptor?.MissingWidth);
          return w === null ? null : w * matrix[0]!;
        }
        const letter = named(code);
        const w = carried ? carriedWidth(carried, letter === null ? code : placeOf(letter)) : null;
        return w === null ? null : w / 1000;
      },
      named,
    });
  }

  private static async composite(g: Graph, dict: Dict, toUnicode: CodeMap | null): Promise<Font> {
    const inner = g.dict(g.array(dict.DescendantFonts)?.[0]) ?? {};
    const by = g.get(dict.Encoding);
    const named = nameOf(by);
    const bytes = isStream(by) ? await g.plain(by) : null;
    const encoding = bytes ? readCodeMap(latin1(bytes)) : null;
    const usual = g.number(inner.DW) ?? 1000;
    const widths = new Map<number, number>();
    const w = g.array(inner.W) ?? [];
    // How many widths its ranges may state again and again: past them where its letters stand isn't known.
    let left = 64 * 65_536;
    for (let i = 0; i + 1 < w.length; ) {
      const from = g.number(w[i]) ?? 0;
      const each = g.array(w[i + 1]);
      if (each) {
        each.forEach((x, k) => from + k <= CID_MOST && widths.set(from + k, g.number(x) ?? usual));
        i += 2;
        continue;
      }
      const many = Math.min((g.number(w[i + 1]) ?? 0) - from + 1, 65_536);
      left -= Math.max(0, many);
      if (left < 0) break;
      const width = g.number(w[i + 2]) ?? usual;
      // Counted, since adding one to a number past what can be told apart leaves it as it is.
      for (let k = 0; k < many && from + k <= CID_MOST; k++) widths.set(from + k, width);
      i += 3;
    }
    const known = left >= 0 && (named === "Identity-H" || encoding !== null);
    const font: Font = new Font(dict, {
      kind: "composite",
      unplaced: !known || (isStream(by) && g.number(by.dict.WMode) === 1),
      bottom: BOTTOM,
      top: TOP,
      toUnicode,
      weight: 40 * widths.size + (encoding?.weight ?? 0),
      encoding,
      widths: (code: number) => {
        const cid = font.cid(code);
        return known && cid <= CID_MOST ? (widths.get(cid) ?? usual) / 1000 : null;
      },
      named: () => null,
    });
    return font;
  }

  /** The glyph a composite font's code is of, by its number in the font's collection. */
  cid(code: number): number {
    return this.encoding ? (this.encoding.cids.get(code) ?? 0) : code;
  }

  /** How wide a code is, and the letters it shows. */
  told(code: number): Pick<Code, "width" | "letters"> {
    const letters = this.toUnicode ? lettersIn(this.toUnicode, code) : null;
    return { width: this.widths(code), letters: letters ?? this.named(code) };
  }

  /** The codes of a string shown. */
  *codes(raw: Uint8Array): Generator<Code> {
    for (let at = 0; at < raw.length; ) {
      const size = this.kind === "composite" ? (this.encoding?.size(raw, at) ?? 2) : 1;
      let code = 0;
      for (let k = 0; k < size; k++) code = code * 256 + (raw[at + k] ?? 0);
      yield { code, raw: raw.subarray(at, at + size), ...this.told(code) };
      at += size;
    }
  }
}

/** What the ink of a line of letters reaches: a letter is taken as in an area where the area meets this. */
export const BOTTOM = -0.2;
export const TOP = 0.72;

// How far the glyphs of a font drawn by contents of its own reach below and above their line, in their own units: as the
// font states it, or, where it states no box, as every glyph does; null where one does not.
async function heightOf(g: Graph, dict: Dict): Promise<readonly [number, number] | null> {
  const stated = g.numbers(dict.FontBBox);
  if (stated?.length === 4 && stated[1] !== stated[3]) return [stated[1]!, stated[3]!];
  let [low, high] = [0, 0];
  for (const p of Object.values(g.dict(dict.CharProcs) ?? {})) {
    const s = g.get(p);
    const plain = isStream(s) ? await g.plain(s) : null;
    const first = plain ? operations(plain).next().value : undefined;
    if (!first || first.op !== "d1") return null;
    const [y0, y1] = [first.args[3], first.args[5]];
    // One that shows nothing, a space, may say so by an empty box; one that draws may not.
    if (typeof y0 !== "number" || typeof y1 !== "number") return null;
    if (y0 === y1) for (const o of operations(plain!)) if (o.op !== "" && o.op !== "d1") return null;
    low = Math.min(low, y0, y1);
    high = Math.max(high, y0, y1);
  }
  return low < high ? [low, high] : null;
}

const placeOf = (letter: string): number => {
  for (let c = 32; c < 256; c++) if (decodeAs(Uint8Array.of(c), "windows-1252") === letter) return c;
  return -1;
};

/** The letters a simple font's codes show, by its encoding: its base, and the glyphs named in place of the base's.
 *  Where it states no base and carries its own (`own`), its codes say nothing but by those names. */
function simpleLetters(g: Graph, dict: Dict, own: boolean): (code: number) => string | null {
  const e = g.get(dict.Encoding);
  const map = g.dict(e);
  const base = nameOf(e) ?? g.name(map?.BaseEncoding);
  const named = new Map<number, string>();
  let at = 0;
  for (const x of g.array(map?.Differences) ?? []) {
    const v = g.get(x);
    if (typeof v === "number") at = v;
    else if (at++ < 256) named.set(at - 1, nameOf(v) ?? "");
  }
  const label = base === "MacRomanEncoding" ? "macintosh" : "windows-1252";
  const symbolic = own && base === null;
  return (code) => {
    const n = named.get(code);
    if (n !== undefined) return letterOf(n);
    return symbolic || code < 32 ? null : decodeAs(Uint8Array.of(code), label);
  };
}
