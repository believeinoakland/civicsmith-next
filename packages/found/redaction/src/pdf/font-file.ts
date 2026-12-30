// A TrueType program carried in a file, written anew with the glyphs of the letters left alone. A program cut to the
// letters a file uses tells which those were: a font used for one name alone holds that name's letters and no others.

import { concat, latin1 } from "../platform.ts";

export const u16 = (d: Uint8Array, at: number): number => (d[at] ?? 0) * 256 + (d[at + 1] ?? 0);
export const s16 = (d: Uint8Array, at: number): number => (u16(d, at) << 16) >> 16;
export const u32 = (d: Uint8Array, at: number): number => u16(d, at) * 65_536 + u16(d, at + 2);
export const bytes16 = (...all: number[]): number[] => all.flatMap((n) => [(n >> 8) & 255, n & 255]);
export const bytes32 = (n: number): number[] => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

/** One of a TrueType program's maps from codes to glyphs. */
export interface GlyphMap {
  readonly platform: number;
  readonly encoding: number;
  readonly glyphs: ReadonlyMap<number, number>;
}

/** A TrueType program taken apart. */
export interface TrueType {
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
  return { tables, maps };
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

/** Whether a glyph of a program has no outline; one that isn't in it shows as its first, which says that it is missing. */
export function isEmptyGlyph({ tables }: TrueType, glyph: number): boolean {
  const [loca, isLong] = [tables.get("loca")!, u16(tables.get("head")!, 50) === 1];
  const g = glyph < u16(tables.get("maxp")!, 4) ? glyph : 0;
  return isLong ? u32(loca, 4 * g) >= u32(loca, 4 * g + 4) : u16(loca, 2 * g) >= u16(loca, 2 * g + 2);
}

/** The program with the glyphs of `order` alone, in that order after its first, and what they are made of after them, by
 *  the maps given. A glyph's number would tell how many of those used stood before it, or the order they first came in. */
export function packGlyphs(f: TrueType, order: readonly number[], maps: readonly GlyphMap[]): Uint8Array {
  const { tables } = f;
  const [loca, glyf, hmtx] = [tables.get("loca")!, tables.get("glyf")!, tables.get("hmtx")!];
  const long = u16(tables.get("head")!, 50) === 1;
  const count = u16(tables.get("maxp")!, 4);
  const at = (g: number): number => (long ? u32(loca, 4 * g) : 2 * u16(loca, 2 * g));
  const to = new Map<number, number>([[0, 0]]);
  for (const g of order) if (!to.has(g)) to.set(g, to.size);
  const outlines: number[] = [];
  const parts: Uint8Array[] = [];
  let size = 0;
  // It grows by what its glyphs are made of as they are gone through.
  for (const g of to.keys()) {
    outlines.push(size);
    if (g >= count || at(g + 1) <= at(g)) continue;
    const part = glyf.slice(at(g), at(g + 1));
    for (const i of componentsIn(part)) {
      const one = u16(part, i);
      if (!to.has(one)) to.set(one, to.size);
      part.set(bytes16(to.get(one)!), i);
    }
    parts.push(part);
    size += part.length;
  }
  outlines.push(size);
  const wide = u16(tables.get("hhea")!, 34);
  const metrics = [...to.keys()].flatMap((g) =>
    g < wide
      ? [u16(hmtx, 4 * g), u16(hmtx, 4 * g + 2)]
      : [u16(hmtx, 4 * wide - 4), u16(hmtx, 4 * wide + 2 * (g - wide))],
  );
  const out = new Map<string, Uint8Array>();
  out.set("hmtx", Uint8Array.from(bytes16(...metrics)));
  out.set("glyf", concat(parts));
  out.set("loca", Uint8Array.from(outlines.flatMap(bytes32)));
  const named = maps.map((m) => ({
    ...m,
    glyphs: new Map([...m.glyphs].flatMap(([c, g]) => (to.has(g) ? [[c, to.get(g)!] as const] : []))),
  }));
  if (named.length > 0) out.set("cmap", writeMaps(named));
  return writeTrueType(withMeasures(out, to.size, tables));
}

/** The most glyphs one in another that are followed. */
const DEEPEST = 8;

/** How much a program's instructions need to run, by where each is stated: how many zones, points of their own, places,
 *  functions, instructions of their own and numbers at once. So much is stated for every font, and more where one asks it. */
const ROOM = [
  [14, 2],
  [16, 2048],
  [18, 2048],
  [20, 1024],
  [22, 256],
  [24, 8192],
] as const;

/** The tables of a program's `count` glyphs with those that say of all of them how large they are, how high its lines are
 *  and what it needs to run: of the glyphs that it has, or the same for every font. Of the tables as they `were` stay the
 *  unit of its outlines, and, where a glyph left has instructions, those that all share, without which some fonts' letters
 *  fall apart. */
function withMeasures(
  tables: ReadonlyMap<string, Uint8Array>,
  count: number,
  were: ReadonlyMap<string, Uint8Array>,
): ReadonlyMap<string, Uint8Array> {
  const [loca, glyf, hmtx] = [tables.get("loca")!, tables.get("glyf")!, tables.get("hmtx")!];
  const partOf = (g: number): Uint8Array =>
    g < count ? glyf.subarray(u32(loca, 4 * g), Math.max(u32(loca, 4 * g), u32(loca, 4 * g + 4))) : new Uint8Array(0);
  // One that several are made of is gone through once.
  const known = new Map<number, readonly [points: number, contours: number, deep: number]>();
  const pointsOf = (g: number, left: number): readonly [points: number, contours: number, deep: number] => {
    const had = known.get(g);
    if (had) return had;
    const part = partOf(g);
    const contours = s16(part, 0);
    if (contours >= 0) return [contours > 0 ? u16(part, 8 + 2 * contours) + 1 : 0, contours, 0];
    const of = left === 0 ? [] : [...componentsIn(part)].map((i) => pointsOf(u16(part, i), left - 1));
    const sum = (k: 0 | 1): number => of.reduce((n, one) => n + one[k], 0);
    const all = [sum(0), sum(1), 1 + of.reduce((n, [, , deep]) => Math.max(n, deep), 0)] as const;
    known.set(g, all);
    return all;
  };
  const box = [0, 0, 0, 0];
  const [reach, beside] = [
    [0, 0],
    [0, 0],
  ];
  const most = new Map<number, number>();
  const atMost = (at: number, n: number): void => void most.set(at, Math.max(most.get(at) ?? 0, n));
  let isFirst = true;
  for (let g = 0; g < count; g++) {
    const [advance, before] = [u16(hmtx, 4 * g), s16(hmtx, 4 * g + 2)];
    reach[0] = Math.max(reach[0]!, advance);
    const part = partOf(g);
    if (part.length < 10) continue;
    const own = [2, 4, 6, 8].map((at) => s16(part, at));
    const across = own[2]! - own[0]!;
    const orFirst = (a: number, b: number, by: (...of: number[]) => number): number => (isFirst ? b : by(a, b));
    for (const k of [0, 1, 2, 3]) box[k] = orFirst(box[k]!, own[k]!, k < 2 ? Math.min : Math.max);
    beside[0] = orFirst(beside[0]!, before, Math.min);
    beside[1] = orFirst(beside[1]!, advance - before - across, Math.min);
    reach[1] = orFirst(reach[1]!, before + across, Math.max);
    isFirst = false;
    const [points, contours, deep] = pointsOf(g, DEEPEST);
    atMost(deep > 0 ? 10 : 6, points);
    atMost(deep > 0 ? 12 : 8, contours);
    atMost(30, deep);
    const made = [...componentsIn(part)];
    atMost(28, made.length);
    atMost(26, deep > 0 ? instructionsBehind(part, made.at(-1)! - 2) : u16(part, 10 + 2 * contours));
  }
  const isInstructed = (most.get(26) ?? 0) > 0;
  const [wasHead, wasMaxp] = [were.get("head")!, were.get("maxp")!];
  const em = u16(wasHead, 18);
  // By what the instructions go: that they hang on the size, that sizes are whole, and that they set widths.
  const flags = isInstructed ? u16(wasHead, 16) & 0x1c : 0;
  const head = [
    ...[...bytes32(0x10000), ...bytes32(0x10000), ...bytes32(0), ...bytes32(0x5f0f3cf5), ...bytes16(flags, em)],
    // No date; the glyphs' box; no style; the least size it reads at, its direction, and where its glyphs are listed.
    ...[...bytes16(0, 0, 0, 0, 0, 0, 0, 0), ...bytes16(...box), ...bytes16(0, 8, 2, 1, 0)],
  ];
  // Lines as high as those of most fonts, and higher only where a letter left is.
  const line = [Math.max(Math.round(0.8 * em), box[3]!), Math.min(Math.round(-0.2 * em), box[1]!), 0];
  const hhea = [
    ...[...bytes32(0x10000), ...bytes16(...line, reach[0]!, beside[0]!, beside[1]!, reach[1]!)],
    ...bytes16(1, 0, 0, 0, 0, 0, 0, 0, count),
  ];
  const maxp = Uint8Array.from([...bytes32(0x10000), ...bytes16(count), ...bytes16(...Array<number>(13).fill(0))]);
  for (const [at, n] of most) maxp.set(bytes16(n), at);
  for (const [at, n] of ROOM) maxp.set(bytes16(isInstructed ? Math.max(n, u16(wasMaxp, at)) : n), at);
  const shared = isInstructed ? [...were].filter(([t]) => ["cvt ", "fpgm", "prep"].includes(t)) : [];
  const made = { head, hhea, maxp };
  return new Map([
    ...[...tables, ...shared],
    ...Object.entries(made).map(([t, d]) => [t, Uint8Array.from(d)] as const),
  ]);
}
/** How long the program of a glyph made of others is, which stands behind the last of them, at `i`. */
const instructionsBehind = (part: Uint8Array, i: number): number => {
  const flags = u16(part, i);
  return flags & 0x100 ? u16(part, i + sizeOfComponent(flags)) : 0;
};
const sizeOfComponent = (flags: number): number =>
  4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0);

