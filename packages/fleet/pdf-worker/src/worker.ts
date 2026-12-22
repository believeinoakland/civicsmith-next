// The PDF worker's entry. It holds one binding to data, the file store of captured files, and only reads from it.

import { boundOf, readBounds } from "@civicsmith/found-runtime-limits";
import type {
  Build,
  Namespace,
  NotReadCode,
  ReadAnswer,
  RequestMalformed,
  RequestUnrecognized,
  VersionAnswer,
} from "../contract.ts";
import { type Range, readPages } from "./read.ts";
import { routes } from "./routes.ts";

/** What the worker is deployed with: `CAPTURES`, the file store of captured files, of which only `get` is used, and
 *  `VERSION`, the version of the build deployed. */
export interface Env {
  // canon:qjapzr — A fleet member holds no record and writes nothing to it
  readonly CAPTURES?: Pick<R2Bucket, "get">;
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  readonly VERSION?: string;
}

// canon:zj31fe — Scratch
const namespaces: Readonly<Record<Namespace, true>> = { bio: true, scratch: true };

interface Asked {
  readonly capture: string;
  readonly key: string;
  readonly range: Range;
}

const isWhole = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** The request, checked in the order the contract lists its fields; or the first field found wrong. */
function askedOf(body: unknown): Asked | RequestMalformed["field"] {
  if (typeof body !== "object" || body === null) return "body";
  const { capture, namespace, from, count } = body as Readonly<Record<string, unknown>>;
  if (typeof capture !== "string" || !/^[0-9a-f]{64}$/.test(capture)) return "capture";
  // An unknown namespace is named as such: the store would answer it as a file that is not there.
  if (typeof namespace !== "string" || !Object.hasOwn(namespaces, namespace)) return "namespace";
  if (from !== undefined && !isWhole(from)) return "from";
  if (count !== undefined && !isWhole(count)) return "count";
  return { capture, key: `${namespace}/captures/${capture}`, range: { from: from ?? 0, count: count ?? null } };
}

/** The file store could not give a file it was asked for. */
class FileStoreFailed extends Error {}

/** The file store gave bytes that are not the capture's. */
class DigestMismatched extends Error {}

async function getFile(store: Pick<R2Bucket, "get">, key: string): Promise<R2ObjectBody | null> {
  try {
    return await store.get(key);
  } catch (cause) {
    throw new FileStoreFailed("the file store did not answer", { cause });
  }
}

/** The file's bytes, with `room` more after them. */
async function bytesOf(file: R2ObjectBody, room: number): Promise<Uint8Array> {
  try {
    if (room === 0) return new Uint8Array(await file.arrayBuffer());
    // Read piece by piece into the one buffer, so that the room costs no second copy.
    const bytes = new Uint8Array(file.size + room);
    let at = 0;
    for await (const piece of file.body as ReadableStream<Uint8Array>) {
      if (at + piece.length > file.size) throw new Error("the file is longer than its stated size");
      bytes.set(piece, at);
      at += piece.length;
    }
    if (at < file.size) throw new Error("the file is shorter than its stated size");
    return bytes;
  } catch (cause) {
    throw new FileStoreFailed("the file store did not give the file whole", { cause });
  }
}

async function digestOf(bytes: Uint8Array): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function read(body: unknown, env: Env, build: Build): Promise<ReadAnswer> {
  const notRead = (code: NotReadCode): ReadAnswer => ({ ok: false, build, code });
  const asked = askedOf(body);
  if (typeof asked === "string") return { ok: false, build, code: "request-malformed", field: asked };
  const store = env.CAPTURES;
  if (store === undefined) return notRead("file-store-unbound");
  try {
    const file = await getFile(store, asked.key);
    if (file === null) return notRead("no-file-at-digest");
    const bound = boundOf("pdf", "worker_bytes");
    if (file.size > bound) {
      // The answer is known, and a store that fails while its file is let go does not change it.
      await file.body.cancel().catch(() => undefined);
      return {
        ok: false,
        build,
        code: "over-worker-bound",
        size: file.size,
        bound,
        key: readBounds.pdf.worker_bytes.key,
      };
    }
    let first: R2ObjectBody | null = file;
    const reading = await readPages(async (room) => {
      const held = first ?? (await getFile(store, asked.key));
      first = null;
      if (held === null) throw new FileStoreFailed("the file left the store while it was read");
      const bytes = await bytesOf(held, room);
      // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
      if ((await digestOf(bytes.subarray(0, bytes.length - room))) !== asked.capture) {
        throw new DigestMismatched("the bytes under the capture's name have another digest");
      }
      return bytes;
    }, asked.range);
    return typeof reading === "string" ? notRead(reading) : { ok: true, build, ...reading };
  } catch (error) {
    if (error instanceof FileStoreFailed) return notRead("file-store-failed");
    if (error instanceof DigestMismatched) return notRead("digest-mismatched");
    throw error;
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const isFor = (route: { readonly method: string; readonly path: string }): boolean =>
      request.method === route.method && pathname === route.path;
    const build: Build = env.VERSION || null;
    if (isFor(routes.version)) {
      return Response.json({ ok: true, worker: "pdf-worker", build } satisfies VersionAnswer);
    }
    if (isFor(routes.read)) {
      const body: unknown = await request.json().catch(() => null);
      return Response.json(await read(body, env, build));
    }
    const unrecognized: RequestUnrecognized = { ok: false, build, code: "request-unrecognized" };
    return Response.json(unrecognized, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
