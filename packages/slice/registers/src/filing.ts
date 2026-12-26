// Files of bytes put among this package's derived files, and streamed back.

import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  beginFile,
  completeFile,
  FILE_PART_MIN,
  type FileStore,
  type FilesUnavailable,
  putFile,
  putFilePart,
  readFile,
} from "@civicsmith/kernel-store";
import { accept, must, refuse } from "./values.ts";

const PART = 8 * 1_048_576;
const RANGE = 1_048_576;

/** Joins pieces into parts of one size, the last being what is left. */
async function* inParts(pieces: AsyncIterable<Uint8Array>): AsyncIterable<Uint8Array> {
  let part = new Uint8Array(PART);
  let filled = 0;
  for await (const piece of pieces)
    for (let from = 0; from < piece.length; ) {
      const taken = piece.subarray(from, from + PART - filled);
      part.set(taken, filled);
      filled += taken.length;
      from += taken.length;
      if (filled < PART) continue;
      yield part;
      part = new Uint8Array(PART);
      filled = 0;
    }
  if (filled > 0) yield part.subarray(0, filled);
}
/** Holds bytes under their digest, however many they are, a part of them in memory at a time. */
export async function putStream(
  files: FileStore,
  digest: Sha256Hex,
  pieces: AsyncIterable<Uint8Array>,
): Promise<Outcome<true, FilesUnavailable>> {
  let upload: Parameters<typeof putFilePart>[1] | null = null;
  for await (const part of inParts(pieces)) {
    if (upload === null) {
      if (part.length < FILE_PART_MIN) {
        const put = await putFile(files, digest, part);
        return put.ok ? accept(true) : put.code === "files_unavailable" ? refuse(put.code) : must(put, "a file put by");
      }
      const begun = await beginFile(files, digest);
      if (!begun.ok) return begun;
      if (begun.value === "held") return accept(true);
      upload = begun.value;
    }
    const put = await putFilePart(files, upload, part);
    if (!put.ok) return refuse("files_unavailable");
    upload = put.value;
  }
  if (upload === null) return accept(true);
  const done = await completeFile(files, upload);
  if (done.ok) return accept(true);
  return done.code === "digest_mismatch" ? must(done, "a file put by") : refuse("files_unavailable");
}
/** The bytes held under a digest, a range at a time; it throws where the bucket fails midway, as a stream does. */
export async function* streamOf(files: FileStore, digest: Sha256Hex): AsyncIterable<Uint8Array> {
  for (let offset = 0, size = 1; offset < size; offset += RANGE) {
    const read = must(await readFile(files, digest, { offset, length: RANGE }), "a file put by");
    size = read.size;
    yield read.bytes;
  }
}
