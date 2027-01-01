// A compact (CFF) program written anew with the glyphs of the letters left alone: of a composite font, whose glyphs have
// codes, and of a simple one, whose glyphs have names. Everything in it is made here, but for how its outlines are drawn: a
// program cut to a file's letters keeps for each the parts that it calls (subroutines), the kinds of letters and the names,
// and may reckon its usual widths and its box from them. So may one the heights and stems by which letters are fitted to a
// coarse screen: these are left out, and the letters are as they were.

import { bytesOf, concat, latin1 } from "../platform.ts";
import { STANDARD_NAMES, standardName } from "./compact-names.ts";
import { bytes16, bytes32, s16, u16, u32 } from "./font-file.ts";

/** An operator of a compact program's dictionary with its operands, as numbers and as they are written. */
export interface Entry {
  readonly op: number;
  readonly args: readonly number[];
  readonly raw: Uint8Array;
}
/** Those of its operators that say where in the program something stands, or how many codes there are. */
const [CHARSET, ENCODING, STRINGS, PRIVATE, SUBRS, USUAL, NOMINAL, COLLECTION, CODES, FONTS, FONT_OF] = [
  15, 16, 17, 18, 19, 20, 21, 1230, 1234, 1236, 1237,
] as const;
/** Those that say of a program how its outlines are drawn, and stay: their unit, and whether they are filled or drawn as
 *  lines, and how wide those are; each with how many numbers it has. And by which kind of code its glyphs are written. */
const HOW_DRAWN: ReadonlyMap<number, number> = new Map([
  [1205, 1],
  [1207, 6],
  [1208, 1],
]);
const KIND = 1206;

/** What each half of a byte of a number with a point stands for. */
const IN_REAL = [..."0123456789.", "e", "e-", "", "-", ""];

/** An operator of a dictionary with these operands, each written as a number with a point. */
export const entryOf = (op: number, args: readonly number[]): Entry => ({
  ...{ op, args },
  raw: Uint8Array.from(
    args.flatMap((n) => {
      const signs = (
        String(n)
          .replace("e+", "e")
          .match(/e-|[\d.e-]/g) ?? []
      ).map((one) => IN_REAL.indexOf(one));
      signs.push(...(signs.length % 2 === 0 ? [15, 15] : [15]));
      return [30, ...signs.flatMap((one, i) => (i % 2 === 0 ? [one * 16 + signs[i + 1]!] : []))];
    }),
  ),
});

/** The most bytes read of one dictionary: a font's own has some hundred. */
const DICTIONARY_MOST = 65_536;

