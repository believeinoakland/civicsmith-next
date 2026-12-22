// Deflate (RFC 1951), written here rather than taken from the platform because a gzip file may hold several members end
// to end: what follows a deflate stream is read next, and the platform's decompressor does not say where a stream ended.

import { type ByteStream, decoding, Fault, type Input } from "./stream.ts";

const history = 1 << 15;
const chunkSize = 1 << 17;
// A chunk is handed on once a longest match might not fit in what is left of it.
const outputLimit = history + chunkSize - 258;
// The most input one symbol takes, with what the bit buffer may hold besides.
const lookahead = 16;
// The longest header of a block: 17 bits, 19 lengths of 3, and 316 lengths of at most 7 bits and 7 more.
const headerMax = 600;

const lengthBase = Uint16Array.of(
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  13,
  15,
  17,
  19,
  23,
  27,
  31,
  35,
  43,
  51,
  59,
  67,
  83,
  99,
  115,
  131,
  163,
  195,
  227,
  258,
);
const lengthExtra = Uint8Array.of(
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
);
const distBase = Uint16Array.of(
  1,
  2,
  3,
  4,
  5,
  7,
  9,
  13,
  17,
  25,
  33,
  49,
  65,
  97,
  129,
  193,
  257,
  385,
  513,
  769,
  1025,
  1537,
  2049,
  3073,
  4097,
  6145,
  8193,
  12289,
  16385,
  24577,
);
const distExtra = Uint8Array.of(
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
);
const codeLengthOrder = Uint8Array.of(16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15);

// A code as a table looked up by the next bits, each entry a symbol above four bits of its length. A table may be made
// again for every few bytes of a file, so it covers codes of at most `tableBits`; an entry of 0 is a longer code, found
// from the `count` of codes of each length and the `symbols` in the codes' order, or no code. `bits` is the longest.
type Code = {
  readonly table: Uint16Array;
  readonly bits: number;
  readonly count: Uint16Array;
  readonly symbols: Uint16Array;
};
const tableBits = 10;

/** The entry for a code the table does not hold, or 0 where the next bits are no code. */
function longCode({ bits, count, symbols }: Code, next: number): number {
  let code = 0;
  let first = 0;
  let index = 0;
  for (let l = 1; l <= bits; l++) {
    code = (code << 1) | ((next >>> (l - 1)) & 1);
    const n = count[l]!;
    if (code - first < n) return (symbols[index + code - first]! << 4) | l;
    index += n;
    first = (first + n) << 1;
  }
  return 0;
}

function codeOf(lengths: Uint8Array, mayBeSingle: boolean): Code {
  const count = new Uint16Array(16);
  for (const l of lengths) count[l]!++;
  count[0] = 0;
  let bits = 15;
  while (bits > 1 && count[bits] === 0) bits--;
  const next = new Uint16Array(16);
  const place = new Uint16Array(16);
  let left = 1;
  let codes = 0;
  for (let l = 1, code = 0; l <= 15; l++) {
    left = left * 2 - count[l]!;
    if (left < 0) throw new Fault("corrupt");
    code = (code + count[l - 1]!) << 1;
    next[l] = code;
    place[l] = codes;
    codes += count[l]!;
  }
  // A code that leaves bit patterns unused is only allowed where one distance, or none, is ever used.
  if (left > 0 && !(mayBeSingle && codes <= 1 && bits === 1)) throw new Fault("corrupt");
  const table = new Uint16Array(1 << Math.min(bits, tableBits));
  const symbols = new Uint16Array(codes);
  for (let symbol = 0; symbol < lengths.length; symbol++) {
    const l = lengths[symbol]!;
    if (l === 0) continue;
    symbols[place[l]!++] = symbol;
    if (l > tableBits) continue;
    // Codes are packed with their first bit lowest, so the table is filled at the reversed code.
    let reversed = 0;
    for (let i = 0, c = next[l]!++; i < l; i++, c >>= 1) reversed = (reversed << 1) | (c & 1);
    for (let i = reversed; i < table.length; i += 1 << l) table[i] = (symbol << 4) | l;
  }
  return { table, bits, count, symbols };
}

