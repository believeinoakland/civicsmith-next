// A document's bytes, which file safety alone gives, asked at every range whether the file is still in use.
import type { RangeSource } from "@civicsmith/found-formats-container";
import type { DocumentNotInUse, DocumentUnknown, FilesUnavailable, NothingCaptured } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";

import { accept, refuse } from "./outcome.ts";
import type { RenditionsState } from "./state.ts";

export type Unread = DocumentUnknown | DocumentNotInUse | NothingCaptured | FilesUnavailable;

type Range = { readonly offset: number; readonly length: number };

/** Those bytes of a document's own file, with the whole file's size, or why they are not to be had. `onLost` is called
 *  where the storage answered that it holds no such file, which no later try changes. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function readBytes(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  range: Range,
  onLost?: () => void,
): Promise<Outcome<{ readonly bytes: Uint8Array; readonly size: number }, Unread>> {
  const read = await readForUse(state.given.safety, ctx, document, null, range);
  if (read.ok) return read;
  if (read.code === "file_absent") onLost?.();
  switch (read.code) {
    case "document_unknown":
      return refuse("document_unknown");
    case "file_not_in_use":
      return refuse("document_not_in_use");
    case "file_unknown":
      return refuse("nothing_captured");
    case "range_malformed":
      throw new TypeError("renditions: a range of a file was refused");
    default:
      return refuse("files_unavailable");
  }
}

/** A document's file read by ranges, and why the last of them was refused, `null` while none was; `isLost` where the
 *  storage holds no such file. */
export class FileSource implements RangeSource {
  readonly size: number;
  refused: Unread | null = null;
  isLost = false;
  readonly #read: (range: Range) => ReturnType<typeof readBytes>;

  constructor(state: RenditionsState, ctx: CallContext, document: Id<string>, size: number) {
    this.size = size;
    this.#read = (range) =>
      readBytes(state, ctx, document, range, () => {
        this.isLost = true;
      });
  }

  async read(offset: number, length: number): Promise<Uint8Array> {
    if (length <= 0) return new Uint8Array();
    const got = await this.#read({ offset, length });
    if (got.ok) return got.value.bytes;
    this.refused = got.code;
    throw new Error(`renditions: a file could not be read (${got.code})`);
  }
}

/** The whole of a file no longer than a reader of it takes, `null` for a longer one, which is not read at all. An empty
 *  file is not asked for either: no range of it can be. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function wholeFile(
  state: RenditionsState,
  ctx: CallContext,
  document: Id<string>,
  size: number,
  most: number,
): Promise<Outcome<Uint8Array | null, Unread>> {
  if (size > most) return accept(null);
  if (size === 0) return accept(new Uint8Array());
  const read = await readBytes(state, ctx, document, { offset: 0, length: size });
  return read.ok ? accept(read.value.bytes) : read;
}
