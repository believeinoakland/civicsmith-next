// The image's program: a small HTTP server that is sent an archive with each request, has a thread list it or cut files
// out of it, and keeps nothing of it afterwards. It reads one archive at a time, since each may need most of the memory
// there is, and opens no connection of its own.

import { createHash } from "node:crypto";
import { type FileHandle, mkdtemp, open, rm } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import type { PackedFormat } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { NotReached } from "../contract.ts";
import { Arriving, HEADERS, isDigest, isFormat, lengthIn, PATHS, READER } from "../src/wire.ts";
import type { Reading, Said } from "./reading.ts";

/** How long a sender or a taker may stand still before the reader is freed of it. */
const STALLED_MS = Number(process.env.STALLED_MS) || 600_000;

/** Over the longest that the rows of one archive come to: a name is written twice, once as two digits a byte and once
 *  as text, whose every byte may take six characters; the rest of a row is under 512. */
const ROWS_MAX = readBounds.archive.members.standard * (readBounds.archive.name.standard * 8 + 512);

/** The most the thread may hold in objects and text, in MiB, beside the decoders' windows. A listing of the most files
 *  with the longest names takes over 2 GiB as it is made, which is more than Node allows by itself. */
const HEAP_MIB = 3 * 2 ** 10;

/** The most bytes an answer's taker is waited for at once. */
const TAKEN_AT_ONCE = 2 ** 20;

type Asked = {
  readonly path: typeof PATHS.list | typeof PATHS.cut;
  readonly digest: string;
  readonly format: PackedFormat;
  readonly tar: boolean;
};

function askedOf(req: IncomingMessage): Asked | null {
  const { pathname: path, searchParams } = new URL(req.url ?? "/", "http://container");
  const digest = searchParams.get("digest");
  const format = searchParams.get("format");
  const tar = searchParams.get("tar");
  if (req.method !== "POST" || (path !== PATHS.list && path !== PATHS.cut)) return null;
  if (!isDigest(digest) || !isFormat(format)) return null;
  if (path === PATHS.cut && tar !== "true" && tar !== "false") return null;
  return { path, digest, format, tar: tar === "true" };
}

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
const headersOf = (type: string): Record<string, string> => ({
  "content-type": type,
  [HEADERS.by]: READER,
  ...(process.env.BUILD ? { [HEADERS.image]: encodeURIComponent(process.env.BUILD) } : {}),
});

function json(res: ServerResponse, body: NotReached): void {
  res.writeHead(200, headersOf("application/json"));
  res.end(JSON.stringify(body));
}

/** The request's bytes, its connection ended where the sender stands still. */
function arrivingIn(req: IncomingMessage): Arriving {
  const pieces = req[Symbol.asyncIterator]() as AsyncIterator<Buffer, undefined>;
  return new Arriving(async () => {
    const stalled = setTimeout(() => req.destroy(), STALLED_MS);
    try {
      return (await pieces.next()).value ?? null;
    } finally {
      clearTimeout(stalled);
    }
  });
}

/** Writes to an answer as fast as it is taken; throws once nobody is there to take it. */
async function write(res: ServerResponse, bytes: Uint8Array): Promise<void> {
  for (let at = 0; at < bytes.length; at += TAKEN_AT_ONCE) {
    if (res.destroyed) throw new Error("nobody takes the answer");
    if (res.write(bytes.subarray(at, at + TAKEN_AT_ONCE))) continue;
    await new Promise<void>((resolve) => {
      const stalled = setTimeout(() => res.destroy(), STALLED_MS);
      const settle = (): void => {
        clearTimeout(stalled);
        res.off("drain", settle).off("close", settle);
        resolve();
      };
      res.on("drain", settle).on("close", settle);
    });
  }
}

