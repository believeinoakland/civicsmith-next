// The Worker's side of the wire: it reads the archive named from the file store and streams it to the container, whose
// answer it passes on as it comes. It holds neither the archive nor the answer.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { NotReached, WorkerVersion } from "../contract.ts";
import { HEADERS, isDigest, lengthBytes, PATHS, READER, WORKER } from "./wire.ts";

/** What the Worker is deployed with, as its code uses it; the code under test is given others. */
export interface Deps {
  readonly store: R2Bucket | null;
  /** Sends a request to the container: its path, and a body streamed to it. */
  readonly reader: ((path: string, body: ReadableStream<Uint8Array>) => Promise<Response>) | null;
  /** The build as installed. */
  readonly build: string | null;
}

const archiveBytes = readBounds.archive.uploaded_bytes.standard;

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
const headersOf = ({ build }: Deps, more: Readonly<Record<string, string>>): Record<string, string> => ({
  ...more,
  [HEADERS.by]: WORKER,
  ...(build === null ? {} : { [HEADERS.build]: encodeURIComponent(build) }),
});

const json = (deps: Deps, body: object, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: headersOf(deps, { "content-type": "application/json" }) });

/** What the container is sent: the rows asked for, their length before them, and then the archive. `failed` answers
 *  whether the file store broke off. */
function sent(
  rows: Uint8Array,
  archive: ReadableStream<Uint8Array>,
): { readonly body: ReadableStream<Uint8Array>; readonly failed: () => boolean } {
  const reader = archive.getReader();
  let broke = false;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(lengthBytes(rows.length));
      if (rows.length > 0) controller.enqueue(rows);
    },
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (why) {
        broke = true;
        controller.error(why);
      }
    },
    cancel: () => reader.cancel().catch(() => {}),
  });
  return { body, failed: () => broke };
}

async function read(deps: Deps, path: string, asked: URLSearchParams, request: Request): Promise<Response> {
  const refuse = (refusal: NotReached): Response => json(deps, refusal);
  const { store, reader } = deps;
  if (store === null) return refuse({ ok: false, code: "store-not-bound" });
  if (reader === null) return refuse({ ok: false, code: "reader-not-bound" });
  const key = asked.get("key");
  if (!key || !isDigest(asked.get("digest"))) return refuse({ ok: false, code: "request-malformed" });
  // The key is the file store's business and goes no farther.
  asked.delete("key");
  const rows = new Uint8Array(await request.arrayBuffer());

  let file: R2ObjectBody | null;
  try {
    file = await store.get(key);
  } catch {
    return refuse({ ok: false, code: "file-unreadable" });
  }
  if (file === null) return refuse({ ok: false, code: "file-not-found" });
  if (file.size > archiveBytes) {
    await file.body.cancel().catch(() => {});
    return refuse({
      ok: false,
      code: "over-limit",
      key: readBounds.archive.uploaded_bytes.key,
      limit: archiveBytes,
      final: true,
    });
  }

  const { body, failed } = sent(rows, file.body as ReadableStream<Uint8Array>);
  let answer: Response | null = null;
  try {
    answer = await reader(`${path}?${asked}`, body);
  } catch {
    // Said below, by what broke it off.
  }
  // What starts and stops the container answers in its place where it cannot, in words of its own.
  if (answer === null || answer.headers.get(HEADERS.by) !== READER) {
    await answer?.body?.cancel().catch(() => {});
    return refuse({ ok: false, code: failed() ? "file-unreadable" : "reader-unavailable" });
  }
  const image = answer.headers.get(HEADERS.image);
  const headers = headersOf(deps, {
    "content-type": answer.headers.get("content-type") ?? "",
    ...(image === null ? {} : { [HEADERS.image]: image }),
  });
  return new Response(answer.body, { headers });
}

export async function handle(deps: Deps, request: Request): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  if (request.method === "GET" && pathname === PATHS.version) {
    const bound = { store: deps.store !== null, reader: deps.reader !== null };
    const version: Omit<WorkerVersion, "build" | "image"> = { ok: true, worker: WORKER, bound, archiveBytes };
    return json(deps, version);
  }
  if (request.method === "POST" && (pathname === PATHS.list || pathname === PATHS.cut))
    return read(deps, pathname, searchParams, request);
  return json(deps, { ok: false, code: "route-unknown" }, 404);
}
