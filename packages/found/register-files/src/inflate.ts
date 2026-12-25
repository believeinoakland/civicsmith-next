// Deflate unpacked as it passes, whose state can be written down and gone on from, which the runtime's own doesn't
// allow: a file is read in stretches, each in a call of its own, and never again from its start.

/** How far back a copy may reach. */
const WINDOW = 32_768;
/** How much is unpacked at once, and the longest copy, which may run past that. */
const CHUNK = 65_536;
const COPY_MAX = 258;

/** All that is carried between two chunks: the bits read and not used; where in which kind of block the place is, with
 *  the lengths of its codes, one character each; and the bytes that a copy may reach back to. */
export type InflateState = {
  readonly bits: number;
  readonly held: number;
  readonly isLast: boolean;
  readonly block: "head" | "stored" | "codes" | "over";
  readonly left: number;
  readonly lengths: string;
  readonly symbols: number;
  readonly window: Uint8Array;
};

type Table = { readonly bits: number; readonly codes: Uint16Array };

const LENGTH_FROM: number[] = [];
const LENGTH_BITS: number[] = [];
const REACH_FROM: number[] = [];
const REACH_BITS: number[] = [];
for (let code = 0, from = 3; code < 28; code++) {
  const bits = code < 8 ? 0 : (code >> 2) - 1;
  LENGTH_FROM.push(from);
  LENGTH_BITS.push(bits);
  from += 1 << bits;
}
LENGTH_FROM.push(COPY_MAX);
LENGTH_BITS.push(0);
for (let code = 0, from = 1; code < 30; code++) {
  const bits = code < 4 ? 0 : (code >> 1) - 1;
  REACH_FROM.push(from);
  REACH_BITS.push(bits);
  from += 1 << bits;
}
/** The order in which a block gives the lengths of the codes that its own lengths are written in. */
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const FIXED = [
  ...Array<number>(144).fill(8),
  ...Array<number>(112).fill(9),
  ...Array<number>(24).fill(7),
  ...Array<number>(8).fill(8),
  ...Array<number>(32).fill(5),
];
const FIXED_SYMBOLS = 288;

/** The codes of so many lengths, found by as many bits as the longest has: each as its symbol and its length. `null`
 *  where they are no code that a careful reader takes: more than there is room for; or fewer, but for a code of one
 *  symbol. */
function tableOf(lengths: readonly number[]): Table | null {
  const counts = new Uint16Array(16);
  for (const length of lengths) counts[length] = (counts[length] ?? 0) + 1;
  counts[0] = 0;
  let bits = 15;
  while (bits > 0 && counts[bits] === 0) bits--;
  if (bits === 0) return { bits: 0, codes: new Uint16Array(1) };
  const next: number[] = [0];
  let code = 0;
  let room = 1;
  for (let length = 1; length <= 15; length++) {
    code = (code + (counts[length - 1] ?? 0)) << 1;
    next[length] = code;
    room = room * 2 - (counts[length] ?? 0);
    if (room < 0) return null;
  }
  if (room > 0 && !(bits === 1 && counts[1] === 1)) return null;
  const codes = new Uint16Array(1 << bits);
  lengths.forEach((length, symbol) => {
    if (length === 0) return;
    let reversed = 0;
    for (let bit = 0, rest = next[length] ?? 0; bit < length; bit++, rest >>= 1)
      reversed = (reversed << 1) | (rest & 1);
    next[length] = (next[length] ?? 0) + 1;
    for (let at = reversed; at < codes.length; at += 1 << length) codes[at] = (symbol << 4) | length;
  });
  return { bits, codes };
}

/** What unpacking came to: more bytes are needed, a chunk is full, the stream has ended, or it is none. */
export type Inflated = "needs" | "full" | "over" | "damaged";

export class Inflate {
  // The bytes unpacked and not yet given stand after those that a copy may reach back to.
  readonly #out = new Uint8Array(WINDOW + CHUNK + COPY_MAX);
  #from = WINDOW;
  #to = WINDOW;
  #input: Uint8Array = new Uint8Array(0);
  #at = 0;
  #bits = 0;
  #held = 0;
  #isLast = false;
  #block: InflateState["block"] = "head";
  #left = 0;
  #lengths: readonly number[] = [];
  #symbols = 0;
  #words: Table | null = null;
  #reaches: Table | null = null;

