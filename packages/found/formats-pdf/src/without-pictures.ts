// A copy of a PDF without the data of its pictures and attached files, made from a range source in one pass. A window
// moves over the file: each object found by its header is parsed, and what it is decides whether its stream is copied,
// or passed over unread with its `/Length` said to be 0. Nothing else changes, so a damaged file stays as damaged, and
// an encrypted one as encrypted, as it was. The copy's offsets no longer hold, so its cross-reference sections are
// written again after it, one for one, from the last `startxref` wherever it stands: a reader then finds each object
// where the file's own index places it, and falls back to a scan where it would have for the file itself. Offsets are
// counted as the file counts them, from its signature or from its first byte, and a chain that breaks off breaks off in
// the copy too.

import type { PdfCopy, PdfCopyOptions, PdfCopyWhy, PdfDictMap, PdfRangeSource } from "../contract.ts";
import { getBound, XREF_CHAIN_MAX } from "./bounds.ts";
import { bytesOfBinary, firstAscii, isWhitespace, skipWsBytes, startsAscii } from "./bytes.ts";
import { headerEndingAt, nextHeaderStart, objHeaderAt, pdfVersion } from "./document.ts";
import { PageFallback, RangeXref } from "./page-source.ts";
import { isPictureOrAttachment, isRef, isStream, type Obj, parseWindow } from "./values.ts";
import { writeDict } from "./write.ts";
import { type Section, XrefReader } from "./xref.ts";

/** The most one read asks the source for. */
const READ_BYTES = 1024 * 1024;
/** What the window holds ahead of the place being examined, so that any object the reader takes is whole in it. */
const aheadBytes = (): number => getBound("direct_object") + 64 * 1024;
/** What it keeps behind that place, for the numbers of a header found by its last byte. */
const BEHIND_BYTES = 1024;

const EMPTIED = bytesOfBinary(" /Length 0 ");
const END = "endstream";
const SPACE = 0x20;

/** What is held of the file's index, and of the objects it places, to find a length stated in another object. */
const LENGTH_CEILINGS = { raw: 4 * 1024 * 1024, decoded: 4 * 1024 * 1024 };

/** An index's rows: the entry's kind, then two numbers of four bytes. */
const ROW_BYTES = 9;
/** The object number the index sections are written under: high enough that no file is known to use it. */
const INDEX_NUMBER = 8388605;
/** Where a chain that breaks off goes on in the copy: past the end of any file, so that no reader finds a section. */
const NOWHERE = 0xffffffff;
/** The entries of a section's dictionary that say how it was written. */
const INDEX_KEYS = new Set([
  "Type",
  "W",
  "Index",
  "Length",
  "Filter",
  "F",
  "DecodeParms",
  "DP",
  "Prev",
  "XRefStm",
  "Size",
]);

class NoCopy {
  readonly why: PdfCopyWhy;
  constructor(why: PdfCopyWhy) {
    this.why = why;
  }
}

/** The copy as it is written: its bytes, and where each run of the file copied whole now stands. */
class Copy {
  readonly bytes: Uint8Array;
  used = 0;
  private readonly most: number;
  // Each run's first offset in the file, and in the copy.
  private readonly from = [0];
  private readonly to = [0];

  constructor(most: number, room: number) {
    this.most = most;
    this.bytes = new Uint8Array(most + room);
  }

  add(piece: Uint8Array): void {
    if (this.used + piece.length > this.most) throw new NoCopy("over-bound");
    this.bytes.set(piece, this.used);
    this.used += piece.length;
  }

  /** Says that what is added next is the file's from `offset`. */
  resumeAt(offset: number): void {
    this.from.push(offset);
    this.to.push(this.used);
  }

