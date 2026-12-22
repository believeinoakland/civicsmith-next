// A capture read from the file store, held there as one file or in parts, and held to its digest. A small one is read
// whole; one too large to hold is digested as it streams past, and then read by ranges of the very files digested.

/** The file store, as far as the worker uses it. */
export type Captures = Pick<R2Bucket, "get">;

/** One file of the store that holds the whole of a capture or a part of it. `size` is null until it is known. */
export interface Piece {
  readonly key: string;
  readonly size: number | null;
}

/** The file store could not give a file it was asked for. */
export class FileStoreFailed extends Error {}

/** The file store gave bytes that are not the capture's. */
export class DigestMismatched extends Error {}

/** The file store holds nothing under a piece's key. */
export class PieceAbsent extends Error {
  /** The piece's place in the capture. */
  readonly index: number;
  /** Whether the store gave the piece before, and lost it while the capture was read. */
  readonly isLost: boolean;
  constructor(index: number, isLost: boolean) {
    super("a piece of the capture is not held");
    this.index = index;
    this.isLost = isLost;
  }
}

/** The most one read of a range asks the store for, and how many such blocks are held: a page's objects lie near one
 *  another, and each is read by its own small range. */
const BLOCK_BYTES = 1024 * 1024;
const BLOCKS_HELD = 8;

const hex = (digest: ArrayBuffer): string =>
  Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** A capture larger than is held at once, its digest found to be its own. `failure` is the error a range could not be
 *  read for, null while there is none: a reader that answers a failed read as a damaged file would otherwise hide that
 *  the store was at fault. */
export interface CaptureRanges {
  readonly size: number;
  readonly failure: unknown;
  readRange(offset: number, length: number): Promise<Uint8Array>;
  /** Lets go of what is held of the file. */
  release(): void;
}

export class Capture {
  readonly size: number;
  readonly #store: Captures;
  readonly #digest: string;
  readonly #pieces: readonly { readonly key: string; readonly start: number; readonly size: number }[];
  // The file asked for to learn its size, until it is read.
  #first: R2ObjectBody | null;
  // How many pieces, from the first, the store has given.
  #given = 0;

