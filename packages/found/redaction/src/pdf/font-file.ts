// A font program carried in a file, with the glyphs of letters no longer shown made empty. A program cut to the letters
// a file uses tells which those were: a font used for one name alone holds that name's letters and no others.

import { latin1 } from "../platform.ts";

const u16 = (d: Uint8Array, at: number): number => (d[at] ?? 0) * 256 + (d[at + 1] ?? 0);
const s16 = (d: Uint8Array, at: number): number => (u16(d, at) << 16) >> 16;
const u32 = (d: Uint8Array, at: number): number => u16(d, at) * 65_536 + u16(d, at + 2);
const bytes16 = (...all: number[]): number[] => all.flatMap((n) => [(n >> 8) & 255, n & 255]);
const bytes32 = (n: number): number[] => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

/** One of a TrueType program's maps from codes to glyphs. */
export interface GlyphMap {
  readonly platform: number;
  readonly encoding: number;
  readonly glyphs: ReadonlyMap<number, number>;
}

/** A TrueType program taken apart. */
export interface TrueType {
  readonly version: number;
  readonly tables: Map<string, Uint8Array>;
  readonly maps: readonly GlyphMap[];
}

/** Takes a TrueType program apart, or answers null where it is not one or is damaged. */
export function readTrueType(d: Uint8Array): TrueType | null {
  const version = u32(d, 0);
  if (version !== 0x00010000 && version !== 0x74727565) return null;
  const tables = new Map<string, Uint8Array>();
  for (let i = 0; i < u16(d, 4); i++) {
    const at = 12 + 16 * i;
    const [from, size] = [u32(d, at + 8), u32(d, at + 12)];
    if (from + size > d.length) return null;
    tables.set(latin1(d, at, at + 4), d.slice(from, from + size));
  }
  if (!["glyf", "loca", "head", "hhea", "hmtx", "maxp"].every((t) => tables.has(t))) return null;
  const cmap = tables.get("cmap");
  const maps: GlyphMap[] = [];
  for (let i = 0; cmap && i < u16(cmap, 2); i++) {
    const at = u32(cmap, 8 + 8 * i);
    const glyphs = at < cmap.length ? readGlyphMap(cmap.subarray(at)) : null;
    if (glyphs) maps.push({ platform: u16(cmap, 4 + 8 * i), encoding: u16(cmap, 6 + 8 * i), glyphs });
  }
  return { version, tables, maps };
}

function readGlyphMap(d: Uint8Array): Map<number, number> | null {
  const out = new Map<number, number>();
  const add = (code: number, glyph: number): void => {
    if (glyph) out.set(code, glyph);
  };
  switch (u16(d, 0)) {
    case 0:
      for (let c = 0; c < 256; c++) add(c, d[6 + c] ?? 0);
      return out;
    case 4: {
      const n = u16(d, 6) / 2;
      for (let i = 0; i < n; i++) {
        const [to, from] = [u16(d, 14 + 2 * i), u16(d, 16 + 2 * n + 2 * i)];
        const delta = u16(d, 16 + 4 * n + 2 * i);
        const at = 16 + 6 * n + 2 * i;
        const offset = u16(d, at);
        for (let c = from; c <= to && c < 0xffff; c++) {
          const g = offset === 0 ? c : u16(d, at + offset + 2 * (c - from));
          add(c, offset !== 0 && g === 0 ? 0 : (g + delta) & 0xffff);
        }
      }
      return out;
    }
    case 6:
      for (let i = 0; i < u16(d, 8); i++) add(u16(d, 6) + i, u16(d, 10 + 2 * i));
      return out;
    case 12:
      for (let i = 0; i < Math.min(u32(d, 12), 65_536); i++) {
        const [from, to, glyph] = [u32(d, 16 + 12 * i), u32(d, 20 + 12 * i), u32(d, 24 + 12 * i)];
        for (let c = from; c <= to && c - from < 65_536; c++) add(c, glyph + c - from);
      }
      return out;
    default:
      return null;
  }
}

