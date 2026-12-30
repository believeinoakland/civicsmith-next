// A font program carried in a file, with the glyphs of letters no longer shown made empty. A program cut to the letters
// a file uses tells which those were: a font used for one name alone holds that name's letters and no others.

import { bytesOf, concat, latin1 } from "../platform.ts";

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
    if (g >= count) continue;
    const part = glyf.subarray(at(g), Math.max(at(g), at(g + 1)));
    for (const i of componentsIn(part)) keep.add(u16(part, i));
  }
  // A program that a browser cut ends with the last glyph that its file used.
  const left = 1 + [...keep].reduce((most, g) => (g < count ? Math.max(most, g) : most), 0);
  const outlines: number[] = [];
  const parts: Uint8Array[] = [];
  let size = 0;
  for (let g = 0; g < left; g++) {
    outlines.push(size);
    if (!keep.has(g)) continue;
    const part = glyf.subarray(at(g), Math.max(at(g), at(g + 1)));
    parts.push(part);
    size += part.length;
  }
  outlines.push(size);
  const joined = concat(parts);
  const head = tables.get("head")!;
  head.set(bytes16(1), 50);
  head.set([0, 0, 0, 0], 8);
  const hmtx = tables.get("hmtx")!;
  const wide = u16(tables.get("hhea")!, 34);
  for (let g = 0; g < left; g++) {
    if (keep.has(g)) continue;
    if (g < wide) hmtx.fill(0, 4 * g, 4 * g + 4);
    else hmtx.fill(0, 4 * wide + 2 * (g - wide), 4 * wide + 2 * (g - wide) + 2);
  }
  const maps = f.maps.map((m) => ({ ...m, glyphs: new Map([...m.glyphs].filter(([, g]) => kept.has(g))) }));
  const out = new Map([...tables].filter(([t]) => NEEDED.has(t)));
  out.set("glyf", joined);
  out.set("loca", Uint8Array.from(outlines.flatMap(bytes32)));
  const widths = Math.min(wide, left);
  out.set("maxp", withNumber(tables.get("maxp")!, 4, left));
  out.set("hhea", withNumber(tables.get("hhea")!, 34, widths));
  out.set("hmtx", hmtx.slice(0, 4 * widths + 2 * (left - widths)));
  const os2 = out.get("OS/2")?.slice();
  if (os2 && os2.length >= 68) {
    // Of which scripts its letters are, and which are the first and the last of them.
    os2.fill(0, 42, 58).set(bytes16(0, 0xffff), 64);
    out.set("OS/2", os2);
  }
  if (tables.has("cmap")) out.set("cmap", writeMaps(maps));
  if (tables.has("post"))
    out.set(
      "post",
      Uint8Array.from([...bytes32(0x00030000), ...tables.get("post")!.subarray(4, 16), ...new Uint8Array(16)]),
    );
  return writeTrueType(f.version, measured(out));
}

/** A table with one of its numbers another. */
function withNumber(table: Uint8Array, where: number, value: number): Uint8Array {
  const own = table.slice();
  own.set(bytes16(value), where);
  return own;
}

/** The program with the glyphs of `order` alone, in that order after its first, and what they are made of after them, by
 *  the maps given: a program whose glyphs stand in the order in which a file first used them spells its first words. */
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
  const own = (name: string, where: number, value: number): Uint8Array => withNumber(tables.get(name)!, where, value);
  const head = own("head", 50, 1);
  head.set([0, 0, 0, 0], 8);
  const out = new Map([...tables].filter(([t]) => ["cvt ", "fpgm", "prep"].includes(t)));
  out.set("head", head);
  out.set("hhea", own("hhea", 34, to.size));
  out.set("maxp", own("maxp", 4, to.size));
  out.set("hmtx", Uint8Array.from(bytes16(...metrics)));
  out.set("glyf", concat(parts));
  out.set("loca", Uint8Array.from(outlines.flatMap(bytes32)));
  const named = maps.map((m) => ({
    ...m,
    glyphs: new Map([...m.glyphs].flatMap(([c, g]) => (to.has(g) ? [[c, to.get(g)!] as const] : []))),
  }));
  if (named.length > 0) out.set("cmap", writeMaps(named));
  return writeTrueType(f.version, measured(out));
}

/** The most glyphs one in another that are followed. */
const DEEPEST = 8;

/** A program's tables with its largest measures stated anew of the glyphs that it has: those of a glyph that went would
 *  tell of it. How much its programs need to run is of these and not of the glyphs, and stays. */