/** Where a glyph made of others names each of them. */
function* componentsIn(part: Uint8Array): Generator<number> {
  if (s16(part, 0) >= 0) return;
  for (let i = 10; i < part.length; ) {
    const flags = u16(part, i);
    yield i + 2;
    i += sizeOfComponent(flags);
    if (!(flags & 0x20)) return;
  }
}

function writeMaps(maps: readonly GlyphMap[]): Uint8Array {
  const written = maps.map(writeGlyphMap);
  let offset = 4 + 8 * maps.length;
  const heads = maps.flatMap((m, i) => {
    const entry = [...bytes16(m.platform, m.encoding), ...bytes32(offset)];
    offset += written[i]!.length;
    return entry;
  });
  return Uint8Array.from([...bytes16(0, maps.length), ...heads, ...written.flat()]);
}

function writeTrueType(tables: ReadonlyMap<string, Uint8Array>): Uint8Array {
  const names = [...tables.keys()].sort();
  const search = 2 ** Math.floor(Math.log2(names.length));
  const head = [
    ...bytes32(0x00010000),
    ...bytes16(names.length, 16 * search, Math.log2(search), 16 * (names.length - search)),
  ];
  let at = 12 + 16 * names.length;
  let adjusted = 0;
  const total = names.reduce((n, t) => n + Math.ceil(tables.get(t)!.length / 4) * 4, at);
  const out = new Uint8Array(total);
  for (const t of names) {
    const d = tables.get(t)!;
    out.set(d, at);
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum = (sum + u32(out, at + i)) >>> 0;
    head.push(...[...t].map((c) => c.charCodeAt(0)), ...bytes32(sum), ...bytes32(at), ...bytes32(d.length));
    if (t === "head") adjusted = at + 8;
    at += Math.ceil(d.length / 4) * 4;
  }
  out.set(head);
  // What the whole adds up to is stated in it last, as what it lacks of a number that the format has.
  let whole = 0;
  for (let i = 0; i < total; i += 4) whole = (whole + u32(out, i)) >>> 0;
  out.set(bytes32(0xb1b0afba - whole), adjusted);
  return out;
}

/** What a program says of its lines and of the box of all its glyphs, in thousandths of an em. */
export function reachIn({ tables }: TrueType): { readonly box: number[]; readonly line: readonly [number, number] } {
  const [head, hhea] = [tables.get("head")!, tables.get("hhea")!];
  const em = u16(head, 18) || 1000;
  const of = (d: Uint8Array, at: number): number => Math.round((s16(d, at) * 1000) / em);
  return { box: [36, 38, 40, 42].map((at) => of(head, at)), line: [of(hhea, 4), of(hhea, 6)] };
}
