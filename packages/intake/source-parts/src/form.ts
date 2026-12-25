// The form of a part: how long it is, how its pages are bound to their places, and how rows are written into it and read
// out of it. Whoever opens one here may run a later release than whoever made it, so the first line says its form.
import type { Id } from "@civicsmith/kernel-grammar";
import type { LockedRow, PackageName, Randomness, Row, SqlValue } from "@civicsmith/kernel-store";
import { base64Of, bytesOf, textReader, utf8 } from "./platform.ts";
import { isObject } from "./values.ts";

export const PART_BYTES = 4_194_304 as const;

/** A page as it is kept and carried. A row holds a value of at most 2 MB. */
const SEALED_BYTES = 1_048_576;
/** What sealing adds to a page (`found/part-locks`, the rule "the form"). */
const SEAL_BYTES = 49;
/** What a page holds before it is sealed. */
export const PAGE_BYTES = SEALED_BYTES - SEAL_BYTES;
/** What a sealed page of so many bytes holds. */
export const heldIn = (sealed: number): number => Math.max(0, sealed - SEAL_BYTES);

/** How many pages a part has that would hold so many bytes: a part's length is `PART_BYTES`, or a fourfold of it. */
// canon:m3nb22 — A count is a disclosure
export function pagesFor(bytes: number): number {
  let pages = PART_BYTES / SEALED_BYTES;
  while (pages * PAGE_BYTES < bytes) pages *= 4;
  return pages;
}

/** The text a page is bound to: its one place in one making of one copy. */
export const boundTo = (copy: string, making: number, part: number, page: number): string =>
  JSON.stringify(["civicsmith source-part", 1, copy, making, part, page]);

/** The runtime's own source gives at most this many bytes at once. */
const DRAWN_AT_ONCE = 65_536;
/** Fills bytes with chance, however many they are. */
export function drawInto(randomness: Randomness, bytes: Uint8Array): Uint8Array {
  for (let at = 0; at < bytes.length; at += DRAWN_AT_ONCE) randomness.fill(bytes.subarray(at, at + DRAWN_AT_ONCE));
  return bytes;
}

// ---- rows as text ----

/** A value that JSON has no form for is written as an object of one field, which no value of a row is. */
function written(value: SqlValue): unknown {
  if (typeof value === "bigint") return { whole: String(value) };
  if (typeof value === "number" && !Number.isFinite(value)) return { number: String(value) };
  if (!(value instanceof Uint8Array)) return value;
  return { bytes: base64Of(value) };
}
function valueOf(read: unknown): SqlValue {
  if (!isObject(read)) return read as SqlValue;
  if (typeof read.whole === "string") return BigInt(read.whole);
  if (typeof read.number === "string") return Number(read.number);
  return bytesOf(String(read.bytes));
}

/** One row as a line, the same text for the same row, with whose it is. */
export const lineOf = (owner: PackageName, { table, key, row }: LockedRow): string =>
  JSON.stringify([
    owner,
    table,
    key,
    Object.fromEntries(Object.entries(row).map(([name, held]) => [name, written(held)])),
  ]);

/** The bytes a line takes in a part, its end among them. */
export const sizeOf = (line: string): number => utf8(line).length + 1;

/** The form that parts are made in, and the only one read here. */
const FORM = 1;

/** The first line of a part: its form, its copy, the member it is for, and how many rows follow. Every later form keeps
 *  `form`, `copy`, `member` and `rows` in its first line, by which a release that can't read the rest still tells the
 *  member that their part is there. */
export const headOf = (copy: string, member: string, rows: number): string =>
  JSON.stringify({ form: FORM, copy, member, rows });

/** Writes lines into the pages of a part, one page after another, over the chance that fills them. */
export class PartWriter {
  readonly #lines: Iterator<string>;
  #rest: Uint8Array = new Uint8Array();
  constructor(lines: Iterable<string>) {
    this.#lines = lines[Symbol.iterator]();
  }
  into(page: Uint8Array): Uint8Array {
    let at = 0;
    while (at < page.length) {
      if (this.#rest.length === 0) {
        const next = this.#lines.next();
        if (next.done === true) return page;
        this.#rest = utf8(`${next.value}\n`);
      }
      const part = this.#rest.subarray(0, page.length - at);
      page.set(part, at);
      at += part.length;
      this.#rest = this.#rest.subarray(part.length);
    }
    return page;
  }
  /** Whether every line was written. */
  isDone(): boolean {
    return this.#rest.length === 0 && this.#lines.next().done === true;
  }
}

/** What a part holds, once it is opened: the member it is for, and its rows by the package whose they are. `unread`
 *  counts the rows that aren't written as any here is: all of them, where the part is of a later form. */
export type Opened = {
  readonly member: string;
  readonly rows: ReadonlyMap<string, readonly LockedRow[]>;
  readonly unread: number;
};

/** What a part's first line says, of any form. */
type Head = {
  readonly isKnown: boolean;
  readonly copy: string;
  readonly member: string;
  readonly rows: number;
};

const parsed = (line: string): unknown => {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
};
/** The row a line holds, with whose it is, or `null` where it isn't written as any here is. */
export function rowOf(line: string): readonly [string, LockedRow] | null {
  const read = parsed(line);
  if (!Array.isArray(read)) return null;
  const [owner, table, key, row] = read as readonly unknown[];
  if (typeof owner !== "string" || typeof table !== "string" || typeof key !== "string" || !isObject(row)) return null;
  try {
    const values: Row = Object.fromEntries(Object.entries(row).map(([name, held]) => [name, valueOf(held)]));
    return [owner, { table, key, row: values }];
  } catch {
    return null;
  }
}

/** The first line read, or `null` where it is no part's. */
function headFrom(line: string): Head | null {
  const head = parsed(line);
  if (!isObject(head) || typeof head.form !== "number" || typeof head.member !== "string") return null;
  return { isKnown: head.form === FORM, copy: String(head.copy), member: head.member, rows: Number(head.rows) };
}

/** Reads the pages of a part in their order. Chance follows the last row, and is never read; nor is anything after the
 *  first line of a part in a form that isn't known here. */
export class PartReader {
  readonly #text = textReader();
  readonly #lines: string[] = [];
  #rest = "";
  #head: Head | null = null;

  /** Takes the next page, and answers whether more are needed. */
  take(page: Uint8Array): boolean {
    const lines = (this.#rest + this.#text(page)).split("\n");
    this.#rest = lines.pop() ?? "";
    for (const line of lines) {
      if (this.#head === null) {
        this.#head = headFrom(line);
        if (this.#head?.isKnown !== true) return false;
      } else if (this.#lines.length < this.#head.rows) this.#lines.push(line);
    }
    return this.#head === null || this.#lines.length < this.#head.rows;
  }

  /** What was read, or `null` where it is no part of that copy, or not whole. */
  opened(copy: Id<string>): Opened | null {
    const head = this.#head;
    if (head === null || head.copy !== copy) return null;
    if (!head.isKnown) {
      const unread = Number.isSafeInteger(head.rows) ? Math.max(1, head.rows) : 1;
      return { member: head.member, rows: new Map(), unread };
    }
    if (this.#lines.length !== head.rows) return null;
    const rows = new Map<string, LockedRow[]>();
    let unread = 0;
    for (const line of this.#lines) {
      const read = rowOf(line);
      if (read === null) {
        unread += 1;
        continue;
      }
      const [owner, row] = read;
      const held = rows.get(owner);
      if (held === undefined) rows.set(owner, [row]);
      else held.push(row);
    }
    return { member: head.member, rows, unread };
  }
}
