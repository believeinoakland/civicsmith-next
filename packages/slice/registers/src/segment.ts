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
  readonly terms: number;
  readonly blocks: readonly [offset: number, length: number];
  readonly posts: number;
  readonly first: { readonly day: number | null; readonly amount: number | null };
};

export type Order = "latest" | "largest" | "as_filed";

// ---- words ----

export const term = {
  name: (word: string) => `n:${word}`,
  organization: (word: string) => `o:${word}`,
  number: (is: string, space: string | null, value: string) => `i:${is}:${space ?? ""}:${value}`,
  kind: (kind: string) => `k:${kind}`,
  place: (place: string) => `p:${place}`,
  /** Rows whose amount or day cannot be read, or stands blank. */
  unread: (field: "amount" | "days") => `u:${field}`,
};

function termsOf(row: RowRead): ReadonlySet<string> {
  const found = new Set<string>();
  for (const name of row.names) for (const word of name) found.add(term.name(word));
  for (const name of row.organizations) for (const word of name) found.add(term.organization(word));
  for (const { is, space, value } of row.numbers) {
    found.add(term.number(is, space, value));
    found.add(term.number(is, "*", value));
  }
  for (const kind of row.kinds) found.add(term.kind(kind));
  for (const place of row.places) found.add(term.place(place));
  if (row.amounts.length === 0 || row.amounts.includes(null)) found.add(term.unread("amount"));
  if (row.days.length === 0 || row.days.includes(null)) found.add(term.unread("days"));
  return found;
}

// ---- making one ----

const UTF8 = new (
  globalThis as unknown as { readonly TextEncoder: new () => { encode(text: string): Uint8Array } }
).TextEncoder();
export const utf8 = (text: string): Uint8Array => UTF8.encode(text);

/** A list of numbers that grows without holding each as an object. */
class Numbers {
  #held = new Uint32Array(4096);
  #count = 0;
  push(value: number): void {
    if (this.#count === this.#held.length) {
      const wider = new Uint32Array(this.#held.length * 2);
      wider.set(this.#held);
      this.#held = wider;
    }
    this.#held[this.#count++] = value;
  }
  get all(): Uint32Array {
    return this.#held.subarray(0, this.#count);
  }
}

const BLOCK = 4096;

export class IndexMaker {
  readonly #rows: RowAt[] = [];
  /** Sixteen bytes a row is known by, then eight of its cells' digest, for each row in turn; none for a row removed. */
  readonly #known: (Uint8Array | null)[] = [];
  readonly #ids = new Map<string, number>();
  readonly #terms = new Numbers();
  readonly #posts = new Numbers();

  /** Adds the next row, `known` its two digests one after the other; `null` for one that was removed, which is held
   *  by its place alone. */
  add(offset: number, length: number, given: { readonly read: RowRead; readonly known: Uint8Array } | null): void {
    const n = this.#rows.length;
    const days = (given?.read.days ?? []).filter((day) => day !== null).map(dayNumber);
    const amounts = (given?.read.amounts ?? []).filter((one) => one !== null).map(Number);
    this.#rows.push({
      n,
      offset,
      length,
      days: days.length === 0 ? null : [Math.min(...days), Math.max(...days)],
      amounts: amounts.length === 0 ? null : [Math.min(...amounts), Math.max(...amounts)],
    });
    this.#known.push(given?.known ?? null);
    if (given === null) return;
    for (const word of termsOf(given.read)) {
      let id = this.#ids.get(word);
      if (id === undefined) {
        id = this.#ids.size;
        this.#ids.set(word, id);
      }
      this.#terms.push(id);
      this.#posts.push(n);
    }
  }

