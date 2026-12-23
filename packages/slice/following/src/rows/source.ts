// A file's text, read a window at a time, so that no more than a window of it is held however large it is.

import { decoderOf } from "../text.ts";

/** Reads part of a file: the bytes asked for, cut at its end, and the whole's size; `null` where it cannot be had. */
export type ReadPart = (
  offset: number,
  length: number,
) => Promise<{ readonly bytes: Uint8Array; readonly size: number } | null>;

/** A text in the order it is written, as many times as it is asked for. */
export type Text = () => AsyncIterable<string>;

/** The file cannot be read now. */
export class Unreadable extends Error {}

const startsWith = (bytes: Uint8Array, ...marks: readonly number[]): boolean =>
  marks.every((mark, at) => bytes[at] === mark);

/** What a file's bytes are written in, told by its first window, or `null` for one that holds no text. */
function encodingOf(first: Uint8Array): string | null {
  if (startsWith(first, 0xff, 0xfe)) return "utf-16le";
  if (startsWith(first, 0xfe, 0xff)) return "utf-16be";
  const head = first.subarray(0, 1024);
  if (head.includes(0)) {
    if (head[0] !== 0 && head[1] === 0 && head[3] === 0) return "utf-16le";
    return head[0] === 0 && head[1] !== 0 && head[2] === 0 ? "utf-16be" : null;
  }
  try {
    decoderOf("utf-8", true).decode(first, { stream: true });
    return "utf-8";
  } catch {
    return "windows-1252";
  }
}

/** Opens a file as a text, with its beginning and whether that is all of it, or answers `null` where it holds none. */
export async function openText(
  read: ReadPart,
  window: number,
): Promise<{ readonly text: Text; readonly head: string; readonly isWhole: boolean } | null> {
  const first = await read(0, window);
  if (first === null) throw new Unreadable("a file's first window");
  const encoding = encodingOf(first.bytes);
  if (encoding === null) return null;
  async function* text(): AsyncGenerator<string> {
    const decoder = decoderOf(encoding as string);
    const { size } = first as { readonly size: number };
    for (let offset = 0; offset < size; ) {
      const part = offset === 0 ? first : await read(offset, window);
      if (part === null || part.bytes.length === 0) throw new Unreadable("a file's window");
      offset += part.bytes.length;
      const piece = decoder.decode(part.bytes, { stream: offset < size });
      if (piece !== "") yield piece;
    }
  }
  const head = decoderOf(encoding).decode(first.bytes, { stream: true });
  return { text, head, isWhole: first.size <= first.bytes.length };
}
