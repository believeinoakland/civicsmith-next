// Deflated bytes opened as they arrive, by a decoder that can be put away between two blocks and gone on with in another
// run: the platform's own keeps its state where nothing can read it, and a register's file may take hours. Pure.

/** Where a decoder stands between two blocks: how many bits of the next byte are used already, the last 32 KiB it gave,
 *  and whether the last block has ended. */
export type Opened = { readonly bits: number; readonly window: Uint8Array; readonly ended: boolean };

export class DeflateBroken extends Error {}

const WINDOW = 32_768;
const LENGTH_BASE = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
];
const LENGTH_MORE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const REACH_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
  8193, 12289, 16385, 24577,
];
const REACH_MORE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

/** A table that answers a symbol and its length from the next 15 bits. */
type Codes = { readonly table: Uint16Array; readonly bits: number };

function codesOf(lengths: Uint8Array): Codes {
  let bits = 0;
  const count = new Uint16Array(16);
  for (const length of lengths) {
    if (length > 0) count[length] = (count[length] ?? 0) + 1;
    if (length > bits) bits = length;
  }
  if (bits === 0) return { table: new Uint16Array(1), bits: 0 };
  const next = new Uint16Array(17);
  for (let length = 1; length <= 15; length++) next[length + 1] = ((next[length] ?? 0) + (count[length] ?? 0)) << 1;
  const table = new Uint16Array(1 << bits);
  for (let symbol = 0; symbol < lengths.length; symbol++) {
    const length = lengths[symbol] ?? 0;
    if (length === 0) continue;
    const code = next[length] ?? 0;
    next[length] = code + 1;
    if (code >= 1 << length) throw new DeflateBroken("a code is over its length");
    let turned = 0;
    for (let bit = 0; bit < length; bit++) if (code & (1 << bit)) turned |= 1 << (length - 1 - bit);
    for (let at = turned; at < table.length; at += 1 << length) table[at] = (symbol << 4) | length;
  }
  return { table, bits };
}

const FIXED = (() => {
  const lengths = new Uint8Array(288);
  lengths.fill(8, 0, 144);
  lengths.fill(9, 144, 256);
  lengths.fill(7, 256, 280);
  lengths.fill(8, 280, 288);
  return { literals: codesOf(lengths), reaches: codesOf(new Uint8Array(30).fill(5)) };
})();

/** The bytes given do not hold the whole of the next block. */
const SHORT = Symbol("short");

/** Opens deflated bytes block by block. Nothing is given of a block that has not come whole, so that whatever is given
 *  ends where the decoder can be put away. */
export class Inflater {
  /** What was given, the window before it. */
  #out: Uint8Array;
  #from: number;
  #at: number;
  #in: Uint8Array;
  #bit: number;
  #ended: boolean;

  constructor(opened: Opened | null = null) {
    const window = opened?.window ?? new Uint8Array(0);
    this.#out = new Uint8Array(1 << 18);
    this.#out.set(window);
    this.#from = window.length;
    this.#at = window.length;
    this.#in = new Uint8Array(0);
    this.#bit = opened?.bits ?? 0;
    this.#ended = opened?.ended ?? false;
  }

  get ended(): boolean {
    return this.#ended;
  }

  /** The bytes that wait for the rest of their block; the source is asked again from the first of them. */
  get waiting(): Uint8Array {
    return this.#in;
  }

