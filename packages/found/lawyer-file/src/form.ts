// What the two halves share (the contract's rule: the form): the texts by which each finds what the other wrote, and what
// stands on a page.
import type { LawyersAbout, LawyersFileNamed, LawyersLeft } from "../contract.ts";

export const FORM = "civicsmith-lawyers-file/1";

/** Where the sealed pages go in the shell. */
export const MARK = "<!--sealed-->";

/** The element that holds what stands in the open, and the type of those that hold a sealed page. Neither is a script to
 *  a browser, so that none is run. */
export const OPEN_ID = "open";
export const OPEN_TYPE = "application/json";
export const SEALED_TYPE = "application/octet-stream";

/** What the lock is made for, in the place of a member's handle. */
export const HANDLE = "lawyer";

/** What tells one writing of a file from every other, read from its first page as it is sealed: the public half that was
 *  drawn for that page alone. */
export const writingOf = (first: Uint8Array): string => hexOf(first.subarray(1, 33));

/** What a page is bound to, `n` its number from 1, and `writing` what `writingOf` reads, which the first page can't say
 *  of itself. */
export const boundOf = ({ taking, part }: LawyersFileNamed, n: number, writing: string): string =>
  JSON.stringify(["civicsmith lawyers-file", 1, taking, part, n, ...(n === 1 ? [] : [writing])]);

/** The table of what is no copy, but files that stand apart from any of this part. */
export const FILES_ALONE = "files";

/** A copy as its line has it: its columns in their order, each value as the lawyer reads it. */
export type CopyLine = {
  readonly day: string | null;
  readonly table: string;
  readonly row: readonly (readonly [column: string, value: string | null])[];
  readonly files: readonly { readonly digest: string; readonly name: string }[];
};

/** Bytes that stand together in what the pages between hold: a file's, or lines of copies, whose `digest` is `null`. */
export type Run = { readonly digest: string | null; readonly size: number };

/** The last page's line. `held` is what the pages between hold, run after run; what follows the last run is zeros. */
export type End = Pick<LawyersLeft, "counts"> & {
  readonly pages: number;
  readonly copies: number;
  readonly held: readonly Run[];
  readonly elsewhere: LawyersLeft["files"];
};

/** The line that a page begins with: what it says itself, or that the bytes after it are some of what is held. */
export type Head =
  | { readonly is: "about"; readonly about: LawyersAbout }
  | { readonly is: "held" }
  | { readonly is: "end"; readonly end: End };

/** The byte that ends a line. */
export const NEWLINE = 10;

export const utf8 = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

export function joined(parts: readonly Uint8Array[]): Uint8Array<ArrayBuffer> {
  const all = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

export const hexOf = (bytes: Uint8Array): string =>
  Array.from(bytes, (one) => one.toString(16).padStart(2, "0")).join("");

/** How many bytes are made base64 at a time: a multiple of three, so that the pieces follow one another unpadded, and
 *  few enough to be given as arguments. */
const AT_ONCE = 24_576;

export function base64Of(bytes: Uint8Array): string {
  let text = "";
  for (let at = 0; at < bytes.length; at += AT_ONCE)
    text += btoa(String.fromCharCode(...bytes.subarray(at, at + AT_ONCE)));
  return text;
}

/** The bytes of a text in base64. Throws where it is none. */
export function bytesOf(base64: string): Uint8Array<ArrayBuffer> {
  const text = atob(base64);
  const bytes = new Uint8Array(text.length);
  for (let at = 0; at < text.length; at++) bytes[at] = text.charCodeAt(at);
  return bytes;
}
