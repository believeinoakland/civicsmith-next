// A compact (CFF) program of a composite font, written anew with the glyphs of the letters left alone. Everything in it is
// made here, but for how its outlines are drawn: a program cut to a file's letters keeps for each the parts that it calls
// (subroutines), the kinds of letters and the names, and may reckon its usual widths and its box from them.

import { bytesOf, concat, latin1 } from "../platform.ts";
import { bytes16, bytes32, s16, u16, u32 } from "./font-file.ts";

/** An operator of a compact program's dictionary with its operands, as numbers and as they are written. */
interface Entry {
  readonly op: number;
  readonly args: readonly number[];
  readonly raw: Uint8Array;
}
/** Those of its operators that say where in the program something stands, or how many codes there are. */
const [CHARSET, STRINGS, PRIVATE, SUBRS, USUAL, NOMINAL, COLLECTION, CODES, FONTS, FONT_OF] = [
  15, 17, 18, 19, 20, 21, 1230, 1234, 1236, 1237,
] as const;
/** Those that say of a program how its outlines are drawn, and stay; and by which kind of code. */
const HOW_DRAWN = new Set([1205, 1207, 1208]);
const KIND = 1206;

/** What each half of a byte of a number with a point stands for. */
const IN_REAL = [..."0123456789.", "e", "e-", "", "-", ""];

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
      const signs: number[] = [];
      for (; i < to && signs.at(-1) !== 15; i++) signs.push(d[i]! >> 4, ...(d[i]! >> 4 === 15 ? [] : [d[i]! & 15]));
      args.push(Number(signs.map((n) => IN_REAL[n]).join("")));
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
/** A number of a glyph's outline: what it is, and as it is written. */
interface Operand {
  readonly value: number;
  readonly raw: readonly number[];
}
const operand = (value: number): Operand => ({
  value,
  raw:
    Number.isInteger(value) && Math.abs(value) < 32_768 ? [28, ...bytes16(value)] : [255, ...bytes32(value * 65_536)],
});
/** By how much the number that calls a part is less than the part's own, by how many there are. */
const pastOf = (parts: readonly Uint8Array[]): number =>
  parts.length < 1240 ? 107 : parts.length < 33_900 ? 1131 : 32_768;

/** What a glyph's outline is read by: the parts that all the program's glyphs may call and those of its own font alone,
 *  and how wide one is that doesn't say so, and what is added where it does. */
interface Within {
  readonly shared: readonly Uint8Array[];
  readonly own: readonly Uint8Array[];
  readonly usual: number;
  readonly nominal: number;
}

