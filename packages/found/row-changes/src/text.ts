// A text's bytes as characters, in slices. The encoding is found from a byte-order mark, the layout of UTF-16, what the
// text declares of itself, and else from the bytes.

import type { RowsText } from "../contract.ts";

/** The runtime's own decoder. Workers and Node have it as a global; the foundations compile without the types of
 *  either, so the part used is declared here. */
type Decoder = { decode(bytes?: Uint8Array, options?: { readonly stream: boolean }): string };
const runtime = globalThis as unknown as { readonly TextDecoder: new (label: string) => Decoder };

/** How many bytes of a piece are decoded at once, so that a piece of any length is worked on in slices. */
const SLICE = 65_536;
const HEAD_BYTES = 4096;

/** What was met while a text was decoded: characters beyond ASCII that were read, those that could not be, and whether
 *  a NUL stood among them, which no text of rows holds. */
export type Tally = { read: number; unread: number; nul: boolean };

export const newTally = (): Tally => ({ read: 0, unread: 0, nul: false });

/** The text's characters from its start, a slice at a time, without a byte-order mark. */
export async function* slicesOf(text: RowsText, encoding: string, tally: Tally): AsyncGenerator<string, void> {
  const decoder = new runtime.TextDecoder(encoding);
  const written = new Written();
  for await (const piece of text.read()) {
    if (encoding === "utf-8") written.take(piece, tally);
    for (let at = 0; at < piece.length; at += SLICE) {
      const slice = decoder.decode(piece.subarray(at, at + SLICE), { stream: true });
      if (slice === "") continue;
      count(slice, tally);
      yield slice;
    }
  }
  const rest = decoder.decode();
  if (rest === "") return;
  count(rest, tally);
  yield rest;
}

/** Finds in UTF-8 each U+FFFD that the text itself holds: it was read, though a decoder writes the same for bytes that
 *  can't be. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
class Written {
  /** How many of its three bytes stood at the end of what was taken so far. */
  #met = 0;

  take(bytes: Uint8Array, tally: Tally): void {
    for (let at = 0; at < bytes.length; ) {
      if (this.#met === 0) {
        at = bytes.indexOf(0xef, at);
        if (at < 0) return;
      } else if (bytes[at] !== (this.#met === 1 ? 0xbf : 0xbd)) {
        this.#met = 0;
        continue;
      }
      at++;
      if (++this.#met < 3) continue;
      this.#met = 0;
      tally.read++;
      tally.unread--;
    }
  }
}

const BEYOND_ASCII = /[^\u0001-\u007f]/;

function count(slice: string, tally: Tally): void {
  if (!BEYOND_ASCII.test(slice)) return;
  for (let at = 0; at < slice.length; at++) {
    const code = slice.charCodeAt(at);
    if (code === 0) tally.nul = true;
    else if (code === 0xfffd) tally.unread++;
    else if (code > 0x7f) tally.read++;
  }
}

/** The encoding the bytes themselves tell where nothing declared it: UTF-8, or UTF-8 with few stray bytes, and any
 *  other as windows-1252. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export const isUtf8 = (tally: Tally): boolean => tally.unread <= tally.read;
export const OTHERWISE = "windows-1252";

export type Head = {
  /** The first characters, read as ASCII or UTF-16. */
  readonly text: string;
  /** The encoding, or `null` where only the bytes can tell it. */
  readonly encoding: string | null;
};

/** Reads the text's head for its encoding. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export async function headOf(text: RowsText): Promise<Head> {
  const bytes = new Uint8Array(HEAD_BYTES);
  let length = 0;
  for await (const piece of text.read()) {
    const part = piece.subarray(0, HEAD_BYTES - length);
    bytes.set(part, length);
    length += part.length;
    if (length === HEAD_BYTES) break;
  }
  const head = bytes.subarray(0, length);
  const marked = markOf(head) ?? layoutOf(head);
  const decoded = decodeHead(head, marked ?? "utf-8");
  return { text: decoded, encoding: marked ?? declaredIn(decoded) };
}

const decodeHead = (head: Uint8Array, encoding: string): string => new runtime.TextDecoder(encoding).decode(head);

function markOf(head: Uint8Array): string | null {
  if (head[0] === 0xef && head[1] === 0xbb && head[2] === 0xbf) return "utf-8";
  if (head[0] === 0xff && head[1] === 0xfe) return "utf-16le";
  if (head[0] === 0xfe && head[1] === 0xff) return "utf-16be";
  return null;
}

/** UTF-16 without a mark: every other byte of the head is zero, for the most part, and hardly one between them is. */
function layoutOf(head: Uint8Array): string | null {
  const zeros = [0, 0];
  for (let at = 0; at < head.length; at++) if (head[at] === 0) zeros[at % 2] = (zeros[at % 2] ?? 0) + 1;
  const [even = 0, odd = 0] = zeros;
  const pairs = head.length / 2;
  if (pairs < 2) return null;
  if (odd > pairs * 0.7 && even < pairs * 0.1) return "utf-16le";
  if (even > pairs * 0.7 && odd < pairs * 0.1) return "utf-16be";
  return null;
}

/** Whether a name is of an encoding of one byte that is read here, and the runtime's decoder knows it. */
function isOneByte(name: string): boolean {
  if (!/^(?:windows-125\d|iso-8859-\d+)$/.test(name)) return false;
  try {
    new runtime.TextDecoder(name);
    return true;
  } catch {
    return false;
  }
}

/** What an XML declaration or a page's own element says, of the encodings of one byte that are read here. UTF-8 is left
 *  to the bytes, which tell it surely, and so is a text that names an encoding the decoder doesn't know. */
function declaredIn(head: string): string | null {
  if (!head.trimStart().startsWith("<")) return null;
  const said =
    /<\?xml[^>]*?\sencoding\s*=\s*["']([\w-]+)/i.exec(head) ?? /<meta[^>]*?charset\s*=\s*["']?([\w-]+)/i.exec(head);
  const name = said?.[1]?.toLowerCase();
  return name !== undefined && isOneByte(name) ? name : null;
}
