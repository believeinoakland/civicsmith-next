// What both images' servers share: a small HTTP server on one port, a child process run within a time budget, a fresh
// directory for each request's files, and a ZIP's directory read from disk without holding the file. Neither server
// opens a connection of its own.

import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import { type FileHandle, mkdir, mkdtemp, rm } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { inflateRawSync } from "node:zlib";

/** A name used as a file's or a folder's: never one that leaves its folder. */
export const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

export function json(res: ServerResponse, status: number, body: object): void {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

/** How a child process ended: what it printed, its exit code, and whether it was stopped at its budget. */
export interface Ran {
  readonly code: number | null;
  readonly out: string;
  readonly err: string;
  readonly timedOut: boolean;
}

/** Runs a program, collecting what it prints; past `ms` it is killed, with every program it started. One that cannot
 *  start ends with code -1. */
export function run(command: string, args: readonly string[], ms: number, env?: NodeJS.ProcessEnv): Promise<Ran> {
  return new Promise((resolve) => {
    let out = "";
    let err = "";
    let timedOut = false;
    const child = spawn(command, args, {
      env: env ?? { PATH: process.env.PATH, HOME: process.env.HOME ?? "/tmp" },
      stdio: ["ignore", "pipe", "pipe"],
      // A process group of its own, so that what it starts can be killed with it.
      detached: true,
    });
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
      } catch {
        // The whole group has ended already.
      }
      // Its end waits for the pipes to close, which one that left the group may still hold.
      child.stdout.destroy();
      child.stderr.destroy();
    }, ms);
    const end = (code: number | null): void => {
      clearTimeout(timer);
      resolve({ code, out, err, timedOut });
    };
    child.stdout.on("data", (d) => {
      out += String(d);
    });
    child.stderr.on("data", (d) => {
      err += String(d);
    });
    child.on("error", () => end(-1));
    child.on("close", end);
  });
}

/** A fresh folder for one request's files. */
export const freshFolder = (prefix: string): Promise<string> => mkdtemp(join(tmpdir(), prefix));
export const removeFolder = (folder: string): Promise<void> => rm(folder, { recursive: true, force: true });

/** Writes a request's body to a file, making its folder. */
export async function receive(req: IncomingMessage, path: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await pipeline(req, createWriteStream(path));
}

/** Answers a request, or answers false when the path is none of the server's. */
export type Routes = (req: IncomingMessage, res: ServerResponse, url: URL) => Promise<boolean>;

export function serve(port: number, routes: Routes, host = "0.0.0.0"): Promise<Server> {
  const server = createServer((req, res) => {
    routes(req, res, new URL(req.url ?? "/", "http://container")).then(
      (known) => {
        if (!known) json(res, 404, { ok: false, code: "unknown" });
      },
      () => {
        if (res.headersSent) res.destroy();
        else json(res, 500, { ok: false, code: "container-failed" });
      },
    );
  });
  return new Promise((resolve) => server.listen(port, host, () => resolve(server)));
}

/** Runs an image's server as the container's program, until the platform tells it to stop. */
// canon:sppjdb — The seven fleet members: what each does, what it reads, and how it runs
export async function runImage(start: (port: number) => Promise<Server>): Promise<void> {
  const server = await start(Number(process.env.PORT ?? 8080));
  // The platform puts a container to sleep, or replaces it, by this signal, which the first process of a container
  // ignores unless it listens for it. An answer under way is finished first, and its connection not kept for another.
  process.on("SIGTERM", () => {
    server.keepAliveTimeout = 1;
    server.close(() => process.exit(0));
  });
}

/** Looks for any of `needles` in bytes handed over piece by piece, one split between pieces among them. */
export function seeker(needles: readonly Buffer[]): (piece: Buffer) => boolean {
  const longest = Math.max(...needles.map((n) => n.length));
  let tail = Buffer.alloc(0);
  return (piece) => {
    const seen = Buffer.concat([tail, piece]);
    tail = Buffer.from(seen.subarray(Math.max(0, seen.length - longest + 1)));
    return needles.some((n) => seen.includes(n));
  };
}

/** Whether the file holds any of `needles`. */
export async function fileHolds(file: FileHandle, size: number, ...needles: readonly Buffer[]): Promise<boolean> {
  const piece = Buffer.alloc(1 << 20);
  const holds = seeker(needles);
  for (let at = 0; at < size; ) {
    const { bytesRead } = await file.read(piece, 0, piece.length, at);
    if (bytesRead === 0) break;
    if (holds(piece.subarray(0, bytesRead))) return true;
    at += bytesRead;
  }
  return false;
}

/** The first bytes of an OLE2 container, the form of Word 97 and of every encrypted Office document. */
export const OLE2 = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
/** The stream an OLE2 container holds when what it carries is an encrypted Office document. */
export const ENCRYPTED_PACKAGE = Buffer.from("EncryptedPackage", "utf16le");

const MAX32 = 0xffffffff;

/** One record of a ZIP's central directory. */
export interface ZipEntry {
  readonly name: string;
  readonly flags: number;
  readonly method: number;
  readonly crc: number;
  readonly compressed: number;
  readonly uncompressed: number;
  readonly at: number;
}