  constructor(from: InflateState | null = null) {
    if (from === null) return;
    const { window } = from;
    this.#from = WINDOW - window.length;
    this.#out.set(window, this.#from);
    this.#bits = from.bits;
    this.#held = from.held;
    this.#isLast = from.isLast;
    this.#block = from.block;
    this.#left = from.left;
    if (from.block === "codes")
      this.#code(
        [...from.lengths].map((one) => Number.parseInt(one, 16)),
        from.symbols,
      );
  }

  /** All that is carried, once a chunk was taken and before any more is unpacked. */
  get state(): InflateState {
    return {
      bits: this.#bits,
      held: this.#held,
      isLast: this.#isLast,
      block: this.#block,
      left: this.#left,
      lengths: this.#block === "codes" ? this.#lengths.map((one) => one.toString(16)).join("") : "",
      symbols: this.#symbols,
      window: this.#out.slice(this.#from, WINDOW),
    };
  }

  /** Whether anything was unpacked that is not yet taken. */
  get hasBytes(): boolean {
    return this.#to > WINDOW;
  }

  /** How many of the bytes given are not yet read. */
  get unread(): number {
    return this.#input.length - this.#at;
  }

  /** Gives bytes to unpack, after those it has. */
  give(bytes: Uint8Array): void {
    const left = this.#input.subarray(this.#at);
    if (left.length === 0) this.#input = bytes;
    else {
      this.#input = new Uint8Array(left.length + bytes.length);
      this.#input.set(left);
      this.#input.set(bytes, left.length);
    }
    this.#at = 0;
  }

  /** The bytes given that belong to what follows the stream; before its end, those not yet read. */
  rest(): Uint8Array {
    if (this.#block === "over") {
      this.#at -= this.#held >> 3;
      this.#held = 0;
      this.#bits = 0;
    }
    const rest = this.#input.subarray(this.#at);
    this.#input = new Uint8Array(0);
    this.#at = 0;
    return rest;
  }

  /** Takes what was unpacked. */
  take(): Uint8Array {
    const chunk = this.#out.slice(WINDOW, this.#to);
    const from = Math.max(this.#from, this.#to - WINDOW);
    this.#out.copyWithin(WINDOW - (this.#to - from), from, this.#to);
    this.#from = WINDOW - (this.#to - from);
    this.#to = WINDOW;
    return chunk;
  }

  run(): Inflated {
    for (;;) {
      if (this.#to >= WINDOW + CHUNK) return "full";
      if (this.#block === "over") return "over";
      const came = this.#block === "head" ? this.#head() : this.#block === "stored" ? this.#stored() : this.#coded();
      if (came !== null) return came;
    }
  }

  /** Holds so many bits at least, up to 24, and says whether there were as many. */
  #has(count: number): boolean {
    while (this.#held < count) {
      if (this.#at >= this.#input.length) return false;
      this.#bits |= (this.#input[this.#at++] as number) << this.#held;
      this.#held += 8;
    }
    return true;
  }

  #next(count: number): number {
    const value = this.#bits & ((1 << count) - 1);
    this.#bits >>>= count;
    this.#held -= count;
    return value;
  }

  /** Does something for which bits may lack, and if they do goes back to before it, since it is begun anew once there
   *  are more. */
  #atOnce(what: () => Inflated | null): Inflated | null {
    const [at, bits, held] = [this.#at, this.#bits, this.#held];
    const came = what();
    return came === "needs" ? this.#backTo(at, bits, held) : came;
  }

  #endBlock(): null {
    this.#block = this.#isLast ? "over" : "head";
    return null;
  }

  #code(lengths: readonly number[], symbols: number): Inflated | null {
    this.#words = tableOf(lengths.slice(0, symbols));
    this.#reaches = tableOf(lengths.slice(symbols));
    if (this.#words === null || this.#reaches === null || (lengths[256] ?? 0) === 0) return "damaged";
    this.#lengths = lengths;
    this.#symbols = symbols;
    this.#block = "codes";
    return null;
  }

  #head(): Inflated | null {
    return this.#atOnce(() => {
      if (!this.#has(3)) return "needs";
      const isLast = this.#next(1) === 1;
      const kind = this.#next(2);
      let came: Inflated | null = null;
      if (kind === 0) {
        this.#next(this.#held % 8);
        if (!this.#has(16)) return "needs";
        const length = this.#next(16);
        if (!this.#has(16)) return "needs";
        if ((this.#next(16) ^ length) !== 0xffff) return "damaged";
        this.#left = length;
        this.#block = "stored";
      } else if (kind === 1) came = this.#code(FIXED, FIXED_SYMBOLS);
      else if (kind === 2) came = this.#ownCodes();
      else return "damaged";
      if (came === null) this.#isLast = isLast;
      return came;
    });
  }

  #ownCodes(): Inflated | null {
    if (!this.#has(14)) return "needs";
    const symbols = this.#next(5) + 257;
    const all = symbols + this.#next(5) + 1;
    const given = this.#next(4) + 4;
    if (symbols > 286 || all - symbols > 30) return "damaged";
    const short = Array<number>(19).fill(0);
    for (const one of ORDER.slice(0, given)) {
      if (!this.#has(3)) return "needs";
      short[one] = this.#next(3);
    }
    const table = tableOf(short);
    if (table === null || table.bits === 0) return "damaged";
    const lengths: number[] = [];
    while (lengths.length < all) {
      const one = this.#symbol(table);
      if (typeof one !== "number") return one;
      if (one < 16) {
        lengths.push(one);
        continue;
      }
      const bits = one === 16 ? 2 : one === 17 ? 3 : 7;
      if (!this.#has(bits)) return "needs";
      const times = this.#next(bits) + (one === 18 ? 11 : 3);
      const last = lengths.at(-1);
      if (lengths.length + times > all || (one === 16 && last === undefined)) return "damaged";
      for (let time = 0; time < times; time++) lengths.push(one === 16 ? (last ?? 0) : 0);
    }
    return this.#code(lengths, symbols);
  }

  #stored(): Inflated | null {
    // What the bits hold comes first, in whole bytes.
    while (this.#left > 0 && this.#held > 0) {
      this.#out[this.#to++] = this.#next(8);
      this.#left--;
    }
    const count = Math.min(this.#left, this.#input.length - this.#at, WINDOW + CHUNK - this.#to);
    if (count > 0) {
      this.#out.set(this.#input.subarray(this.#at, this.#at + count), this.#to);
      this.#to += count;
      this.#at += count;
      this.#left -= count;
    }
    if (this.#left === 0) return this.#endBlock();
    return this.#to >= WINDOW + CHUNK ? "full" : "needs";
  }

  /** The next symbol, by as many bits as the longest code has or, near the end, by as many as there are. */
  #symbol(table: Table): number | "needs" | "damaged" {
    this.#has(table.bits);
    const code = table.codes[this.#bits & ((1 << table.bits) - 1)] as number;
    const length = code & 15;
    if (length === 0) return this.#held >= table.bits ? "damaged" : "needs";
    if (length > this.#held) return "needs";
    this.#next(length);
    return code >> 4;
  }

  /** Goes back to where the bits stood, since a symbol and what goes with it are read at once or not at all. */
  #backTo(at: number, bits: number, held: number): "needs" {
    this.#at = at;
    this.#bits = bits;
    this.#held = held;
    return "needs";
  }

  #coded(): Inflated | null {
    const out = this.#out;
    const words = this.#words as Table;
    const reaches = this.#reaches as Table;
    while (this.#to < WINDOW + CHUNK) {
      const at = this.#at;
      const bits = this.#bits;
      const held = this.#held;
      const symbol = this.#symbol(words);
      if (symbol === "damaged") return symbol;
      if (symbol === "needs") return this.#backTo(at, bits, held);
      if (symbol < 256) {
        out[this.#to++] = symbol;
        continue;
      }
      if (symbol === 256) return this.#endBlock();
      const lengthBits = LENGTH_BITS[symbol - 257];
      if (lengthBits === undefined) return "damaged";
      if (!this.#has(lengthBits)) return this.#backTo(at, bits, held);
      const length = (LENGTH_FROM[symbol - 257] as number) + this.#next(lengthBits);
      const reach = this.#symbol(reaches);
      if (reach === "damaged") return reach;
      if (reach === "needs") return this.#backTo(at, bits, held);
      const reachBits = REACH_BITS[reach];
      if (reachBits === undefined) return "damaged";
      if (!this.#has(reachBits)) return this.#backTo(at, bits, held);
      let from = this.#to - (REACH_FROM[reach] as number) - this.#next(reachBits);
      if (from < this.#from) return "damaged";
      for (const end = this.#to + length; this.#to < end; ) out[this.#to++] = out[from++] as number;
    }
    return "full";
  }
}
