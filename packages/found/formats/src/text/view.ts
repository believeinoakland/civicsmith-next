// A text file as its readers go over it: windows of its bytes as characters whose places are the bytes' own, so what
// a scan finds in a window has an offset in the file, and only what is kept is decoded.

import type { TextKind } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { type Decoder, decoder } from "../platform.ts";
import type { TextFile } from "../reader.ts";
import { unread, utf8Length } from "../units.ts";
import { decodeWindow, encodingOf, type FirstDecoded, wholeCharacters } from "../windows.ts";

/** The most of a file read at once. */
export const WINDOW: number = readBounds.reading.window_bytes.standard;

// What of a file is judged by itself for its encoding, the same as the container's decoder judges.
export const PART = 65_536;

// The share of characters put for bytes the encoding cannot read, above which the text is said to be read in part.
const PARTLY = 0.005;

/** Characters put for bytes the encoding cannot read, over the characters they are among. */
export type Decoded = { replaced: number; chars: number };

/** The statement that a text was decoded in part, where too many of its characters were replaced. */
export const partlyDecoded = ({ replaced, chars }: Decoded): readonly Unread[] =>
  replaced > chars * PARTLY ? [unread("part-partly-decoded", true, { count: replaced })] : [];

/** Bytes of the file, and `marks`, one character for each of its units (a byte; a code unit in UTF-16), ASCII as
 * itself. `at` is the unit it begins at, `last` whether the file ends with it. */
export type Window = {
  readonly at: number;
  readonly marks: string;
  readonly bytes: Uint8Array;
  readonly last: boolean;
};

// A character beyond ASCII.
const HIGH = /[^\0-\x7f]/;

export class TextView {
  encoding: string;
  /** Whether the encoding was found from the bytes, with nothing stating it. */
  readonly assumed: boolean;
  /** The text of the first window, and the characters of it replaced. */
  readonly head: string;
  readonly headReplaced: number;
  /** The file's bytes. */
  readonly bytes: number;
  /** The file's units, and the first after its byte-order mark. A byte left over at the end of UTF-16 is a unit too,
   * which stands for no character. */
  readonly size: number;
  readonly start: number;
  /** The bytes of a unit. */
  readonly width: 1 | 2;
  /** The parts of the first window that say another encoding, as `disagreeing` tells them. */
  readonly headDisagrees: readonly number[] | null;
  private readonly file: TextFile;
  // Whether all read so far is ASCII, with nothing to say what the rest is.
  private open: boolean;
  private using: Decoder | null = null;

  private constructor(file: TextFile, read: FirstDecoded) {
    const { first } = file;
    this.file = file;
    this.encoding = read.encoding;
    this.assumed = read.assumed;
    this.headReplaced = read.replaced;
    this.width = read.encoding.startsWith("utf-16") ? 2 : 1;
    this.bytes = file.size;
    this.size = Math.ceil(file.size / this.width);
    const cut = file.size > first.length ? wholeCharacters(first, read.encoding) : first.length;
    this.head = decodeWindow(first.subarray(0, cut), read.encoding, true).text;
    const mark =
      read.encoding === "utf-8" ? [0xef, 0xbb, 0xbf] : read.encoding === "utf-16be" ? [0xfe, 0xff] : [0xff, 0xfe];
    const marked = (read.encoding === "utf-8" || this.width === 2) && mark.every((b, i) => first[i] === b);
    this.start = marked ? mark.length / this.width : 0;
    this.open = read.assumed && read.encoding === "utf-8" && file.size > first.length && !HIGH.test(this.head);
    this.headDisagrees = this.width === 2 ? null : disagreeingIn(first, 0, this.encoding, file.size);
  }

  /** The view of a file, or the refusal of an encoding not decoded. */
  static of(file: TextFile, kind: TextKind): TextView | DocumentRefusal {
    const read = encodingOf(file.first, file.charset, kind, file.size > file.first.length);
    return "ok" in read ? read : new TextView(file, read);
  }

