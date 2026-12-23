// The index of one kept file, itself a file: where each row stands and its days and amounts, the same in the order of
// either, what each row is known by, and the words it can be found by. A register's rows live in such files and not in
// the team's store, which one election cycle of federal filings alone would fill: 72 million rows at some 160 bytes of
// index each. A search or a reading takes only the stretches it needs. Pure, but for the reader it is given.
//
// canon:16nq46 — File bytes and bulk tables are held in R2, beside the scopes

import { dayNumber } from "./cells.ts";
import type { RowRead } from "./filter.ts";
import { decoderOf } from "./text.ts";

/** One row as the index holds it: its number in the file, from 0; where its record stands there; and its earliest and
 *  latest day and least and largest amount, `null` where none reads. */
export type RowAt = {
  readonly n: number;
  readonly offset: number;
  readonly length: number;
  readonly days: readonly [min: number, max: number] | null;
  readonly amounts: readonly [min: number, max: number] | null;
};
const ROW_BYTES = 36;
export const KNOWN_BYTES = 28;
/** How many bytes a digest a row is known by has. */
export const DIGEST_BYTES = 16;

/** Where the parts of an index stand: how many rows; the offset of each list, `null` for an order no column gives; and
 *  the first row known by each first byte. `first` is the latest day and the largest amount of any row. */
export type IndexParts = {
  readonly rows: number;
  readonly byDay: number | null;
  readonly byAmount: number | null;
  readonly known: number;
  readonly fence: readonly number[];
  /** The words, each with its row: where the list stands, how long it is, and where the first word of each of its
   *  stretches is kept. */
  readonly words: { readonly at: number; readonly count: number; readonly fence: number };
  /** The places, which are asked by how they begin, so that their own letters are kept. */
  readonly places: readonly [offset: number, length: number];
  readonly first: { readonly day: number | null; readonly amount: number | null };
};

export type Order = "latest" | "largest" | "as_filed";

// ---- words ----

/** What a row can be found by, as text. Only a number of it is kept, so a search looks again at each row it is led to. */
export const term = {
  name: (word: string) => `n:${word}`,
  organization: (word: string) => `o:${word}`,
  number: (is: string, space: string | null, value: string) => `i:${is}:${space ?? "*"}:${value}`,
  kind: (kind: string) => `k:${kind}`,
  /** Rows whose amount or day cannot be read, or stands blank. */
  unread: (field: "amount" | "days") => `u:${field}`,
};

function termsOf(row: RowRead): ReadonlySet<string> {
  const found = new Set<string>();
  for (const name of row.names) for (const word of name) found.add(term.name(word));
  for (const name of row.organizations) for (const word of name) found.add(term.organization(word));
  for (const { is, space, value } of row.numbers) {
    found.add(term.number(is, null, value));
    if (space !== null) found.add(term.number(is, space, value));
  }
  for (const kind of row.kinds) found.add(term.kind(kind));
  if (row.amounts.length === 0 || row.amounts.includes(null)) found.add(term.unread("amount"));
  if (row.days.length === 0 || row.days.includes(null)) found.add(term.unread("days"));
  return found;
}

