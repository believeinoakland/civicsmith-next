// A program of the oldest kind (Type 1), as LaTeX and LibreOffice carry them: read here for the glyphs of a simple font,
// each written out as a compact program has it, so that the copy has the letters left in one of those. Nothing else of it
// is carried on but the unit that outlines are drawn in: not its lists of glyphs and of the parts that they call, its
// names and numbers, its encoding, nor the heights and stems by which letters are fitted to a coarse screen.
//
// A file may state anything here. So no length is taken that goes past the program's end, every list is read once from
// its beginning to its end, the steps of the outlines are counted, and what isn't understood for certain is none.

import { latin1 } from "../platform.ts";
import { calledIn, type Entry, entryOf, NAME_MOST, type NamedGlyphs, operand } from "./compact.ts";
import { standardName } from "./compact-names.ts";

/** The keys by which a program's second part, and each of its glyphs, are written in secret. */
const [OF_PROGRAM, OF_GLYPH] = [55_665, 4330] as const;
/** The most bytes read of its first part, which is open: one that names 256 glyphs has some thousand. */
const OPEN_MOST = 65_536;
/** The most glyphs, and the most parts that they call. */
const LISTED_MOST = 65_535;
/** The most steps of one glyph, and of all that are asked for: a real letter takes some hundred. */
const STEPS = 200_000;
const STEPS_OF_ALL = 3_000_000;
/** The most numbers that wait for their operator; the format allows 24. */
const WAITING_MOST = 48;
/** How deep the parts of a glyph may call others; the format allows 10. */
const DEPTH = 12;
/** Past this a compact program can't state a number. */
const NUMBER_MOST = 32_768;

/** What was written in secret, without the `skipped` bytes that stand before it. */
function opened(d: Uint8Array, key: number, skipped: number): Uint8Array {
  const out = new Uint8Array(Math.max(0, d.length - skipped));
  let r = key;
  for (let i = 0; i < d.length; i++) {
    const c = d[i]!;
    if (i >= skipped) out[i - skipped] = c ^ (r >> 8);
    r = ((c + r) * 52_845 + 22_719) & 65_535;
  }
  return out;
}

// ---- its two parts ----

const isSpace = (b: number): boolean => b === 32 || b === 0 || (b >= 9 && b <= 13);
const SIGNS = new Set([..."()<>[]{}/%"].map((one) => one.charCodeAt(0)));
const [NAME, REMARK] = [0x2f, 0x25] as const;

/** The words of a program, one after another, and the bytes that stand between them. */
class Words {
  private readonly d: Uint8Array;
  private at = 0;
  constructor(d: Uint8Array) {
    this.d = d;
  }

  /** The next, a name with its stroke; null at the end. */
  next(): string | null {
    const { d } = this;
    for (let isRemark = false; this.at < d.length; this.at++) {
      const b = d[this.at]!;
      if (b === 10 || b === 13) isRemark = false;
      else if (b === REMARK) isRemark = true;
      else if (!isRemark && !isSpace(b)) break;
    }
    if (this.at >= d.length) return null;
    const from = this.at++;
    if (d[from] === NAME || !SIGNS.has(d[from]!))
      while (this.at < d.length && !isSpace(d[this.at]!) && !SIGNS.has(d[this.at]!)) this.at++;
    return latin1(d, from, this.at);
  }
  /** The next where it is a whole number, or null. */
  number(): number | null {
    const said = this.next();
    return said !== null && /^-?\d{1,9}$/.test(said) ? Number(said) : null;
  }
  /** Passes over the next where it is this one. */
  skip(word: string): boolean {
    const { at } = this;
    if (this.next() === word) return true;
    this.at = at;
    return false;
  }
  /** As many bytes as are stated, after the word that reads them and one blank; null where there are fewer. */
  bytes(): Uint8Array | null {
    const size = this.number();
    this.next();
    const from = this.at + 1;
    if (size === null || size < 0 || from + size > this.d.length) return null;
    this.at = from + size;
    return this.d.subarray(from, this.at);
  }
}