  /** Where the file's byte at `offset` stands in the copy; for one not copied, where it would have. */
  place(offset: number): number {
    let lo = 0;
    let hi = this.from.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.from[mid]! <= offset) lo = mid;
      else hi = mid - 1;
    }
    return Math.min(this.to[lo]! + Math.max(0, offset - this.from[lo]!), this.to[lo + 1] ?? this.most);
  }
}

/** The part of the file held: `at` is the place examined, and all before `copied` is in the copy or passed over. */
class Window {
  private readonly source: PdfRangeSource;
  private readonly copy: Copy;
  private readonly ahead = aheadBytes();
  private readonly held = new Uint8Array(BEHIND_BYTES + this.ahead + READ_BYTES);
  private length = 0;
  private copied = 0;
  /** The file's offset of the window's first byte. */
  base = 0;
  at = 0;

  constructor(source: PdfRangeSource, copy: Copy) {
    this.source = source;
    this.copy = copy;
  }

  get bytes(): Uint8Array {
    return this.held.subarray(0, this.length);
  }

  get isAtEnd(): boolean {
    return this.base + this.length >= this.source.size;
  }

  async read(offset: number, length: number): Promise<Uint8Array> {
    const want = Math.min(length, this.source.size - offset);
    if (want <= 0) return new Uint8Array(0);
    let got: unknown = null;
    try {
      got = await this.source.readRange(offset, want);
    } catch {
      // Answered below, as a source that gives something else is.
    }
    if (!(got instanceof Uint8Array) || got.length !== want) throw new NoCopy("range-unreadable");
    return got;
  }

  /** Copies what is held up to `end`, unless it was passed over. */
  copyTo(end: number): void {
    if (end <= this.copied) return;
    this.copy.add(this.held.subarray(this.copied, end));
    this.copied = end;
  }

  /** Reads on until the window holds all that may be needed after `at`, or the file ends. */
  async fill(): Promise<void> {
    while (!this.isAtEnd && this.length - this.at < this.ahead) {
      this.copyTo(this.at - BEHIND_BYTES);
      const start = Math.min(this.copied, Math.max(0, this.at - BEHIND_BYTES));
      this.held.copyWithin(0, start, this.length);
      this.base += start;
      this.length -= start;
      this.copied -= start;
      this.at -= start;
      const got = await this.read(this.base + this.length, READ_BYTES);
      this.held.set(got, this.length);
      this.length += got.length;
    }
  }

  /** Passes over the file from `at` to `offset`, copying it or not. */
  async goTo(offset: number, isCopied: boolean): Promise<void> {
    if (!isCopied && offset > this.base + this.length) {
      this.base = offset;
      this.length = 0;
      this.at = 0;
      this.copied = 0;
      return;
    }
    while (this.base + this.length < offset) {
      this.at = this.length;
      await this.fill();
    }
    this.at = offset - this.base;
    if (!isCopied) this.copied = this.at;
  }

  /** Passes over the file from `at` to the next `endstream`, or to its end. */
  async goToEndOfStream(isCopied: boolean): Promise<void> {
    for (;;) {
      const end = firstAscii(this.bytes, END, this.at);
      if (end >= 0 || this.isAtEnd) {
        this.at = end >= 0 ? end : this.length;
        if (!isCopied) this.copied = this.at;
        return;
      }
      this.at = Math.max(this.at, this.length - END.length);
      if (!isCopied) this.copied = this.at;
      await this.fill();
    }
  }

  /** Whether `endstream` stands at the file's `offset`, white space first allowed. */
  async endsAt(offset: number): Promise<boolean> {
    const near = offset - this.base;
    const bytes = near + 32 <= this.length ? this.held.subarray(near, near + 32) : await this.read(offset, 32);
    return startsAscii(bytes, skipWsBytes(bytes, 0), END);
  }
}

/** Where the `>>` stands that closes the dictionary of the stream whose data begins at `start`, or -1. */
function closingBefore(bytes: Uint8Array, start: number): number {
  let at = start - 1;
  while (isWhitespace(bytes[at])) at--;
  at -= "stream".length;
  while (isWhitespace(bytes[at])) at--;
  return startsAscii(bytes, at - 1, ">>") ? at - 1 : -1;
}

