// The drawings of a workbook (Office's binary drawing format, MS-ODRAW): records inside records, cut across the
// workbook's own records wherever one is full. Taken from them are the cell a shape stands at,
// what is said of it, and pictures.

import { decoder } from "../platform.ts";
import { u16, u32 } from "./records.ts";

const HEADER = 8;
const BSE = 0xf007;
const CLIENT_ANCHOR = 0xf010;
const PROPERTIES = 0xf00b;
const PROPERTY_BYTES = 6;
// A group of shapes, whose first stands for the whole of it, and a shape.
const GROUP = 0xf003;
const SHAPE = 0xf004;
// Of a shape's properties, the flags that hide it and say that this is stated.
const FLAGS = 0x03bf;
const HIDDEN = 0x20002;
// What is said of it for those who cannot see it; and the most bytes of it that are read.
const DESCRIPTION = 0x0381;
const MAX_DESCRIPTION = 1 << 18;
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

/** What takes a picture's bytes as they pass, then its end, and whether every byte of it came. */
export type PictureTaker = {
  bytes(b: Uint8Array): void | Promise<void>;
  end(whole: boolean): void | Promise<void>;
};

/** What a drawing's records give: the cell a shape's corner stands at, by its row and column from zero, as each is met;
 * and each picture's bytes as they pass, with its file extension and whether they are packed. A picture begins with a
 * call to `picture`, whose answer is given its bytes and its end; one the drawing is cut short in is given no end. */
export interface DrawingTold {
  anchor?(row: number, column: number): void;
  /** What is said of a shape, given before its anchor; null where it is there and cannot be read. */
  said?(text: string | null): void;
  /** Whether the file hides the shape in hand, or a group it is in, given as it begins and again where it says so. */
  hides?(hidden: boolean): void;
  picture?(extension: string, packed: boolean): PictureTaker;
}

/** Reads a drawing's records from the pieces they come in, in order. */
export class Drawing {
  private readonly told: DrawingTold;
  // The first bytes of a record that needs more of them than the pieces so far hold: room for as many as it needs, or
  // none, and how many are in it. So a record is copied once, however many pieces it comes in.
  private room: Uint8Array | null = null;
  private filled = 0;
  private need = 0;
  // What comes next: bytes to pass, then a body, then bytes to pass after it.
  private skip = 0;
  private body: { left: number; readonly after: number; readonly to: PictureTaker } | null = null;

  // How many bytes were pushed, and where among them the bytes gathered in `room` began.
  private pushed = 0;
  private begun = 0;
  // Where a group ends whose first shape is still to come, or is in hand; and the end of the hidden groups.
  private group: number | null = null;
  private leads: number | null = null;
  private hiddenTo = 0;

  constructor(told: DrawingTold) {
    this.told = told;
  }

  /** Whether what was read ends where a record does. */
  get whole(): boolean {
    return this.room === null && this.skip === 0 && this.body === null;
  }

  async push(piece: Uint8Array): Promise<void> {
    let rest = piece;
    this.pushed += piece.length;
    while (this.room !== null) {
      const { room } = this;
      const own = rest.subarray(0, room.length - this.filled);
      room.set(own, this.filled);
      this.filled += own.length;
      if (this.filled < room.length) return;
      rest = rest.subarray(own.length);
      this.room = null;
      await this.read(room, this.begun);
    }
    await this.read(rest, this.pushed - rest.length);
  }