/** A word as a number of 32 bits. */
function wordNumber(word: string): number {
  let hash = 0x811c9dc5;
  for (let at = 0; at < word.length; at++) hash = Math.imul(hash ^ word.charCodeAt(at), 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  return (hash ^ (hash >>> 13)) >>> 0;
}
/** A word and a row are one number: the word's above, the row's below, so that a list of them in order is a list of the
 *  rows of each word. */
const ROWS = 2 ** 21;
/** How many of those stand between two whose words are kept apart. */
const STRETCH = 512;

// ---- making one ----

const UTF8 = new (
  globalThis as unknown as { readonly TextEncoder: new () => { encode(text: string): Uint8Array } }
).TextEncoder();
export const utf8 = (text: string): Uint8Array => UTF8.encode(text);

/** Numbers held as they are, and not each as an object, so that the rows of a file fit a Worker's memory. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
class Numbers {
  #held = new Float64Array(8_192);
  #count = 0;
  push(...values: readonly number[]): void {
    if (this.#count + values.length > this.#held.length) {
      const wider = new Float64Array(this.#held.length * 2);
      wider.set(this.#held);
      this.#held = wider;
    }
    this.#held.set(values, this.#count);
    this.#count += values.length;
  }
  get all(): Float64Array {
    return this.#held.subarray(0, this.#count);
  }
}

/** How many numbers a row is held as: where its record stands and how long it is, its days and its amounts. */
const FACTS = 6;
const NONE = Number.NEGATIVE_INFINITY;

export class IndexMaker {
  readonly #facts = new Numbers();
  readonly #words = new Numbers();
  readonly #places = new Map<string, number[]>();
  /** Sixteen bytes a row is known by, then eight of its cells' digest, for each row in turn. */
  #known = new Uint8Array(1 << 18);
  readonly #removed = new Set<number>();
  #count = 0;

  /** Adds the next row, `known` its two digests one after the other; `null` for one that was removed, which is held
   *  by its place alone. */
  add(offset: number, length: number, given: { readonly read: RowRead; readonly known: Uint8Array } | null): void {
    const n = this.#count++;
    const days = (given?.read.days ?? []).filter((day) => day !== null).map(dayNumber);
    const amounts = (given?.read.amounts ?? []).filter((one) => one !== null).map(Number);
    const ends = (values: readonly number[]) =>
      values.length === 0 ? [NONE, NONE] : [Math.min(...values), Math.max(...values)];
    this.#facts.push(offset, length, ...ends(days), ...ends(amounts));
    if ((n + 1) * 24 > this.#known.length) {
      const wider = new Uint8Array(this.#known.length * 2);
      wider.set(this.#known);
      this.#known = wider;
    }
    if (given === null) {
      this.#removed.add(n);
      return;
    }
    this.#known.set(given.known, n * 24);
    for (const word of termsOf(given.read)) this.#words.push(wordNumber(word) * ROWS + n);
    for (const place of new Set(given.read.places)) {
      const rows = this.#places.get(place);
      if (rows === undefined) this.#places.set(place, [n]);
      else rows.push(n);
    }
  }

  /** The index's file, in the pieces that make it up one after another. */
  make(): { readonly pieces: readonly Uint8Array[]; readonly known: Uint8Array; readonly parts: IndexParts } {
    const facts = this.#facts.all;
    const all = Uint32Array.from({ length: this.#count }, (_, n) => n);
    const held = all.filter((n) => !this.#removed.has(n));
    const fact = (n: number, which: number): number => facts[n * FACTS + which] ?? NONE;
    const by = (which: number): Uint32Array | null =>
      held.some((n) => fact(n, which) !== NONE)
        ? held.slice().sort((a, b) => (fact(a, which) === fact(b, which) ? a - b : fact(b, which) - fact(a, which)))
        : null;
    const chunks: Uint8Array[] = [];
    let size = 0;
    const put = (bytes: Uint8Array): number => {
      const at = size;
      chunks.push(bytes);
      size += bytes.length;
      return at;
    };
    put(rowsWritten(all, fact));
    const [byDay, byAmount] = [by(3), by(5)];
    const day = byDay === null ? null : put(rowsWritten(byDay, fact));
    const amount = byAmount === null ? null : put(rowsWritten(byAmount, fact));
    const { known, fence } = this.#knownWritten(held);
    const words = this.#words.all.slice().sort();
    const list = new Uint8Array(words.length * 8);
    const of = new DataView(list.buffer);
    const firsts = new Uint8Array(Math.ceil(words.length / STRETCH) * 4);
    const first = new DataView(firsts.buffer);
    for (let i = 0; i < words.length; i++) {
      const word = words[i] ?? 0;
      of.setFloat64(i * 8, word);
      if (i % STRETCH === 0) first.setUint32((i / STRETCH) * 4, Math.floor(word / ROWS));
    }
    const places = utf8(JSON.stringify([...this.#places].sort(([a], [b]) => (a < b ? -1 : 1))));
    const largest = (order: Uint32Array | null, which: number): number | null =>
      order === null ? null : fact(order[0] ?? 0, which);
    return {
      parts: {
        rows: this.#count,
        byDay: day,
        byAmount: amount,
        known: put(known),
        fence,
        words: { at: put(list), count: words.length, fence: put(firsts) },
        places: [put(places), places.length],
        first: { day: largest(byDay, 3), amount: largest(byAmount, 5) },
      },
      pieces: chunks,
      known,
    };
  }

  /** What each row is known by, in order, with the row, and where each first byte begins. */
  #knownWritten(held: Uint32Array): { readonly known: Uint8Array; readonly fence: readonly number[] } {
    const digest = (n: number) => this.#known.subarray(n * 24, n * 24 + 24);
    const order = held.slice().sort((a, b) => compareBytes(digest(a), digest(b)) || a - b);
    const known = new Uint8Array(order.length * KNOWN_BYTES);
    const of = new DataView(known.buffer);
    const fence: number[] = [];
    for (const [i, n] of order.entries()) {
      known.set(digest(n), i * KNOWN_BYTES);
      of.setUint32(i * KNOWN_BYTES + 24, n);
      while (fence.length <= (known[i * KNOWN_BYTES] ?? 0)) fence.push(i);
    }
    while (fence.length <= 256) fence.push(order.length);
    return { known, fence };
  }
}

export function joined(chunks: readonly Uint8Array[], size = chunks.reduce((sum, { length }) => sum + length, 0)) {
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.length;
  }
  return all;
}

export function compareBytes(
  one: Uint8Array | null | undefined,
  other: Uint8Array | null | undefined,
  most = DIGEST_BYTES,
) {
  for (let at = 0; at < most; at++) {
    const apart = (one?.[at] ?? 0) - (other?.[at] ?? 0);
    if (apart !== 0) return apart;
  }
  return 0;
}

function rowsWritten(order: Uint32Array, fact: (n: number, which: number) => number): Uint8Array {
  const bytes = new Uint8Array(order.length * ROW_BYTES);
  const of = new DataView(bytes.buffer);
  for (const [i, n] of order.entries()) {
    const at = i * ROW_BYTES;
    const figure = (which: number): number => (fact(n, which) === NONE ? Number.NaN : fact(n, which));
    of.setUint32(at, n);
    of.setUint32(at + 4, fact(n, 0));
    of.setUint32(at + 8, fact(n, 1));
    of.setUint32(at + 12, Math.max(0, fact(n, 2)));
    of.setUint32(at + 16, Math.max(0, fact(n, 3)));
    of.setFloat64(at + 20, figure(4));
    of.setFloat64(at + 28, figure(5));
  }
  return bytes;
}

function rowsRead(bytes: Uint8Array): readonly RowAt[] {
  const of = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return Array.from({ length: Math.floor(bytes.length / ROW_BYTES) }, (_, i) => {
    const at = i * ROW_BYTES;
    const day = of.getUint32(at + 16);
    const amount = of.getFloat64(at + 28);
    return {
      n: of.getUint32(at),
      offset: of.getUint32(at + 4),
      length: of.getUint32(at + 8),
      days: day === 0 ? null : [of.getUint32(at + 12), day],
      amounts: Number.isNaN(amount) ? null : [of.getFloat64(at + 20), amount],
    };
  });
}

// ---- reading one ----

/** Reads a stretch of an index's file. */
export type ReadIndex = (offset: number, length: number) => Promise<Uint8Array>;

export class IndexReader {
  readonly parts: IndexParts;
  readonly #read: ReadIndex;
  #firsts: DataView | null = null;

  constructor(parts: IndexParts, read: ReadIndex) {
    this.parts = parts;
    this.#read = read;
  }

  /** The rows of those numbers, in the order given. */
  async rows(numbers: readonly number[]): Promise<readonly RowAt[]> {
    const wanted = [...new Set(numbers)].sort((a, b) => a - b);
    const found = new Map<number, RowAt>();
    // Rows near one another are read in one stretch.
    for (let i = 0; i < wanted.length; ) {
      const first = wanted[i] ?? 0;
      let last = first;
      let next = i + 1;
      while (next < wanted.length && (wanted[next] ?? 0) - last < 200 && (wanted[next] ?? 0) - first < 20_000)
        last = wanted[next++] ?? last;
      const bytes = await this.#read(first * ROW_BYTES, (last - first + 1) * ROW_BYTES);
      for (const row of rowsRead(bytes)) found.set(row.n, row);
      i = next;
    }
    return numbers.flatMap((n) => found.get(n) ?? []);
  }

  /** Where an order's list stands, or `null` where no column gives one. */
  #orderAt(order: Order): number | null {
    return order === "as_filed" ? 0 : order === "latest" ? this.parts.byDay : this.parts.byAmount;
  }

  /** So many rows of an order from a place in it on. An order no column gives is that of the file. */
  async ordered(order: Order, from: number, count: number): Promise<readonly RowAt[]> {
    const most = Math.min(count, this.parts.rows - from);
    if (most <= 0) return [];
    const at = this.#orderAt(order) ?? 0;
    // A list by day or amount leaves out the rows removed, so its end may come sooner.
    const end = at === 0 ? this.parts.rows : (this.parts.fence[256] ?? 0);
    const length = Math.min(most, end - from);
    return length <= 0 ? [] : rowsRead(await this.#read(at + from * ROW_BYTES, length * ROW_BYTES));
  }

  /** The numbers of the rows a word stands in, in order, and at times of a few it does not. */
  async withTerm(word: string): Promise<readonly number[]> {
    const { at, count, fence } = this.parts.words;
    if (count === 0) return [];
    if (this.#firsts === null) {
      const bytes = await this.#read(fence, Math.ceil(count / STRETCH) * 4);
      this.#firsts = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    }
    const firsts = this.#firsts;
    const wanted = wordNumber(word);
    const stretches = firsts.byteLength / 4;
    // The word may begin in the stretch before the first that begins with it or past it.
    const past = (isPast: (first: number) => boolean): number => {
      let low = 0;
      let high = stretches;
      while (low < high) {
        const middle = (low + high) >> 1;
        if (isPast(firsts.getUint32(middle * 4))) high = middle;
        else low = middle + 1;
      }
      return low;
    };
    const from = Math.max(0, past((first) => first >= wanted) - 1) * STRETCH;
    const to = Math.min(count, past((first) => first > wanted) * STRETCH);
    if (to <= from) return [];
    const bytes = await this.#read(at + from * 8, (to - from) * 8);
    const of = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const found: number[] = [];
    for (let i = 0; i < to - from; i++) {
      const both = of.getFloat64(i * 8);
      if (Math.floor(both / ROWS) === wanted) found.push(both % ROWS);
    }
    return found;
  }

  /** The numbers of the rows that hold a place beginning so. */
  async withPlace(prefix: string): Promise<ReadonlySet<number>> {
    const [at, length] = this.parts.places;
    const places = JSON.parse(decoderOf().decode(await this.#read(at, length))) as [string, number[]][];
    return new Set(places.filter(([place]) => place.startsWith(prefix)).flatMap(([, rows]) => rows));
  }

  /** What rows are known by, of those whose digest begins with a byte from one to another, both included. */
  async known(from: number, to: number): Promise<Uint8Array> {
    const first = this.parts.fence[from] ?? 0;
    const end = this.parts.fence[to + 1] ?? first;
    return end === first
      ? new Uint8Array(0)
      : await this.#read(this.parts.known + first * KNOWN_BYTES, (end - first) * KNOWN_BYTES);
  }
}
