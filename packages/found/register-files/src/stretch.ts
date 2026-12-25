// A stretch of a register's file, from any place in it: the bytes unpacked and decoded a slice at a time, parted into
// records, and set under the headings.

import type { FileStretch, FileUnread, ReadFrom, RegisterFileAsked, RowStated } from "../contract.ts";
import { bytesOfChars, decoded, type Encoding } from "./decode.ts";
import { Delimited, type DelimitedPlace } from "./delimited.ts";
import { JsonRecords, type RecordsPlace } from "./json.ts";
import { READ_FROM_MAX } from "./limits.ts";
import { Feed, isWorkbook, type Opened, openAt, openFile, type Place, sliceFor } from "./open.ts";
import { MARKS } from "./parting.ts";
import { joined, Unread } from "./pieces.ts";
import { sealed, unsealed } from "./sealed.ts";
import { Sha256, type Sha256State } from "./sha256.ts";
import { sheetStretch } from "./sheet.ts";
import { cellsUnder, fieldsWanted, fileTold, hasHeadingsWithin, type TextTold, toldOf } from "./told.ts";
import type { Unpacking } from "./unpacking.ts";

/** What a place in a file of text is written as. */
type Written = {
  readonly file: Place;
  /** The place in the file, unpacked; and its fingerprint's state there. */
  readonly at: number;
  readonly sha: Sha256State;
  /** `null` where the headings or the file's name would make the text too long, when it is told anew from the file's beginning. */
  readonly told: TextTold | null;
  /** Where in its records it stands, `null` past the file's end, when only the rest of its archive is left. */
  readonly records: (DelimitedPlace & { readonly isHeaded: boolean }) | RecordsPlace | null;
};

const PLACE = "file ";

type Stretch = { readonly ok: true; readonly value: FileStretch };
type Refused = {
  readonly ok: false;
  readonly code: FileUnread;
  readonly size?: number;
  readonly bound?: number;
};

// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export async function readStretch(
  asked: RegisterFileAsked,
  from: ReadFrom | null,
  bytes: number,
): Promise<Stretch | Refused> {
  const place = from === null ? null : unsealed<Written>(PLACE, from);
  try {
    return { ok: true, value: place === null ? await fromStart(asked, bytes) : await fromPlace(asked, place, bytes) };
  } catch (error) {
    if (error instanceof Unread) return { ok: false, code: error.code, ...error.figures };
    throw error;
  }
}

async function fromStart(asked: RegisterFileAsked, bytes: number): Promise<FileStretch> {
  const opened = await openFile(asked);
  try {
    const feed = new Feed(opened.file);
    const { bytes: head } = await feed.head(94);
    if (isWorkbook(head)) {
      if (asked.form !== null && asked.form.as !== "spreadsheet") throw new Unread("no_rows");
      return await sheetStretch(asked, opened, feed);
    }
    if (asked.form?.as === "spreadsheet") throw new Unread("no_rows");
    const { mark, ...told } = await toldOf(asked, opened, feed);
    return await new Reading(asked, opened.file, feed, told, null).stretch(bytes, await feed.pass(mark));
  } finally {
    await opened.file.close();
  }
}

async function fromPlace(asked: RegisterFileAsked, place: Written, bytes: number): Promise<FileStretch> {
  const told = place.told ?? (await toldAgain(asked));
  const file = openAt(asked, place.file.state);
  try {
    const feed = new Feed(file);
    await feed.pass(place.file.pass);
    return await new Reading(asked, file, feed, told, place).stretch(bytes, new Uint8Array(0));
  } finally {
    await file.close();
  }
}

async function toldAgain(asked: RegisterFileAsked): Promise<TextTold> {
  const opened: Opened = await openFile(asked);
  try {
    const { mark: _, ...told } = await toldOf(asked, opened, new Feed(opened.file));
    return told;
  } finally {
    await opened.file.close();
  }
}

/** A slice of the file that may be read again, since the record that is being read began in it or before it. */
type Slice = { readonly bytes: Uint8Array; readonly chars: number; readonly text: string };

type Reader = {
  readonly push: (text: string) => void;
  /** Ends the text, and says whether it can end there. */
  readonly end: () => boolean;
  /** Where the record that is being read began, in characters from where reading did; `null` where that isn't known. */
  readonly begun: () => { readonly at: number; readonly place: Written["records"] } | null;
  /** What it can still be, where it isn't known: no earlier than this. */
  readonly soughtFrom?: () => number;
  readonly isBroken: () => boolean;
};

class Reading {
  readonly #asked: RegisterFileAsked;
  readonly #file: Unpacking;
  readonly #feed: Feed;
  readonly #told: TextTold;
  readonly #from: Written | null;
  readonly #sha: Sha256;
  readonly #rows: RowStated[] = [];
  /** The place up to which slices were left behind, and those after it. */
  #at: number;
  #slices: Slice[] = [];

  constructor(asked: RegisterFileAsked, file: Unpacking, feed: Feed, told: TextTold, from: Written | null) {
    this.#asked = asked;
    this.#file = file;
    this.#feed = feed;
    this.#told = told;
    this.#from = from;
    this.#at = from?.at ?? 0;
    this.#sha = new Sha256(from?.sha ?? null);
  }