/** What a program's glyphs are drawn by: their code by their names, and the parts that they call by their numbers, each
 *  as it is written; how many bytes stand before each, and the steps taken so far for all. */
interface Older {
  readonly glyphs: ReadonlyMap<string, Uint8Array>;
  readonly parts: ReadonlyMap<number, Uint8Array>;
  readonly skipped: number;
  readonly open: Map<Uint8Array, Uint8Array>;
  readonly taken: { steps: number };
}

/** Reads a program's second part up to the end of its glyphs. */
function glyphsIn(d: Uint8Array): Older | null {
  const words = new Words(d);
  const glyphs = new Map<string, Uint8Array>();
  const parts = new Map<number, Uint8Array>();
  let skipped = 4;
  for (let word = words.next(); word !== null; word = words.next()) {
    if (word === "/lenIV") {
      const n = words.number();
      if (n === null) return null;
      skipped = n;
    } else if (word === "/Subrs" && words.number() !== null) {
      // One with two lists holds its letters for a coarse screen and a fine one.
      if (parts.size > 0) return null;
      words.skip("array");
      while (words.skip("dup")) {
        const n = words.number();
        const part = words.bytes();
        if (n === null || !part || parts.size >= LISTED_MOST) return null;
        parts.set(n, part);
        // What puts it there is one word, or two.
        words.next();
        words.skip("put");
      }
    } else if (word === "/CharStrings" && words.number() !== null) {
      for (let next = words.next(); next !== "end"; next = words.next()) {
        if (next === null) return null;
        if (!next.startsWith("/")) continue;
        const glyph = words.bytes();
        if (!glyph || glyphs.size >= LISTED_MOST) return null;
        const name = next.slice(1);
        if (name !== "" && name.length <= NAME_MOST && !glyphs.has(name)) glyphs.set(name, glyph);
      }
      return { glyphs, parts, skipped, open: new Map(), taken: { steps: 0 } };
    }
  }
  return null;
}

/** The name of each code's glyph by the program's own encoding. */
function encodingIn(head: string): (code: number) => string | undefined {
  const from = head.indexOf("/Encoding");
  if (from < 0 || /^\/Encoding\s+StandardEncoding\b/.test(head.slice(from, from + 64)))
    return (code) => standardName(code) ?? undefined;
  const by = new Map<number, string>();
  for (const [word, n, name] of head
    .slice(from)
    .matchAll(/\bdup\s+(\d{1,3}|8#[0-7]{1,3})\s*\/([^\s()<>[\]{}/%]+)\s+put\b|\bdef\b/g)) {
    if (word === "def") break;
    by.set(n!.startsWith("8#") ? Number.parseInt(n!.slice(2), 8) : Number(n), name!);
  }
  return (code) => by.get(code);
}

/** The unit that a program's outlines are drawn in, as it states it; null where it states two. */
function unitIn(head: string): Entry | null {
  const [one, ...others] = head.matchAll(/\/FontMatrix\s{0,64}[[{]([^\]}]{0,256})[\]}]/g);
  const stated = others.length > 0 ? [] : (one?.[1]?.trim().split(/\s+/).map(Number) ?? []);
  return stated.length === 6 && stated.every(Number.isFinite) ? entryOf(1207, stated) : null;
}

/** The glyphs of a simple font's program of the oldest kind, or null where it isn't understood. */
export function olderGlyphs(d: Uint8Array): NamedGlyphs | null {
  if (latin1(d, 0, 2) !== "%!") return null;
  const open = latin1(d, 0, Math.min(d.length, OPEN_MOST));
  const secret = /\beexec[ \t\r\n]+/.exec(open);
  if (!secret) return null;
  const head = open.slice(0, secret.index);
  const unit = unitIn(head);
  // One whose letters are drawn as lines says how wide those are; that isn't read here.
  if (!unit || /\/PaintType\s+[^0\s]/.test(head)) return null;
  const program = glyphsIn(opened(d.subarray(secret.index + secret[0].length), OF_PROGRAM, 4));
  if (!program) return null;
  const byCode = encodingIn(head);
  const drawn = (called: string | null, code: number): Uint8Array | null | undefined => {
    const glyph = calledIn(program.glyphs, called ?? byCode(code) ?? "");
    return glyph && writtenOut(glyph, program);
  };
  return { says: [unit], missing: drawn(".notdef", 0) ?? null, drawn };
}

