// Where a PNG's data ends: the deflated stream gone through for its length and for how much it says, none of which is
// kept, since bytes may stand after its end, or after the last row in it, that no picture shows.

const EXTRA_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const LENGTHS: number[] = [];
const LENGTH_BITS: number[] = [];
for (let i = 0, base = 3; i < 28; i++) {
  const bits = i < 8 ? 0 : (i >> 2) - 1;
  LENGTHS.push(base);
  LENGTH_BITS.push(bits);
  base += 1 << bits;
}
LENGTHS.push(258);
LENGTH_BITS.push(0);

/** The most bits of a code that are told by one look. */
const QUICK = 9;

/** A code: what each first bits of one say, its length and its symbol; and for the longer ones how many have each length,
 *  and the symbols in order. */
interface Code {
  readonly quick: Uint16Array;
  readonly count: Uint16Array;
  readonly symbols: Uint16Array;
}

function codeOf(lengths: Uint8Array): Code | null {
  const count = new Uint16Array(16);
  for (const n of lengths) count[n]!++;
  count[0] = 0;
  const [at, first] = [new Uint16Array(17), new Uint32Array(17)];
  let left = 1;
  for (let n = 1; n < 16; n++) {
    left = 2 * left - count[n]!;
    if (left < 0) return null;
    at[n + 1] = at[n]! + count[n]!;
    first[n + 1] = (first[n]! + count[n]!) << 1;
  }
  const symbols = new Uint16Array(lengths.length);
  const quick = new Uint16Array(1 << QUICK);
  lengths.forEach((n, symbol) => {
    if (n === 0) return;
    symbols[at[n]!++] = symbol;
    let code = first[n]!++;
    if (n > QUICK) return;
    let turned = 0;
    for (let i = 0; i < n; i++, code >>= 1) turned = (turned << 1) | (code & 1);
    for (let i = turned; i < quick.length; i += 1 << n) quick[i] = (symbol << 4) | n;
  });
  return { quick, count, symbols };
}

const FIXED = [
  codeOf(Uint8Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)))!,
  codeOf(new Uint8Array(30).fill(5))!,
] as const;

/** Raised where the stream goes on past its bytes. */
class Short extends Error {}

/** How many bytes of `parts`, one after another, a zlib stream takes, its checksum among them, and how many it says; what
 *  it takes is `null` where it goes on past them. `null` where it is none, or once it says more than `most`. */
export function zlibExtent(parts: readonly Uint8Array[], most: number): { taken: number | null; says: number } | null {
  let [part, at, read, held, bits, says] = [0, 0, 0, 0, 0, 0];
  const need = (n: number): void => {
    while (bits < n) {
      while (part < parts.length && at === parts[part]!.length) [part, at] = [part + 1, 0];
      if (part === parts.length) throw new Short();
      held |= parts[part]![at++]! << bits;
      bits += 8;
      read++;
    }
  };
  const take = (n: number): number => {
    need(n);
    const v = held & ((1 << n) - 1);
    held >>>= n;
    bits -= n;
    return v;
  };
  const symbol = ({ quick, count, symbols }: Code): number => {
    // The last code of a stream may be shorter than a look.
    try {
      need(QUICK);
    } catch (e) {
      if (!(e instanceof Short)) throw e;
    }
    const seen = quick[held & ((1 << QUICK) - 1)]!;
    if (seen > 0) {
      take(seen & 15);
      return seen >> 4;
    }
    let [code, first, index] = [0, 0, 0];
    for (let n = 1; n < 16; n++) {
      code |= take(1);
      const c = count[n]!;
      if (code - c < first) return symbols[index + (code - first)]!;
      index += c;
      first = (first + c) << 1;
      code <<= 1;
    }
    return -1;
  };
  try {
    const head = take(16);
    if ((head & 15) !== 8 || (((head & 255) << 8) | (head >> 8)) % 31 !== 0 || (head & 0x2000) !== 0) return null;
    for (let last = 0; last === 0; ) {
      last = take(1);
      const kind = take(2);
      if (kind === 3) return null;
      if (kind === 0) {
        take(bits & 7);
        const size = take(16);
        if ((size ^ take(16)) !== 0xffff) return null;
        says += size;
        for (let i = 0; i < size; i++) take(8);
      } else {
        let [letters, distances]: readonly (Code | null)[] = FIXED;
        if (kind === 2) {
          const [nl, nd, nc] = [take(5) + 257, take(5) + 1, take(4) + 4];
          const own = new Uint8Array(19);
          for (let i = 0; i < nc; i++) own[EXTRA_ORDER[i]!] = take(3);
          const code = codeOf(own);
          if (code === null) return null;
          const lengths = new Uint8Array(nl + nd);
          for (let i = 0; i < nl + nd; ) {
            const s = symbol(code);
            if (s < 0 || (s === 16 && i === 0)) return null;
            if (s < 16) {
              lengths[i++] = s;
              continue;
            }
            const n = s === 16 ? 3 + take(2) : s === 17 ? 3 + take(3) : 11 + take(7);
            if (i + n > nl + nd) return null;
            lengths.fill(s === 16 ? lengths[i - 1]! : 0, i, i + n);
            i += n;
          }
          letters = codeOf(lengths.subarray(0, nl));
          distances = codeOf(lengths.subarray(nl));
        }
        if (!letters || !distances) return null;
        for (;;) {
          const s = symbol(letters);
          if (s < 0 || s > 285) return null;
          if (s === 256) break;
          if (s < 256) says++;
          else {
            says += LENGTHS[s - 257]! + take(LENGTH_BITS[s - 257]!);
            const d = symbol(distances);
            if (d < 0 || d > 29) return null;
            take(d < 4 ? 0 : (d >> 1) - 1);
          }
          if (says > most) return null;
        }
      }
      if (says > most) return null;
    }
    // What was looked at of the bytes after the stream is not of it.
    return { taken: read - (bits >> 3) + 4, says };
  } catch (e) {
    if (e instanceof Short) return { taken: null, says };
    throw e;
  }
}