/** A glyph's outline with every part that it calls written out and its width stated; null where it isn't understood. */
function writtenOut(glyph: Uint8Array, { shared, own, usual, nominal }: Within): Uint8Array | null {
  const out: number[] = [];
  let stack: Operand[] = [];
  let [hints, isBegun, isOver] = [0, false, false];
  // Ends an operation that takes `needs` numbers, or any that are pairs; the first may have the width before them.
  const end = (by: readonly number[], needs?: number): void => {
    if (!isBegun) {
      const isStated = needs === undefined ? stack.length % 2 === 1 : stack.length > needs;
      out.push(...operand(isStated ? nominal + stack.shift()!.value : usual).raw);
      isBegun = true;
    }
    for (const { raw } of stack) out.push(...raw);
    out.push(...by);
    stack = [];
  };
  const run = (d: Uint8Array, depth: number): boolean => {
    for (let i = 0; i < d.length && !isOver; ) {
      const from = i;
      const b = d[i++]!;
      if (b === 28 || b >= 32) {
        const value =
          b === 28
            ? s16(d, i)
            : b < 247
              ? b - 139
              : b < 251
                ? (b - 247) * 256 + (d[i] ?? 0) + 108
                : b < 255
                  ? -(b - 251) * 256 - (d[i] ?? 0) - 108
                  : (u32(d, i) | 0) / 65_536;
        i += b === 28 ? 2 : b < 247 ? 0 : b < 255 ? 1 : 4;
        stack.push({ value, raw: [...d.subarray(from, i)] });
        continue;
      }
      switch (b) {
        case 10:
        case 29: {
          const parts = b === 10 ? own : shared;
          const part = parts[(stack.pop()?.value ?? Number.NaN) + pastOf(parts)];
          if (!part || depth > 10 || !run(part, depth + 1)) return false;
          break;
        }
        case 11:
          return true;
        case 14:
          // One made of two others names them by their letters.
          if (stack.length > 1) return false;
          end([b], 0);
          isOver = true;
          break;
        case 1:
        case 3:
        case 18:
        case 23:
          hints += stack.length >> 1;
          end([b]);
          break;
        case 19:
        case 20: {
          hints += stack.length >> 1;
          const mask = d.subarray(i, i + Math.ceil(hints / 8));
          i += mask.length;
          end([b, ...mask]);
          break;
        }
        case 4:
        case 22:
          end([b], 1);
          break;
        case 21:
          end([b], 2);
          break;
        case 12: {
          const second = d[i++]!;
          if (second === 12 && stack.length > 1) {
            const [x, y] = stack.splice(-2) as [Operand, Operand];
            stack.push({ value: x.value / y.value, raw: [...x.raw, ...y.raw, 12, 12] });
          } else if (isBegun && second >= 34 && second <= 37) end([b, second]);
          // One that says nothing any longer, of programs made from the older kind.
          else if (isBegun && second === 0) stack = [];
          else return false;
          break;
        }
        default:
          if (!isBegun || b < 5 || (b > 8 && b < 24)) return false;
          end([b]);
      }
    }
    return true;
  };
  if (!run(glyph, 0)) return null;
  // Readers draw one that doesn't state its end, too.
  if (!isOver && stack.length > 1) return null;
  if (!isOver) end([14], 0);
  return Uint8Array.from(out);
}

/** The compact program in one of the newer kind's wrapping, or itself. */
function unwrapped(d: Uint8Array): Uint8Array {
  if (latin1(d, 0, 4) !== "OTTO") return d;
  for (let at = 12; at < 12 + 16 * u16(d, 4); at += 16)
    if (latin1(d, at, at + 4) === "CFF ") return d.subarray(u32(d, at + 8), u32(d, at + 8) + u32(d, at + 12));
  return d;
}

/** One of a program's fonts: how it is drawn, in its dictionaries' entries, and what its glyphs are read by. */
interface Part extends Within {
  readonly says: readonly Entry[];
  readonly hints: readonly Entry[];
}

/** A compact program written anew with the glyphs of `kept` alone, in their order, each by the code it has now (`to`) and
 *  no more by its name; `from` is its code in the program's collection, or its place where that names its glyphs. Null
 *  where it isn't understood. */