/** The lengths of streams, one stated in another object followed there through the file's own index. */
class Lengths {
  private xref: RangeXref | null;

  constructor(source: PdfRangeSource) {
    this.xref = new RangeXref(source, LENGTH_CEILINGS);
  }

  /** The length `stated` gives, or null for none that can be found. */
  async of(stated: Obj | undefined): Promise<number | null> {
    if (!isRef(stated)) return typeof stated === "number" ? stated : null;
    if (this.xref === null) return null;
    const { xref } = this;
    // An index that cannot be followed is not tried again.
    this.xref = null;
    try {
      await xref.sections();
      this.xref = xref;
      return await xref.num(stated);
    } catch (e) {
      if (!(e instanceof PageFallback)) throw e;
      if (e.why === "range-unreadable") throw new NoCopy("range-unreadable");
      return null;
    }
  }
}

async function copyInto(copy: Copy, source: PdfRangeSource): Promise<void> {
  const window = new Window(source, copy);
  const lengths = new Lengths(source);
  // The next object's header, in the file's offsets: no object is parsed past it.
  let fence = -1;
  for (;;) {
    await window.fill();
    const { bytes } = window;
    const j = bytes.indexOf(0x6a, window.at);
    if (j !== window.at) {
      window.at = j < 0 ? bytes.length : j;
      if (j < 0 && window.isAtEnd) break;
      // What follows the letter must be held too.
      continue;
    }
    window.at = j + 1;
    if (headerEndingAt(bytes, j) === null) continue;
    if (fence <= window.base + j) fence = window.base + nextHeaderStart(bytes, j + 1);
    const parsed = parseWindow(bytes, j + 1, 512, fence - window.base);
    if (parsed === null || "over" in parsed) continue;
    const { value } = parsed;
    if (!isStream(value)) {
      window.at = Math.min(bytes.length, Math.max(window.at, j + 1 + parsed.len));
      continue;
    }
    const closing = isPictureOrAttachment(value.dict) ? closingBefore(bytes, value.start) : -1;
    const isCopied = closing < 0;
    window.at = value.start;
    if (!isCopied) {
      window.copyTo(closing);
      // A key stated twice has its later value.
      copy.add(EMPTIED);
      window.copyTo(value.start);
    }
    // Data that is copied need not have its end found: what follows a false one is copied too.
    const { Length: stated } = value.dict;
    const length = isCopied ? stated : await lengths.of(stated);
    const end = typeof length === "number" && length >= 0 ? window.base + value.start + length : -1;
    if (Number.isInteger(end) && end >= 0 && end < source.size && (await window.endsAt(end))) {
      await window.goTo(end, isCopied);
    } else await window.goToEndOfStream(isCopied);
    if (!isCopied) copy.resumeAt(window.base + window.at);
  }
  window.copyTo(window.at);
}

/** Writes `sections`, the newest first, after what the copy holds, and leaves the copy as it was when they do not fit
 *  or have more entries than the reader takes. Every offset, the file's and the copy's, is counted from `origin`. */
