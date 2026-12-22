// The container images' own servers, run here in Node as the images run them, with the Worker's code in front of them
// and the contract's client in front of that. The programs an image installs are stood for by test/programs, unless a
// test asks for the machine's own.

import { createHash } from "node:crypto";
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync, crc32 as zlibCrc32 } from "node:zlib";
import type { FileScanner, Target } from "../contract.ts";
import { fileScanner } from "../contract.ts";
import type { ContainerFetch, Deps } from "../src/deps.ts";
import { handle } from "../src/handler.ts";
import { catalog } from "../src/tools/catalog.ts";

// Everything the servers write, their temporary folders among it, is under one folder of this run's own.
export const folder = mkdtempSync(join(tmpdir(), "file-scanner-"));
process.env.TMPDIR = folder;
process.env.SCANNER_ROOT = join(folder, "root");

export const NOW = Date.parse("2026-10-07T12:00:00Z");
export const sha256 = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");

/** Has the servers run test/programs' stand-in for a program; answers the file it notes its runs in. */
export function standIn(program: string, env: Record<string, string> = {}): string {
  const log = join(folder, `${program}.log`);
  writeFileSync(log, "");
  const script = fileURLToPath(new URL(`./programs/${program}.ts`, import.meta.url));
  const settings = Object.entries({ PROGRAM_LOG: log, NODE_NO_WARNINGS: "1", ...env }).map(([k, v]) => `${k}='${v}'`);
  const command = join(folder, program);
  writeFileSync(command, `#!/bin/sh\n${settings.join(" ")} exec '${process.execPath}' '${script}' "$@"\n`);
  chmodSync(command, 0o755);
  process.env[program.toUpperCase()] = command;
  return log;
}

/** Starts an image's server; answers how the Worker's code asks it. */
export async function serving(image: {
  start(port: number, host: string): Promise<import("node:http").Server>;
}): Promise<ContainerFetch> {
  const server = await image.start(0, "127.0.0.1");
  // The test process ends when its tests do, not when the server does.
  server.unref();
  const { port } = server.address() as AddressInfo;
  return (path, init) => {
    // Node asks for the word when a body is streamed; the Workers runtime does not.
    const options = { ...init, duplex: "half" } as unknown as RequestInit;
    return fetch(`http://127.0.0.1:${port}${path}`, options);
  };
}

/** A file store in memory, of what the Worker's code asks of one. */
export function memoryStore(): R2Bucket {
  const held = new Map<string, Uint8Array>();
  const tags = new Map<string, string>();
  const store = {
    async head(key: string) {
      const bytes = held.get(key);
      return bytes === undefined ? null : { size: bytes.length };
    },
    async get(key: string) {
      const bytes = held.get(key);
      return bytes === undefined
        ? null
        : {
            size: bytes.length,
            etag: tags.get(key),
            body: new Blob([bytes]).stream(),
            text: async () => Buffer.from(bytes).toString(),
          };
    },
    async put(key: string, value: ReadableStream | string | Uint8Array, options?: { onlyIf?: R2Conditional }) {
      const bytes = new Uint8Array(await new Response(value as BodyInit).arrayBuffer());
      const { etagMatches, etagDoesNotMatch } = options?.onlyIf ?? {};
      if (etagMatches !== undefined && tags.get(key) !== etagMatches) return null;
      if (etagDoesNotMatch === "*" && held.has(key)) return null;
      held.set(key, bytes);
      tags.set(key, crypto.randomUUID());
      return {};
    },
    async delete(key: string) {
      held.delete(key);
    },
    async list({ prefix = "" }: R2ListOptions = {}) {
      const objects = [...held.keys()].filter((key) => key.startsWith(prefix)).map((key) => ({ key }));
      return { objects, truncated: false, delimitedPrefixes: [] };
    },
  };
  return store as unknown as R2Bucket;
}