/** The rows that open a request, or null where they are more than any archive's. */
async function rowsOf(arriving: Arriving): Promise<Uint8Array<ArrayBuffer> | null> {
  const pieces: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const length = lengthIn(await arriving.take(4));
    if (length === 0) break;
    size += length;
    if (size > ROWS_MAX) return null;
    pieces.push(await arriving.take(length));
  }
  const rows = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    rows.set(piece, at);
    at += piece.length;
  }
  return rows;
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

/** Has a thread read the archive and passes its answer on as it is taken. The thread ends with its answer, or as soon
 *  as nobody is there to take one, and its memory with it. */
async function read(reading: Reading, res: ServerResponse): Promise<void> {
  if (res.destroyed) throw new Error("nobody takes the answer");
  const thread = new Worker(new URL("./reading.ts", import.meta.url), {
    workerData: reading,
    resourceLimits: { maxOldGenerationSizeMb: HEAP_MIB },
    transferList: reading.rows === null ? [] : [reading.rows.buffer as ArrayBuffer],
  });
  const end = (): void => void thread.terminate();
  res.on("close", end);
  try {
    await new Promise<void>((resolve, reject) => {
      thread.on("message", (said: Said) => {
        if (typeof said === "string") res.writeHead(200, headersOf(said));
        else write(res, said).then(() => thread.postMessage(null), reject);
      });
      thread.on("error", reject);
      thread.on("exit", (code) => (code === 0 ? resolve() : reject(new Error("the reading was ended"))));
    });
  } finally {
    res.off("close", end);
    await thread.terminate();
  }
}

/** Does what is asked with the archive that arrives. Answers a refusal, or null once the thread's answer is written;
 *  either way the archive is gone again, and the answer is left to be ended. */
async function work(asked: Asked, req: IncomingMessage, res: ServerResponse): Promise<NotReached | null> {
  const arriving = arrivingIn(req);
  const rows = await rowsOf(arriving);
  if (rows === null) {
    // An answer sent over bytes still arriving might not be read, so they are let pass first.
    while ((await arriving.some(2 ** 20)) !== null);
    return { ok: false, code: "request-malformed" };
  }
  const folder = await mkdtemp(join(tmpdir(), "archive-"));
  try {
    const path = join(folder, "archive");
    const file = await open(path, "wx");
    let size: number | null;
    try {
      size = await receive(arriving, file, asked.digest);
    } finally {
      await file.close();
    }
    if (size === null) return { ok: false, code: "digest-mismatch" };
    const { format, tar } = asked;
    await read({ path, size, format, tar, rows: asked.path === PATHS.cut ? rows : null }, res);
    return null;
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

let reading = false;

async function answer(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const asked = askedOf(req);
  if (asked === null) return json(res, { ok: false, code: "request-malformed" });
  if (reading) return json(res, { ok: false, code: "reader-busy" });
  reading = true;
  let refusal: NotReached | null = { ok: false, code: "reader-unavailable" };
  try {
    refusal = await work(asked, req, res);
  } catch (why) {
    // A caller gone, a disk that is full, memory that was not to be had: a cut under way breaks off, for its taker to see.
    if (!res.destroyed) console.error(JSON.stringify({ code: "reader-failed", error: (why as Error)?.name }));
    if (res.headersSent) res.destroy();
  }
  // Free before the answer ends, since whoever asked may ask for more the moment it does.
  reading = false;
  if (res.destroyed) return;
  if (refusal === null) res.end();
  else json(res, refusal);
}

const server = createServer((req, res) => void answer(req, res));
// It bounds a request's whole time, and an archive may take long to arrive as long as it keeps arriving.
server.requestTimeout = 0;
server.listen(Number(process.env.PORT), () => {
  console.log(JSON.stringify({ code: "listening", port: (server.address() as AddressInfo).port }));
});

// canon:sppjdb — The seven fleet members: what each does, what it reads, and how it runs
// The platform puts the container to sleep, or replaces it, by this signal, which the first process of a container
// ignores unless it listens for it. An answer under way is finished first, and its connection not kept for another.
process.on("SIGTERM", () => {
  server.keepAliveTimeout = 1;
  server.close(() => process.exit(0));
});