function measured(tables: ReadonlyMap<string, Uint8Array>): ReadonlyMap<string, Uint8Array> {
  const [head, hhea, maxp] = [tables.get("head")!.slice(), tables.get("hhea")!.slice(), tables.get("maxp")!.slice()];
  const [loca, glyf, hmtx] = [tables.get("loca")!, tables.get("glyf")!, tables.get("hmtx")!];
  const [count, wide] = [u16(maxp, 4), u16(hhea, 34)];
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
    const advance = u16(hmtx, 4 * Math.min(g, wide - 1));
    const before = s16(hmtx, g < wide ? 4 * g + 2 : 4 * wide + 2 * (g - wide));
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
  head.set(bytes16(...box), 36);
  hhea.set(bytes16(reach[0]!, beside[0]!, beside[1]!, reach[1]!), 10);
  if (maxp.length >= 32)
    for (const [at, n] of [6, 8, 10, 12, 26, 28, 30].map((k) => [k, most.get(k) ?? 0] as const))
      maxp.set(bytes16(n), at);
  return new Map([...tables, ["head", head], ["hhea", hhea], ["maxp", maxp]]);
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

/** An operator of a compact program's dictionary with its operands, as numbers and as they are written. */
interface Entry {
  readonly op: number;
  readonly args: readonly number[];
  readonly raw: Uint8Array;
}
/** Those of its operators that say where in the program something stands, or how many codes there are. */
const [CHARSET, STRINGS, PRIVATE, SUBRS, COLLECTION, CODES, FONTS, FONT_OF] = [
  15, 17, 18, 19, 1230, 1234, 1236, 1237,
] as const;

function entriesIn(d: Uint8Array, from: number, to: number): Entry[] {
  const out: Entry[] = [];
  let args: number[] = [];
  let begun = from;
  for (let i = from; i < to; ) {
    const b = d[i++]!;
    if (b <= 21) {
      const raw = d.slice(begun, i - 1);
      out.push({ op: b === 12 ? 1200 + d[i++]! : b, args, raw });
      args = [];
      begun = i;
    } else if (b === 28) {
      args.push(s16(d, i));
      i += 2;
    } else if (b === 29) {
      args.push(u32(d, i) | 0);
      i += 4;
    } else if (b === 30) {
      while (i < to && (d[i]! & 15) !== 15) i++;
      i++;
      args.push(Number.NaN);
    } else if (b >= 32 && b <= 246) args.push(b - 139);
    else if (b >= 247 && b <= 250) args.push((b - 247) * 256 + d[i++]! + 108);
    else if (b >= 251 && b <= 254) args.push(-(b - 251) * 256 - d[i++]! - 108);
  }
  return out;
}
/** Entries written again, those that `instead` has numbers for with these, each in five bytes whatever it is. */
const writeEntries = (entries: readonly Entry[], instead: ReadonlyMap<number, readonly number[]>): Uint8Array =>
  concat(
    entries.flatMap(({ op, raw }) => [
      Uint8Array.from(instead.get(op)?.flatMap((n) => [29, ...bytes32(n)]) ?? raw),
      Uint8Array.from(op >= 1200 ? [12, op - 1200] : [op]),
    ]),
  );
function writeIndex(items: readonly Uint8Array[]): Uint8Array {
  if (items.length === 0) return Uint8Array.of(0, 0);
  const starts = [1];
  for (const one of items) starts.push(starts.at(-1)! + one.length);
  return concat([Uint8Array.from([...bytes16(items.length), 4, ...starts.flatMap(bytes32)]), ...items]);
}

/** A list of a compact program that begins at `at`: its items, and where it ends. */
function indexAt(d: Uint8Array, at: number): { readonly items: Uint8Array[]; readonly end: number } {
  const n = u16(d, at);
  if (n === 0) return { items: [], end: at + 2 };
  const size = d[at + 2]!;
  const offset = (i: number): number => {
    let v = 0;
    for (let k = 0; k < size; k++) v = v * 256 + (d[at + 3 + i * size + k] ?? 0);
    return v + at + 2 + (n + 1) * size;
  };
  const items = Array.from({ length: n }, (_, i) => d.slice(offset(i), offset(i + 1)));
  return { items, end: offset(n) };
}
/** The code, or the name's number, of each glyph of a compact program. */
function codesAt(d: Uint8Array, at: number, count: number): number[] {
  const codes = [0];
  const kind = d[at]!;
  for (let i = at + 1; codes.length < count && i < d.length; ) {
    const first = u16(d, i);
    const more = kind === 0 ? 0 : kind === 1 ? d[i + 2]! : u16(d, i + 2);
    i += kind === 0 ? 2 : kind === 1 ? 3 : 4;
    for (let k = 0; k <= more && codes.length < count; k++) codes.push(first + k);
  }
  return codes;
}
/** The numbers by which a compact program names its glyphs, in the order in which these stand; none where it is read
 *  otherwise. */
export function namesInCompact(d: Uint8Array): readonly number[] {
  if (d[0] !== 1) return [];
  const [own] = indexAt(d, indexAt(d, d[2]!).end).items;
  const top = own ? entriesIn(own, 0, own.length) : [];
  const at = (op: number): number => top.find((e) => e.op === op)?.args[0] ?? 0;
  return at(CHARSET) < 3 || at(STRINGS) === 0
    ? []
    : codesAt(d, at(CHARSET), indexAt(d, at(STRINGS)).items.length).slice(1);
}

/** A compact (CFF) program whose glyphs are numbered by a collection's codes and not named, written anew with those of
 *  `kept` alone, in that order, each by its code there; null where it is not such a one. Emptied where it stood, a glyph
 *  would still tell its number and how long its outline was. */
export function packCompactGlyphs(d: Uint8Array, kept: ReadonlyMap<number, number>): Uint8Array | null {
  const index = (at: number) => indexAt(d, at);
  if (d[0] !== 1) return null;
  const names = index(d[2]!);
  const tops = index(names.end);
  const texts = index(tops.end);
  const shared = index(texts.end);
  const top = entriesIn(tops.items[0] ?? new Uint8Array(0), 0, tops.items[0]?.length ?? 0);
  const at = (op: number): number => top.find((e) => e.op === op)?.args[0] ?? 0;
  const glyphs = index(at(STRINGS)).items;
  const isWhole = [STRINGS, FONTS, FONT_OF].every((op) => at(op) > 0) && at(CHARSET) >= 3;
  if (tops.items.length !== 1 || top[0]?.op !== COLLECTION || !isWhole || glyphs.length < 1) return null;
  const codes = codesAt(d, at(CHARSET), glyphs.length);
  const fontOf = fontsOf(d.subarray(at(FONT_OF)), glyphs.length);
  if (fontOf === null) return null;
  const own = new Map(codes.map((code, g) => [code, g]));
  const left = [...kept].flatMap(([code, to]) => (code !== 0 && own.has(code) ? [{ g: own.get(code)!, to }] : []));
  left.sort((a, b) => a.to - b.to);

  const strings = writeIndex([glyphs[0]!, ...left.map(({ g }) => glyphs[g]!)]);
  const charset = Uint8Array.from([0, ...left.flatMap(({ to }) => bytes16(to))]);
  const select = Uint8Array.from([0, fontOf[0]!, ...left.map(({ g }) => fontOf[g]!)]);
  const fonts = index(at(FONTS)).items.map((font) => {
    const says = entriesIn(font, 0, font.length);
    const [size = 0, from = 0] = says.find((e) => e.op === PRIVATE)?.args ?? [];
    const inner = entriesIn(d, from, from + size);
    const subrs = inner.find((e) => e.op === SUBRS)?.args[0];
    const length = writeEntries(inner, new Map([[SUBRS, [0]]])).length;
    const dictionary = writeEntries(inner, new Map([[SUBRS, [length]]]));
    return { says, length, all: subrs ? concat([dictionary, writeIndex(index(from + subrs).items)]) : dictionary };
  });
  const most = Math.max(0, ...left.map(({ to }) => to)) + 1;
  // Where all of it stands is known once the first dictionary's length is, which its numbers don't change.
  const topWith = (places: readonly number[]): Uint8Array => {
    const instead = new Map<number, readonly number[]>([[CODES, [most]]]);
    for (const [i, op] of [CHARSET, FONT_OF, STRINGS, FONTS].entries()) instead.set(op, [places[i] ?? 0]);
    return writeIndex([writeEntries(top, instead)]);
  };
  const before = [Uint8Array.of(1, 0, 4, 4), writeIndex(names.items.map(withoutTag))];
  const after = [writeIndex(texts.items), writeIndex(shared.items)];
  let end = [...before, topWith([]), ...after].reduce((n, one) => n + one.length, 0);
  const next = (length: number): number => {
    end += length;
    return end - length;
  };
  const [inCharset, inSelect, inStrings] = [charset, select, strings].map((one) => next(one.length));
  const privates = fonts.map(({ all }) => next(all.length));
  const list = writeIndex(
    fonts.map(({ says, length }, i) => writeEntries(says, new Map([[PRIVATE, [length, privates[i]!]]]))),
  );
  const first = topWith([inCharset!, inSelect!, inStrings!, next(list.length)]);
  return concat([...before, first, ...after, charset, select, strings, ...fonts.map(({ all }) => all), list]);
}

/** A program's name without the letters before it that a program may have reckoned from those the font had. */
const withoutTag = (said: Uint8Array): Uint8Array => bytesOf(latin1(said).replace(/^[A-Z]{6}\+/, ""));

/** Of which of the program's fonts each glyph is, or null where that is written in a way not known. */
function fontsOf(d: Uint8Array, count: number): readonly number[] | null {
  if (d[0] === 0) return [...d.subarray(1, count + 1)];
  if (d[0] !== 3) return null;
  const out: number[] = [];
  for (let i = 0; i < u16(d, 1); i++)
    for (let g = u16(d, 3 + 3 * i); g < u16(d, 6 + 3 * i) && g < count; g++) out[g] = d[5 + 3 * i]!;
  return Array.from(out, (one) => one ?? 0);
}
