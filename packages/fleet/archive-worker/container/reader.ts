// The image's program: a small HTTP server that is sent an archive with each request, lists it or cuts files out of it
// with the main program's own reader given more memory, and keeps nothing of it afterwards. It reads one archive at a
// time, since each may need most of the memory there is, and opens no connection of its own.

import { createHash } from "node:crypto";
import { type FileHandle, mkdtemp, open, rm } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
import {
  Arriving,
  ENDED,
  FRAMES,
  HEADERS,
  isDigest,
  lengthBytes,
  lengthIn,
  PATHS,
  PIECE,
  READER,
} from "../src/wire.ts";

/** The memory the decoders are allowed: more than an archive within the published limits can call for. Its windows are
 *  together no larger than the 2 GiB it may unpack to, and a 7z's nested coders add under half a GiB of tables. */
const WINDOW_BYTES = 3 * 2 ** 30;

/** How long a sender or a taker may stand still before the reader is freed of it. */
const STALLED_MS = 600_000;

/** Over the longest that the rows of one archive come to. */
const ROWS_MAX = 2 ** 28;

const FORMATS: Readonly<Record<PackedFormat, true>> = {
  tar: true,
  "seven-zip": true,
  gzip: true,
  bzip2: true,
  xz: true,
  zstd: true,
};

type Asked = {
  readonly path: typeof PATHS.list | typeof PATHS.cut;
  readonly digest: string;
  readonly format: PackedFormat;
  readonly tar: boolean;
};

function askedOf(req: IncomingMessage): Asked | null {
  const { pathname: path, searchParams } = new URL(req.url ?? "/", "http://container");
  const digest = searchParams.get("digest");
  const format = searchParams.get("format") ?? "";
  if (req.method !== "POST" || (path !== PATHS.list && path !== PATHS.cut)) return null;
  if (!isDigest(digest) || !Object.hasOwn(FORMATS, format)) return null;
  return { path, digest, format: format as PackedFormat, tar: searchParams.get("tar") === "true" };
}

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
const headersOf = (type: string): Record<string, string> => ({
  "content-type": type,
  [HEADERS.by]: READER,
  ...(process.env.BUILD ? { [HEADERS.image]: encodeURIComponent(process.env.BUILD) } : {}),
});

function json(res: ServerResponse, body: object): void {
  res.writeHead(200, headersOf("application/json"));
  res.end(JSON.stringify(body));
}

/** Writes to an answer as fast as it is taken; throws once nobody is there to take it. */
async function write(res: ServerResponse, ...pieces: readonly Uint8Array[]): Promise<void> {
  let room = true;
  for (const piece of pieces) room = res.write(piece);
  if (res.destroyed) throw new Error("nobody takes the answer");
  if (room) return;
  await new Promise<void>((resolve, reject) => {
    const stalled = setTimeout(() => res.destroy(), STALLED_MS);
    const settle = (): void => {
      clearTimeout(stalled);
      res.off("drain", settle).off("close", settle);
      if (res.destroyed) reject(new Error("nobody takes the answer"));
      else resolve();
    };
    res.on("drain", settle).on("close", settle);
  });
}

const encoded = (value: unknown): Uint8Array => new TextEncoder().encode(JSON.stringify(value));