/** Whether a record says its member is encrypted. */
export const isEncrypted = (e: ZipEntry): boolean => (e.flags & 1) === 1;

/** The 64-bit values of a record's ZIP64 field, in place of the values it gives as 0xFFFFFFFF, in the order the format
 *  states them. A value the field does not hold stays as it was. */
function widened(entry: ZipEntry, extra: Buffer): ZipEntry {
  for (let at = 0; at + 4 <= extra.length; ) {
    const id = extra.readUInt16LE(at);
    const end = at + 4 + extra.readUInt16LE(at + 2);
    if (id === 1 && end <= extra.length) {
      let p = at + 4;
      const wide = (v: number): number => {
        if (v !== MAX32 || p + 8 > end) return v;
        p += 8;
        return Number(extra.readBigUInt64LE(p - 8));
      };
      const uncompressed = wide(entry.uncompressed);
      const compressed = wide(entry.compressed);
      return { ...entry, uncompressed, compressed, at: wide(entry.at) };
    }
    at = end;
  }
  return entry;
}

/** A ZIP's directory, read for at most `maxEntries` records; `over` when it is larger than `maxBytes`. A file with no
 *  directory that can be read has no entries. */
export async function zipDirectory(
  file: FileHandle,
  size: number,
  maxEntries: number,
  maxBytes: number,
): Promise<{ readonly over: true } | { readonly over: false; readonly entries: readonly ZipEntry[] }> {
  const none = { over: false, entries: [] } as const;
  const length = Math.min(size, 65_557 + 20 + 56);
  const tail = Buffer.alloc(length);
  await file.read(tail, 0, length, size - length);
  const end = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0 || end + 22 > length) return none;
  let count = tail.readUInt16LE(end + 10);
  let bytes = tail.readUInt32LE(end + 12);
  let start = tail.readUInt32LE(end + 16);
  if (end >= 20 && tail.readUInt32LE(end - 20) === 0x07064b50) {
    const wide = Buffer.alloc(56);
    const at = Number(tail.readBigUInt64LE(end - 12));
    // A place outside the file is no directory's, and one past what a number holds cannot even be asked for.
    if (at + 56 > size) return none;
    await file.read(wide, 0, 56, at);
    if (wide.readUInt32LE(0) === 0x06064b50) {
      count = Number(wide.readBigUInt64LE(32));
      bytes = Number(wide.readBigUInt64LE(40));
      start = Number(wide.readBigUInt64LE(48));
    }
  }
  if (bytes > maxBytes) return { over: true };
  if (start + bytes > size) return none;
  const directory = Buffer.alloc(bytes);
  await file.read(directory, 0, bytes, start);
  const entries: ZipEntry[] = [];
  for (let at = 0; entries.length < Math.min(count, maxEntries) && at + 46 <= bytes; ) {
    if (directory.readUInt32LE(at) !== 0x02014b50) break;
    const nameEnd = at + 46 + directory.readUInt16LE(at + 28);
    const extraEnd = nameEnd + directory.readUInt16LE(at + 30);
    entries.push(
      widened(
        {
          name: directory.toString("utf8", at + 46, nameEnd),
          flags: directory.readUInt16LE(at + 8),
          method: directory.readUInt16LE(at + 10),
          crc: directory.readUInt32LE(at + 16),
          compressed: directory.readUInt32LE(at + 20),
          uncompressed: directory.readUInt32LE(at + 24),
          at: directory.readUInt32LE(at + 42),
        },
        directory.subarray(nameEnd, extraEnd),
      ),
    );
    at = extraEnd + directory.readUInt16LE(at + 32);
  }
  return { over: false, entries };
}

/** Where a member's data begins, by its local header, or null when no header is where the directory says. */
export async function dataStart(
  file: FileHandle,
  entry: ZipEntry,
): Promise<{ readonly at: number; readonly nameBytes: number; readonly time: Buffer } | null> {
  if (!Number.isSafeInteger(entry.at)) return null;
  const header = Buffer.alloc(30);
  const { bytesRead } = await file.read(header, 0, 30, entry.at);
  if (bytesRead < 30 || header.readUInt32LE(0) !== 0x04034b50) return null;
  const nameBytes = header.readUInt16LE(26);
  return { at: entry.at + 30 + nameBytes + header.readUInt16LE(28), nameBytes, time: header.subarray(10, 14) };
}

/** A small member's text, or null when it is absent, encrypted, over `cap` bytes or unreadable. */
export async function memberText(file: FileHandle, entry: ZipEntry | undefined, cap: number): Promise<string | null> {
  if (entry === undefined || isEncrypted(entry) || entry.compressed > cap) return null;
  if (entry.method !== 0 && entry.method !== 8) return null;
  const start = await dataStart(file, entry);
  if (start === null) return null;
  const data = Buffer.alloc(entry.compressed);
  await file.read(data, 0, entry.compressed, start.at);
  try {
    return (entry.method === 0 ? data : inflateRawSync(data, { maxOutputLength: cap })).toString("utf8");
  } catch {
    return null;
  }
}