  make(): { readonly bytes: Uint8Array; readonly parts: IndexParts } {
    const held = this.#rows.filter((_, n) => this.#known[n] !== null);
    const byDay = held.some(({ days }) => days !== null)
      ? [...held].sort((a, b) => (b.days?.[1] ?? 0) - (a.days?.[1] ?? 0) || a.n - b.n)
      : null;
    const largest = ({ amounts }: RowAt) => amounts?.[1] ?? Number.NEGATIVE_INFINITY;
    const byAmount = held.some(({ amounts }) => amounts !== null)
      ? [...held].sort((a, b) => (largest(b) === largest(a) ? 0 : largest(b) - largest(a)) || a.n - b.n)
      : null;

    const chunks: Uint8Array[] = [];
    let size = 0;
    const put = (bytes: Uint8Array): number => {
      const at = size;
      chunks.push(bytes);
      size += bytes.length;
      return at;
    };
    put(rowsWritten(this.#rows));
    const day = byDay === null ? null : put(rowsWritten(byDay));
    const amount = byAmount === null ? null : put(rowsWritten(byAmount));

    const order = held.map(({ n }) => n).sort((a, b) => compareBytes(this.#known[a], this.#known[b]) || a - b);
    const known = new Uint8Array(order.length * KNOWN_BYTES);
    const of = new DataView(known.buffer);
    const fence: number[] = [];
    for (const [i, n] of order.entries()) {
      const digests = this.#known[n] as Uint8Array;
      known.set(digests, i * KNOWN_BYTES);
      of.setUint32(i * KNOWN_BYTES + 24, n);
      while (fence.length <= (digests[0] ?? 0)) fence.push(i);
    }
    while (fence.length <= 256) fence.push(order.length);

    const { terms, posts, blocks } = this.#words();
    return {
      parts: {
        rows: this.#rows.length,
        byDay: day,
        byAmount: amount,
        known: put(known),
        fence,
        terms: put(terms),
        blocks: [put(blocks), blocks.length],
        posts: put(posts),
        first: { day: byDay?.[0]?.days?.[1] ?? null, amount: byAmount?.[0]?.amounts?.[1] ?? null },
      },
      bytes: joined(chunks, size),
    };
  }

  /** The words in order, a line for each with where its rows stand and how many; the first word of each block of lines;
   *  and the rows of every word. */
  #words(): { readonly terms: Uint8Array; readonly blocks: Uint8Array; readonly posts: Uint8Array } {
    const words = [...this.#ids.keys()].sort((a, b) => (a < b ? -1 : 1));
    const counts = new Uint32Array(this.#ids.size);
    const terms = this.#terms.all;
    for (const id of terms) counts[id] = (counts[id] ?? 0) + 1;
    const next = new Uint32Array(this.#ids.size);
    let at = 0;
    const lines: Uint8Array[] = [];
    const blocks: [string, number][] = [];
    let size = 0;
    let begun = -BLOCK;
    for (const word of words) {
      const id = this.#ids.get(word) ?? 0;
      next[id] = at;
      const line = utf8(`${JSON.stringify([word, at, counts[id]])}\n`);
      if (size - begun >= BLOCK) {
        blocks.push([word, size]);
        begun = size;
      }
      lines.push(line);
      size += line.length;
      at += counts[id] ?? 0;
    }
    const posts = new Uint8Array(terms.length * 4);
    const of = new DataView(posts.buffer);
    const rows = this.#posts.all;
    for (let i = 0; i < terms.length; i++) {
      const id = terms[i] ?? 0;
      of.setUint32((next[id] ?? 0) * 4, rows[i] ?? 0);
      next[id] = (next[id] ?? 0) + 1;
    }
    return { terms: joined(lines, size), blocks: utf8(JSON.stringify([...blocks, ["", size]])), posts };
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

function rowsWritten(rows: readonly RowAt[]): Uint8Array {
  const bytes = new Uint8Array(rows.length * ROW_BYTES);
  const of = new DataView(bytes.buffer);
  for (const [i, { n, offset, length, days, amounts }] of rows.entries()) {
    const at = i * ROW_BYTES;
    of.setUint32(at, n);
    of.setUint32(at + 4, offset);
    of.setUint32(at + 8, length);
    of.setUint32(at + 12, days?.[0] ?? 0);
    of.setUint32(at + 16, days?.[1] ?? 0);
    of.setFloat64(at + 20, amounts?.[0] ?? Number.NaN);
    of.setFloat64(at + 28, amounts?.[1] ?? Number.NaN);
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
  #blocks: readonly (readonly [string, number])[] | null = null;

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

  async #lines(isIn: (word: string) => boolean, from: string): Promise<readonly [string, number, number][]> {
    const [at, length] = this.parts.blocks;
    this.#blocks ??= JSON.parse(decoderOf().decode(await this.#read(at, length))) as [string, number][];
    const blocks = this.#blocks;
    let block = 0;
    while (block + 2 < blocks.length && (blocks[block + 1]?.[0] ?? "") <= from) block += 1;
    const found: [string, number, number][] = [];
    for (; block + 1 < blocks.length; block++) {
      const begins = blocks[block]?.[1] ?? 0;
      const text = decoderOf().decode(
        await this.#read(this.parts.terms + begins, (blocks[block + 1]?.[1] ?? 0) - begins),
      );
      const lines = text
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line) as [string, number, number]);
      found.push(...lines.filter(([word]) => isIn(word)));
      const [last] = lines.at(-1) ?? [""];
      if (last > from && !isIn(last)) break;
    }
    return found;
  }

  async #posts(at: number, count: number): Promise<Uint32Array> {
    const bytes = await this.#read(this.parts.posts + at * 4, count * 4);
    const of = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return Uint32Array.from({ length: count }, (_, i) => of.getUint32(i * 4));
  }

  /** The numbers of the rows a word stands in, in order. */
  async withTerm(word: string): Promise<Uint32Array> {
    const [line] = await this.#lines((held) => held === word, word);
    return line === undefined ? new Uint32Array(0) : await this.#posts(line[1], line[2]);
  }

  /** The numbers of the rows that hold any word beginning so. */
  async withPrefix(prefix: string): Promise<ReadonlySet<number>> {
    const found = new Set<number>();
    for (const [, at, count] of await this.#lines((held) => held.startsWith(prefix), prefix))
      for (const n of await this.#posts(at, count)) found.add(n);
    return found;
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
