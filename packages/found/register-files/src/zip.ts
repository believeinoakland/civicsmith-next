// A ZIP archive read as it passes, from its first file on, since its list of files stands at its end, which a body still
// open hasn't reached. Each file's own head tells what it is; at the end the list must say the same of every one of
// them, so that an archive which another tool could read otherwise is told as damaged.

import { crcOf } from "./crc32.ts";
import { Inflate, type InflateState } from "./inflate.ts";
import { type Pieces, Unread, viewOf } from "./pieces.ts";
import { strictUtf8, utf8 } from "./runtime.ts";
import { Sha256 } from "./sha256.ts";
import {
  type InflateWritten,
  inflated,
  inflateFrom,
  Marks,
  type Place,
  SLICE,
  type Unpacking,
  written,
} from "./unpacking.ts";

/** One file of the archive as its own head tells it, while its bytes pass. */
type Entry = {
  readonly isRead: boolean;
  /** How its bytes pass: `raw`, as they are packed, since they are not read; `stored` or `deflated`. */
  readonly as: "raw" | "stored" | "deflated";
  /** Its head's place, its name's SHA-256, how it is packed, and whether it is locked. A name may be longer than a place
   *  in a file may be, so none is carried. */
  readonly head: number;
  readonly name: string;
  readonly method: number;
  readonly isLocked: boolean;
  /** What its head says of it; the sizes `null` where only what follows its bytes does. */
  readonly crc: number;
  readonly packed: number | null;
  readonly unpacked: number | null;
  readonly isFollowed: boolean;
  readonly isWide: boolean;
  // What passed of it.
  readonly packedMet: number;
  readonly unpackedMet: number;
  readonly crcMet: number;
};

type State = {
  readonly at: number;
  /** The place in the file that is read. */
  readonly out: number;
  readonly entry: Entry | null;
  readonly inflate: InflateState | null;
  /** Whether the file that is read has been met. */
  readonly hasFile: boolean;
  /** How many files passed, and a number over what their heads say of them, in any order; and the same of the list. */
  readonly files: number;
  readonly sums: readonly number[];
  readonly listed: number;
  readonly listedSums: readonly number[];
  /** Where the list begins, `null` before it. */
  readonly listFrom: number | null;
};

export type ZipState = Omit<State, "inflate"> & { readonly in: "zip"; readonly inflate: InflateWritten | null };

const FILE = 0x04034b50;
const LISTED = 0x02014b50;
const END = 0x06054b50;
const WIDE_END = 0x06064b50;
const WIDE_END_AT = 0x07064b50;
const FOLLOWS = 0x08074b50;
const LOCKED = 1;
const FOLLOWED = 8;
const STORED = 0;
const DEFLATED = 8;
const FULL = 0xffffffff;

export const isZip = (head: Uint8Array): boolean =>
  head[0] === 0x50 && head[1] === 0x4b && ((head[2] === 3 && head[3] === 4) || (head[2] === 5 && head[3] === 6));

/** The names of the parts that an office file's archive begins with, by which it is told from an archive of files. */
const OFFICE = /^(?:\[Content_Types\]\.xml|mimetype|(?:_rels|docProps|xl|customXml|META-INF)\/)/;

/** Whether a ZIP is an office file, by its first file's name. */
export const isOffice = (head: Uint8Array): boolean => {
  const length = (head[26] ?? 0) + (head[27] ?? 0) * 256;
  return OFFICE.test(String.fromCharCode(...head.subarray(30, 30 + Math.min(length, 64))));
};

/** The characters above ASCII of code page 437, in which a name is written that isn't said to be UTF-8. */
const CP437 =
  "ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00a0";

/** The ways a name may be read: as UTF-8 where it is that, and in the old page. */
function namesOf(bytes: Uint8Array): readonly string[] {
  const old = Array.from(bytes, (one) => (one < 128 ? String.fromCharCode(one) : (CP437[one - 128] ?? ""))).join("");
  try {
    return [strictUtf8.decode(bytes), old];
  } catch {
    return [old];
  }
}

const wideAt = (view: DataView, at: number): number => Number(view.getBigUint64(at, true));

/** The sizes and the place that stand in a file's extra field where they are too large for its head. */
function wideOf(extra: Uint8Array): DataView | null {
  const view = viewOf(extra);
  for (let at = 0; at + 4 <= extra.length; ) {
    const length = view.getUint16(at + 2, true);
    if (at + 4 + length > extra.length) return null;
    if (view.getUint16(at, true) === 1) return new DataView(extra.buffer, extra.byteOffset + at + 4, length);
    at += 4 + length;
  }
  return null;
}