  /** Reads on. `mark` is the file's byte-order mark, which counts among its bytes and is no character. */
  async stretch(bytes: number, mark: Uint8Array): Promise<FileStretch> {
    const start = this.#at;
    if (this.#from !== null && this.#from.records === null) return this.#finished(start, bytes);
    const { encoding } = this.#told;
    const reader = this.#reader();
    let pending: Uint8Array = new Uint8Array(0);
    let chars = 0;
    this.#sha.update(mark);
    this.#at += mark.length;
    for (;;) {
      const next = await this.#feed.next(sliceFor(bytes));
      const given = pending.length === 0 ? (next ?? pending) : joined(pending, next ?? new Uint8Array(0));
      const { text, taken } = decoded(encoding, given, next === null);
      pending = given.subarray(taken);
      this.#slices.push({ bytes: given.subarray(0, taken), chars, text });
      chars += text.length;
      reader.push(text);
      if (next === null) {
        if (!reader.end()) throw new Unread("file_damaged");
        this.#leave(encoding, chars);
        return this.#finished(start, bytes);
      }
      if (reader.isBroken()) throw new Unread("file_damaged");
      const begun = reader.begun();
      if (begun === null) this.#leave(encoding, reader.soughtFrom?.() ?? 0);
      if (begun === null || begun.at === 0) continue;
      this.#leave(encoding, begun.at);
      if (this.#at - start >= bytes) return this.#cut(begun.place);
    }
  }

  /** Leaves behind what stands before a place, given in characters, and takes it into the fingerprint. */
  #leave(encoding: Encoding, chars: number): void {
    const kept = this.#slices.findIndex((slice) => slice.chars + slice.text.length > chars);
    const passed = kept < 0 ? this.#slices : this.#slices.slice(0, kept);
    for (const { bytes } of passed) {
      this.#sha.update(bytes);
      this.#at += bytes.length;
    }
    const slice = this.#slices[kept];
    this.#slices = kept < 0 ? [] : this.#slices.slice(kept);
    if (slice !== undefined) {
      const count = chars - slice.chars;
      const taken = bytesOfChars(encoding, slice.bytes, slice.text, count);
      this.#sha.update(slice.bytes.subarray(0, taken));
      this.#at += taken;
      this.#slices[0] = { bytes: slice.bytes.subarray(taken), chars, text: slice.text.slice(count) };
    }
    this.#file.leave(this.#at);
  }

  /** The stretch that ends the file's text, and the file where all that its archive holds after it has passed too. */
  async #finished(start: number, bytes: number): Promise<FileStretch> {
    const isOver = await this.#file.finish(Math.max(1, bytes - (this.#at - start)));
    if (!isOver) return this.#cut(null);
    return { ...this.#stated(), next: null, bytes: this.#at, sha256: this.#sha.digest() };
  }

  #stated(): Pick<FileStretch, "told" | "rows" | "bytesRead"> {
    return { told: fileTold(this.#asked, this.#told), rows: this.#rows, bytesRead: this.#at };
  }

  #cut(records: Written["records"]): FileStretch {
    const place: Written = {
      file: this.#file.place(this.#at),
      at: this.#at,
      sha: this.#sha.state,
      told: this.#told,
      records,
    };
    const whole = sealed(PLACE, place);
    const next = whole.length <= READ_FROM_MAX ? whole : sealed(PLACE, { ...place, told: null });
    return { ...this.#stated(), next: next as ReadFrom };
  }

  #reader(): Reader {
    const { delimiter, having, headings } = this.#told;
    const from = this.#from?.records ?? null;
    if (delimiter === null) {
      const reader = new JsonRecords(having, from as RecordsPlace | null, (record) => {
        const cells = "fields" in record ? cellsUnder(headings, record.fields) : null;
        const unread = "over" in record ? "row_too_long" : "cells_differ";
        this.#rows.push(cells === null ? { line: record.line, unread } : { line: record.line, cells });
      });
      return {
        push: (text) => reader.push(text),
        end: () => reader.end(),
        begun: () => reader.begun,
        soughtFrom: () => reader.soughtFrom,
        isBroken: () => reader.isBroken,
      };
    }
    const place = from as (DelimitedPlace & { readonly isHeaded: boolean }) | null;
    let isHeaded = place?.isHeaded ?? !hasHeadingsWithin(this.#asked);
    const reader = new Delimited(
      MARKS[delimiter],
      true,
      place === null ? null : { line: place.line, width: place.width, afterReturn: place.afterReturn },
      (record) => {
        const { line } = record;
        if (!isHeaded) isHeaded = true;
        else if ("fields" in record) this.#rows.push({ line, cells: record.fields.slice(0, headings.length) });
        else this.#rows.push({ line, unread: "over" in record ? "row_too_long" : "cells_differ" });
      },
      // The first record names the columns, and says itself how many there are.
      (last) => (isHeaded ? fieldsWanted(this.#told, last) : "any"),
    );
    return {
      push: (text) => reader.push(text),
      // A quotation that the text ends within was no quotation, so such a text ends well too.
      end: () => {
        reader.end();
        return true;
      },
      begun: () => ({ at: reader.begun.at, place: { ...reader.begun.place, isHeaded } }),
      isBroken: () => false,
    };
  }
}
