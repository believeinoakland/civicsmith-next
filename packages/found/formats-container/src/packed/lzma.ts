// LZMA and LZMA2, the compression of 7z and XZ. One range decoder and one set of probabilities serve both: LZMA is one
// run of it whose size the archive states, LZMA2 a row of chunks that each state their sizes and what they reset.

import { type ByteStream, decoding, Fault, type Input, streamOf } from "./stream.ts";
import { Window } from "./window.ts";

// The most input one symbol takes, and the five bytes that begin a run.
const lookahead = 32;

// Where each group of probabilities begins, in one array.
const isMatch = 0;
const isRep = 192;
const isRep0 = 204;
const isRep1 = 216;
const isRep2 = 228;
const isRep0Long = 240;
const slots = 432;
const special = 688;
const align = 803;
const lengths = 819;
const repLengths = 1333;
const literals = 1847;
// Within a group of lengths: two choices, then eight trees of three bits for each of the short lengths, and one of 8.
const lengthLow = 2;
const lengthMid = 130;
const lengthHigh = 258;

const startProbability = 1024;
const probabilityCount = (contextBits: number): number => literals + (0x300 << contextBits);

/** The memory an LZMA run's probabilities take, by the byte that states its context bits. */
export const probabilityBytes = (byte: number): number => 2 * probabilityCount((byte % 9) + (Math.floor(byte / 9) % 5));

class Lzma {
  readonly window: Window;
  readonly #reach: number;
  #probabilities = new Uint16Array(0);
  #literalContext = 0;
  #literalMask = 0;
  #positionMask = 0;
  #state = 0;
  #rep0 = 0;
  #rep1 = 0;
  #rep2 = 0;
  #rep3 = 0;
  #range = 0;
  #code = 0;
  /** The bytes of a match not yet copied, for lack of room. */
  #pending = 0;
  /** The bytes written since the dictionary was last reset, which is as far back as a match may go. */
  written = 0;
  /** Whether the mark of the content's end was read. */
  ended = false;

  constructor(window: Window, reach: number) {
    this.window = window;
    this.#reach = reach;
  }

  /** The byte that states how many context bits are used, or a fault where it states what cannot be. */
  properties(byte: number, lzma2: boolean): void {
    if (byte >= 225) throw new Fault("corrupt");
    const lc = byte % 9;
    const lp = Math.floor(byte / 9) % 5;
    const pb = Math.floor(byte / 45);
    if (lzma2 && lc + lp > 4) throw new Fault("corrupt");
    this.#literalContext = lc;
    this.#literalMask = (1 << lp) - 1;
    this.#positionMask = (1 << pb) - 1;
    const size = probabilityCount(lc + lp);
    if (this.#probabilities.length !== size) this.#probabilities = new Uint16Array(size);
    this.reset();
  }

  reset(): void {
    this.#probabilities.fill(startProbability);
    this.#state = 0;
    this.#rep0 = 0;
    this.#rep1 = 0;
    this.#rep2 = 0;
    this.#rep3 = 0;
    this.#pending = 0;
  }

  begin(input: Input): void {
    const { buf, pos } = input;
    if (buf[pos] !== 0) throw new Fault("corrupt");
    this.#code = ((buf[pos + 1]! << 24) | (buf[pos + 2]! << 16) | (buf[pos + 3]! << 8) | buf[pos + 4]!) >>> 0;
    this.#range = 0xffffffff;
    input.pos += 5;
  }

  #bit(input: Input, at: number): number {
    if (this.#range < 0x1000000) {
      this.#range = (this.#range << 8) >>> 0;
      this.#code = ((this.#code << 8) | input.buf[input.pos++]!) >>> 0;
    }
    const p = this.#probabilities[at]!;
    const bound = (this.#range >>> 11) * p;
    if (this.#code < bound) {
      this.#range = bound;
      this.#probabilities[at] = p + ((2048 - p) >> 5);
      return 0;
    }
    this.#range -= bound;
    this.#code -= bound;
    this.#probabilities[at] = p - (p >> 5);
    return 1;
  }

  #tree(input: Input, base: number, bits: number): number {
    let m = 1;
    for (let i = 0; i < bits; i++) m = (m << 1) | this.#bit(input, base + m);
    return m - (1 << bits);
  }