/** The numbers given in their order, each taken from the extra field where it is too large for its place. */
function widened(extra: Uint8Array, given: readonly number[]): readonly number[] {
  const wide = wideOf(extra);
  let at = 0;
  return given.map((one) => {
    if (one !== FULL || wide === null) return one;
    if (at + 8 > wide.byteLength) throw new Unread("file_damaged");
    at += 8;
    return wideAt(wide, at - 8);
  });
}

type Said = Pick<Entry, "head" | "name" | "method" | "isLocked" | "crc"> & {
  readonly packed: number;
  readonly unpacked: number;
};

/** Adds one file to a number over many, which is the same in whatever order they come. */
function added(sums: readonly number[], said: Said): readonly number[] {
  const hash = new Sha256();
  const { head, name, method, isLocked, crc, packed, unpacked } = said;
  hash.update(utf8.encode([head, name, method, isLocked, crc, packed, unpacked].join(" ")));
  const digest = hash.digest();
  return [0, 8, 16, 24].map((at, one) => ((sums[one] ?? 0) + Number.parseInt(digest.slice(at, at + 8), 16)) % 2 ** 32);
}

function digestOf(bytes: Uint8Array): string {
  const hash = new Sha256();
  hash.update(bytes);
  return hash.digest();
}

export class Zip implements Unpacking {
  readonly #pieces: Pieces;
  readonly #marks = new Marks<State>();
  #s: Omit<State, "at" | "inflate">;
  #inflate: Inflate | null;
  /** The name asked for, and that of the file read, as it was asked for or as the archive writes it. */
  readonly #inside: string | null;
  #name: string;