export async function stored(store: R2Bucket, content: Uint8Array | string): Promise<Target> {
  const bytes = typeof content === "string" ? Buffer.from(content, "latin1") : content;
  const digest = sha256(bytes);
  await store.put(`files/${digest}`, bytes);
  return { digest, objects: [{ key: `files/${digest}`, bytes: bytes.length, digest }] };
}

const unreached = (): never => {
  throw new Error("not reached");
};

export function depsOver(store: R2Bucket, images: Partial<Pick<Deps, "scanner" | "updater" | "renderer">>): Deps {
  return {
    catalog,
    store,
    scanner: unreached,
    updater: unreached,
    renderer: unreached,
    ...images,
    fetch: unreached,
    connect: unreached,
    tunnel: null,
    now: () => NOW,
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    // A limit does not keep the test process alive.
    limit: (ms) => new Promise((resolve) => setTimeout(resolve, ms).unref()),
    id: () => crypto.randomUUID(),
    build: null,
    later: unreached,
  };
}

export const scannerOver = (deps: Deps): FileScanner => fileScanner({ fetch: (request) => handle(deps, request) });

/** One member of a ZIP a test writes. */
export interface Member {
  readonly name: string;
  readonly data: string;
  readonly encrypted?: boolean;
  readonly deflated?: boolean;
}

/** Writes a ZIP. With `zip64` it is written as streaming writers do: sizes in descriptors after the data, and every
 *  size and place in ZIP64 fields. */
export function zipOf(members: readonly Member[], zip64 = false): Buffer {
  const u16 = (...v: number[]): Buffer => Buffer.from(new Uint16Array(v).buffer);
  const u32 = (...v: number[]): Buffer => Buffer.from(new Uint32Array(v).buffer);
  const u64 = (...v: number[]): Buffer => Buffer.from(new BigUint64Array(v.map(BigInt)).buffer);
  const MAX = 0xffffffff;
  const file: Buffer[] = [];
  const directory: Buffer[] = [];
  const size = (parts: readonly Buffer[]): number => parts.reduce((n, p) => n + p.length, 0);
  for (const m of members) {
    const at = size(file);
    const raw = Buffer.from(m.data, "latin1");
    const data = m.deflated ? deflateRawSync(raw) : raw;
    const name = Buffer.from(m.name);
    const crc = zlibCrc32(raw);
    const sizes = [data.length, raw.length] as const;
    const head = [u16((m.encrypted ? 1 : 0) | (zip64 ? 8 : 0), m.deflated ? 8 : 0, 0, 0x21)];
    const stated = zip64 ? u32(0, 0, 0) : u32(crc, ...sizes);
    file.push(u32(0x04034b50), u16(20), ...head, stated, u16(name.length, 0), name, data);
    if (zip64) file.push(u32(0x08074b50, crc), u64(...sizes));
    const extra = zip64 ? Buffer.concat([u16(1, 24), u64(sizes[1], sizes[0], at)]) : Buffer.alloc(0);
    const places = zip64 ? u32(crc, MAX, MAX) : u32(crc, ...sizes);
    directory.push(u32(0x02014b50), u16(45, 45), ...head, places, u16(name.length, extra.length, 0, 0, 0));
    directory.push(u32(0, zip64 ? MAX : at), name, extra);
  }
  const start = size(file);
  const length = size(directory);
  const count = members.length;
  const end = start + length;
  const wide = zip64
    ? [
        u32(0x06064b50),
        u64(44),
        u16(45, 45),
        u32(0, 0),
        u64(count, count, length, start),
        u32(0x07064b50, 0),
        u64(end),
        u32(1),
      ]
    : [];
  const last = [u32(0x06054b50), u16(0, 0, count, count), u32(length, start), u16(0)];
  return Buffer.concat([...file, ...directory, ...wide, ...last]);
}

export const noted = <T>(log: string): T => JSON.parse(readFileSync(log, "utf8")) as T;
