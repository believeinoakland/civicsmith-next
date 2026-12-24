// A workbook stream as its records (MS-XLS 2.1.4): each an id, a length and its bytes, one too long for a record going
// on in CONTINUE records. The stream is read a window at a time, so a sheet of any length is walked without being held.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal } from "../../contract.ts";
import { sourceUnreadable } from "../source.ts";
import type { Cipher } from "./cipher.ts";

/** A stream of the file by its ranges, or why its bytes cannot be had. */
export interface Stream {
  readonly size: number;
  read(offset: number, length: number): Promise<Uint8Array | DocumentRefusal>;
}

export const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);
export const u32 = (b: Uint8Array, at: number): number => (u16(b, at) | (u16(b, at + 2) << 16)) >>> 0;
export const f64 = (b: Uint8Array, at: number): number =>
  at + 8 <= b.length ? new DataView(b.buffer, b.byteOffset + at, 8).getFloat64(0, true) : Number.NaN;

/** The ids of the records read here, by MS-XLS's names. */
export const ID = {
  formula: 0x0006,
  eof: 0x000a,
  header: 0x0014,
  footer: 0x0015,
  externSheet: 0x0017,
  lbl: 0x0018,
  note: 0x001c,
  externName: 0x0023,
  date1904: 0x0022,
  filePass: 0x002f,
  continue: 0x003c,
  codePage: 0x0042,
  crn: 0x005a,
  obj: 0x005d,
  colInfo: 0x007d,
  sheetHeader: 0x008f,
  imData: 0x007f,
  boundSheet: 0x0085,
  mulRk: 0x00bd,
  mulBlank: 0x00be,
  rString: 0x00d6,
  xf: 0x00e0,
  bkHim: 0x00e9,
  drawingGroup: 0x00eb,
  drawing: 0x00ec,
  sst: 0x00fc,
  labelSst: 0x00fd,
  supBook: 0x01ae,
  txO: 0x01b6,
  hLink: 0x01b8,
  blank: 0x0201,
  number: 0x0203,
  label: 0x0204,
  boolErr: 0x0205,
  string: 0x0207,
  row: 0x0208,
  array: 0x0221,
  defaultRowHeight: 0x0225,
  table: 0x0236,
  rk: 0x027e,
  format: 0x041e,
  shrFmla: 0x04bc,
  bof: 0x0809,
  headerFooter: 0x089c,
  feature11: 0x0872,
  feature12: 0x0878,
  series: 0x1003,
  seriesText: 0x100d,
  begin: 0x1033,
  end: 0x1034,
  brai: 0x1051,
  siIndex: 0x1065,
  window1: 0x003d,
  // The name of a sheet in an Excel 4 workbook's list, whose own number is that of a later record in another form.
  olderSheet: 0x10085,
} as const;

/** Gives each record of an older file, once it is plain, in the form it is read in here; `plainAs` is the number under
 * which a cipher knows it. */
export interface Turn {
  plainAs(id: number): number;
  turn(id: number, data: Uint8Array): readonly [number, Uint8Array];
}

/** What a thing kept of a record costs in memory beside the bytes it is kept from: its object, and its own array. */
export const KEPT = 256;

const { piece_chars: IN_HAND } = readBounds.office;
const WINDOW = 1 << 18;
const EMPTY = new Uint8Array(0);

/** Records in order. `next` moves to the next one in hand; where it answers false, `more` is awaited, and answers false
 * at the end. So a walk awaits once a window and not once a record. */
export class Records {
  id = 0;
  data: Uint8Array = EMPTY;
  /** Where the record starts in the stream. */
  from = 0;
  /** Why the stream's bytes could not be had, or null. */
  lost: DocumentRefusal | null = null;
  /** The stream ends inside a record. */
  cut = false;
  private readonly stream: Stream;
  private readonly end: number;
  /** Set where the stream says that what follows is encrypted. */
  cipher: Cipher | null;
  private readonly older: Turn | null;
  private held: Uint8Array = EMPTY;
  // The stream's offset where what is held begins, and how far into it the walk has come.
  private base: number;
  private at = 0;

  constructor(stream: Stream, start: number, end: number, cipher: Cipher | null, older: Turn | null = null) {
    this.stream = stream;
    this.base = start;
    this.end = Math.min(end, stream.size);
    this.cipher = cipher;
    this.older = older;
  }