// ---- its outlines ----

/** The operators of a compact program's outlines that are written here: every one is a move, a line, a curve or the end. */
const [MOVE, LINE, CURVE, END] = [21, 5, 8, 14] as const;
/** How many numbers each operator takes that has only as many as it takes before it. */
const TAKES: Readonly<Record<number, number>> = {
  ...{ 4: 1, 5: 2, 6: 1, 7: 1, 8: 6, 13: 2, 21: 2, 22: 1, 30: 4, 31: 4 },
  ...{ 1206: 5, 1207: 4, 1233: 2 },
};

/** A glyph's outline as a compact program has it, with every part that it calls and both letters that it may be made of
 *  written out, and its width stated; null where it isn't understood. */
function writtenOut(glyph: Uint8Array, { glyphs, parts, skipped, open, taken }: Older): Uint8Array | null {
  const out: number[] = [];
  let stack: number[] = [];
  // What an operator of the program's own gives back, the last first.
  let given: number[] = [];
  // The moves of a shallow curve, which are its points and no moves.
  let flex: (readonly [x: number, y: number])[] | null = null;
  let [isFlexed, isOver, isOfTwo, steps] = [false, false, false, 0];
  let [width, bearing]: [number | null, number] = [null, 0];
  // Where the glyph's own origin lies, where it has come to, and where what is written has.
  let [originX, originY, x, y, writtenX, writtenY] = [0, 0, 0, 0, 0, 0];
  let path: "none" | "moved" | "drawn" = "none";

  const read = (d: Uint8Array): Uint8Array => {
    // One that is stated as written openly has nothing before it.
    if (skipped < 0) return d;
    const plain = open.get(d) ?? opened(d, OF_GLYPH, skipped);
    open.set(d, plain);
    return plain;
  };
  const write = (by: number, numbers: readonly number[]): boolean => {
    if (numbers.some((n) => Math.abs(n) >= NUMBER_MOST)) return false;
    for (const n of numbers) out.push(...operand(n).raw);
    out.push(by);
    return true;
  };
  const begin = (sideX: number, sideY: number, wide: number): boolean => {
    [x, y, path] = [originX + sideX, originY + sideY, "none"];
    if (!isOfTwo) [width, bearing] = [wide, sideX];
    return true;
  };
  const move = (byX: number, byY: number): boolean => {
    if (flex) flex.push([byX, byY]);
    else [x, y, path] = [x + byX, y + byY, "moved"];
    return true;
  };
  // A line, or a curve, by how far each of its points is from the one before.
  const draw = (by: number, numbers: readonly number[]): boolean => {
    if (path === "none" || flex) return false;
    if (path === "moved" && !write(MOVE, [x - writtenX, y - writtenY])) return false;
    path = "drawn";
    numbers.forEach((n, i) => {
      if (i % 2 === 0) x += n;
      else y += n;
    });
    [writtenX, writtenY] = [x, y];
    return write(by, numbers);
  };
  // The operators that a program states itself, of which every one has the same few by their numbers.
  const callOwn = (which: number | undefined, args: readonly number[]): boolean => {
    given = [];
    if (which === 1 && args.length === 0 && !flex) flex = [];
    else if (which === 2 && args.length === 0) return flex !== null;
    else if (which === 0 && args.length === 3 && flex?.length === 7) {
      // The first of its points is one that the others are measured by, and no point of the curves.
      const [[aX, aY], [bX, bY], ...others] = flex as [[number, number], [number, number], ...[number, number][]];
      const numbers = [aX + bX, aY + bY, ...others.flat()];
      flex = null;
      given = [args[2]!, args[1]!];
      isFlexed = true;
      return draw(CURVE, numbers.slice(0, 6)) && draw(CURVE, numbers.slice(6));
    } else if (which === 3 && args.length === 1) given = [args[0]!];
    // Two that tell of stems.
    else return which === 12 || which === 13;
    return true;
  };
  // An accented letter is a letter and an accent, each by its code in the standard encoding.
  const drawTwo = (side: number, byX: number, byY: number, letter: number, accent: number): boolean => {
    if (isOfTwo || width === null) return false;
    isOfTwo = true;
    const places = [
      [letter, 0, 0],
      [accent, bearing + byX - side, byY],
    ] as const;
    for (const [code, atX, atY] of places) {
      const one = glyphs.get(standardName(code) ?? "");
      [originX, originY, path, stack, isOver] = [atX, atY, "none", [], false];
      if (!one || !run(read(one), 1) || flex) return false;
    }
    isOver = true;
    return true;
  };
  const does = (op: number, depth: number): boolean => {
    if (op === 10) {
      const part = parts.get(stack.pop() ?? -1);
      return part !== undefined && depth < DEPTH && run(read(part), depth + 1);
    }
    if (op === 1212) {
      const [n, by] = stack.splice(-2);
      // As exact as a compact program states a number.
      stack.push(Math.round((n! / by!) * 65_536) / 65_536);
      return Number.isFinite(stack.at(-1));
    }
    if (op === 1216) {
      const [many = -1, which] = stack.splice(-2);
      return many >= 0 && many <= stack.length && callOwn(which, stack.splice(stack.length - many));
    }
    if (op === 1217) {
      const n = given.pop();
      if (n !== undefined) stack.push(n);
      return n !== undefined;
    }
    const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0] = stack;
    if (TAKES[op] !== undefined && TAKES[op] !== stack.length) return false;
    stack = [];
    switch (op) {
      // What only fits letters to a coarse screen.
      case 1:
      case 3:
      case 1200:
      case 1201:
      case 1202:
        return true;
      case 4:
        return move(0, a);
      case 5:
        return draw(LINE, [a, b]);
      case 6:
        return draw(LINE, [a, 0]);
      case 7:
        return draw(LINE, [0, a]);
      case 8:
        return draw(CURVE, [a, b, c, d, e, f]);
      case 9:
        path = "none";
        return true;
      case 13:
        return begin(a, 0, b);
      case 14:
        isOver = true;
        return true;
      case 21:
        return move(a, b);
      case 22:
        return move(a, 0);
      case 30:
        return draw(CURVE, [0, a, b, c, d, 0]);
      case 31:
        return draw(CURVE, [a, 0, b, c, 0, d]);
      case 1206:
        return drawTwo(a, b, c, d, e);
      case 1207:
        return d === 0 && begin(a, b, c);
      case 1233: {
        // Where a shallow curve has ended, which is where it has come to.
        const was = isFlexed;
        isFlexed = false;
        return was;
      }
      default:
        return false;
    }
  };
  function run(d: Uint8Array, depth: number): boolean {
    for (let i = 0; i < d.length && !isOver; ) {
      if (++steps > STEPS || ++taken.steps > STEPS_OF_ALL) return false;
      const b = d[i++]!;
      if (b < 32) {
        if (b === 11) return true;
        if (!does(b === 12 ? 1200 + (d[i++] ?? 0) : b, depth)) return false;
        continue;
      }
      const at = (k: number): number => d[i + k] ?? 0;
      if (b < 247) stack.push(b - 139);
      else if (b < 251) stack.push((b - 247) * 256 + at(0) + 108);
      else if (b < 255) stack.push(-(b - 251) * 256 - at(0) - 108);
      else stack.push((at(0) << 24) | (at(1) << 16) | (at(2) << 8) | at(3));
      i += b < 247 ? 0 : b < 255 ? 1 : 4;
      if (stack.length > WAITING_MOST) return false;
    }
    return true;
  }
  if (!run(read(glyph), 0) || flex || width === null || Math.abs(width) >= NUMBER_MOST) return null;
  return Uint8Array.from([...operand(width).raw, ...out, END]);
}