export function packCompactGlyphs(
  file: Uint8Array,
  kept: readonly { readonly from: number; readonly to: number }[],
): Uint8Array | null {
  const d = unwrapped(file);
  if (d[0] !== 1) return null;
  const names = indexAt(d, d[2]!);
  const tops = indexAt(d, names.end);
  const texts = indexAt(d, tops.end);
  const shared = indexAt(d, texts.end).items;
  const own = tops.items[0];
  if (tops.items.length !== 1 || !own) return null;
  const top = entriesIn(own, 0, own.length);
  const stated = (op: number): number => top.find((e) => e.op === op)?.args[0] ?? 0;
  const glyphs = stated(STRINGS) > 0 ? indexAt(d, stated(STRINGS)).items : [];
  if (glyphs.length === 0 || (top.some((e) => e.op === KIND) && stated(KIND) !== 2)) return null;

  const partOf = (says: readonly Entry[]): Part => {
    const [size = 0, from = 0] = says.find((e) => e.op === PRIVATE)?.args ?? [];
    const inner = entriesIn(d, from, from + size);
    const first = (op: number): number => inner.find((e) => e.op === op)?.args[0] ?? 0;
    return {
      says: says.filter(({ op }) => HOW_DRAWN.has(op)),
      hints: inner.filter(({ op }) => op !== SUBRS && op !== USUAL && op !== NOMINAL),
      ...{ shared, own: first(SUBRS) > 0 ? indexAt(d, from + first(SUBRS)).items : [] },
      ...{ usual: first(USUAL), nominal: first(NOMINAL) },
    };
  };
  const isByCodes = top[0]?.op === COLLECTION;
  let places: (code: number) => number | undefined = (code) => (code < glyphs.length ? code : undefined);
  let fontOf: readonly number[] = glyphs.map(() => 0);
  let parts: readonly Part[] = [];
  if (isByCodes) {
    const of = stated(FONT_OF) > 0 ? fontsOf(d.subarray(stated(FONT_OF)), glyphs.length) : null;
    if (!of || stated(FONTS) === 0 || stated(CHARSET) < 3) return null;
    const by = new Map(codesAt(d, stated(CHARSET), glyphs.length).map((code, g) => [code, g]));
    places = (code) => by.get(code);
    fontOf = of;
    parts = indexAt(d, stated(FONTS)).items.map((font) => partOf(entriesIn(font, 0, font.length)));
  } else parts = [{ ...partOf(top), says: [] }];

  const left = kept.flatMap(({ from, to }) => {
    const g = places(from);
    return to === 0 || g === undefined ? [] : [{ g, to }];
  });
  left.sort((a, b) => a.to - b.to);
  // The glyph for what is missing stands first in every program.
  const order = [0, ...left.map(({ g }) => g)];
  const used = [...new Set(order.map((g) => fontOf[g] ?? 0))];
  const outlines: Uint8Array[] = [];
  for (const g of order) {
    const part = parts[fontOf[g] ?? 0];
    const outline = part ? writtenOut(glyphs[g]!, part) : null;
    if (!outline) return null;
    outlines.push(outline);
  }

  const strings = writeIndex(outlines);
  const charset = Uint8Array.from([0, ...left.flatMap(({ to }) => bytes16(to))]);
  const select = Uint8Array.from([0, ...order.map((g) => used.indexOf(fontOf[g] ?? 0))]);
  const hints = used.map((n) => writeEntries(parts[n]!.hints, new Map()));
  // The collection is named by the two texts that the program has.
  const collection = top[0]!.args;
  const named = [0, 1].map((k) => (isByCodes ? texts.items[(collection[k] ?? 0) - OWN_TEXTS] : undefined));
  const said = named.every((one) => one !== undefined)
    ? (named as Uint8Array[])
    : [bytesOf("Adobe"), bytesOf("Identity")];
  const drawn = top.filter(({ op }) => HOW_DRAWN.has(op));
  const topWith = (at: readonly number[]): Uint8Array => {
    const numbers: readonly (readonly [number, readonly number[]])[] = [
      [COLLECTION, [OWN_TEXTS, OWN_TEXTS + 1, isByCodes ? (collection[2] ?? 0) : 0]],
      [CODES, [Math.max(0, ...left.map(({ to }) => to)) + 1]],
      ...[CHARSET, FONT_OF, STRINGS, FONTS].map((op, i) => [op, [at[i] ?? 0]] as const),
    ];
    const entries = numbers.map(([op, args]) => ({ op, args, raw: new Uint8Array(0) }));
    return writeIndex([writeEntries([entries[0]!, ...drawn, ...entries.slice(1)], new Map(numbers))]);
  };
  const before = [Uint8Array.of(1, 0, 4, 4), writeIndex([withoutTag(names.items[0] ?? new Uint8Array(0))])];
  const after = [writeIndex(said), writeIndex([])];
  // Where all of it stands is known once the first dictionary's length is, which its numbers don't change.
  let end = [...before, topWith([]), ...after].reduce((n, one) => n + one.length, 0);
  const next = (length: number): number => {
    end += length;
    return end - length;
  };
  const at = [charset, select, strings].map((one) => next(one.length));
  const inFonts = hints.map((one) => next(one.length));
  const list = writeIndex(
    used.map((n, i) => {
      const where = [hints[i]!.length, inFonts[i]!];
      return writeEntries(
        [...parts[n]!.says, { op: PRIVATE, args: where, raw: new Uint8Array(0) }],
        new Map([[PRIVATE, where]]),
      );
    }),
  );
  return concat([...before, topWith([...at, next(list.length)]), ...after, charset, select, strings, ...hints, list]);
}
/** The number of the first text that a program states itself: those below are every program's. */
const OWN_TEXTS = 391;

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