  /** Where the record in hand ends in the stream. */
  get to(): number {
    return this.base + this.at;
  }

  /** Whether a whole record is in hand. */
  private get whole(): boolean {
    return this.at + 4 <= this.held.length && this.at + 4 + u16(this.held, this.at + 2) <= this.held.length;
  }

  next(): boolean {
    if (!this.whole) return false;
    const { held, at } = this;
    const id = u16(held, at);
    this.from = this.base + at;
    this.at = at + 4 + u16(held, at + 2);
    const data = held.subarray(at + 4, this.at);
    const { cipher, older } = this;
    const plain = cipher === null ? data : cipher.plain(older?.plainAs(id) ?? id, data, this.from + 4);
    [this.id, this.data] = older === null ? [id, plain] : older.turn(id, plain);
    return true;
  }

  async more(): Promise<boolean> {
    if (this.whole) return true;
    const rest = this.held.subarray(this.at);
    const from = this.base + this.held.length;
    const want = Math.min(WINDOW, this.end - from);
    if (want <= 0 || this.lost !== null) {
      this.cut = rest.length > 0;
      return false;
    }
    const got = await this.stream.read(from, want);
    if (!(got instanceof Uint8Array) || got.length < want) {
      this.lost = got instanceof Uint8Array ? sourceUnreadable : got;
      return false;
    }
    const held = new Uint8Array(rest.length + want);
    held.set(rest);
    held.set(got.subarray(0, want), rest.length);
    this.base = from - rest.length;
    this.held = held;
    this.at = 0;
    return this.more();
  }

  /** The bytes of the CONTINUE record that follows, which is then passed; null where none does. */
  async continued(): Promise<Uint8Array | null> {
    if (!(await this.more()) || u16(this.held, this.at) !== ID.continue) return null;
    this.next();
    return this.data;
  }

  /** The record's bytes with those of every CONTINUE record after it. One of more than may be in hand ends the walk with
   * that refusal: none read so is ever long, and what may be is read as it comes, by `continued`. */
  async entire(): Promise<Uint8Array> {
    const parts = [this.data];
    let size = this.data.length;
    for (let part = await this.continued(); part !== null; part = await this.continued()) {
      parts.push(part);
      size += part.length;
      if (size <= IN_HAND.standard) continue;
      this.lost = { ok: false, code: "over-limit", key: IN_HAND.key, limit: IN_HAND.standard, size };
      break;
    }
    return parts.length === 1 ? this.data : joined(parts);
  }
}

export function joined(parts: readonly Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** What a substream is, as its first record says (MS-XLS 2.4.21). */
export type Substream = { readonly version: number; readonly kind: number };
export const KIND = { globals: 0x0005, module: 0x0006, sheet: 0x0010, chart: 0x0020, macro: 0x0040 } as const;

/** A substream walked: what it is, and whether it ends as one does. */
export type Walked = { readonly ok: true; readonly head: Substream; readonly cut: boolean };

/** Walks the records of one substream, and gives those of a substream inside it (a chart) to `inChart`, with its
 * number. `on` may await what follows its record, and ends the walk by answering false. Null where no substream starts there. */
export async function walkSubstream(
  records: Records,
  on: (records: Records) => undefined | false | Promise<undefined | false>,
  breathe?: () => Promise<void>,
  inChart?: (records: Records, chart: number) => undefined | Promise<undefined>,
): Promise<Walked | null | DocumentRefusal> {
  if (!(await records.more())) return records.lost;
  records.next();
  if (records.id !== ID.bof || records.data.length < 4) return null;
  const head: Substream = { version: u16(records.data, 0), kind: u16(records.data, 2) };
  const told = (cut: boolean): Walked => ({ ok: true, head, cut });
  let chart = -1;
  let depth = 1;
  for (;;) {
    while (records.next()) {
      if (records.id === ID.bof) {
        // A sheet holds no other substream than its charts'.
        if (depth++ === 1) chart++;
      } else if (records.id === ID.eof) {
        if (--depth === 0) return told(false);
      } else if (depth === 1) {
        const answer = on(records);
        if (answer !== undefined && (answer === false || (await answer) === false)) return records.lost ?? told(false);
      } else {
        const answer = inChart?.(records, chart);
        if (answer !== undefined) await answer;
      }
    }
    await breathe?.();
    if (!(await records.more())) return records.lost ?? told(true);
  }
}