function writeGlyphMap(m: GlyphMap): number[] {
  const codes = [...m.glyphs.keys()].filter((c) => c < 0xffff).sort((a, b) => a - b);
  if (m.platform === 1) {
    const [first, last] = [codes[0] ?? 0, codes.at(-1) ?? 0];
    const each = Array.from({ length: last - first + 1 }, (_, i) => m.glyphs.get(first + i) ?? 0);
    return [...bytes16(6, 10 + 2 * each.length, 0, first, each.length), ...bytes16(...each)];
  }
  // One segment a code: larger than it might be, and nothing to go wrong in.
  const n = codes.length + 1;
  const search = 2 ** Math.floor(Math.log2(n));
  return [
    ...bytes16(4, 16 + 8 * n, 0, 2 * n, 2 * search, Math.log2(search), 2 * n - 2 * search),
    ...bytes16(...codes, 0xffff),
    ...bytes16(0),
    ...bytes16(...codes, 0xffff),
    ...bytes16(...codes.map((c) => (m.glyphs.get(c)! - c) & 0xffff), 1),
    ...bytes16(...codes.map(() => 0), 0),
  ];
}

/** What a page needs of a program to draw letters by it; the rest may name glyphs or say how wide they were. */
const NEEDED = new Set([
  "glyf",
  "loca",
  "head",
  "hhea",
  "hmtx",
  "maxp",
  "cvt ",
  "fpgm",
  "prep",
  "OS/2",
  "name",
  "post",
  "cmap",
]);

/** Whether a glyph of a program has no outline; one that isn't in it shows as its first, which says that it is missing. */
export function isEmptyGlyph({ tables }: TrueType, glyph: number): boolean {
  const [loca, isLong] = [tables.get("loca")!, u16(tables.get("head")!, 50) === 1];
  const g = glyph < u16(tables.get("maxp")!, 4) ? glyph : 0;
  return isLong ? u32(loca, 4 * g) >= u32(loca, 4 * g + 4) : u16(loca, 2 * g) >= u16(loca, 2 * g + 2);
}

/** The program with every glyph but those of `kept`, and what they are made of, emptied: its outline, its width and
 *  its place in the maps. */
export function emptyGlyphs(f: TrueType, kept: ReadonlySet<number>): Uint8Array {
  const { tables } = f;
  const [loca, glyf] = [tables.get("loca")!, tables.get("glyf")!];
  const long = u16(tables.get("head")!, 50) === 1;
  const count = u16(tables.get("maxp")!, 4);
  const at = (g: number): number => (long ? u32(loca, 4 * g) : 2 * u16(loca, 2 * g));
  const keep = new Set([0, ...kept]);
  for (const g of keep) {
    const from = at(g);
    if (g >= count || at(g + 1) <= from || s16(glyf, from) >= 0) continue;
    for (let i = from + 10; ; ) {
      const flags = u16(glyf, i);
      keep.add(u16(glyf, i + 2));
      i += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0);
      if (!(flags & 0x20) || i >= glyf.length) break;
    }
  }
  const outlines: number[] = [];
  const parts: Uint8Array[] = [];
  let size = 0;
  for (let g = 0; g < count; g++) {
    outlines.push(size);
    if (!keep.has(g)) continue;
    const part = glyf.subarray(at(g), Math.max(at(g), at(g + 1)));
    parts.push(part);
    size += part.length;
  }
  outlines.push(size);
  const joined = new Uint8Array(size);
  let to = 0;
  for (const p of parts) {
    joined.set(p, to);
    to += p.length;
  }
  const head = tables.get("head")!;
  head.set(bytes16(1), 50);
  head.set([0, 0, 0, 0], 8);
  const hmtx = tables.get("hmtx")!;
  const wide = u16(tables.get("hhea")!, 34);
  for (let g = 0; g < count; g++) {
    if (keep.has(g)) continue;
    if (g < wide) hmtx.fill(0, 4 * g, 4 * g + 4);
    else hmtx.fill(0, 4 * wide + 2 * (g - wide), 4 * wide + 2 * (g - wide) + 2);
  }
  const maps = f.maps.map((m) => ({ ...m, glyphs: new Map([...m.glyphs].filter(([, g]) => kept.has(g))) }));
  const written = maps.map(writeGlyphMap);
  let offset = 4 + 8 * maps.length;
  const heads = maps.flatMap((m, i) => {
    const entry = [...bytes16(m.platform, m.encoding), ...bytes32(offset)];
    offset += written[i]!.length;
    return entry;
  });
  const out = new Map([...tables].filter(([t]) => NEEDED.has(t)));
  out.set("glyf", joined);
  out.set("loca", Uint8Array.from(outlines.flatMap(bytes32)));
  if (tables.has("cmap")) out.set("cmap", Uint8Array.from([...bytes16(0, maps.length), ...heads, ...written.flat()]));
  if (tables.has("post"))
    out.set(
      "post",
      Uint8Array.from([...bytes32(0x00030000), ...tables.get("post")!.subarray(4, 16), ...new Uint8Array(16)]),
    );
  return writeTrueType(f.version, out);
}

