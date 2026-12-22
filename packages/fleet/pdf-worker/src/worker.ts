// The PDF worker's entry. It holds one binding to data, the file store of captured files, and only reads from it.

import { boundOf, readBounds } from "@civicsmith/found-runtime-limits";
import type {
  Build,
  FilePart,
  NotReadCode,
  OverWorkerBound,
  ReadAnswer,
  RequestMalformed,
  RouteUnknown,
  VersionAnswer,
} from "../contract.ts";
import { Capture, type Captures, DigestMismatched, FileStoreFailed, type Piece, PieceAbsent } from "./capture.ts";
import { type Loaded, type Range, readLargePages, readPages } from "./read.ts";
import { routes } from "./routes.ts";

/** What the worker is deployed with: `CAPTURES`, the file store of captured files, of which only `get` is used, and
 *  `VERSION`, the version of the build deployed. */
export interface Env {
  // canon:qjapzr — A fleet member holds no record and writes nothing to it
  readonly CAPTURES?: Captures;
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  readonly VERSION?: string;
}

interface Asked {
  readonly pieces: readonly Piece[];
  readonly isInParts: boolean;
  readonly digest: string;
  readonly range: Range;
}

const isWhole = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

const isPart = (value: unknown): value is FilePart => {
  if (typeof value !== "object" || value === null) return false;
  const { key, size } = value as Readonly<Record<string, unknown>>;
  return typeof key === "string" && key !== "" && isWhole(size) && size > 0;
};

/** The request, checked in the order the contract lists its fields; or the first field found wrong. */
function askedOf(body: unknown): Asked | RequestMalformed["field"] {
  if (typeof body !== "object" || body === null) return "body";
  const { key, parts, digest, from, count } = body as Readonly<Record<string, unknown>>;
  let pieces: readonly Piece[];
  if (parts === undefined) {
    if (typeof key !== "string" || key === "") return "key";
    pieces = [{ key, size: null }];
  } else {
    if (key !== undefined) return "key";
    if (!Array.isArray(parts) || parts.length === 0 || !parts.every(isPart)) return "parts";
    pieces = parts;
  }
  if (typeof digest !== "string" || !/^[0-9a-f]{64}$/.test(digest)) return "digest";
  if (from !== undefined && !isWhole(from)) return "from";
  if (count !== undefined && !isWhole(count)) return "count";
  return { pieces, isInParts: parts !== undefined, digest, range: { from: from ?? 0, count: count ?? null } };
}

async function read(body: unknown, env: Env, build: Build): Promise<ReadAnswer> {
  const notRead = (code: NotReadCode): ReadAnswer => ({ ok: false, build, code });
  const asked = askedOf(body);
  if (typeof asked === "string") return { ok: false, build, code: "request-malformed", field: asked };
  const store = env.CAPTURES;
  if (store === undefined) return notRead("store-not-bound");
  const { pieces, digest, range } = asked;
  const over = (size: number, bound: number, key: OverWorkerBound["key"]): ReadAnswer => ({
    ok: false,
    build,
    code: "over-worker-bound",
    size,
    bound,
    key,
  });
  try {
    const capture = await Capture.open(store, digest, pieces);
    const { size } = capture;
    // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
    const published = readBounds.pdf.bytes;
    if (size > published.standard) {
      await capture.close();
      return over(size, published.standard, published.key);
    }
    const bound = boundOf("pdf", "worker_bytes");
    const load = async (room: number): Promise<Loaded> => ({ bytes: await capture.whole(room), kept: size });
    const reading =
      size <= bound ? await readPages(load, range) : await readLargePages(await capture.ranges(), bound, range);
    if (reading === "over-bound") return over(size, bound, readBounds.pdf.worker_bytes.key);
    return typeof reading === "string" ? notRead(reading) : { ok: true, build, ...reading };
  } catch (error) {
    if (error instanceof PieceAbsent) {
      if (error.isLost) return notRead("file-unreadable");
      return asked.isInParts
        ? { ok: false, build, code: "part-not-found", part: error.index }
        : notRead("file-not-found");
    }
    if (error instanceof FileStoreFailed) return notRead("file-unreadable");
    if (error instanceof DigestMismatched) return notRead("digest-mismatch");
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
    const unknown: RouteUnknown = { ok: false, build, code: "route-unknown" };
    return Response.json(unknown, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
