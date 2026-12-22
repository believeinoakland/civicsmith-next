// Zstandard (RFC 8878): frames end to end, each a row of blocks of at most 128 KB. A block's literals are coded by a
// Huffman table and its matches by three finite-state tables, all read from the block's end backwards.

import { u16, u32, u64 } from "../bytes.ts";
import { Xxh64 } from "./checks.ts";
import { type ByteStream, Fault, type Input, streamOf } from "./stream.ts";
import { Window } from "./window.ts";

const frameMagic = 0xfd2fb528;
const blockMax = 1 << 17;

const highBit = (x: number): number => 31 - Math.clz32(x);

// Bits read from a section's end towards its beginning. The last byte's highest set bit marks where they begin.
class Backwards {
  readonly #b: Uint8Array;
  /** How many bits are left; negative once more were read than there are, which read as zeros. */
  left: number;
  constructor(b: Uint8Array) {
    const last = b[b.length - 1];
    if (!last) throw new Fault("corrupt");
    this.#b = b;
    this.left = (b.length - 1) * 8 + highBit(last);
  }
  /** The next `n` bits, at most 24, without passing them. */
  peek(n: number): number {
    const from = this.left - n;
    if (from < 0) return this.left <= 0 ? 0 : (u32(this.#b, 0) & ((1 << this.left) - 1)) << -from;
    const p = from >> 3;
    const b = this.#b;
    const word = b[p]! | (b[p + 1]! << 8) | (b[p + 2]! << 16) | (b[p + 3]! << 24);
    return (word >>> (from & 7)) & ((1 << n) - 1);
  }
  take(n: number): number {
    if (n > 24) {
      const high = this.take(n - 16);
      return high * 0x10000 + this.take(16);
    }
    const v = this.peek(n);
    this.left -= n;
    return v;
  }
}

/** A finite-state table: for each state its symbol, the bits to read next and what to add to them. */
type States = {
  readonly bits: number;
  readonly symbol: Uint8Array;
  readonly take: Uint8Array;
  readonly base: Uint16Array;
};

function statesOf(shares: Int16Array, bits: number): States {
  const size = 1 << bits;
  const symbol = new Uint8Array(size);
  const next = new Uint16Array(shares.length);
  let high = size;
  shares.forEach((share, s) => {
    if (share === -1) {
      symbol[--high] = s;
      next[s] = 1;
    } else next[s] = share;
  });
  const step = (size >> 1) + (size >> 3) + 3;
  let at = 0;
  shares.forEach((share, s) => {
    for (let i = 0; i < share; i++) {
      symbol[at] = s;
      do at = (at + step) & (size - 1);
      while (at >= high);
    }
  });
  const take = new Uint8Array(size);
  const base = new Uint16Array(size);
  for (let i = 0; i < size; i++) {
    const n = next[symbol[i]!]!++;
    take[i] = bits - highBit(n);
    base[i] = (n << take[i]!) - size;
  }
  return { bits, symbol, take, base };
}

const oneState = (symbol: number): States => ({
  bits: 0,
  symbol: Uint8Array.of(symbol),
  take: new Uint8Array(1),
  base: new Uint16Array(1),
});

// A table's description, read forwards from `at`; answers the table and where the description ends.
function readStates(b: Uint8Array, at: number, bitsMax: number, symbolMax: number): { states: States; end: number } {
  let place = at * 8;
  const take = (n: number): number => {
    const p = place >> 3;
    const word = (b[p] ?? 0) | ((b[p + 1] ?? 0) << 8) | ((b[p + 2] ?? 0) << 16);
    const v = (word >>> (place & 7)) & ((1 << n) - 1);
    place += n;
    return v;
  };
  const bits = take(4) + 5;
  if (bits > bitsMax) throw new Fault("corrupt");
  const shares = new Int16Array(symbolMax + 1);
  let left = 1 << bits;
  let s = 0;
  while (left > 0) {
    if (s > symbolMax || place > b.length * 8) throw new Fault("corrupt");
    const n = highBit(left + 1) + 1;
    let v = take(n);
    const lower = (1 << (n - 1)) - 1;
    const spare = (1 << n) - 1 - (left + 1);
    if ((v & lower) < spare) {
      place--;
      v &= lower;
    } else if (v > lower) v -= spare;
    const share = v - 1;
    left -= Math.abs(share);
    shares[s++] = share;
    if (share === 0) {
      let zeros: number;
      do {
        zeros = take(2);
        s += zeros;
      } while (zeros === 3);
    }
  }
  const end = (place + 7) >> 3;
  if (left !== 0 || s > symbolMax + 1 || end > b.length) throw new Fault("corrupt");
  return { states: statesOf(shares, bits), end };
}

/** A Huffman table looked up by the next `bits` bits. */
type Huffman = { readonly bits: number; readonly symbol: Uint8Array; readonly length: Uint8Array };

function readHuffman(b: Uint8Array): { huffman: Huffman; end: number } {
  const head = b[0];
  if (head === undefined) throw new Fault("corrupt");
  const weights = new Uint8Array(256);
  let count = 0;
  let end: number;
  if (head >= 128) {
    count = head - 127;
    end = 1 + ((count + 1) >> 1);
    if (end > b.length) throw new Fault("corrupt");
    for (let i = 0; i < count; i++) weights[i] = i & 1 ? b[1 + (i >> 1)]! & 15 : b[1 + (i >> 1)]! >> 4;
  } else {
    end = 1 + head;
    if (end > b.length) throw new Fault("corrupt");
    const section = b.subarray(1, end);
    const { states, end: from } = readStates(section, 0, 6, 255);
    const bits = new Backwards(section.subarray(from));
    const at = [bits.take(states.bits), bits.take(states.bits)];
    if (bits.left < 0) throw new Fault("corrupt");
    for (let turn = 0; ; turn ^= 1) {
      if (count >= 254) throw new Fault("corrupt");
      const state = at[turn]!;
      weights[count++] = states.symbol[state]!;
      if (bits.left < states.take[state]!) {
        weights[count++] = states.symbol[at[turn ^ 1]!]!;
        break;
      }
      at[turn] = states.base[state]! + bits.take(states.take[state]!);
    }
  }
  // The last symbol's weight is what brings the sum to a power of two.
  let sum = 0;
  for (const w of weights) {
    if (w > 12) throw new Fault("corrupt");
    if (w > 0) sum += 1 << (w - 1);
  }
  if (sum === 0) throw new Fault("corrupt");
  const bits = highBit(sum) + 1;
  const rest = (1 << bits) - sum;
  if (bits > 11 || (rest & (rest - 1)) !== 0) throw new Fault("corrupt");
  weights[count++] = highBit(rest) + 1;
  const symbol = new Uint8Array(1 << bits);
  const length = new Uint8Array(1 << bits);
  let at = 0;
  for (let w = 1; w <= bits; w++) {
    for (let s = 0; s < count; s++) {
      if (weights[s] !== w) continue;
      const to = at + (1 << (w - 1));
      symbol.fill(s, at, to);
      length.fill(bits + 1 - w, at, to);
      at = to;
    }
  }
  return { huffman: { bits, symbol, length }, end };
}

function unhuffman(b: Uint8Array, { bits, symbol, length }: Huffman, out: Uint8Array): void {
  const from = new Backwards(b);
  for (let i = 0; i < out.length; i++) {
    const v = from.peek(bits);
    out[i] = symbol[v]!;
    from.left -= length[v]!;
  }
  if (from.left !== 0) throw new Fault("corrupt");
}

const range = (base: number, extras: readonly number[]): readonly [Uint32Array, Uint8Array] => {
  const start = new Uint32Array(extras.length);
  let at = base;
  extras.forEach((e, i) => {
    start[i] = at;
    at += 2 ** e;
  });
  return [start, Uint8Array.from(extras)];
};
const zeros = (n: number): number[] => new Array<number>(n).fill(0);
const [literalBase, literalExtra] = range(0, [
  ...zeros(16),
  1,
  1,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
]);
const [matchBase, matchExtra] = range(3, [
  ...zeros(32),
  1,
  1,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
]);

type Coded = { readonly bitsMax: number; readonly symbolMax: number; readonly usual: States };
const literalLengths: Coded = {
  bitsMax: 9,
  symbolMax: 35,
  usual: statesOf(
    Int16Array.of(
      4,
      3,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      1,
      1,
      1,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      2,
      3,
      2,
      1,
      1,
      1,
      1,
      1,
      -1,
      -1,
      -1,
      -1,
    ),
    6,
  ),
};
const offsets: Coded = {
  bitsMax: 8,
  symbolMax: 31,
  usual: statesOf(
    Int16Array.of(1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -1),
    5,
  ),
};
const matchLengths: Coded = {
  bitsMax: 9,
  symbolMax: 52,
  usual: statesOf(
    Int16Array.of(
      1,
      4,
      3,
      2,
      2,
      2,
      2,
      2,
      2,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
    ),
    6,
  ),
};

class Frame {
  readonly window: Window;
  readonly #reach: number;
  #written = 0;
  #huffman: Huffman | null = null;
  readonly #states: [States | null, States | null, States | null] = [null, null, null];
  #back1 = 1;
  #back2 = 4;
  #back3 = 8;
  #literals: Uint8Array = new Uint8Array(0);
  #literalAt = 0;
  #sequences = new Uint32Array(0);
  #sequenceAt = 0;
  // What is left to copy of the sequence under way.
  #literalLeft = 0;
  #matchLeft = 0;
  #offset = 0;

  constructor(window: Window, reach: number) {
    this.window = window;
    this.#reach = reach;
  }

  get written(): number {
    return this.#written;
  }

  /** Takes the bytes of a block that is stored, or one byte repeated. */
  plain(bytes: Uint8Array): void {
    this.#literals = bytes;
    this.#literalAt = 0;
    this.#sequences = new Uint32Array(0);
    this.#sequenceAt = 0;
    this.#literalLeft = 0;
  }

  /** Takes a compressed block: its literals and its sequences, which `copy` then carries out. */
  block(b: Uint8Array, max: number): void {
    const rest = this.#readLiterals(b, max);
    this.#literalAt = 0;
    this.#sequenceAt = 0;
    this.#readSequences(b.subarray(rest), max);
  }

  #readLiterals(b: Uint8Array, max: number): number {
    const head = b[0];
    if (head === undefined) throw new Fault("corrupt");
    const type = head & 3;
    const form = (head >> 2) & 3;
    if (type < 2) {
      const length = form === 1 ? 2 : form === 3 ? 3 : 1;
      if (b.length < length) throw new Fault("corrupt");
      const size = length === 1 ? head >> 3 : (head >> 4) | (b[1]! << 4) | (length === 3 ? b[2]! << 12 : 0);
      const end = length + (type === 0 ? size : 1);
      if (size > max || end > b.length) throw new Fault("corrupt");
      this.#literals = type === 0 ? b.subarray(length, end) : new Uint8Array(size).fill(b[length]!);
      return end;
    }
    const length = form < 2 ? 3 : form + 2;
    if (b.length < length) throw new Fault("corrupt");
    const width = form < 2 ? 10 : form === 2 ? 14 : 18;
    // Up to 36 bits of sizes after the first four.
    let word = 0;
    for (let i = length - 1; i >= 0; i--) word = word * 256 + b[i]!;
    word = Math.floor(word / 16);
    const size = word % 2 ** width;
    const coded = Math.floor(word / 2 ** width);
    const end = length + coded;
    if (size > max || end > b.length) throw new Fault("corrupt");
    let section = b.subarray(length, end);
    if (type === 2) {
      const read = readHuffman(section);
      this.#huffman = read.huffman;
      section = section.subarray(read.end);
    }
    if (!this.#huffman) throw new Fault("corrupt");
    const out = new Uint8Array(size);
    if (form === 0) unhuffman(section, this.#huffman, out);
    else {
      if (section.length < 6) throw new Fault("corrupt");
      const each = (size + 3) >> 2;
      if (each * 3 > size) throw new Fault("corrupt");
      let at = 6;
      for (let i = 0; i < 4; i++) {
        const to = i < 3 ? at + u16(section, 2 * i) : section.length;
        if (to > section.length) throw new Fault("corrupt");
        unhuffman(section.subarray(at, to), this.#huffman, out.subarray(i * each, i < 3 ? (i + 1) * each : size));
        at = to;
      }
    }
    this.#literals = out;
    return end;
  }

  #readSequences(b: Uint8Array, max: number): void {
    const head = b[0];
    if (head === undefined) throw new Fault("corrupt");
    let at = 1;
    let count = head;
    if (head === 255) {
      count = (b[1] ?? 0) + ((b[2] ?? 0) << 8) + 0x7f00;
      at = 3;
    } else if (head >= 128) {
      count = ((head - 128) << 8) + (b[1] ?? 0);
      at = 2;
    }
    if (count === 0) {
      if (at !== b.length) throw new Fault("corrupt");
      this.#sequences = new Uint32Array(0);
      return;
    }
    const modes = b[at++];
    if (modes === undefined || modes & 3) throw new Fault("corrupt");
    const kinds = [literalLengths, offsets, matchLengths] as const;
    const [literal, offset, match] = kinds.map((kind, i) => {
      const mode = (modes >> (6 - 2 * i)) & 3;
      let states = this.#states[i]!;
      if (mode === 0) states = kind.usual;
      else if (mode === 1) {
        const symbol = b[at++];
        if (symbol === undefined || symbol > kind.symbolMax) throw new Fault("corrupt");
        states = oneState(symbol);
      } else if (mode === 2) {
        const read = readStates(b, at, kind.bitsMax, kind.symbolMax);
        states = read.states;
        at = read.end;
      } else if (!states) throw new Fault("corrupt");
      this.#states[i] = states;
      return states;
    }) as [States, States, States];

    const bits = new Backwards(b.subarray(at));
    let literalState = bits.take(literal.bits);
    let offsetState = bits.take(offset.bits);
    let matchState = bits.take(match.bits);
    const out = new Uint32Array(count * 3);
    let literalsUsed = 0;
    let total = 0;
    for (let i = 0; i < count; i++) {
      const offsetCode = offset.symbol[offsetState]!;
      const value = 2 ** offsetCode + bits.take(offsetCode);
      const m = match.symbol[matchState]!;
      const matchLength = matchBase[m]! + bits.take(matchExtra[m]!);
      const l = literal.symbol[literalState]!;
      const literalLength = literalBase[l]! + bits.take(literalExtra[l]!);
      if (i + 1 < count) {
        literalState = literal.base[literalState]! + bits.take(literal.take[literalState]!);
        matchState = match.base[matchState]! + bits.take(match.take[matchState]!);
        offsetState = offset.base[offsetState]! + bits.take(offset.take[offsetState]!);
      }
      if (bits.left < 0) throw new Fault("corrupt");
      out[3 * i] = literalLength;
      out[3 * i + 1] = matchLength;
      out[3 * i + 2] = this.#offsetOf(value, literalLength);
      literalsUsed += literalLength;
      total += matchLength;
    }
    if (bits.left !== 0 || literalsUsed > this.#literals.length || total + this.#literals.length > max)
      throw new Fault("corrupt");
    this.#sequences = out;
  }

  // The three least values name one of the last three offsets used; which, turns on whether literals come first.
  #offsetOf(value: number, literalLength: number): number {
    let offset: number;
    if (value > 3) offset = value - 3;
    else {
      const which = value - (literalLength === 0 ? 0 : 1);
      if (which === 0) return this.#back1;
      offset = which === 1 ? this.#back2 : which === 2 ? this.#back3 : this.#back1 - 1;
      if (offset === 0) throw new Fault("corrupt");
      if (which === 1) {
        this.#back2 = this.#back1;
        this.#back1 = offset;
        return offset;
      }
    }
    this.#back3 = this.#back2;
    this.#back2 = this.#back1;
    this.#back1 = offset;
    return offset;
  }

  /** Writes the block taken last into the window as far as it has room; whether all of it is written. */
  copy(): boolean {
    const { window } = this;
    const { buf, limit } = window;
    const sequences = this.#sequences;
    const literals = this.#literals;
    const start = window.pos;
    let { pos } = window;
    let literalAt = this.#literalAt;
    let whole = false;
    for (;;) {
      if (this.#literalLeft > 0) {
        const n = Math.min(this.#literalLeft, limit - pos);
        // A call costs more than a loop over a few bytes, and far less than one over many.
        if (n > 64) {
          buf.set(literals.subarray(literalAt, literalAt + n), pos);
          pos += n;
          literalAt += n;
        } else for (let i = 0; i < n; i++) buf[pos++] = literals[literalAt++]!;
        this.#literalLeft -= n;
        if (this.#literalLeft > 0) break;
      }
      if (this.#matchLeft > 0) {
        if (this.#offset > this.#reach || this.#offset > this.#written + pos - start) throw new Fault("corrupt");
        const n = Math.min(this.#matchLeft, limit - pos);
        let from = pos - this.#offset;
        if (from < 0) from += buf.length;
        for (let i = 0; i < n; i++) {
          buf[pos++] = buf[from++]!;
          if (from === buf.length) from = 0;
        }
        this.#matchLeft -= n;
        if (this.#matchLeft > 0) break;
      }
      if (this.#sequenceAt < sequences.length) {
        this.#literalLeft = sequences[this.#sequenceAt]!;
        this.#matchLeft = sequences[this.#sequenceAt + 1]!;
        this.#offset = sequences[this.#sequenceAt + 2]!;
        this.#sequenceAt += 3;
      } else if (literalAt < literals.length) this.#literalLeft = literals.length - literalAt;
      else {
        whole = true;
        break;
      }
    }
    this.#literalAt = literalAt;
    this.#written += pos - start;
    window.pos = pos;
    return whole;
  }
}

async function* frame(input: Input, window: Window): AsyncGenerator<Uint8Array, void, void> {
  const head = (await input.take(1))[0]!;
  if (head & 8) throw new Fault("unsupported");
  const single = (head & 0x20) !== 0;
  let reach = 0;
  if (!single) {
    const w = (await input.take(1))[0]!;
    const base = 2 ** (10 + (w >> 3));
    reach = base + (base / 8) * (w & 7);
  }
  const idBytes = [0, 1, 2, 4][head & 3]!;
  // A dictionary the file names is not in the file.
  if ((await input.take(idBytes)).some((x) => x !== 0)) throw new Fault("unsupported");
  const sizeKind = head >> 6;
  let content: number | null = null;
  if (sizeKind === 1) content = u16(await input.take(2), 0) + 256;
  else if (sizeKind === 2) content = u32(await input.take(4), 0);
  else if (sizeKind === 3) content = u64(await input.take(8), 0);
  else if (single) content = (await input.take(1))[0]!;
  if (Number.isNaN(content)) throw new Fault("corrupt");
  if (single) reach = content ?? 0;
  const most = Math.min(blockMax, reach);
  window.begin(reach, content);
  const state = new Frame(window, reach);
  const hash = head & 4 ? new Xxh64() : null;
  for (let last = false; !last; ) {
    const h = await input.take(3);
    const word = h[0]! | (h[1]! << 8) | (h[2]! << 16);
    last = (word & 1) === 1;
    const type = (word >> 1) & 3;
    const size = word >> 3;
    if (size > most || type === 3) throw new Fault("corrupt");
    if (type === 0) state.plain(await input.take(size));
    else if (type === 1) state.plain(new Uint8Array(size).fill((await input.take(1))[0]!));
    else state.block(await input.take(size), most);
    while (!state.copy()) {
      const chunk = window.flush();
      hash?.update(chunk);
      yield chunk;
    }
  }
  const chunk = window.flush();
  hash?.update(chunk);
  yield chunk;
  if (content !== null && content !== state.written) throw new Fault("corrupt");
  if (hash && u32(await input.take(4), 0) !== hash.value) throw new Fault("corrupt");
}

async function* decode(input: Input, allowed: number): AsyncGenerator<Uint8Array, void, void> {
  const window = new Window(allowed);
  for (let first = true; ; first = false) {
    const more = await input.fill(4);
    const magic = more ? u32(input.buf, input.pos) : 0;
    if (magic === frameMagic) {
      input.pos += 4;
      yield* frame(input, window);
    } else if ((magic & 0xfffffff0) >>> 0 === 0x184d2a50) {
      // A frame set aside for whoever wrote it, which holds no content.
      input.pos += 4;
      await input.skip(u32(await input.take(4), 0));
    } else if (first) throw new Fault("corrupt");
    else return;
  }
}

/** The content of every Zstandard frame from the input's place on; afterwards the input stands after the last. */
export function unzstd(input: Input, allowed: number): ByteStream {
  return streamOf(decode(input, allowed));
}
