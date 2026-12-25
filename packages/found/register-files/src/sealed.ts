// What reading had come to, as a text that a caller keeps and hands back. It says nothing of it, so a text that was
// not made here is a defect, and is told from one that was by a number over the whole.

import { crc32 } from "@civicsmith/found-formats-container";
import { utf8 } from "./runtime.ts";

const numberOf = (text: string): string => crc32(utf8.encode(text)).toString(16).padStart(8, "0");

/** Writes a state, which is plain data, under a mark that tells what kind of place it is. */
export function sealed(kind: string, state: unknown): string {
  const text = `${kind}${JSON.stringify(state)}`;
  return `${numberOf(text)}${text}`;
}

/** Reads a state back. Throws on a text that `sealed` didn't write under that mark. */
export function unsealed<State>(kind: string, text: string): State {
  const body = text.slice(8);
  if (!body.startsWith(kind) || text.slice(0, 8) !== numberOf(body))
    throw new TypeError("a place that was not given here");
  return JSON.parse(body.slice(kind.length)) as State;
}
