// Reading the file of a version, which file safety gives out only while it is released for use.
import { decodeText } from "@civicsmith/found-formats-container";
import type { RowsText } from "@civicsmith/found-row-changes";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** Why the rows of a version can't be read, with its size and the bound where it is over one. */
export type Unread = { readonly ok: false; readonly why: C.RowsUnread; readonly facts?: readonly RefusalFact[] };
export const unread = (why: C.RowsUnread): Unread => ({ ok: false, why });
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const over = (size: number, bound: number): Unread => ({
  ok: false,
  why: "over_limit",
  facts: [
    { name: "size", value: size },
    { name: "bound", value: bound },
  ],
});

/** A file that can't be read at this moment: it went out of use since it was asked about, or the files can't be
 *  reached. It is thrown, since a text is read by a package that knows no refusal of ours. */
class NotNow extends Error {}
/** Does what reads files, and answers `later` where one can't be read at this moment. */
export async function whileReadable<T>(work: () => Promise<T>): Promise<T | "later"> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof NotNow) return "later";
    throw error;
  }
}

async function range(state: State, ctx: CallContext, document: string, offset: number, length: number) {
  const read = await readForUse(state.given.safety, ctx, document as Id<string>, null, { offset, length });
  if (!read.ok) throw new NotNow(`follow-readings: a file can't be read now (${read.code})`);
  return read.value;
}

const PIECE = 4 * 1024 * 1024;
/** A version's file as a text of any length, read a piece at a time. */
export const rowsText = (state: State, ctx: CallContext, document: string): RowsText => ({
  async *read() {
    for (let offset = 0; ; ) {
      const { bytes, size } = await range(state, ctx, document, offset, PIECE);
      yield bytes;
      offset += bytes.length;
      if (offset >= size || bytes.length === 0) return;
    }
  },
});

/** A version's file whole, where it is no larger than a bound. */
export async function bytesOf(
  state: State,
  ctx: CallContext,
  document: string,
  bound: number,
): Promise<{ readonly ok: true; readonly bytes: Uint8Array } | Unread> {
  const { bytes, size } = await range(state, ctx, document, 0, bound);
  return size > bound ? over(size, bound) : { ok: true, bytes };
}

/** A page's markup, decoded; one in an encoding that nothing decodes holds no rows that are read. */
export async function markupOf(
  state: State,
  ctx: CallContext,
  document: string,
  bound: number,
): Promise<{ readonly ok: true; readonly text: string } | Unread> {
  const read = await bytesOf(state, ctx, document, bound);
  if (!read.ok) return read;
  const decoded = decodeText(read.bytes, { kind: "html" });
  return decoded.ok ? { ok: true, text: decoded.text } : unread("no_rows");
}
