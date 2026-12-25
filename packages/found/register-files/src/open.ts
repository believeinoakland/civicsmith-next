// A file opened as what it came in, and its bytes given on in slices.

import type { RegisterFileAsked } from "../contract.ts";
import { Gzip, isGzip } from "./gzip.ts";
import { joined, Pieces, Unread } from "./pieces.ts";
import { type FileState, type Place, Plain, SLICE, type Unpacking } from "./unpacking.ts";
import { isOffice, isZip, Zip } from "./zip.ts";

/** The first bytes of the archives that are not opened here, and of the older office files. */
const OTHER_ARCHIVES = ["Rar!", "7z\u00bc\u00af", "BZh", "\u00fd7zXZ", "(\u00b5/\u00fd"];
const OLDER_OFFICE = "\u00d0\u00cf\u0011\u00e0";

const startsWith = (head: Uint8Array, mark: string): boolean =>
  head.length >= mark.length && [...mark].every((one, at) => one.charCodeAt(0) === head[at]);

export const isWorkbook = (head: Uint8Array): boolean =>
  startsWith(head, OLDER_OFFICE) || (isZip(head) && isOffice(head));

/** How many bytes tell what a file is: a ZIP's first head, and the beginning of a name. */
const HEAD = 94;

export type Opened = { readonly file: Unpacking; readonly inside: string | null; readonly size: number | null };

export async function openFile(asked: RegisterFileAsked): Promise<Opened> {
  const pieces = new Pieces(asked.bytes, 0);
  try {
    return await openIn(pieces, asked);
  } catch (error) {
    await pieces.close();
    throw error;
  }
}

async function openIn(pieces: Pieces, { bytes, inside, form }: RegisterFileAsked): Promise<Opened> {
  const head = await pieces.take(HEAD);
  pieces.back(head);
  if (OTHER_ARCHIVES.some((mark) => startsWith(head, mark))) throw new Unread("file_damaged");
  const mayBeBook = inside === null && (form === null || form.as === "spreadsheet");
  if (isZip(head) && !(mayBeBook && isOffice(head))) {
    const { file, name, size } = await Zip.open(pieces, inside);
    return { file, inside: name, size };
  }
  if (isGzip(head)) {
    const { file, name } = await Gzip.open(pieces);
    if (inside !== null && name !== inside) throw new Unread("not_in_archive");
    return { file, inside: name, size: null };
  }
  if (inside !== null) throw new Unread("not_in_archive");
  return { file: new Plain(pieces), inside, size: bytes.size };
}

/** Opens a file at a place of it, to pass by what comes before that place. */
export function openAt({ bytes, inside }: RegisterFileAsked, state: FileState): Unpacking {
  const pieces = new Pieces(bytes, state.at);
  if (state.in === "zip") return Zip.from(pieces, inside, state);
  return state.in === "gzip" ? Gzip.from(pieces, state) : new Plain(pieces);
}

/** A file's bytes in slices, of which the first can be looked at before they are read. */
export class Feed {
  readonly #file: Unpacking;
  #held: Uint8Array[] = [];
  #isOver = false;

  constructor(file: Unpacking) {
    this.#file = file;
  }

  /** The first bytes, so many or all there are, which are read all the same; and whether they are all. */
  async head(count: number): Promise<{ readonly bytes: Uint8Array; readonly areAll: boolean }> {
    let held = this.#held.reduce((sum, one) => sum + one.length, 0);
    while (held <= count && !this.#isOver) {
      const chunk = await this.#file.next();
      if (chunk === null) this.#isOver = true;
      else this.#held.push(chunk);
      held += chunk?.length ?? 0;
    }
    const all = new Uint8Array(held);
    let at = 0;
    for (const one of this.#held) {
      all.set(one, at);
      at += one.length;
    }
    if (all.length > 0) this.#held = [all];
    return { bytes: all.subarray(0, count), areAll: held <= count };
  }

  /** The next bytes, at most so many, or `null` at the file's end. */
  async next(most: number): Promise<Uint8Array | null> {
    const first = this.#held.shift() ?? (this.#isOver ? null : await this.#file.next());
    if (first === null) {
      this.#isOver = true;
      return null;
    }
    if (first.length > most) this.#held.unshift(first.subarray(most));
    return first.subarray(0, most);
  }

  /** Passes bytes by, and answers them. */
  async pass(count: number): Promise<Uint8Array> {
    let passed: Uint8Array = new Uint8Array(0);
    while (passed.length < count) {
      const bytes = await this.next(count - passed.length);
      if (bytes === null) throw new Unread("file_damaged");
      passed = joined(passed, bytes);
    }
    return passed;
  }
}

export const sliceFor = (bytes: number): number => Math.max(1, Math.min(SLICE, Math.floor(bytes)));
export type { Place };