  #reverseTree(input: Input, base: number, bits: number): number {
    let m = 1;
    let value = 0;
    for (let i = 0; i < bits; i++) {
      const b = this.#bit(input, base + m);
      m = (m << 1) | b;
      value |= b << i;
    }
    return value;
  }

  #length(input: Input, base: number, positionState: number): number {
    if (this.#bit(input, base) === 0) return 2 + this.#tree(input, base + lengthLow + (positionState << 3), 3);
    if (this.#bit(input, base + 1) === 0) return 10 + this.#tree(input, base + lengthMid + (positionState << 3), 3);
    return 18 + this.#tree(input, base + lengthHigh, 8);
  }

  #distance(input: Input, length: number): number {
    const slot = this.#tree(input, slots + (Math.min(length - 2, 3) << 6), 6);
    if (slot < 4) return slot;
    const extra = (slot >> 1) - 1;
    const base = ((2 | (slot & 1)) << extra) >>> 0;
    if (slot < 14) return base + this.#reverseTree(input, special + base - slot, extra);
    let direct = 0;
    for (let i = extra - 4; i > 0; i--) {
      if (this.#range < 0x1000000) {
        this.#range = (this.#range << 8) >>> 0;
        this.#code = ((this.#code << 8) | input.buf[input.pos++]!) >>> 0;
      }
      this.#range >>>= 1;
      let b = 0;
      if (this.#code >= this.#range) {
        this.#code -= this.#range;
        b = 1;
      }
      direct = direct * 2 + b;
    }
    return base + direct * 16 + this.#reverseTree(input, align, 4);
  }

  /** Decodes until `size` bytes more are written, the window is full or the input at hand runs low, and answers how
   * many were written. A run of unknown end passes over its end mark in `endMark`. */
  run(input: Input, size: number): number {
    const { window } = this;
    const { buf } = window;
    const probabilities = this.#probabilities;
    const inputLimit = input.buf.length - lookahead;
    const start = window.pos;
    const limit = Math.min(window.limit, start + size);
    const base = this.written - start;
    let { pos } = window;
    if (this.#pending > 0) pos = this.#copy(pos, limit);
    while (pos < limit && input.pos <= inputLimit) {
      const position = (base + pos) & this.#positionMask;
      let state = this.#state;
      if (this.#bit(input, isMatch + (state << 4) + position) === 0) {
        const before = base + pos === 0 ? 0 : buf[pos === 0 ? buf.length - 1 : pos - 1]!;
        const context =
          (((base + pos) & this.#literalMask) << this.#literalContext) + (before >> (8 - this.#literalContext));
        const at = literals + 0x300 * context;
        // The commonest symbol by far, so its bits are decoded here on local copies.
        let range = this.#range;
        let code = this.#code;
        const source = input.buf;
        let next = input.pos;
        let symbol = 1;
        if (state >= 7) {
          let from = pos - this.#rep0 - 1;
          if (from < 0) from += buf.length;
          let match = buf[from]!;
          do {
            const matchBit = (match >> 7) & 1;
            match <<= 1;
            const i = at + ((1 + matchBit) << 8) + symbol;
            if (range < 0x1000000) {
              range = (range << 8) >>> 0;
              code = ((code << 8) | source[next++]!) >>> 0;
            }
            const p = probabilities[i]!;
            const bound = (range >>> 11) * p;
            let bit = 0;
            if (code < bound) {
              range = bound;
              probabilities[i] = p + ((2048 - p) >> 5);
            } else {
              range -= bound;
              code -= bound;
              probabilities[i] = p - (p >> 5);
              bit = 1;
            }
            symbol = (symbol << 1) | bit;
            if (matchBit !== bit) break;
          } while (symbol < 0x100);
        }
        while (symbol < 0x100) {
          const i = at + symbol;
          if (range < 0x1000000) {
            range = (range << 8) >>> 0;
            code = ((code << 8) | source[next++]!) >>> 0;
          }
          const p = probabilities[i]!;
          const bound = (range >>> 11) * p;
          if (code < bound) {
            range = bound;
            probabilities[i] = p + ((2048 - p) >> 5);
            symbol <<= 1;
          } else {
            range -= bound;
            code -= bound;
            probabilities[i] = p - (p >> 5);
            symbol = (symbol << 1) | 1;
          }
        }
        this.#range = range;
        this.#code = code;
        input.pos = next;
        buf[pos++] = symbol;
        this.#state = state < 4 ? 0 : state < 10 ? state - 3 : state - 6;
        continue;
      }
      let length: number;
      if (this.#bit(input, isRep + state) === 0) {
        this.#rep3 = this.#rep2;
        this.#rep2 = this.#rep1;
        this.#rep1 = this.#rep0;
        length = this.#length(input, lengths, position);
        this.#rep0 = this.#distance(input, length);
        state = state < 7 ? 7 : 10;
        if (this.#rep0 === 0xffffffff) {
          this.ended = true;
          break;
        }
      } else {
        if (base + pos === 0) throw new Fault("corrupt");
        if (this.#bit(input, isRep0 + state) === 0) {
          if (this.#bit(input, isRep0Long + (state << 4) + position) === 0) {
            this.#check(base + pos);
            let from = pos - this.#rep0 - 1;
            if (from < 0) from += buf.length;
            buf[pos++] = buf[from]!;
            this.#state = state < 7 ? 9 : 11;
            continue;
          }
        } else {
          let distance: number;
          if (this.#bit(input, isRep1 + state) === 0) distance = this.#rep1;
          else {
            if (this.#bit(input, isRep2 + state) === 0) distance = this.#rep2;
            else {
              distance = this.#rep3;
              this.#rep3 = this.#rep2;
            }
            this.#rep2 = this.#rep1;
          }
          this.#rep1 = this.#rep0;
          this.#rep0 = distance;
        }
        length = this.#length(input, repLengths, position);
        state = state < 7 ? 8 : 11;
      }
      this.#check(base + pos);
      this.#state = state;
      this.#pending = length;
      pos = this.#copy(pos, limit);
    }
    window.pos = pos;
    this.written = base + pos;
    if (input.pos > input.end) throw new Fault("truncated");
    return pos - start;
  }

  // A match reaches no farther back than the content, nor than the dictionary the compressor said it used.
  #check(written: number): void {
    if (this.#rep0 >= written || this.#rep0 >= this.#reach) throw new Fault("corrupt");
  }

  #copy(from: number, limit: number): number {
    const { buf } = this.window;
    let pos = from;
    let source = pos - this.#rep0 - 1;
    if (source < 0) source += buf.length;
    const length = Math.min(this.#pending, limit - pos);
    this.#pending -= length;
    for (let n = length; n > 0; n--) {
      buf[pos++] = buf[source++]!;
      if (source === buf.length) source = 0;
    }
    return pos;
  }

  /** Reads what follows a content whose every byte is out: its coded run is over, or an end mark says so. */
  async close(input: Input): Promise<void> {
    if (this.#pending > 0) throw new Fault("corrupt");
    await input.ahead(lookahead);
    this.#normalize(input);
    if (this.#code === 0) return;
    if (
      this.#bit(input, isMatch + (this.#state << 4) + (this.written & this.#positionMask)) === 0 ||
      this.#bit(input, isRep + this.#state) === 1
    )
      throw new Fault("corrupt");
    const length = this.#length(input, lengths, this.written & this.#positionMask);
    if (this.#distance(input, length) !== 0xffffffff || input.pos > input.end) throw new Fault("corrupt");
  }

  #normalize(input: Input): void {
    if (this.#range >= 0x1000000) return;
    this.#range = (this.#range << 8) >>> 0;
    this.#code = ((this.#code << 8) | input.buf[input.pos++]!) >>> 0;
  }

  /** Ends an LZMA2 chunk, whose coded bytes end exactly at `end`. */
  closeChunk(input: Input, end: number): void {
    if (this.#pending > 0) throw new Fault("corrupt");
    if (input.pos < end) this.#normalize(input);
    if (this.#code !== 0 || input.pos !== end) throw new Fault("corrupt");
  }
}

async function* lzma(input: Input, properties: Uint8Array, size: number, allowed: number) {
  const reach = (properties[1]! | (properties[2]! << 8) | (properties[3]! << 16) | (properties[4]! << 24)) >>> 0;
  const window = new Window(allowed);
  window.begin(reach, size);
  const decoder = new Lzma(window, Math.max(reach, 1 << 12));
  decoder.properties(properties[0]!, false);
  await input.ahead(lookahead);
  decoder.begin(input);
  let left = size;
  while (left > 0) {
    await input.ahead(lookahead);
    left -= decoder.run(input, left);
    if (decoder.ended && left > 0) throw new Fault("corrupt");
    if (window.pos === window.limit) yield window.flush();
  }
  await decoder.close(input);
  yield window.flush();
}

/** An LZMA run of `size` bytes, its properties as 7z states them: the context bits, then the dictionary's size. */
export function unlzma(input: Input, properties: Uint8Array, size: number, allowed: number): ByteStream {
  if (properties.length !== 5) throw new Fault("corrupt");
  return decoding(input, streamOf(lzma(input, properties, size, allowed)));
}

/** An LZMA2 dictionary's size, from the byte that states it. */
export function dictionaryOf(byte: number): number {
  if (byte > 40) throw new Fault("unsupported");
  return byte === 40 ? 0xffffffff : (2 | (byte & 1)) * 2 ** ((byte >> 1) + 11);
}

async function* lzma2(input: Input, reach: number, size: number | null, window: Window) {
  window.begin(reach, size);
  const decoder = new Lzma(window, reach);
  let needsDictionary = true;
  let needsProperties = true;
  for (;;) {
    const control = (await input.take(1))[0]!;
    if (control === 0) break;
    if (control >= 0xe0 || control === 1) {
      decoder.written = 0;
      needsDictionary = false;
      needsProperties = true;
    } else if (needsDictionary) throw new Fault("corrupt");
    if (control < 0x80) {
      if (control > 2) throw new Fault("corrupt");
      const sizes = await input.take(2);
      for (let left = ((sizes[0]! << 8) | sizes[1]!) + 1; left > 0; ) {
        const chunk = await input.some(Math.min(left, window.limit - window.pos));
        if (chunk === null) throw new Fault("truncated");
        window.buf.set(chunk, window.pos);
        window.pos += chunk.length;
        decoder.written += chunk.length;
        left -= chunk.length;
        if (window.pos === window.limit) yield window.flush();
      }
      continue;
    }
    const sizes = await input.take(4);
    let left = (((control & 0x1f) << 16) | (sizes[0]! << 8) | sizes[1]!) + 1;
    const coded = ((sizes[2]! << 8) | sizes[3]!) + 1;
    if (control >= 0xc0) {
      decoder.properties((await input.take(1))[0]!, true);
      needsProperties = false;
    } else if (needsProperties) throw new Fault("corrupt");
    else if (control >= 0xa0) decoder.reset();
    // The whole coded chunk is brought to hand, at most 64 KB, so where it ends is known.
    if (!(await input.fill(coded))) throw new Fault("truncated");
    await input.ahead(coded + lookahead);
    const end = input.pos + coded;
    decoder.begin(input);
    while (left > 0) {
      const got = decoder.run(input, left);
      left -= got;
      if (decoder.ended || input.pos > end || (got === 0 && left > 0 && window.pos < window.limit))
        throw new Fault("corrupt");
      if (window.pos === window.limit) yield window.flush();
    }
    decoder.closeChunk(input, end);
  }
  yield window.flush();
}

/** An LZMA2 row of chunks, to the mark of its end; afterwards the input stands after it. Rows read one after another may
 * share a window. */
export function unlzma2(input: Input, reach: number, size: number | null, window: Window): ByteStream {
  return streamOf(lzma2(input, reach, size, window));
}
