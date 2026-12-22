// The Worker's side of the wire: it reads the archive named from the file store and streams it to the container, whose
// answer it passes on as it comes. It holds neither the archive, nor the rows of a cut, nor the answer.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { ArchivePart, NotReached, WorkerVersion } from "../contract.ts";
import {
  Arriving,
  ASKED_MAX,
  HEADERS,
  isCount,
  isDigest,
  isFields,
  isFormat,
  lengthBytes,
  PATHS,
  READER,
  ROWS_PIECE_MAX,
  WORKER,
} from "./wire.ts";

/** What the Worker is deployed with, as its code uses it; the code under test is given others. */
export interface Deps {
  readonly store: R2Bucket | null;
  /** Sends a request to the container: its path, and a body streamed to it. */
  readonly reader: ((path: string, body: ReadableStream<Uint8Array>) => Promise<Response>) | null;
  /** The build as installed. */
  readonly build: string | null;
}

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
const headersOf = ({ build }: Deps, more: Readonly<Record<string, string>>): Record<string, string> => ({
  ...more,
  [HEADERS.by]: WORKER,
  ...(build === null ? {} : { [HEADERS.build]: encodeURIComponent(build) }),
});

const json = (deps: Deps, body: object, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: headersOf(deps, { "content-type": "application/json" }) });

/** An archive as the file store holds it: its files in order, each of the size stated, null where none is. */
interface Held {
  readonly files: readonly { readonly key: string; readonly size: number | null }[];
  readonly isInParts: boolean;
}

interface Asked {
  readonly held: Held;
  /** What the container is told, as its address has it. */
  readonly told: URLSearchParams;
}

const isKey = (v: unknown): v is string => typeof v === "string" && v !== "";
const isPart = (v: unknown): v is ArchivePart => isFields(v) && isKey(v.key) && isCount(v.size) && v.size > 0;

function heldIn({ key, parts }: Readonly<Record<string, unknown>>): Held | null {
  if (parts === undefined) return isKey(key) ? { files: [{ key, size: null }], isInParts: false } : null;
  if (key !== undefined || !Array.isArray(parts) || parts.length === 0 || !parts.every(isPart)) return null;
  return { files: parts, isInParts: true };
}

/** What a request's line asks for, or null where it asks for nothing this worker does. The keys are the file store's
 *  business and go no farther. */
function askedOf(path: string, line: string | null): Asked | null {
  let given: unknown;
  try {
    given = JSON.parse(line ?? "");
  } catch {
    return null;
  }
  if (!isFields(given)) return null;
  const { digest, format, tar } = given;
  const held = heldIn(given);
  if (held === null || !isDigest(digest) || !isFormat(format)) return null;
  if (path === PATHS.list) return { held, told: new URLSearchParams({ digest, format }) };
  if (typeof tar !== "boolean") return null;
  return { held, told: new URLSearchParams({ digest, format, tar: String(tar) }) };
}

/** Asks the file store for one file of an archive; answers why where it does not give it. */
async function fileOf(store: R2Bucket, { files, isInParts }: Held, part: number): Promise<R2ObjectBody | NotReached> {
  const { key, size } = files[part]!;
  let file: R2ObjectBody | null;
  try {
    file = await store.get(key);
  } catch {
    return { ok: false, code: "file-unreadable" };
  }
  if (file === null)
    return isInParts ? { ok: false, code: "part-not-found", part } : { ok: false, code: "file-not-found" };
  if (size === null || file.size === size) return file;
  await file.body.cancel().catch(() => {});
  return { ok: false, code: "digest-mismatch" };
}

/** What the container is sent: the rows as they arrive, `piece` the first of them, and then the archive, whose first
 *  file is `file`. `refusal` answers why the file store did not give the rest, where it did not. */
