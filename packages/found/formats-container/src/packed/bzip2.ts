// bzip2: blocks of at most 900,000 bytes, each a Burrows-Wheeler transform coded by Huffman tables and closed by its
// own CRC. Several streams may stand end to end, as the parallel compressors write them, and are one content.

import { bzipCrcTable } from "./checks.ts";
import { type ByteStream, decoding, Fault, type Input, streamOf } from "./stream.ts";

const chunkSize = 1 << 18;
const blockBytesMax = 900_000;
// The most input a block takes: a symbol of at most 20 bits for each byte, beside its tables.
const lookaheadFor = (block: number): number => Math.min(3 * block + 50_000, 3 * blockBytesMax);
// A block holds five bytes at the most for four of its content, since a run of four is followed by a count.
const blockFor = (content: number | null): number =>
  content === null ? blockBytesMax : Math.min(blockBytesMax, Math.ceil(content * 1.25));

/** The memory a content of `content` bytes is read in: a block's vector, and the input looked ahead at, which stands
 * twice over beside its padding where the input ends. */
export const bunzip2Bytes = (content: number): number => 4 * blockFor(content) + 3 * lookaheadFor(blockFor(content));
const selectorsMax = 18_002;

class Bits {
  readonly #in: Input;
  #bits = 0;
  #count = 0;
  constructor(input: Input) {
    this.#in = input;
  }
  /** The next `n` bits, at most 24, first bit highest. */
  take(n: number): number {
    while (this.#count < n) {
      this.#bits = (this.#bits << 8) | this.#in.buf[this.#in.pos++]!;
      this.#count += 8;
    }
    this.#count -= n;
    return (this.#bits >>> this.#count) & ((1 << n) - 1);
  }
  take32(): number {
    return ((this.take(16) << 16) | this.take(16)) >>> 0;
  }
  align(): void {
    this.#in.pos -= this.#count >> 3;
    this.#count = 0;
  }
  check(): void {
    if (this.#in.pos - (this.#count >> 3) > this.#in.end) throw new Fault("truncated");
  }
}

// A canonical code: for each length the last code of it and what to add to a code to find its symbol's place.
type Table = {
  readonly shortest: number;
  readonly last: Int32Array;
  readonly shift: Int32Array;
  readonly symbols: Uint16Array;
};

function tableOf(lengths: Uint8Array): Table {
  const last = new Int32Array(22).fill(-1);
  const shift = new Int32Array(22);
  const symbols = new Uint16Array(lengths.length);
  let shortest = 20;
  let at = 0;
  let code = 0;
  for (let l = 1; l <= 20; l++) {
    shift[l] = at - code;
    for (let s = 0; s < lengths.length; s++) {
      if (lengths[s] !== l) continue;
      if (l < shortest) shortest = l;
      symbols[at++] = s;
      code++;
    }
    if (code > 1 << l) throw new Fault("corrupt");
    last[l] = code - 1;
    code <<= 1;
  }
  return { shortest, last, shift, symbols };
}

// One block's bytes before the transform is undone: how many, where they begin, and the transform's vector.
type Block = { readonly count: number; readonly origin: number };

function readBlock(bits: Bits, vector: Uint32Array, blockMax: number): Block {
  // A flag of the first versions, for a scrambling no version since 0.9.5 writes.
  if (bits.take(1) === 1) throw new Fault("unsupported");
  const origin = bits.take(24);
  const used = new Uint8Array(256);
  let usedCount = 0;
  const groups = bits.take(16);
  for (let i = 0; i < 16; i++) {
    if (!(groups & (0x8000 >> i))) continue;
    const some = bits.take(16);
    for (let j = 0; j < 16; j++) if (some & (0x8000 >> j)) used[usedCount++] = i * 16 + j;
  }
  if (usedCount === 0) throw new Fault("corrupt");
  const symbolCount = usedCount + 2;
  const tableCount = bits.take(3);
  const selectorCount = bits.take(15);
  if (tableCount < 2 || tableCount > 6 || selectorCount === 0) throw new Fault("corrupt");
  const order = Uint8Array.of(0, 1, 2, 3, 4, 5);
  const selectors = new Uint8Array(selectorsMax);
  for (let i = 0; i < selectorCount; i++) {
    let j = 0;
    while (bits.take(1) === 1) if (++j >= tableCount) throw new Fault("corrupt");
    const t = order[j]!;
    order.copyWithin(1, 0, j);
    order[0] = t;
    // Some compressors write more selectors than a block can use; the rest name nothing.
    if (i < selectorsMax) selectors[i] = t;
  }
  const tables: Table[] = [];
  for (let t = 0; t < tableCount; t++) {
    const lengths = new Uint8Array(symbolCount);
    let length = bits.take(5);
    for (let s = 0; s < symbolCount; s++) {
      for (;;) {
        if (length < 1 || length > 20) throw new Fault("corrupt");
        if (bits.take(1) === 0) break;
        length += bits.take(1) === 0 ? 1 : -1;
      }
      lengths[s] = length;
    }
    tables.push(tableOf(lengths));
  }
  bits.check();

  const starts = new Uint32Array(257);
  const front = used;
  let count = 0;
  let run = 0;
  let runBit = 1;
  const usable = Math.min(selectorCount, selectorsMax);
  decoding: for (let g = 0; ; g++) {
    if (g >= usable) throw new Fault("corrupt");
    const table = tables[selectors[g]!]!;
    const { last, shift, symbols, shortest } = table;
    for (let k = 0; k < 50; k++) {
      let length = shortest;
      let code = bits.take(shortest);
      while (code > last[length]!) {
        if (++length > 20) throw new Fault("corrupt");
        code = (code << 1) | bits.take(1);
      }
      const place = code + shift[length]!;
      if (place < 0 || place >= symbolCount) throw new Fault("corrupt");
      const symbol = symbols[place]!;
      if (symbol <= 1) {
        // The two run symbols are the digits, of value 1 and 2, of a run's length in twos.
        if (runBit > blockMax) throw new Fault("corrupt");
        run += runBit << symbol;
        runBit <<= 1;
        continue;
      }
      if (run > 0) {
        if (count + run > blockMax) throw new Fault("corrupt");
        const b = front[0]!;
        starts[b + 1]! += run;
        vector.fill(b, count, count + run);
        count += run;
        run = 0;
        runBit = 1;
      }
      if (symbol === symbolCount - 1) break decoding;
      if (count >= blockMax) throw new Fault("corrupt");
      const j = symbol - 1;
      const b = front[j]!;
      front.copyWithin(1, 0, j);
      front[0] = b;
      starts[b + 1]!++;
      vector[count++] = b;
    }
    bits.check();
  }
  bits.check();
  if (origin >= count) throw new Fault("corrupt");
  for (let i = 1; i <= 256; i++) starts[i]! += starts[i - 1]!;
  // Each entry's upper bits come to hold where the next byte lies.
  for (let i = 0; i < count; i++) {
    const b = vector[i]! & 0xff;
    vector[starts[b]!++]! |= i << 8;
  }
  return { count, origin };
}

async function* decode(input: Input, content: number | null): AsyncGenerator<Uint8Array, void, void> {
  const bits = new Bits(input);
  let vector = new Uint32Array(0);
  let out = new Uint8Array(chunkSize);
  let at = 0;
  for (;;) {
    const head = await input.take(4);
    const level = head[3]! - 0x30;
    if (head[0] !== 0x42 || head[1] !== 0x5a || head[2] !== 0x68 || level < 1 || level > 9) throw new Fault("corrupt");
    const blockMax = Math.min(level * 100_000, blockFor(content));
    if (vector.length < blockMax) vector = new Uint32Array(blockMax);
    let combined = 0;
    for (;;) {
      await input.ahead(lookaheadFor(blockMax));
      const magicHigh = bits.take(24);
      const magicLow = bits.take(24);
      const stated = bits.take32();
      bits.check();
      if (magicHigh === 0x177245 && magicLow === 0x385090) {
        if (stated !== combined >>> 0) throw new Fault("corrupt");
        break;
      }
      if (magicHigh !== 0x314159 || magicLow !== 0x265359) throw new Fault("corrupt");
      const { count, origin } = readBlock(bits, vector, blockMax);
      let crc = 0xffffffff;
      let entry = vector[origin]!;
      let same = 0;
      let before = -1;
      for (let i = 0; i < count; ) {
        // Four equal bytes are followed by how many more there are.
        const limit = out.length - 255;
        while (i < count && at < limit) {
          entry = vector[entry >>> 8]!;
          const b = entry & 0xff;
          i++;
          if (same === 4) {
            for (let n = b; n > 0; n--) {
              crc = (crc << 8) ^ bzipCrcTable[((crc >>> 24) ^ before) & 0xff]!;
              out[at++] = before;
            }
            same = 0;
            before = -1;
            continue;
          }
          if (b === before) same++;
          else {
            same = 1;
            before = b;
          }
          crc = (crc << 8) ^ bzipCrcTable[((crc >>> 24) ^ b) & 0xff]!;
          out[at++] = b;
        }
        if (at >= limit) {
          yield out.subarray(0, at);
          out = new Uint8Array(chunkSize);
          at = 0;
        }
      }
      crc = ~crc >>> 0;
      if (crc !== stated) throw new Fault("corrupt");
      combined = ((combined << 1) | (combined >>> 31)) ^ crc;
    }
    bits.align();
    // Another stream continues the content; anything else is left for the caller to judge.
    if (!(await input.fill(3)) || input.buf[input.pos] !== 0x42 || input.buf[input.pos + 1] !== 0x5a) break;
    if (input.buf[input.pos + 2] !== 0x68) break;
  }
  if (at > 0) yield out.subarray(0, at);
}

/** The content of every bzip2 stream from the input's place on; afterwards the input stands after the last. Where
 * the content's size is known, no more memory is taken than it calls for. */
export function bunzip2(input: Input, content: number | null = null): ByteStream {
  return decoding(input, streamOf(decode(input, content)));
}