const fixedLiterals = codeOf(
  new Uint8Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280),
  false,
);
const fixedDistances = codeOf(new Uint8Array(32).fill(5), false);

/** The memory one inflater works in: the last 32 KB written, then the chunk being filled. */
export const inflateSpace = history + chunkSize;

class Inflate implements ByteStream {
  readonly #in: Input;
  readonly #out: Uint8Array;
  #at = history;
  #written = 0;
  #bits = 0;
  #count = 0;
  #state: "header" | "stored" | "codes" | "done" = "header";
  #last = false;
  #storedLeft = 0;
  #literals: Code | null = null;
  #distances: Code | null = null;

  constructor(input: Input, space: Uint8Array) {
    this.#in = input;
    this.#out = space;
  }

  async next(): Promise<Uint8Array | null> {
    while (this.#at <= outputLimit && this.#state !== "done") {
      // A block may be a few bits long, so the input is waited for only where it is short.
      const input = this.#in;
      if (this.#state === "header") {
        if (input.end - input.pos < headerMax) await input.ahead(headerMax);
        this.#header();
      } else if (this.#state === "stored") await this.#stored();
      else {
        if (input.end - input.pos < lookahead) await input.ahead(lookahead);
        this.#codes();
        this.#settle();
      }
    }
    if (this.#at === history) return null;
    const chunk = this.#out.slice(history, this.#at);
    if (this.#state !== "done") this.#out.copyWithin(0, this.#at - history, this.#at);
    this.#written += chunk.length;
    this.#at = history;
    return chunk;
  }

  // Gives the whole bytes read ahead into the bit buffer back to the input, so that fewer than eight bits are held
  // whenever the input may move; what was used must all have been there.
  #settle(): void {
    this.#in.pos -= this.#count >> 3;
    this.#count &= 7;
    this.#bits &= (1 << this.#count) - 1;
    if (this.#in.pos > this.#in.end) throw new Fault("truncated");
  }

  #take(n: number): number {
    while (this.#count < n) {
      this.#bits |= this.#in.buf[this.#in.pos++]! << this.#count;
      this.#count += 8;
    }
    const v = this.#bits & ((1 << n) - 1);
    this.#bits >>>= n;
    this.#count -= n;
    return v;
  }

  #symbol(code: Code): number {
    while (this.#count < code.bits) {
      this.#bits |= this.#in.buf[this.#in.pos++]! << this.#count;
      this.#count += 8;
    }
    const e = code.table[this.#bits & (code.table.length - 1)] || longCode(code, this.#bits);
    if (e === 0) throw new Fault("corrupt");
    this.#bits >>>= e & 15;
    this.#count -= e & 15;
    return e >> 4;
  }

  // Moves to the next whole byte.
  #align(): void {
    this.#settle();
    this.#bits = 0;
    this.#count = 0;
  }

  #header(): void {
    if (this.#last) {
      this.#align();
      this.#state = "done";
      return;
    }
    this.#last = this.#take(1) === 1;
    const type = this.#take(2);
    if (type === 0) {
      this.#align();
      const { buf, pos } = this.#in;
      const length = buf[pos]! | (buf[pos + 1]! << 8);
      if ((length ^ (buf[pos + 2]! | (buf[pos + 3]! << 8))) !== 0xffff) {
        if (pos + 4 > this.#in.end) throw new Fault("truncated");
        throw new Fault("corrupt");
      }
      this.#in.pos += 4;
      this.#storedLeft = length;
      this.#state = "stored";
    } else if (type === 1) {
      this.#literals = fixedLiterals;
      this.#distances = fixedDistances;
      this.#state = "codes";
    } else if (type === 2) {
      this.#dynamic();
      this.#state = "codes";
    } else throw new Fault("corrupt");
    this.#settle();
  }

  #dynamic(): void {
    const literalCount = this.#take(5) + 257;
    const distanceCount = this.#take(5) + 1;
    const lengthCount = this.#take(4) + 4;
    if (literalCount > 286 || distanceCount > 30) throw new Fault("corrupt");
    const lengthLengths = new Uint8Array(19);
    for (let i = 0; i < lengthCount; i++) lengthLengths[codeLengthOrder[i]!] = this.#take(3);
    const code = codeOf(lengthLengths, false);
    const lengths = new Uint8Array(literalCount + distanceCount);
    for (let i = 0; i < lengths.length; ) {
      const symbol = this.#symbol(code);
      if (symbol < 16) {
        lengths[i++] = symbol;
        continue;
      }
      let value = 0;
      let repeat: number;
      if (symbol === 16) {
        if (i === 0) throw new Fault("corrupt");
        value = lengths[i - 1]!;
        repeat = 3 + this.#take(2);
      } else repeat = symbol === 17 ? 3 + this.#take(3) : 11 + this.#take(7);
      if (i + repeat > lengths.length) throw new Fault("corrupt");
      lengths.fill(value, i, i + repeat);
      i += repeat;
    }
    // Without a code for the block's end the block has none.
    if (lengths[256] === 0) throw new Fault("corrupt");
    this.#literals = codeOf(lengths.subarray(0, literalCount), true);
    this.#distances = codeOf(lengths.subarray(literalCount), true);
  }