  /** The encoding as far as it is known: null while all that was read is ASCII and nothing states what the rest is. */
  get known(): string | null {
    return this.open ? null : this.encoding;
  }
  /** Takes the encoding an earlier reading of this file found. */
  settle(encoding: string): void {
    this.encoding = encoding;
    this.open = false;
  }

  /** The parts of the file whose own bytes say another encoding than the one it is read in, each by the byte it begins
   * at: those that end after the byte `from` and by the byte `to`. Parts are counted from the file's start, so pieces
   * that ask one after another tell each part once, however the text is cut. None where nothing told the encoding yet,
   * for all is ASCII; null in UTF-16, judged by no part; undefined when the source did not give the bytes. */
  // canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
  async disagreeing(from: number, to: number): Promise<readonly number[] | null | undefined> {
    if (this.width === 2) return null;
    if (this.known === null) return [];
    const found: number[] = [];
    const { file, bytes: size, encoding } = this;
    const whole = to >= size ? size : Math.floor(to / PART) * PART;
    for (let at = Math.floor(from / PART) * PART; at < whole; at += WINDOW) {
      await file.breathe();
      const end = Math.min(at + WINDOW, whole);
      const bytes = end <= file.first.length ? file.first.subarray(at, end) : await file.read(at, end - at);
      if (bytes === null) return undefined;
      found.push(...disagreeingIn(bytes, at, encoding, size));
    }
    return found;
  }

  /** Gives the host its turn. */
  breathe(): Promise<void> {
    return this.file.breathe();
  }

  /** The window from the unit `at`, of at most `most` bytes. It begins a character, and is cut before the unit `to` and
   * between characters; null when the source did not give it. Windows are asked for in the file's order from its start,
   * or from where a reading that knew the encoding stood, so that the first character beyond ASCII is the file's
   * first. */
  async window(at: number, most: number = WINDOW, to: number = this.size): Promise<Window | null> {
    await this.file.breathe();
    const { width, file } = this;
    const from = at * width;
    const length = Math.min(Math.min(Math.floor(most / width), to - at) * width, this.bytes - from);
    let bytes =
      from + length <= file.first.length
        ? file.first.subarray(from, from + length)
        : await file.read(from, Math.max(0, length));
    if (bytes === null) return null;
    let marks = this.marksOf(bytes);
    if (this.open) {
      const high = HIGH.exec(marks);
      if (high !== null && !(await this.judge(from + high.index))) return null;
    }
    if (from + length < Math.min(to * width, this.bytes)) {
      const whole = wholeCharacters(bytes, this.encoding);
      // A window shorter than a character is no window asked for here, so what is not whole is no character.
      if (whole > 0 && whole < bytes.length) {
        bytes = bytes.subarray(0, whole);
        marks = marks.slice(0, whole / width);
      }
    }
    return { at, marks, bytes, last: at + marks.length >= to };
  }

  /** The text of a window's units, those replaced and all counted in `counted`. */
  text(window: Window, from: number, to: number, counted?: Decoded): string {
    const marks = window.marks.slice(from, to);
    let text = marks;
    let replaced = 0;
    if (HIGH.test(marks)) {
      const { width } = this;
      const bytes = window.bytes.subarray(from * width, to * width);
      if (width === 1) {
        if (this.using === null || this.using.encoding !== this.encoding) this.using = decoder(this.encoding);
        text = this.using?.decode(bytes) ?? "";
      }
      if (text.includes("\uFFFD")) replaced = decodeWindow(bytes, this.encoding, false).replaced;
    }
    if (counted !== undefined) {
      counted.replaced += replaced;
      counted.chars += text.length;
    }
    return text;
  }

  /** The units a text takes that holds no character replaced. */
  unitsOf(text: string): number {
    return this.encoding === "utf-8" ? utf8Length(text) : text.length;
  }