  /** Reads bytes that begin `start` bytes into the drawing. */
  private async read(b: Uint8Array, start: number): Promise<void> {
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
          this.skip = body.after;
          await body.to.end(true);
        }
        continue;
      }
      const next = this.record(b, at, start);
      if (next === null) {
        this.room = new Uint8Array(this.need);
        this.room.set(b.subarray(at));
        this.filled = b.length - at;
        this.begun = start + at;
        return;
      }
      at = next;
    }
  }

  /** Whether `b` holds a record's first bytes up to `to`; where not, how many it needs is kept. */
  private holds(b: Uint8Array, at: number, to: number): boolean {
    this.need = to - at;
    return to <= b.length;
  }

  /** Reads the record that begins at `at`, and answers where the next thing does; null where more bytes are needed. */
  private record(b: Uint8Array, at: number, start: number): number | null {
    if (!this.holds(b, at, at + HEADER)) return null;
    const kind = u16(b, at);
    const type = u16(b, at + 2);
    const size = u32(b, at + 4);
    const from = at + HEADER;
    // A record that holds records is entered.
    if ((kind & 0xf) === 0xf) {
      if (type === GROUP) this.group = start + from + size;
      if (type === SHAPE) {
        this.leads = this.group;
        this.group = null;
        this.told.hides?.(start + at < this.hiddenTo);
      }
      return from;
    }
    if (type === BSE && size >= BSE_BYTES) {
      if (!this.holds(b, at, from + BSE_BYTES)) return null;
      // After its figures come the picture's name, then the picture, which is a record of its own.
      this.skip = Math.min(size - BSE_BYTES, b[from + 33] ?? 0);
      return from + BSE_BYTES;
    }
    if (type === CLIENT_ANCHOR && size >= 8 && size <= 64) {
      if (!this.holds(b, at, from + 8)) return null;
      this.told.anchor?.(u16(b, from + 6), u16(b, from + 2));
      this.skip = size;
      return from;
    }
    if (type === PROPERTIES && this.told.said !== undefined) {
      const table = PROPERTY_BYTES * (kind >> 4);
      if (table <= size) {
        if (!this.holds(b, at, from + table)) return null;
        this.describe(b.subarray(from, from + table), size - table);
        return from + table;
      }
      this.told.said(null);
    }
    const picture = PICTURES[type];
    if (picture !== undefined && this.told.picture !== undefined) {
      // One or two checksums of the picture stand before it, then a byte, or a metafile's size and how it is packed.
      const checks = ((kind >> 4) & 1) !== 0 ? 32 : 16;
      const before = checks + (picture.metafile ? 34 : 1);
      if (size > before) {
        if (!this.holds(b, at, from + before)) return null;
        const packed = picture.metafile && b[from + checks + 32] === 0;
        this.body = { left: size - before, after: 0, to: this.told.picture(picture.extension, packed) };
        return from + before;
      }
    }
    this.skip = size;
    return from;
  }

  /** Finds what is said of a shape by the table of its properties: each is a number and a value, and the values too long
   * for that follow the table, `long` bytes of them, in its order. The rest of them pass, whatever they hold. */
  private describe(table: Uint8Array, long: number): void {
    this.skip = long;
    for (let i = 0; i < table.length; i += PROPERTY_BYTES)
      if (u16(table, i) === FLAGS && (u32(table, i + 2) & HIDDEN) === HIDDEN) {
        if (this.leads !== null) this.hiddenTo = Math.max(this.hiddenTo, this.leads);
        this.told.hides?.(true);
      }
    let before = 0;
    for (let i = 0; i < table.length; i += PROPERTY_BYTES) {
      const id = u16(table, i);
      if ((id & 0x8000) === 0) continue;
      const size = u32(table, i + 2);
      if ((id & 0x3fff) === DESCRIPTION && size > 0) {
        if (before + size > long || size > MAX_DESCRIPTION) {
          this.told.said?.(null);
          return;
        }
        const text = new Uint8Array(size);
        let filled = 0;
        this.skip = before;
        this.body = {
          left: size,
          after: long - before - size,
          to: {
            bytes: (b) => {
              text.set(b, filled);
              filled += b.length;
            },
            end: () => {
              const said = decoder("utf-16le")
                ?.decode(text)
                .replace(/\0[\s\S]*$/, "");
              if (said) this.told.said?.(said);
            },
          },
        };
        return;
      }
      before += size;
    }
  }
}
