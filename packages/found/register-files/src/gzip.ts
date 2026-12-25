// A gzip file: one file, in one part or in several that follow one another.

import { crcOf } from "./crc32.ts";
import { Inflate, type InflateState } from "./inflate.ts";
import { joined, type Pieces, Unread, viewOf } from "./pieces.ts";
import { strictUtf8, windows1252 } from "./runtime.ts";
import { type InflateWritten, inflated, inflateFrom, Marks, type Place, type Unpacking, written } from "./unpacking.ts";

type State = {
  /** The place in the archive, and in the file unpacked. */
  readonly at: number;
  readonly out: number;
  /** Of the part that is being read. */
  readonly crc: number;
  readonly size: number;
  readonly inflate: InflateState | null;
};

export type GzipState = Omit<State, "inflate"> & { readonly in: "gzip"; readonly inflate: InflateWritten | null };

const HAS_CRC = 2;
const HAS_EXTRA = 4;
const HAS_NAME = 8;
const HAS_COMMENT = 16;

export const isGzip = (head: Uint8Array): boolean => head[0] === 0x1f && head[1] === 0x8b;

export class Gzip implements Unpacking {
  readonly #pieces: Pieces;
  readonly #marks = new Marks<State>();
  #out: number;
  #crc: number;
  #size: number;
  #inflate: Inflate | null;

  private constructor(pieces: Pieces, from: GzipState | null) {
    this.#pieces = pieces;
    this.#out = from?.out ?? 0;
    this.#crc = from?.crc ?? 0;
    this.#size = from?.size ?? 0;
    this.#inflate = from === null ? new Inflate() : inflateFrom(from.inflate);
  }

  /** Opens an archive, and answers the name it gives its file, if it gives one. */
  static async open(pieces: Pieces): Promise<{ readonly file: Gzip; readonly name: string | null }> {
    const name = await headOf(pieces);
    return { file: new Gzip(pieces, null), name };
  }

  static from(pieces: Pieces, state: GzipState): Gzip {
    return new Gzip(pieces, state);
  }

  async next(): Promise<Uint8Array | null> {
    for (;;) {
      this.#marks.add(this.#out, this.#state);
      if (this.#inflate === null) return null;
      const chunk = await inflated(
        this.#inflate,
        this.#pieces,
        () => Number.POSITIVE_INFINITY,
        () => undefined,
      );
      if (chunk !== null) {
        this.#crc = crcOf(this.#crc, chunk);
        this.#size += chunk.length;
        this.#out += chunk.length;
        return chunk;
      }
      const end = viewOf(await this.#pieces.whole(8));
      if (end.getUint32(0, true) !== this.#crc || end.getUint32(4, true) !== this.#size % 2 ** 32)
        throw new Unread("file_damaged");
      const more = await this.#pieces.take(2);
      this.#pieces.back(more);
      if (more.length > 0) await headOf(this.#pieces);
      this.#inflate = more.length > 0 ? new Inflate() : null;
      this.#crc = 0;
      this.#size = 0;
    }
  }

  finish(): Promise<boolean> {
    return Promise.resolve(true);
  }

  get #state(): State {
    const at = this.#pieces.at - (this.#inflate?.unread ?? 0);
    return { at, out: this.#out, crc: this.#crc, size: this.#size, inflate: this.#inflate?.state ?? null };
  }

  place(at: number): Place {
    const mark = this.#marks.before(at);
    const state: GzipState = { in: "gzip", ...mark.state, inflate: written(mark.state.inflate) };
    return { state, pass: at - mark.at };
  }

  leave(at: number): void {
    this.#marks.leave(at);
  }

  close(): Promise<void> {
    return this.#pieces.close();
  }
}

/** Reads the head of a part, and answers the name it gives. */
async function headOf(pieces: Pieces): Promise<string | null> {
  const head = await pieces.whole(10);
  const flags = head[3] ?? 0;
  if (!isGzip(head) || head[2] !== 8 || flags > 31) throw new Unread("file_damaged");
  if (flags & HAS_EXTRA) {
    const length = await pieces.whole(2);
    await pieces.whole((length[0] ?? 0) + (length[1] ?? 0) * 256);
  }
  const name = flags & HAS_NAME ? await textOf(pieces) : null;
  if (flags & HAS_COMMENT) await textOf(pieces);
  if (flags & HAS_CRC) await pieces.whole(2);
  if (name === null || name.length === 0) return null;
  try {
    return strictUtf8.decode(name);
  } catch {
    return windows1252.decode(name);
  }
}

/** Bytes up to a zero. */
async function textOf(pieces: Pieces): Promise<Uint8Array> {
  let text: Uint8Array = new Uint8Array(0);
  for (;;) {
    const bytes = await pieces.next(1024);
    if (bytes === null || text.length > 65_536) throw new Unread("file_damaged");
    const end = bytes.indexOf(0);
    if (end < 0) {
      text = joined(text, bytes);
      continue;
    }
    pieces.back(bytes.subarray(end + 1));
    return joined(text, bytes.subarray(0, end));
  }
}