  async #stored(): Promise<void> {
    if (this.#storedLeft === 0) {
      this.#state = "header";
      return;
    }
    const chunk = await this.#in.some(Math.min(this.#storedLeft, this.#out.length - this.#at));
    if (chunk === null) throw new Fault("truncated");
    this.#out.set(chunk, this.#at);
    this.#at += chunk.length;
    this.#storedLeft -= chunk.length;
  }

  // Symbols until the block ends, the chunk is nearly full or the input at hand runs low.
  #codes(): void {
    const out = this.#out;
    const { buf } = this.#in;
    const literals = this.#literals!.table;
    const literalBits = this.#literals!.bits;
    const distances = this.#distances!.table;
    const distanceBits = this.#distances!.bits;
    const literalMask = literals.length - 1;
    const distanceMask = distances.length - 1;
    const inputLimit = buf.length - lookahead;
    const earliest = Math.max(0, history - this.#written);
    let { pos } = this.#in;
    let at = this.#at;
    let bits = this.#bits;
    let count = this.#count;
    let ended = false;
    while (pos <= inputLimit && at <= outputLimit) {
      while (count < literalBits) {
        bits |= buf[pos++]! << count;
        count += 8;
      }
      let e = literals[bits & literalMask] || longCode(this.#literals!, bits);
      if (e === 0) throw new Fault("corrupt");
      bits >>>= e & 15;
      count -= e & 15;
      let symbol = e >> 4;
      if (symbol < 256) {
        out[at++] = symbol;
        continue;
      }
      if (symbol === 256) {
        ended = true;
        break;
      }
      symbol -= 257;
      if (symbol > 28) throw new Fault("corrupt");
      let extra = lengthExtra[symbol]!;
      while (count < extra) {
        bits |= buf[pos++]! << count;
        count += 8;
      }
      let length = lengthBase[symbol]! + (bits & ((1 << extra) - 1));
      bits >>>= extra;
      count -= extra;
      while (count < distanceBits) {
        bits |= buf[pos++]! << count;
        count += 8;
      }
      e = distances[bits & distanceMask] || longCode(this.#distances!, bits);
      if (e === 0) throw new Fault("corrupt");
      bits >>>= e & 15;
      count -= e & 15;
      symbol = e >> 4;
      if (symbol > 29) throw new Fault("corrupt");
      extra = distExtra[symbol]!;
      while (count < extra) {
        bits |= buf[pos++]! << count;
        count += 8;
      }
      let from = at - distBase[symbol]! - (bits & ((1 << extra) - 1));
      bits >>>= extra;
      count -= extra;
      if (from < earliest) throw new Fault("corrupt");
      for (; length > 0; length--) out[at++] = out[from++]!;
    }
    this.#in.pos = pos;
    this.#at = at;
    this.#bits = bits;
    this.#count = count;
    if (ended) this.#state = "header";
  }
}

/** One deflate stream's content; when it has answered null, the input stands at the byte after the stream. A caller of
 * many streams one after another gives them one `space` of `inflateSpace` bytes. */
export function inflate(input: Input, space: Uint8Array = new Uint8Array(inflateSpace)): ByteStream {
  return decoding(input, new Inflate(input, space));
}