  get opened(): Opened {
    return { bits: this.#bit, window: this.#out.slice(Math.max(0, this.#at - WINDOW), this.#at), ended: this.#ended };
  }

  /** Takes the next bytes, and gives what every whole block among them opens to, a piece for each few blocks. */
  *read(bytes: Uint8Array): Generator<Uint8Array> {
    const all = new Uint8Array(this.#in.length + bytes.length);
    all.set(this.#in);
    all.set(bytes, this.#in.length);
    this.#in = all;
    while (!this.#ended) {
      const bit = this.#bit;
      const at = this.#at;
      try {
        this.#block();
      } catch (thrown) {
        if (thrown !== SHORT) throw thrown;
        this.#bit = bit;
        this.#at = at;
        break;
      }
      this.#drop();
      if (this.#at - this.#from >= 1 << 20) yield this.#give();
    }
    if (this.#at > this.#from) yield this.#give();
  }

  #drop(): void {
    const whole = this.#bit >>> 3;
    // Kept as it is while little of it is used, since taking the front off copies nothing but the view.
    this.#in = this.#in.subarray(whole);
    this.#bit &= 7;
  }

  #give(): Uint8Array {
    const given = this.#out.slice(this.#from, this.#at);
    const keep = Math.min(WINDOW, this.#at);
    this.#out.copyWithin(0, this.#at - keep, this.#at);
    this.#at = keep;
    this.#from = keep;
    return given;
  }

  #room(more: number): void {
    if (this.#at + more <= this.#out.length) return;
    const wider = new Uint8Array(Math.max(this.#out.length * 2, this.#at + more));
    wider.set(this.#out.subarray(0, this.#at));
    this.#out = wider;
  }

  #take(count: number): number {
    if (count === 0) return 0;
    const end = this.#bit + count;
    if (end > this.#in.length * 8) throw SHORT;
    let value = 0;
    const first = this.#bit >>> 3;
    for (let byte = (end - 1) >>> 3; byte >= first; byte--) value = value * 256 + (this.#in[byte] ?? 0);
    const shifted = Math.floor(value / 2 ** (this.#bit & 7));
    this.#bit = end;
    return shifted % 2 ** count;
  }

  #block(): void {
    const isLast = this.#take(1) === 1;
    const kind = this.#take(2);
    if (kind === 0) this.#stored();
    else if (kind === 1) this.#coded(FIXED.literals, FIXED.reaches);
    else if (kind === 2) {
      const { literals, reaches } = this.#tables();
      this.#coded(literals, reaches);
    } else throw new DeflateBroken("a block of no kind");
    this.#ended = isLast;
  }

  #stored(): void {
    this.#bit = (this.#bit + 7) & ~7;
    const length = this.#take(16);
    if ((this.#take(16) ^ 0xffff) !== length) throw new DeflateBroken("a stored block's length is not its own");
    const from = this.#bit >>> 3;
    if (from + length > this.#in.length) throw SHORT;
    this.#room(length);
    this.#out.set(this.#in.subarray(from, from + length), this.#at);
    this.#at += length;
    this.#bit += length * 8;
  }

  #symbol({ table, bits }: Codes): number {
    const at = this.#bit >>> 3;
    const input = this.#in;
    const next = ((input[at] ?? 0) | ((input[at + 1] ?? 0) << 8) | ((input[at + 2] ?? 0) << 16)) >>> (this.#bit & 7);
    const found = table[next & ((1 << bits) - 1)] ?? 0;
    const length = found & 15;
    if (length === 0 || this.#bit + length > input.length * 8) {
      // Fewer bits than the longest code may be left at the end of what came.
      if (this.#bit + bits > input.length * 8) throw SHORT;
      throw new DeflateBroken("a code that stands for nothing");
    }
    this.#bit += length;
    return found >>> 4;
  }

  #tables(): { readonly literals: Codes; readonly reaches: Codes } {
    const literals = this.#take(5) + 257;
    const reaches = this.#take(5) + 1;
    const count = this.#take(4) + 4;
    const lengths = new Uint8Array(19);
    for (let n = 0; n < count; n++) lengths[ORDER[n] ?? 0] = this.#take(3);
    const codes = codesOf(lengths);
    const all = new Uint8Array(literals + reaches);
    for (let n = 0; n < all.length; ) {
      const symbol = this.#symbol(codes);
      if (symbol < 16) {
        all[n++] = symbol;
        continue;
      }
      const value = symbol === 16 ? (all[n - 1] ?? 0) : 0;
      const times = symbol === 16 ? this.#take(2) + 3 : symbol === 17 ? this.#take(3) + 3 : this.#take(7) + 11;
      if (n + times > all.length) throw new DeflateBroken("more lengths than codes");
      all.fill(value, n, n + times);
      n += times;
    }
    return { literals: codesOf(all.subarray(0, literals)), reaches: codesOf(all.subarray(literals)) };
  }

  #coded(literals: Codes, reaches: Codes): void {
    for (;;) {
      const symbol = this.#symbol(literals);
      if (symbol < 256) {
        if (this.#at >= this.#out.length) this.#room(1);
        this.#out[this.#at++] = symbol;
        continue;
      }
      if (symbol === 256) return;
      const of = symbol - 257;
      const length = (LENGTH_BASE[of] ?? 0) + this.#take(LENGTH_MORE[of] ?? 0);
      const far = this.#symbol(reaches);
      const reach = (REACH_BASE[far] ?? 0) + this.#take(REACH_MORE[far] ?? 0);
      if (length < 3 || reach === 0 || reach > this.#at) throw new DeflateBroken("a reach past what was given");
      this.#room(length);
      const out = this.#out;
      for (let at = this.#at, end = at + length; at < end; at++) out[at] = out[at - reach] ?? 0;
      this.#at += length;
    }
  }
}