  private constructor(
    store: Captures,
    digest: string,
    sized: readonly { readonly key: string; readonly size: number }[],
    first: R2ObjectBody | null,
  ) {
    let start = 0;
    this.#pieces = sized.map(({ key, size }) => {
      const piece = { key, start, size };
      start += size;
      return piece;
    });
    this.size = start;
    this.#store = store;
    this.#digest = digest;
    this.#first = first;
  }

  /** The capture of these pieces, in order. The store is asked only for a file whose size is not stated. */
  static async open(store: Captures, digest: string, pieces: readonly Piece[]): Promise<Capture> {
    let first: R2ObjectBody | null = null;
    const sized: { key: string; size: number }[] = [];
    for (const [index, { key, size }] of pieces.entries()) {
      if (size === null) {
        first = await Capture.#get(store, key);
        if (first === null) throw new PieceAbsent(index, false);
      }
      sized.push({ key, size: size ?? first?.size ?? 0 });
    }
    return new Capture(store, digest, sized, first);
  }

  static async #get(store: Captures, key: string, range?: R2Range): Promise<R2ObjectBody | null> {
    try {
      return await (range === undefined ? store.get(key) : store.get(key, { range }));
    } catch (cause) {
      throw new FileStoreFailed("the file store did not answer", { cause });
    }
  }

  /** The file of piece `index` whole, seen to be of the size stated. */
  async #file(index: number): Promise<R2ObjectBody> {
    const { key, size } = this.#pieces[index]!;
    const file = this.#first ?? (await Capture.#get(this.#store, key));
    this.#first = null;
    if (file === null) throw new PieceAbsent(index, index < this.#given);
    this.#given = Math.max(this.#given, index + 1);
    if (file.size === size) return file;
    await file.body.cancel().catch(() => undefined);
    throw new DigestMismatched("a piece of the capture has another size");
  }

  /** Lets go of a file asked for and not read. The answer is known, and a store that fails at it does not change it. */
  async close(): Promise<void> {
    await this.#first?.body.cancel().catch(() => undefined);
    this.#first = null;
  }

  /** Gives `use` every byte in order, a chunk at a time. */
  async #stream(use: (chunk: Uint8Array) => Promise<void> | void, opened?: (file: R2ObjectBody) => void) {
    for (const [index, { size }] of this.#pieces.entries()) {
      const file = await this.#file(index);
      opened?.(file);
      let read = 0;
      try {
        for await (const chunk of file.body as ReadableStream<Uint8Array>) {
          read += chunk.length;
          if (read > size) break;
          await use(chunk);
        }
      } catch (cause) {
        throw new FileStoreFailed("the file store did not give the file whole", { cause });
      }
      if (read !== size) throw new FileStoreFailed("the file is not of its stated size");
    }
  }

  #hold(digest: ArrayBuffer): void {
    // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
    if (hex(digest) !== this.#digest) throw new DigestMismatched("the bytes under the key have another digest");
  }

  /** The capture's bytes, with `room` more after them. */
  async whole(room: number): Promise<Uint8Array> {
    let bytes: Uint8Array;
    if (room === 0 && this.#pieces.length === 1) {
      const file = await this.#file(0);
      try {
        bytes = new Uint8Array(await file.arrayBuffer());
      } catch (cause) {
        throw new FileStoreFailed("the file store did not give the file whole", { cause });
      }
    } else {
      // Read chunk by chunk into the one buffer, so that neither the room nor the parts cost a second copy.
      const all = new Uint8Array(this.size + room);
      let at = 0;
      await this.#stream((chunk) => {
        all.set(chunk, at);
        at += chunk.length;
      });
      bytes = all;
    }
    this.#hold(await crypto.subtle.digest("SHA-256", bytes.subarray(0, bytes.length - room)));
    return bytes;
  }

  /** The capture to be read by ranges, once every byte of it has been digested. */
  async ranges(): Promise<CaptureRanges> {
    const etags: string[] = [];
    const hashing = new crypto.DigestStream("SHA-256");
    // It rejects when the hashing is given up, which is answered by what ended it.
    const digest = hashing.digest.catch(() => null);
    const writer = hashing.getWriter();
    try {
      await this.#stream(
        (chunk) => writer.write(chunk),
        (file) => etags.push(file.etag),
      );
    } catch (error) {
      await writer.abort(error).catch(() => undefined);
      throw error;
    }
    await writer.close();
    const held = await digest;
    if (held === null) throw new Error("the platform gave no digest");
    this.#hold(held);

    const blocks = new Map<number, Uint8Array>();
    const readBlock = async (block: number): Promise<Uint8Array> => {
      const from = block * BLOCK_BYTES;
      const bytes = new Uint8Array(Math.min(BLOCK_BYTES, this.size - from));
      for (const [index, { key, start, size }] of this.#pieces.entries()) {
        const first = Math.max(from, start);
        const length = Math.min(from + bytes.length, start + size) - first;
        if (length <= 0) continue;
        const file = await Capture.#get(this.#store, key, { offset: first - start, length });
        // Only the file that was digested is the capture's.
        if (file === null || file.etag !== etags[index])
          throw new FileStoreFailed("the file changed while it was read");
        const got = new Uint8Array(await file.arrayBuffer());
        if (got.length !== length) throw new FileStoreFailed("the file store gave another range");
        bytes.set(got, first - from);
      }
      return bytes;
    };
    let failure: unknown = null;
    return {
      size: this.size,
      get failure() {
        return failure;
      },
      readRange: async (offset, length) => {
        const bytes = new Uint8Array(Math.max(0, Math.min(length, this.size - offset)));
        for (let at = 0; at < bytes.length; ) {
          const block = Math.floor((offset + at) / BLOCK_BYTES);
          let held = blocks.get(block);
          blocks.delete(block);
          if (held === undefined) {
            for (const oldest of blocks.keys()) {
              if (blocks.size < BLOCKS_HELD) break;
              blocks.delete(oldest);
            }
            try {
              held = await readBlock(block);
            } catch (error) {
              failure =
                error instanceof FileStoreFailed
                  ? error
                  : new FileStoreFailed("a range was not read", { cause: error });
              throw failure;
            }
          }
          blocks.set(block, held);
          const piece = held.subarray(offset + at - block * BLOCK_BYTES).subarray(0, bytes.length - at);
          bytes.set(piece, at);
          at += piece.length;
        }
        return bytes;
      },
      release: () => blocks.clear(),
    };
  }
}
