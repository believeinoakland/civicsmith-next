// The thread that reads one archive for the image's program: it unpacks with the main program's own reader given more
// memory, and hands over the answer a piece at a time, none before the last was taken. What compresses well keeps a
// decoder at work for a long while without a pause, and the program that started this thread has its callers to answer
// meanwhile; it ends the thread when nobody wants the answer.

import { open } from "node:fs/promises";
import { parentPort, workerData } from "node:worker_threads";
import {
  cutPacked,
  listPacked,
  type PackedCut,
  type PackedFormat,
  type PackedListing,
  type PackedRow,
  type RangeSource,
} from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { ArchiveRefused, NotReached } from "../contract.ts";
import { ENDED, FRAME_HEAD, FRAMES, lengthBytes, PIECE } from "../src/wire.ts";

/** What the thread is started with: the file that holds the archive, how it is packed and, for a cut, the rows as they
 *  arrived. */
export interface Reading {
  readonly path: string;
  readonly size: number;
  readonly format: PackedFormat;
  readonly tar: boolean;
  readonly rows: Uint8Array | null;
}

/** What it says: the type of its answer first, and then the answer's bytes, each piece to be met with a word back. */
export type Said = string | Uint8Array<ArrayBuffer>;

/** The memory the decoders are allowed: more than an archive within the published limits can call for. Its windows are
 *  together no larger than the 2 GiB it may unpack to, and a 7z's nested coders add under half a GiB of tables. */
const WINDOW_BYTES = 3 * 2 ** 30;

const port = parentPort!;

/** Hands bytes over, which are then no longer this thread's, and waits until they were taken. */
const give = (bytes: Uint8Array<ArrayBuffer>): Promise<void> =>
  new Promise((resolve) => {
    port.once("message", () => resolve());
    port.postMessage(bytes satisfies Said, [bytes.buffer]);
  });

const encoded = (value: unknown): Uint8Array<ArrayBuffer> => new TextEncoder().encode(JSON.stringify(value));

async function giveJson(body: PackedListing | ArchiveRefused | NotReached): Promise<void> {
  port.postMessage("application/json" satisfies Said);
  await give(encoded(body));
}

function framed(kind: number, bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const frame = new Uint8Array(FRAME_HEAD + bytes.length);
  frame[0] = kind;
  frame.set(lengthBytes(bytes.length), 1);
  frame.set(bytes, FRAME_HEAD);
  return frame;
}

function rowsIn(bytes: Uint8Array): readonly PackedRow[] | null {
  try {
    const rows: unknown = JSON.parse(new TextDecoder().decode(bytes));
    // Each row is held to the archive by the cut itself, which takes one of any shape.
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

async function listed(source: RangeSource, format: PackedFormat): Promise<PackedListing | ArchiveRefused> {
  const listing = await listPacked(source, format, { windowBytes: WINDOW_BYTES });
  if (listing.ok) return listing;
  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  if (listing.code === "over-inline-bound") {
    const { key, standard } = readBounds.archive.unpacked_bytes;
    return { ok: false, code: "over-limit", key: key as "limit.archive.unpacked_bytes", limit: standard, final: true };
  }
  if (listing.code === "archive-ambiguous" || listing.code === "over-limit") return listing;
  // The file is this program's own copy, so one it cannot read is its own failure.
  if (listing.code === "source-unreadable") throw new Error("the copy of the archive was not read");
  return { ok: false, code: listing.code };
}

/** Cuts the rows, a frame at a time. */
async function cut(source: RangeSource, { format, tar }: Reading, rows: readonly PackedRow[]): Promise<void> {
  port.postMessage(FRAMES satisfies Said);
  for await (const { chunks, done } of cutPacked(source, { format, tar }, rows, { windowBytes: WINDOW_BYTES })) {
    for await (const chunk of chunks) if (chunk.length > 0) await give(framed(PIECE, chunk));
    let ending: PackedCut = await done;
    // A row that asks for so much is of no listing, which would have refused the archive.
    if (!ending.ok && ending.code === "over-inline-bound")
      ending = { ok: false, code: "row-invalid", index: ending.index };
    await give(framed(ENDED, encoded(ending)));
  }
}

const asked = workerData as Reading;
const file = await open(asked.path);
const source: RangeSource = {
  size: asked.size,
  async read(offset, length) {
    const bytes = new Uint8Array(length);
    let had = 0;
    while (had < length) {
      const { bytesRead } = await file.read(bytes, had, length - had, offset + had);
      if (bytesRead === 0) break;
      had += bytesRead;
    }
    return bytes.subarray(0, had);
  },
};
if (asked.rows === null) await giveJson(await listed(source, asked.format));
else {
  const rows = rowsIn(asked.rows);
  if (rows === null) await giveJson({ ok: false, code: "request-malformed" });
  else await cut(source, asked, rows);
}
await file.close();