  private constructor(pieces: Pieces, inside: string | null, from: ZipState | null) {
    this.#pieces = pieces;
    this.#inside = inside;
    this.#name = inside ?? "";
    this.#inflate = inflateFrom(from?.inflate ?? null);
    this.#s = from ?? {
      out: 0,
      entry: null,
      hasFile: false,
      files: 0,
      sums: [0, 0, 0, 0],
      listed: 0,
      listedSums: [0, 0, 0, 0],
      listFrom: null,
    };
  }

  /** Opens an archive at the file of a name, or at its only one, and answers that name and, where the archive says it
   *  before, the file's size. */
  static async open(
    pieces: Pieces,
    inside: string | null,
  ): Promise<{ readonly file: Zip; readonly name: string; readonly size: number | null }> {
    const zip = new Zip(pieces, inside, null);
    while (zip.#s.entry?.isRead !== true) {
      if (zip.#s.entry !== null) await zip.#pass();
      else if (await zip.#head()) throw new Unread("not_in_archive");
    }
    return { file: zip, name: zip.#name, size: zip.#s.entry.unpacked };
  }

  static from(pieces: Pieces, inside: string | null, state: ZipState): Zip {
    return new Zip(pieces, inside, state);
  }

  async next(): Promise<Uint8Array | null> {
    this.#marks.add(this.#s.out, this.#state);
    if (this.#s.entry?.isRead !== true) return null;
    const chunk = await this.#pass();
    if (chunk !== null) this.#s = { ...this.#s, out: this.#s.out + chunk.length };
    // Where the file ended is a place too.
    else this.#marks.add(this.#s.out, this.#state);
    return chunk;
  }

  async finish(most: number): Promise<boolean> {
    const until = this.#pieces.at + most;
    let isOver = false;
    while (!isOver && this.#pieces.at < until) {
      if (this.#s.entry === null) isOver = await this.#head();
      else await this.#pass();
    }
    this.#marks.add(this.#s.out, this.#state);
    return isOver;
  }

  /** Reads on in the file that is open. Answers `null` at its end, once all that the archive says of it is found so. */
  async #pass(): Promise<Uint8Array | null> {
    const entry = this.#s.entry as Entry;
    const left = entry.packed === null ? Number.POSITIVE_INFINITY : entry.packed - entry.packedMet;
    let packed = 0;
    let chunk: Uint8Array | null = null;
    if (this.#inflate !== null)
      chunk = await inflated(
        this.#inflate,
        this.#pieces,
        () => left - packed,
        (count) => {
          packed += count;
        },
      );
    else if (left > 0) {
      chunk = await this.#pieces.next(Math.min(SLICE, left));
      if (chunk === null) throw new Unread("file_damaged");
      packed = chunk.length;
    }
    const met: Entry = {
      ...entry,
      packedMet: entry.packedMet + packed,
      unpackedMet: entry.unpackedMet + (chunk?.length ?? 0),
      crcMet: chunk === null || entry.as === "raw" ? entry.crcMet : crcOf(entry.crcMet, chunk),
    };
    this.#s = { ...this.#s, entry: met };
    if (chunk === null) await this.#endEntry(met);
    return chunk;
  }

  async #endEntry(entry: Entry): Promise<void> {
    const followed = entry.isFollowed ? await this.#followed(entry) : null;
    const said = {
      crc: followed?.crc ?? entry.crc,
      packed: followed?.packed ?? entry.packed ?? 0,
      unpacked: followed?.unpacked ?? entry.unpacked ?? 0,
    };
    const isAsSaid =
      said.packed === entry.packedMet &&
      (entry.as === "raw" || (said.crc === entry.crcMet && said.unpacked === entry.unpackedMet)) &&
      (entry.unpacked === null || said.unpacked === entry.unpacked);
    if (!isAsSaid) throw new Unread("file_damaged");
    this.#inflate = null;
    this.#s = {
      ...this.#s,
      entry: null,
      hasFile: this.#s.hasFile || entry.isRead,
      files: this.#s.files + 1,
      sums: added(this.#s.sums, { ...entry, ...said }),
    };
  }

  /** What stands after a file's bytes where its head didn't say it all: its number and its sizes, with a mark before
   *  them or without. */
  async #followed(entry: Entry): Promise<{ readonly crc: number; readonly packed: number; readonly unpacked: number }> {
    const first = viewOf(await this.#pieces.whole(4)).getUint32(0, true);
    const crc = first === FOLLOWS ? viewOf(await this.#pieces.whole(4)).getUint32(0, true) : first;
    const sizes = await this.#pieces.whole(8);
    const [packed, unpacked] = [viewOf(sizes).getUint32(0, true), viewOf(sizes).getUint32(4, true)];
    // Some write the wide form without saying so. Its second half of the first size stands where the second size would.
    const isWide = entry.isWide || (unpacked === 0 && entry.as !== "raw" && entry.unpackedMet > 0);
    if (!isWide) return { crc, packed, unpacked };
    const more = await this.#pieces.whole(8);
    return { crc, packed: wideAt(viewOf(sizes), 0), unpacked: wideAt(viewOf(more), 0) };
  }

  /** Reads the next head, of a file or of the list, and says whether the archive has ended, whole. */
  async #head(): Promise<boolean> {
    const at = this.#pieces.at;
    const is = viewOf(await this.#pieces.whole(4)).getUint32(0, true);
    if (is === FILE && this.#s.listFrom === null) await this.#fileHead(at);
    else if (is === LISTED) {
      if (!this.#s.hasFile) throw new Unread("not_in_archive");
      if (this.#s.listFrom === null) this.#s = { ...this.#s, listFrom: at };
      await this.#listed();
    } else if (is === END || is === WIDE_END) {
      if (!this.#s.hasFile) throw new Unread("not_in_archive");
      await this.#end(at, is === WIDE_END);
      return true;
    } else throw new Unread("file_damaged");
    return false;
  }

  async #fileHead(head: number): Promise<void> {
    const view = viewOf(await this.#pieces.whole(26));
    const flags = view.getUint16(2, true);
    const method = view.getUint16(4, true);
    const bytes = await this.#pieces.whole(view.getUint16(22, true));
    const name = digestOf(bytes);
    const extra = await this.#pieces.whole(view.getUint16(24, true));
    const [unpacked = 0, packed = 0] = widened(extra, [view.getUint32(18, true), view.getUint32(14, true)]);
    const isLocked = (flags & LOCKED) !== 0;
    const isFollowed = (flags & FOLLOWED) !== 0;
    const isUnsaid = isFollowed && packed === 0 && unpacked === 0;
    const names = namesOf(bytes);
    const isFolder = names[0]?.endsWith("/") === true;
    const isRead = this.#inside === null ? !isFolder : names.includes(this.#inside);
    if (isRead) {
      // A second one of the name could be the one that another tool gives.
      if (this.#s.hasFile) throw new Unread(this.#inside === null ? "not_in_archive" : "file_damaged");
      if (isLocked) throw new Unread("file_locked");
      if (method !== STORED && method !== DEFLATED) throw new Unread("file_damaged");
      this.#name = this.#inside ?? names[0] ?? "";
    }
    if (isUnsaid && isLocked) throw new Unread("file_locked");
    // Nothing tells where the bytes of a file end that is not packed and whose size stands after it.
    if (isUnsaid && method !== DEFLATED && !isFolder) throw new Unread("file_damaged");
    const as = !isRead && !isUnsaid ? "raw" : method === DEFLATED ? "deflated" : "stored";
    this.#inflate = as === "deflated" ? new Inflate() : null;
    const entry: Entry = {
      isRead,
      as,
      head,
      name,
      method,
      isLocked,
      crc: view.getUint32(10, true),
      packed: isUnsaid && method === DEFLATED ? null : packed,
      unpacked: isUnsaid ? null : unpacked,
      isFollowed,
      isWide: wideOf(extra) !== null,
      packedMet: 0,
      unpackedMet: 0,
      crcMet: 0,
    };
    this.#s = { ...this.#s, entry };
  }

  /** Reads what the list says of one file. */
  async #listed(): Promise<void> {
    const view = viewOf(await this.#pieces.whole(42));
    const name = digestOf(await this.#pieces.whole(view.getUint16(24, true)));
    const extra = await this.#pieces.whole(view.getUint16(26, true));
    await this.#pieces.whole(view.getUint16(28, true));
    const given = [view.getUint32(20, true), view.getUint32(16, true), view.getUint32(38, true)];
    const [unpacked = 0, packed = 0, head = 0] = widened(extra, given);
    const isLocked = (view.getUint16(4, true) & LOCKED) !== 0;
    const said: Said = {
      head,
      name,
      method: view.getUint16(6, true),
      isLocked,
      crc: view.getUint32(12, true),
      packed,
      unpacked,
    };
    this.#s = { ...this.#s, listed: this.#s.listed + 1, listedSums: added(this.#s.listedSums, said) };
  }

  /** Reads the archive's end, and holds all that passed to what it says. */
  async #end(at: number, isWide: boolean): Promise<void> {
    const { files, sums, listed, listedSums, listFrom } = this.#s;
    let wide: readonly number[] | null = null;
    if (isWide) {
      const size = wideAt(viewOf(await this.#pieces.whole(8)), 0);
      if (size < 44 || size > 65_536) throw new Unread("file_damaged");
      const view = viewOf(await this.#pieces.whole(size));
      wide = [wideAt(view, 20), wideAt(view, 28), wideAt(view, 36)];
      const where = viewOf(await this.#pieces.whole(24));
      if (where.getUint32(0, true) !== WIDE_END_AT || wideAt(where, 8) !== at || where.getUint32(20, true) !== END)
        throw new Unread("file_damaged");
    }
    const view = viewOf(await this.#pieces.whole(18));
    const said = [view.getUint16(6, true), view.getUint32(8, true), view.getUint32(12, true)];
    const most = [0xffff, FULL, FULL];
    const [count, size, from] = said.map((one, of) => (one === most[of] && wide !== null ? wide[of] : one));
    await this.#pieces.whole(view.getUint16(16, true));
    const isWhole =
      (await this.#pieces.next(1)) === null &&
      count === files &&
      listed === files &&
      from === listFrom &&
      size === at - (listFrom ?? at) &&
      sums.every((one, of) => one === listedSums[of]);
    if (!isWhole) throw new Unread("file_damaged");
  }

  get #state(): State {
    // What the unpacking was given and hasn't read yet is read again.
    const unread = this.#inflate?.unread ?? 0;
    const { entry } = this.#s;
    return {
      ...this.#s,
      entry: entry === null ? null : { ...entry, packedMet: entry.packedMet - unread },
      at: this.#pieces.at - unread,
      inflate: this.#inflate?.state ?? null,
    };
  }

  place(at: number): Place {
    const mark = this.#marks.before(at);
    return { state: { ...mark.state, in: "zip", inflate: written(mark.state.inflate) }, pass: at - mark.at };
  }

  leave(at: number): void {
    this.#marks.leave(at);
  }

  close(): Promise<void> {
    return this.#pieces.close();
  }
}