function writeSections(copy: Copy, sections: readonly Section[], origin: number, breaksOff: boolean): number | null {
  const { bytes } = copy;
  const before = copy.used;
  let previous: number | null = breaksOff ? NOWHERE : null;
  try {
    for (const section of [...sections].reverse()) {
      const runs: [first: number, count: number][] = [];
      let rows = 0;
      section.each?.((n) => {
        const run = runs[runs.length - 1];
        if (run !== undefined && run[0] + run[1] === n) run[1]++;
        else runs.push([n, 1]);
        if (++rows > getBound("objects")) throw new NoCopy("over-bound");
      });
      const last = runs.reduce((most, [first, count]) => Math.max(most, first + count), 0);
      const { Size: size } = section.trailer;
      const about =
        ` /Type /XRef /Size ${typeof size === "number" ? size : last} /W [1 4 4] /Index [${runs.flat().join(" ")}]` +
        `${previous === null ? "" : ` /Prev ${previous}`} /Length ${rows * ROW_BYTES}`;
      copy.add(bytesOfBinary("\n"));
      const start = copy.used;
      const dictionary = writeDict(section.trailer as PdfDictMap, ({ n, g }) => `${n} ${g} R`, INDEX_KEYS, about);
      copy.add(bytesOfBinary(`${INDEX_NUMBER} 0 obj\n${dictionary}\nstream\n`));
      const table = new Uint8Array(rows * ROW_BYTES);
      const view = new DataView(table.buffer);
      let row = 0;
      section.each?.((n, entry) => {
        view.setUint8(row, entry.type);
        if (entry.type === 1) {
          const at = copy.place(origin + entry.off);
          const header = objHeaderAt(bytes, at);
          view.setUint32(row + 1, at - origin);
          view.setUint32(row + 5, header !== null && header.num === n ? header.gen : 0);
        } else if (entry.type === 2) {
          view.setUint32(row + 1, entry.stm);
          view.setUint32(row + 5, entry.idx);
        }
        row += ROW_BYTES;
      });
      copy.add(table);
      copy.add(bytesOfBinary("\nendstream\nendobj\n"));
      previous = start - origin;
    }
    return previous;
  } catch (e) {
    if (!(e instanceof NoCopy)) throw e;
    copy.used = before;
    return null;
  }
}

/** Writes the file's own index again after the copy's first `kept` bytes, and gives its offset as the copy is to state
 *  it; null where the file has none that a reader would follow. */
function indexAgain(copy: Copy, kept: number): number | null {
  const file = copy.bytes.subarray(0, kept);
  const signature = firstAscii(file.subarray(0, 1024), "%PDF-");
  for (const origin of new Set([signature, 0])) {
    const xref = new XrefReader(file, (offset) => copy.place(origin + offset), kept);
    const all = xref.sections();
    const chain = all.slice(0, xref.chained);
    // One longer than is followed would lose, unsaid, the objects only its rest places.
    const isFollowed = xref.complete || chain.length < XREF_CHAIN_MAX;
    if (isFollowed && chain.some((section) => section.trailer.Root !== undefined))
      return writeSections(copy, chain, origin, !xref.complete);
  }
  return null;
}

async function copied(source: PdfRangeSource, { maxBytes, room = 0 }: PdfCopyOptions): Promise<PdfCopy> {
  const isWhole = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
  if (!isWhole(source.size) || source.size === 0 || !isWhole(maxBytes) || !isWhole(room)) throw new NoCopy("no-source");
  const copy = new Copy(maxBytes, room);
  await copyInto(copy, source);
  const kept = copy.used;
  if (pdfVersion(copy.bytes.subarray(0, kept)) === null) throw new NoCopy("not-a-pdf");
  const index = indexAgain(copy, kept);
  const closing = index === null ? new Uint8Array(0) : bytesOfBinary(`startxref\n${index}\n%%EOF\n`);
  // Readers look for the closing index at the very end, and the bytes between hold nothing.
  const end = maxBytes - closing.length;
  if (end < copy.used) throw new NoCopy("over-bound");
  copy.bytes.fill(SPACE, copy.used, end);
  copy.bytes.set(closing, end);
  return { ok: true, bytes: copy.bytes, kept };
}

export async function pdfWithoutPictures(
  source: PdfRangeSource,
  options: PdfCopyOptions,
): Promise<PdfCopy | { readonly ok: false; readonly why: PdfCopyWhy }> {
  try {
    return await copied(source, options);
  } catch (e) {
    return { ok: false, why: e instanceof NoCopy ? e.why : "unreadable" };
  }
}