/** Those that `d` states from one place to another, as far as both lie in it. */
function entriesIn(d: Uint8Array, first: number, last: number): Entry[] {
  const out: Entry[] = [];
  let args: number[] = [];
  const [from, to] = [Math.max(0, first), Math.min(last, d.length, first + DICTIONARY_MOST)];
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
    else {
      // No number, nor an operator: what stood before it isn't carried on.
      args = [];
      begun = i;
    }
  }
  return out;
}
/** Those that say how outlines are drawn, once each and with no more numbers than that takes: any beside are of nothing. */
function drawnBy(says: readonly Entry[]): readonly Entry[] {
  const first = new Map<number, Entry>();
  for (const one of says) if (HOW_DRAWN.has(one.op) && !first.has(one.op)) first.set(one.op, one);
  return [...first.values()].filter(({ op, args }) => HOW_DRAWN.get(op) === args.length);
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

/** The items of a list, each found when it is asked for: a program may state many lists, long ones, and call few of them. */
interface Items {
  readonly length: number;
  readonly item: (i: number) => Uint8Array | undefined;
}
/** A list of a compact program that begins at `at`: its items, and where it ends. */
function indexAt(d: Uint8Array, at: number): { readonly items: Items; readonly end: number } {
  const n = u16(d, at);
  if (n === 0) return { items: NONE, end: at + 2 };
  const size = d[at + 2]!;
  const offset = (i: number): number => {
    let v = 0;
    for (let k = 0; k < size; k++) v = v * 256 + (d[at + 3 + i * size + k] ?? 0);
    return v + at + 2 + (n + 1) * size;
  };
  const item = (i: number) =>
    Number.isInteger(i) && i >= 0 && i < n ? d.subarray(offset(i), offset(i + 1)) : undefined;
  return { items: { length: n, item }, end: offset(n) };
}
const NONE: Items = { length: 0, item: () => undefined };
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
export const operand = (value: number): Operand => ({
  value,
  raw:
    Number.isInteger(value) && Math.abs(value) < 32_768 ? [28, ...bytes16(value)] : [255, ...bytes32(value * 65_536)],
});
/** By how much the number that calls a part is less than the part's own, by how many there are. */
const pastOf = (parts: Items): number => (parts.length < 1240 ? 107 : parts.length < 33_900 ? 1131 : 32_768);

/** What a glyph's outline is read by: the parts that all the program's glyphs may call and those of its own font alone,
 *  and how wide one is that doesn't say so, and what is added where it does; and the steps taken so far for all of them. */
interface Within {
  readonly shared: Items;
  readonly own: Items;
  readonly usual: number;
  readonly nominal: number;
  readonly taken: { steps: number };
}

/** The most steps of one glyph, and of all of a program: parts that call others again and again would else have no end that
 *  a reader sees. A real letter takes some hundred, and a program has at most 65,535. */
const STEPS = 200_000;
const STEPS_OF_ALL = 30_000_000;

/** A glyph's outline with every part that it calls written out and its width stated; null where it isn't understood. */
function writtenOut(glyph: Uint8Array, { shared, own, usual, nominal, taken }: Within): Uint8Array | null {
  const out: number[] = [];
  let stack: Operand[] = [];
  let [hints, steps, isBegun, isOver] = [0, 0, false, false];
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
  const mayStep = (by: number): boolean => {
    steps += by;
    taken.steps += by;
    return steps <= STEPS && taken.steps <= STEPS_OF_ALL;
  };
  const run = (d: Uint8Array, depth: number): boolean => {
    for (let i = 0; i < d.length && !isOver; ) {
      if (!mayStep(1)) return false;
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
          const part = parts.item((stack.pop()?.value ?? Number.NaN) + pastOf(parts));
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
          if (!mayStep(mask.length)) return false;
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

/** One of a program's fonts: how it is drawn, in its dictionary's entries, and what its glyphs are read by. */
interface Part extends Within {
  readonly says: readonly Entry[];
}
/** What each of a program's fonts keeps to itself: that both its usual widths are nought, since every glyph states its own. */
const OWN = Uint8Array.of(139, USUAL, 139, NOMINAL);

/** A compact program taken apart: its first dictionary, the texts it states itself, its glyphs' outlines, and what a font of
 *  it is by its dictionary. */
interface Opened {
  readonly d: Uint8Array;
  readonly top: readonly Entry[];
  readonly stated: (op: number) => number;
  readonly texts: Items;
  readonly glyphs: Items;
  readonly partOf: (says: readonly Entry[]) => Part;
}

/** Takes a compact program apart, or answers null where it isn't understood. */
function opened(file: Uint8Array): Opened | null {
  const d = unwrapped(file);
  if (d[0] !== 1) return null;
  const names = indexAt(d, d[2]!);
  const tops = indexAt(d, names.end);
  const texts = indexAt(d, tops.end);
  const shared = indexAt(d, texts.end).items;
  const own = tops.items.item(0);
  if (tops.items.length !== 1 || !own) return null;
  const top = entriesIn(own, 0, own.length);
  const stated = (op: number): number => top.find((e) => e.op === op)?.args[0] ?? 0;
  const glyphs = stated(STRINGS) > 0 ? indexAt(d, stated(STRINGS)).items : NONE;
  if (glyphs.length === 0 || (top.some((e) => e.op === KIND) && stated(KIND) !== 2)) return null;
  const taken = { steps: 0 };
  const partOf = (says: readonly Entry[]): Part => {
    const [size = 0, from = 0] = says.find((e) => e.op === PRIVATE)?.args ?? [];
    const inner = entriesIn(d, from, from + size);
    const first = (op: number): number => inner.find((e) => e.op === op)?.args[0] ?? 0;
    return {
      says: drawnBy(says),
      ...{ shared, own: first(SUBRS) > 0 ? indexAt(d, from + first(SUBRS)).items : NONE },
      ...{ usual: first(USUAL), nominal: first(NOMINAL), taken },
    };
  };
  return { d, top, stated, texts: texts.items, glyphs, partOf };
}

/** What every program written here begins with, and its name. */
const beginning = (base: string): readonly Uint8Array[] => [
  Uint8Array.of(1, 0, 4, 4),
  writeIndex([bytesOf(base.slice(0, 100))]),
];
/** A program's first dictionary: how it is drawn, as it was, between these numbers. */
function topOf(
  top: readonly Entry[],
  numbers: readonly (readonly [op: number, args: readonly number[]])[],
): Uint8Array {
  const entries = numbers.map(([op, args]) => ({ op, args, raw: new Uint8Array(0) }));
  return writeIndex([writeEntries([entries[0]!, ...drawnBy(top), ...entries.slice(1)], new Map(numbers))]);
}

/** A compact program written anew with the glyphs of `kept` alone, in their order, each by the code it has now (`to`) and
 *  no more by its name; `from` is its code in the program's collection, or its place where that names its glyphs. It is
 *  called as the file calls the font. Null where it isn't understood. */
export function packCompactGlyphs(
  file: Uint8Array,
  kept: readonly { readonly from: number; readonly to: number }[],
  called: { readonly base: string; readonly ordering: string; readonly supplement: number },
): Uint8Array | null {
  const program = opened(file);
  if (!program) return null;
  const { d, top, stated, glyphs, partOf } = program;
  const isByCodes = top[0]?.op === COLLECTION;
  let places: (code: number) => number | undefined = (code) => (code < glyphs.length ? code : undefined);
  let fontOf: readonly number[] = [];
  let parts: readonly Part[] = [];
  if (isByCodes) {
    const of = stated(FONT_OF) > 0 ? fontsOf(d.subarray(stated(FONT_OF)), glyphs.length) : null;
    if (!of || stated(FONTS) === 0 || stated(CHARSET) < 3) return null;
    const by = new Map(codesAt(d, stated(CHARSET), glyphs.length).map((code, g) => [code, g]));
    places = (code) => by.get(code);
    fontOf = of;
    const fonts = indexAt(d, stated(FONTS)).items;
    // A glyph names its font in one byte.
    parts = Array.from({ length: Math.min(fonts.length, 256) }, (_, i) => fonts.item(i)!).map((font) =>
      partOf(entriesIn(font, 0, font.length)),
    );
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
    const outline = part ? writtenOut(glyphs.item(g)!, part) : null;
    if (!outline) return null;
    outlines.push(outline);
  }

  const strings = writeIndex(outlines);
  const charset = Uint8Array.from([0, ...left.flatMap(({ to }) => bytes16(to))]);
  const select = Uint8Array.from([0, ...order.map((g) => used.indexOf(fontOf[g] ?? 0))]);
  // The collection is named by the two texts that the program has.
  const said = [bytesOf("Adobe"), bytesOf(called.ordering)];
  const topWith = (at: readonly number[]): Uint8Array =>
    topOf(top, [
      [COLLECTION, [OWN_TEXTS, OWN_TEXTS + 1, called.supplement]],
      [CODES, [Math.max(0, ...left.map(({ to }) => to)) + 1]],
      ...[CHARSET, FONT_OF, STRINGS, FONTS].map((op, i) => [op, [at[i] ?? 0]] as const),
    ]);
  const before = beginning(called.base);
  const after = [writeIndex(said), writeIndex([])];
  // Where all of it stands is known once the first dictionary's length is, which its numbers don't change.
  let end = [...before, topWith([]), ...after].reduce((n, one) => n + one.length, 0);
  const next = (length: number): number => {
    end += length;
    return end - length;
  };
  const at = [charset, select, strings].map((one) => next(one.length));
  const ownAt = next(OWN.length);
  const list = writeIndex(
    used.map((n) => {
      const where = [OWN.length, ownAt];
      return writeEntries(
        [...parts[n]!.says, { op: PRIVATE, args: where, raw: new Uint8Array(0) }],
        new Map([[PRIVATE, where]]),
      );
    }),
  );
  return concat([...before, topWith([...at, next(list.length)]), ...after, charset, select, strings, OWN, list]);
}
/** The number of the first text that a program states itself: those below are every program's. */
const OWN_TEXTS = STANDARD_NAMES.length;

/** Of which of the program's fonts each glyph is, or null where that is written in a way not known. */
function fontsOf(d: Uint8Array, count: number): readonly number[] | null {
  if (d[0] === 0) return [...d.subarray(1, count + 1)];
  if (d[0] !== 3) return null;
  const out: number[] = [];
  // Its ranges are in the order of the glyphs.
  for (let i = 0; i < u16(d, 1); i++)
    for (let g = Math.max(out.length, u16(d, 3 + 3 * i)); g < u16(d, 6 + 3 * i) && g < count; g++)
      out[g] = d[5 + 3 * i]!;
  return Array.from(out, (one) => one ?? 0);
}

// ---- glyphs by their names ----

/** A letter left of a simple font: the name that the font calls its glyph by, or null where it leaves that to the program
 *  by the code `from`; the code and the name that it has now; and whether it shows nothing. */
export interface NamedGlyph {
  readonly from: number;
  readonly called: string | null;
  readonly to: number;
  readonly name: string;
  readonly isBlank: boolean;
}
/** The most letters of a glyph's name; no font asks for a longer one. */
export const NAME_MOST = 127;
/** The names of two letters that a program holds under another's, as an encoding everybody knows has them. */
const ALSO: Readonly<Record<string, string>> = { nbspace: "space", sfthyphen: "hyphen" };
/** What a program holds of its glyphs under this name, or under the other that it may have. */
export const calledIn = <T>(by: ReadonlyMap<string, T>, called: string): T | undefined =>
  by.get(called) ?? by.get(ALSO[called] ?? "");

/** The glyphs of a simple font's program, of whichever kind it is: how all are drawn, and the outline of each written out
 *  as a compact program has it, null where it isn't understood. */
export interface NamedGlyphs {
  readonly says: readonly Entry[];
  /** The one for what is missing. */
  readonly missing: Uint8Array | null;
  /** The one of this name, or, where the font gives none, of this code by the program's own encoding; undefined where the
   *  program has no such glyph. */
  readonly drawn: (called: string | null, code: number) => Uint8Array | null | undefined;
}

/** The number of each glyph's name, or null where they have none here: by codes, or by one of the two lists of names that
 *  only fonts of small capitals and the like have. */
function namesOf({ d, top, stated, glyphs }: Opened): readonly number[] | null {
  const at = stated(CHARSET);
  if (top[0]?.op === COLLECTION || at === 1 || at === 2) return null;
  return at === 0 ? Array.from({ length: glyphs.length }, (_, g) => g) : codesAt(d, at, glyphs.length);
}
/** The glyphs of the codes by the program's own encoding: the standard one, or one that it states; `named` are its glyphs
 *  by their names, and `numbers` the names' own. */
function glyphsByCode(
  { d, stated }: Opened,
  named: ReadonlyMap<string, number>,
  numbers: readonly number[],
): (code: number) => number | undefined {
  const at = stated(ENCODING);
  if (at === 0) return (code) => named.get(standardName(code) ?? "");
  // The other that isn't stated is of the same rare fonts.
  if (at === 1) return () => undefined;
  const by = new Map<number, number>();
  const [isInRanges, many] = [(d[at]! & 127) === 1, d[at + 1] ?? 0];
  let g = 1;
  for (let i = 0; i < many; i++) {
    const first = d[at + 2 + (isInRanges ? 2 * i : i)] ?? 0;
    const more = isInRanges ? (d[at + 3 + 2 * i] ?? 0) : 0;
    for (let k = 0; k <= more; k++) by.set(first + k, g++);
  }
  // A glyph's second code is stated apart, by the number of its name.
  const past = at + 2 + (isInRanges ? 2 : 1) * many;
  if (d[at]! & 128)
    for (let i = 0; i < (d[past] ?? 0); i++)
      by.set(d[past + 1 + 3 * i] ?? 0, numbers.indexOf(u16(d, past + 2 + 3 * i)));
  return (code) => by.get(code);
}

/** The glyphs of a simple font's compact program, or null where it isn't understood. */
export function compactGlyphs(file: Uint8Array): NamedGlyphs | null {
  const program = opened(file);
  const numbered = program && namesOf(program);
  if (!program || !numbered) return null;
  const { top, texts, glyphs, partOf } = program;
  const byName = new Map<string, number>();
  numbered.forEach((n, g) => {
    const own = texts.item(n - OWN_TEXTS);
    const name = STANDARD_NAMES[n] ?? (own && own.length <= NAME_MOST ? latin1(own) : null);
    if (name !== null && !byName.has(name)) byName.set(name, g);
  });
  const byCode = glyphsByCode(program, byName, numbered);
  const part = partOf(top);
  const drawn = (called: string | null, code: number): Uint8Array | null | undefined => {
    const g = called === null ? byCode(code) : calledIn(byName, called);
    if (g === undefined) return undefined;
    const glyph = glyphs.item(g);
    return glyph ? writtenOut(glyph, part) : null;
  };
  return { says: top, missing: writtenOut(glyphs.item(0)!, part), drawn };
}

/** A compact program of a simple font made of the glyphs of `kept` alone, one for each, in the order of their codes, by
 *  the names and the codes that they have now. It is called as the file calls the font. Null where one of them isn't
 *  understood, or the font's own program lacks the glyph of a letter that shows. */
export function packNamedGlyphs(
  { says, missing, drawn }: NamedGlyphs,
  kept: readonly NamedGlyph[],
  base: string,
): Uint8Array | null {
  if (!missing) return null;
  const left: { readonly to: number; readonly name: string }[] = [];
  const outlines = [missing];
  for (const { from, called, to, name, isBlank } of [...kept].sort((a, b) => a.to - b.to)) {
    const outline = drawn(called, from);
    if (outline === undefined && isBlank) continue;
    if (!outline) return null;
    left.push({ to, name });
    outlines.push(outline);
  }

  const said: Uint8Array[] = [];
  const numbers = left.map(({ name }) => {
    const n = STANDARD_NAMES.indexOf(name);
    return n < 0 ? OWN_TEXTS + said.push(bytesOf(name)) - 1 : n;
  });
  const charset = Uint8Array.from([0, ...bytes16(...numbers)]);
  // As many as one byte counts; the font names all of them itself.
  const codes = left.slice(0, 255).map(({ to }) => to);
  const encoding = Uint8Array.from([0, codes.length, ...codes]);
  const strings = writeIndex(outlines);
  const topWith = ([charsetAt = 0, encodingAt = 0, stringsAt = 0, ownAt = 0]: readonly number[]): Uint8Array =>
    topOf(says, [
      [CHARSET, [charsetAt]],
      [ENCODING, [encodingAt]],
      [STRINGS, [stringsAt]],
      [PRIVATE, [OWN.length, ownAt]],
    ]);
  const before = beginning(base);
  const after = [writeIndex(said), writeIndex([])];
  let end = [...before, topWith([]), ...after].reduce((n, one) => n + one.length, 0);
  const pieces = [charset, encoding, strings, OWN];
  const at = pieces.map((one) => {
    end += one.length;
    return end - one.length;
  });
  return concat([...before, topWith(at), ...after, ...pieces]);
}