  /** The units the first `chars` characters of a window take, from the unit `from`. */
  unitsIn(window: Window, from: number, chars: number): number {
    if (this.encoding !== "utf-8") return chars;
    const { bytes } = window;
    let at = from;
    for (let left = chars; left > 0 && at < bytes.length; ) {
      const [length, whole] = sequenceAt(bytes, at);
      at += length;
      left -= whole && length === 4 ? 2 : 1;
    }
    return at - from;
  }

  // The bytes as one character each: windows-1252 has a character for every byte, and ASCII at its own place.
  // The byte left over at the end of UTF-16 is one replaced by itself, whatever stands before it.
  private marksOf(bytes: Uint8Array): string {
    if (this.width === 1) return decoder("windows-1252")?.decode(bytes) ?? "";
    const whole = bytes.length & ~1;
    const marks = decoder(this.encoding)?.decode(bytes.subarray(0, whole)) ?? "";
    return whole < bytes.length ? `${marks}\uFFFD` : marks;
  }

  // canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
  // A text that is ASCII throughout its first window is judged where it first is not, wherever a piece begins, and by as
  // many bytes as a first window: one stray byte does not settle what the rest is.
  private async judge(at: number): Promise<boolean> {
    const bytes = await this.file.read(at, WINDOW);
    if (bytes === null) return false;
    const read = encodingOf(bytes, null, "text", at + bytes.length < this.file.size);
    this.settle("ok" in read || read.encoding !== "utf-8" ? "windows-1252" : "utf-8");
    return true;
  }
}

function isAscii(bytes: Uint8Array): boolean {
  for (const b of bytes) if (b >= 0x80) return false;
  return true;
}

/** The parts among bytes that stand at `start`, where a part begins, in a file of `size` bytes, that say another
 * encoding than `encoding`. Which 8-bit encoding is not told by bytes, so a part says that it is UTF-8, with every
 * character whole and one beyond ASCII among them, or that it is not. ASCII says neither. */
function disagreeingIn(bytes: Uint8Array, start: number, encoding: string, size: number): readonly number[] {
  const found: number[] = [];
  const strict = decoder("utf-8", true);
  for (let from = 0; from < bytes.length; from += PART) {
    const at = start + from;
    let own = bytes.subarray(from, from + PART);
    // What a cut left of a character at either end says nothing here.
    let cut = 0;
    if (at > 0) while (cut < 3 && ((own[cut] ?? 0) & 0xc0) === 0x80) cut++;
    own = own.subarray(cut);
    if (at + cut + own.length < size) own = own.subarray(0, wholeCharacters(own, "utf-8"));
    if (isAscii(own)) continue;
    let isUtf8 = true;
    try {
      strict?.decode(own);
    } catch {
      isUtf8 = false;
    }
    if (isUtf8 !== (encoding === "utf-8")) found.push(at);
  }
  return found;
}

/** The bytes at `at` that a decoder of UTF-8 reads as one character, and whether they are one or stand for one
 * replaced. */
function sequenceAt(b: Uint8Array, at: number): readonly [length: number, whole: boolean] {
  const lead = b[at] ?? 0;
  if (lead < 0x80) return [1, true];
  const need =
    lead >= 0xc2 && lead <= 0xdf ? 1 : lead >= 0xe0 && lead <= 0xef ? 2 : lead >= 0xf0 && lead <= 0xf4 ? 3 : 0;
  // The bytes that may follow some leads are fewer: no overlong form, no surrogate, nothing above U+10FFFF.
  let low = lead === 0xe0 ? 0xa0 : lead === 0xf0 ? 0x90 : 0x80;
  let high = lead === 0xed ? 0x9f : lead === 0xf4 ? 0x8f : 0xbf;
  let n = 1;
  for (; n <= need; n++) {
    const next = b[at + n] ?? 0;
    if (next < low || next > high) return [n, false];
    low = 0x80;
    high = 0xbf;
  }
  return [n, need > 0];
}