function writeTrueType(version: number, tables: ReadonlyMap<string, Uint8Array>): Uint8Array {
  const names = [...tables.keys()].sort();
  const search = 2 ** Math.floor(Math.log2(names.length));
  const head = [
    ...bytes32(version),
    ...bytes16(names.length, 16 * search, Math.log2(search), 16 * (names.length - search)),
  ];
  let at = 12 + 16 * names.length;
  const total = names.reduce((n, t) => n + Math.ceil(tables.get(t)!.length / 4) * 4, at);
  const out = new Uint8Array(total);
  for (const t of names) {
    const d = tables.get(t)!;
    out.set(d, at);
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum = (sum + u32(out, at + i)) >>> 0;
    head.push(...[...t].map((c) => c.charCodeAt(0)), ...bytes32(sum), ...bytes32(at), ...bytes32(d.length));
    at += Math.ceil(d.length / 4) * 4;
  }
  out.set(head);
  return out;
}

/** A compact (CFF) program whose glyphs are numbered by a collection's codes and not named, with every glyph but those
 *  of `kept` emptied; null where it is not such a one. `kept` are the codes. */
export function emptyCompactGlyphs(source: Uint8Array, kept: ReadonlySet<number>): Uint8Array | null {
  const d = source.slice();
  const index = (at: number): { starts: number[]; end: number } => {
    const n = u16(d, at);
    if (n === 0) return { starts: [], end: at + 2 };
    const size = d[at + 2]!;
    const offset = (i: number): number => {
      let v = 0;
      for (let k = 0; k < size; k++) v = v * 256 + (d[at + 3 + i * size + k] ?? 0);
      return v + at + 2 + (n + 1) * size;
    };
    const starts = Array.from({ length: n + 1 }, (_, i) => offset(i));
    return { starts, end: starts[n]! };
  };
  if (d[0] !== 1) return null;
  const names = index(d[2]!);
  const tops = index(names.end);
  const top = new Map<number, number[]>();
  let args: number[] = [];
  for (let i = tops.starts[0] ?? 0; i < (tops.starts[1] ?? 0); ) {
    const b = d[i++]!;
    if (b <= 21) {
      top.set(b === 12 ? 1200 + d[i++]! : b, args);
      args = [];
    } else if (b === 28) {
      args.push(s16(d, i));
      i += 2;
    } else if (b === 29) {
      args.push(u32(d, i) | 0);
      i += 4;
    } else if (b === 30) {
      while (i < d.length && (d[i]! & 15) !== 15) i++;
      i++;
      args.push(Number.NaN);
    } else if (b >= 32 && b <= 246) args.push(b - 139);
    else if (b >= 247 && b <= 250) args.push((b - 247) * 256 + d[i++]! + 108);
    else if (b >= 251 && b <= 254) args.push(-(b - 251) * 256 - d[i++]! - 108);
  }
  const glyphs = index(top.get(17)?.[0] ?? 0);
  const charset = top.get(15)?.[0] ?? 0;
  if (!top.has(1230) || glyphs.starts.length < 2 || charset < 3) return null;
  const count = glyphs.starts.length - 1;
  const codes = [0];
  const kind = d[charset]!;
  for (let at = charset + 1; codes.length < count && at < d.length; ) {
    const first = u16(d, at);
    const more = kind === 0 ? 0 : kind === 1 ? d[at + 2]! : u16(d, at + 2);
    at += kind === 0 ? 2 : kind === 1 ? 3 : 4;
    for (let k = 0; k <= more && codes.length < count; k++) codes.push(first + k);
  }
  for (let g = 1; g < count; g++) if (!kept.has(codes[g] ?? -1)) d.fill(14, glyphs.starts[g], glyphs.starts[g + 1]);
  return d;
}