function rowsIn(bytes: Uint8Array): readonly PackedRow[] | null {
  try {
    const rows: unknown = JSON.parse(new TextDecoder().decode(bytes));
    // Each row is held to the archive by the cut itself, which takes one of any shape.
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

/** Keeps the archive that follows in a file; answers its size, or null where it does not hold to its digest. */
async function receive(arriving: Arriving, file: FileHandle, digest: string): Promise<number | null> {
  const hash = createHash("sha256");
  let size = 0;
  for (;;) {
    const piece = await arriving.some(2 ** 20);
    if (piece === null) return hash.digest("hex") === digest ? size : null;
    hash.update(piece);
    await file.writeFile(piece);
    size += piece.length;
  }
}

/** The file by ranges, for as long as the answer is wanted. */
const sourceOf = (file: FileHandle, size: number, res: ServerResponse): RangeSource => ({
  size,
  async read(offset, length) {
    if (res.destroyed) throw new Error("nobody takes the answer");
    const bytes = Buffer.allocUnsafe(length);
    let had = 0;
    while (had < length) {
      const { bytesRead } = await file.read(bytes, had, length - had, offset + had);
      if (bytesRead === 0) break;
      had += bytesRead;
    }
    return bytes.subarray(0, had);
  },
});

const UNAVAILABLE: NotReached = { ok: false, code: "reader-unavailable" };

async function listed(source: RangeSource, format: PackedFormat): Promise<PackedListing | ArchiveRefused | NotReached> {
  const listing = await listPacked(source, format, { windowBytes: WINDOW_BYTES });
  if (listing.ok) return listing;
  // canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
  if (listing.code === "over-inline-bound") {
    const { key, standard } = readBounds.archive.unpacked_bytes;
    return { ok: false, code: "over-limit", key: key as "limit.archive.unpacked_bytes", limit: standard, final: true };
  }
  if (listing.code === "archive-ambiguous" || listing.code === "over-limit") return listing;
  // The file is this program's own copy, so one it cannot read is its own failure.
  return listing.code === "source-unreadable" ? UNAVAILABLE : { ok: false, code: listing.code };
}

/** Cuts the rows, a frame at a time. The files are asked for by hand: a loop left early would have the reader unpack
 *  the rest of the file under way for nobody. */
async function cut(source: RangeSource, asked: Asked, rows: readonly PackedRow[], res: ServerResponse): Promise<void> {
  res.writeHead(200, headersOf(FRAMES));
  const members = cutPacked(source, asked, rows, { windowBytes: WINDOW_BYTES })[Symbol.asyncIterator]();
  for (let member = await members.next(); !member.done; member = await members.next()) {
    const chunks = member.value.chunks[Symbol.asyncIterator]();
    for (let chunk = await chunks.next(); !chunk.done; chunk = await chunks.next())
      if (chunk.value.length > 0)
        await write(res, Uint8Array.of(PIECE, ...lengthBytes(chunk.value.length)), chunk.value);
    let ending: PackedCut = await member.value.done;
    // A row that asks for so much is of no listing, which would have refused the archive.
    if (!ending.ok && ending.code === "over-inline-bound")
      ending = { ok: false, code: "row-invalid", index: ending.index };
    const said = encoded(ending);
    await write(res, Uint8Array.of(ENDED, ...lengthBytes(said.length)), said);
  }
}

/** Does what is asked with the archive that arrives, and answers what is left to say once the archive is gone again:
 *  an answer in JSON, or null after a cut, whose frames are all written. */
async function work(asked: Asked, req: IncomingMessage, res: ServerResponse): Promise<object | null> {
  const pieces = req[Symbol.asyncIterator]() as AsyncIterator<Buffer, undefined>;
  const arriving = new Arriving(async () => (await pieces.next()).value ?? null);
  const length = lengthIn(await arriving.take(4));
  const malformed: NotReached = { ok: false, code: "request-malformed" };
  const rows = asked.path === PATHS.list ? [] : length > ROWS_MAX ? null : rowsIn(await arriving.take(length));
  if (rows === null) {
    // An answer sent over bytes still arriving might not be read, so they are let pass first.
    while ((await arriving.some(2 ** 20)) !== null);
    return malformed;
  }
  const folder = await mkdtemp(join(tmpdir(), "archive-"));
  let file: FileHandle | null = null;
  try {
    file = await open(join(folder, "archive"), "wx+");
    const size = await receive(arriving, file, asked.digest);
    if (size === null) return { ok: false, code: "digest-mismatch" } satisfies NotReached;
    const source = sourceOf(file, size, res);
    if (asked.path === PATHS.list) return await listed(source, asked.format);
    await cut(source, asked, rows, res);
    return null;
  } finally {
    await file?.close();
    await rm(folder, { recursive: true, force: true });
  }
}

let reading = false;

async function answer(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const asked = askedOf(req);
  if (asked === null) return json(res, { ok: false, code: "request-malformed" } satisfies NotReached);
  if (reading) return json(res, { ok: false, code: "reader-busy" } satisfies NotReached);
  reading = true;
  let last: object | null = UNAVAILABLE;
  try {
    last = await work(asked, req, res);
  } catch (why) {
    // A caller gone, a disk that is full, memory that was not to be had: a cut under way breaks off, for its taker to see.
    if (!res.destroyed) console.error(JSON.stringify({ code: "reader-failed", error: (why as Error)?.name }));
    if (res.headersSent) res.destroy();
  }
  // The memory of one archive is given back before the next asks for as much again.
  globalThis.gc?.();
  // Free before the answer ends, since whoever asked may ask for more the moment it does.
  reading = false;
  if (res.destroyed) return;
  if (last === null) res.end();
  else json(res, last);
}

const server = createServer((req, res) => void answer(req, res));
server.requestTimeout = STALLED_MS;
server.listen(Number(process.env.PORT), () => {
  console.log(JSON.stringify({ code: "listening", port: (server.address() as AddressInfo).port }));
});