function sent(store: R2Bucket, held: Held, file: R2ObjectBody, piece: Uint8Array | null, rows: Arriving) {
  let refusal: NotReached | null = null;
  let reader = (file.body as ReadableStream<Uint8Array>).getReader();
  const refused = (why: NotReached): Error => {
    refusal = why;
    return new Error(why.code);
  };
  async function* bytes(): AsyncGenerator<Uint8Array, void, void> {
    for (let next = piece; next !== null; next = await rows.some(ROWS_PIECE_MAX)) {
      yield lengthBytes(next.length);
      yield next;
    }
    yield lengthBytes(0);
    for (let part = 0; ; ) {
      for (;;) {
        const { done, value } = await reader.read().catch(() => {
          throw refused({ ok: false, code: "file-unreadable" });
        });
        if (done) break;
        yield value;
      }
      part += 1;
      if (part === held.files.length) return;
      const next = await fileOf(store, held, part);
      if ("code" in next) throw refused(next);
      reader = (next.body as ReadableStream<Uint8Array>).getReader();
    }
  }
  const all = bytes();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await all.next();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (why) {
        controller.error(why);
      }
    },
    cancel: () => reader.cancel().catch(() => {}),
  });
  return { body, refusal: () => refusal };
}

async function read(deps: Deps, path: string, request: Request): Promise<Response> {
  const refuse = (refusal: NotReached): Response => json(deps, refusal);
  const { store, reader } = deps;
  if (store === null) return refuse({ ok: false, code: "store-not-bound" });
  if (reader === null) return refuse({ ok: false, code: "reader-not-bound" });
  const given = (request.body as ReadableStream<Uint8Array> | null)?.getReader();
  const arriving = new Arriving(async () => (await given?.read())?.value ?? null);
  const asked = askedOf(path, await arriving.line(ASKED_MAX));
  if (asked === null) return refuse({ ok: false, code: "request-malformed" });
  const rows = path === PATHS.cut ? await arriving.some(ROWS_PIECE_MAX) : null;
  // The client writes a list whole or not at all, so its opening is enough to know one by; the container reads the rest.
  if (path === PATHS.cut && rows?.[0] !== 0x5b) return refuse({ ok: false, code: "request-malformed" });

  const { key, standard: limit } = readBounds.archive.uploaded_bytes;
  const over: NotReached = { ok: false, code: "over-limit", key, limit, final: true };
  const { held, told } = asked;
  if (held.files.reduce((sum, { size }) => sum + (size ?? 0), 0) > limit) return refuse(over);
  const file = await fileOf(store, held, 0);
  if ("code" in file) return refuse(file);
  if (file.size > limit) {
    await file.body.cancel().catch(() => {});
    return refuse(over);
  }

  const { body, refusal } = sent(store, held, file, rows, arriving);
  let answer: Response | null = null;
  try {
    answer = await reader(`${path}?${told}`, body);
  } catch {
    // Said below, by what broke it off.
  }
  // What starts and stops the container answers in its place where it cannot, in words of its own.
  if (answer === null || answer.headers.get(HEADERS.by) !== READER) {
    await answer?.body?.cancel().catch(() => {});
    return refuse(refusal() ?? { ok: false, code: "reader-unavailable" });
  }
  const image = answer.headers.get(HEADERS.image);
  const headers = headersOf(deps, {
    "content-type": answer.headers.get("content-type") ?? "",
    ...(image === null ? {} : { [HEADERS.image]: image }),
  });
  return new Response(answer.body, { headers });
}

export async function handle(deps: Deps, request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method === "GET" && pathname === PATHS.version) {
    const archiveBytes = readBounds.archive.uploaded_bytes.standard;
    const bound = { store: deps.store !== null, reader: deps.reader !== null };
    const version: Omit<WorkerVersion, "build" | "image"> = { ok: true, worker: WORKER, bound, archiveBytes };
    return json(deps, version);
  }
  if (request.method === "POST" && (pathname === PATHS.list || pathname === PATHS.cut))
    return read(deps, pathname, request);
  return json(deps, { ok: false, code: "route-unknown" }, 404);
}
