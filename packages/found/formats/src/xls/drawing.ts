// The drawings of a workbook (Office's binary drawing format, MS-ODRAW): records inside records, cut across the
// workbook's own records wherever one is full. Taken from them are the cell a shape stands at,
// what is said of it, and pictures.

import { decoder } from "../platform.ts";
import { u16, u32 } from "./records.ts";

const HEADER = 8;
const BSE = 0xf007;
const CLIENT_ANCHOR = 0xf010;
const PROPERTIES = 0xf00b;
// Of a shape's properties, what is said of it for those who cannot see it; and the most bytes they are looked for in,
// since a shape's may hold the picture it is filled with.
const DESCRIPTION = 0x0381;
const MAX_PROPERTIES = 1 << 18;
const BSE_BYTES = 36;

const PICTURES: Readonly<Record<number, { readonly extension: string; readonly metafile: boolean }>> = {
  0xf01a: { extension: "emf", metafile: true },
  0xf01b: { extension: "wmf", metafile: true },
  0xf01c: { extension: "pict", metafile: true },
  0xf01d: { extension: "jpg", metafile: false },
  0xf01e: { extension: "png", metafile: false },
  0xf01f: { extension: "bmp", metafile: false },
  0xf029: { extension: "tif", metafile: false },
  0xf02a: { extension: "jpg", metafile: false },
};

/** What a drawing's records give: the cell a shape's corner stands at, by its row and column from zero, as each is met;
 * and each picture's bytes as they pass, with its file extension and whether they are packed. A picture begins with a
 * call to `picture`, and what that answers is given its bytes, then its end. */
export interface DrawingTold {
  anchor?(row: number, column: number): void;
  /** What is said of a shape, given before its anchor. */
  said?(text: string): void;
  picture?(
    extension: string,
    packed: boolean,
  ): { bytes(b: Uint8Array): void | Promise<void>; end(): void | Promise<void> };
}

/** Reads a drawing's records from the pieces they come in, in order. */
export class Drawing {
  private readonly told: DrawingTold;
  // What of a record is in hand until it is whole, and how much of it is needed.
  private held: Uint8Array = new Uint8Array(0);
  private skip = 0;
  private body: {
    left: number;
    readonly to: { bytes(b: Uint8Array): void | Promise<void>; end(): void | Promise<void> };
  } | null = null;

  constructor(told: DrawingTold) {
    this.told = told;
  }

  /** Whether what was read ends where a record does. */
  get whole(): boolean {
    return this.held.length === 0 && this.skip === 0 && this.body === null;
  }

  async push(piece: Uint8Array): Promise<void> {
    let b = piece;
    if (this.held.length > 0) {
      b = new Uint8Array(this.held.length + piece.length);
      b.set(this.held);
      b.set(piece, this.held.length);
      this.held = new Uint8Array(0);
    }
    let at = 0;
    while (at < b.length) {
      if (this.skip > 0) {
        const passed = Math.min(this.skip, b.length - at);
        this.skip -= passed;
        at += passed;
        continue;
      }
      if (this.body !== null) {
        const { body } = this;
        const own = b.subarray(at, at + body.left);
        body.left -= own.length;
        at += own.length;
        await body.to.bytes(own);
        if (body.left === 0) {
          this.body = null;
          await body.to.end();
        }
        continue;
      }
      const next = this.record(b, at);
      if (next === null) {
        this.held = b.slice(at);
        return;
      }
      at = next;
    }
  }

  /** Reads the record that begins at `at`, and answers where the next thing does; null where more bytes are needed. */
  private record(b: Uint8Array, at: number): number | null {
    if (at + HEADER > b.length) return null;
    const kind = u16(b, at);
    const type = u16(b, at + 2);
    const size = u32(b, at + 4);
    const from = at + HEADER;
    // A record that holds records is entered.
    if ((kind & 0xf) === 0xf) return from;
    if (type === BSE && size >= BSE_BYTES) {
      if (from + BSE_BYTES > b.length) return null;
      // After its figures come the picture's name, then the picture, which is a record of its own.
      this.skip = Math.min(size - BSE_BYTES, b[from + 33] ?? 0);
      return from + BSE_BYTES;
    }
    if (type === CLIENT_ANCHOR && size >= 8 && size <= 64) {
      if (from + 8 > b.length) return null;
      this.told.anchor?.(u16(b, from + 6), u16(b, from + 2));
      this.skip = size;
      return from;
    }
    if (type === PROPERTIES && this.told.said !== undefined && size <= MAX_PROPERTIES) {
      if (from + size > b.length) return null;
      const text = descriptionIn(b.subarray(from, from + size), kind >> 4);
      if (text !== null) this.told.said(text);
      return from + size;
    }
    const picture = PICTURES[type];
    if (picture !== undefined && this.told.picture !== undefined) {
      // One or two checksums of the picture stand before it, then a byte, or a metafile's size and how it is packed.
      const checks = ((kind >> 4) & 1) !== 0 ? 32 : 16;
      const before = checks + (picture.metafile ? 34 : 1);
      if (size > before) {
        if (from + before > b.length) return null;
        const packed = picture.metafile && b[from + checks + 32] === 0;
        this.body = { left: size - before, to: this.told.picture(picture.extension, packed) };
        return from + before;
      }
    }
    this.skip = size;
    return from;
  }
}

/** The description among a shape's `count` properties: each is a number and a value, and the values too long for that
 * follow them all, in order. */
function descriptionIn(b: Uint8Array, count: number): string | null {
  let at = 6 * count;
  for (let i = 0; i < count; i++) {
    const id = u16(b, 6 * i);
    if ((id & 0x8000) === 0) continue;
    const size = u32(b, 6 * i + 2);
    if ((id & 0x3fff) === DESCRIPTION && at + size <= b.length)
      return (
        decoder("utf-16le")
          ?.decode(b.subarray(at, at + size))
          .replace(/\0[\s\S]*$/, "") || null
      );
    at += size;
  }
  return null;
}
