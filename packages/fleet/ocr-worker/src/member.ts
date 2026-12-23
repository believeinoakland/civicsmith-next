// The Worker's two routes over an engine: reading a page, and saying which build and engine answer.

import type { Sha256Hex } from "@civicsmith/found-images";
import type {
  Answerer,
  OcrVersion,
  PageReading,
  PageRefusal,
  PageRequest,
  PictureNamed,
  RequestMalformed,
  RouteUnknown,
} from "../contract.ts";
import { type CaptureBucket, DigestMismatched, openCapture } from "./capture.ts";
import type { OcrEngine } from "./engine.ts";
import type { Bare } from "./page-image.ts";
import { failed, readPage } from "./read-page.ts";
import { PAGE_URL, VERSION_URL } from "./wire.ts";

/** What the deployment gives the Worker: the file store's bucket, to read, and the build's version. It holds no other
 *  binding, so it has no way to reach the record. */
// canon:qjapzr — A fleet member holds no record and writes nothing to it
export interface OcrEnv {
  readonly CAPTURES?: CaptureBucket;
  readonly VERSION?: string;
}

/** Whether the value names a picture, by its rectangle or by its digest and by one of them alone. */
function isNamed(value: unknown): value is PictureNamed {
  if (typeof value !== "object" || value === null) return false;
  const { rect, part } = value as Record<string, unknown>;
  if (rect === undefined) return typeof part === "string" && /^[0-9a-f]{64}$/.test(part);
  return part === undefined && Array.isArray(rect) && rect.length === 4 && rect.every(Number.isFinite);
}

/** The request, or its first malformed part. */
async function requestOf(request: Request): Promise<PageRequest | RequestMalformed["field"]> {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) return "body";
  const { key, digest, page, picture } = body as Record<string, unknown>;
  if (typeof key !== "string" || key === "") return "key";
  if (typeof digest !== "string" || !/^[0-9a-f]{64}$/.test(digest)) return "digest";
  if (typeof page !== "number" || !Number.isSafeInteger(page) || page < 0) return "page";
  if (picture === undefined) return { key, digest: digest as Sha256Hex, page };
  if (!isNamed(picture)) return "picture";
  return { key, digest: digest as Sha256Hex, page, picture };
}

/** The Worker's handler over `engine`. */
export function member(engine: OcrEngine): (request: Request, env: OcrEnv) => Promise<Response> {
  const answerOf = async (request: Request, env: OcrEnv): Promise<Bare<PageReading | PageRefusal>> => {
    if (env.CAPTURES === undefined) return { ok: false, code: "store-not-bound" };
    const asked = await requestOf(request);
    if (typeof asked === "string") return { ok: false, code: "request-malformed", field: asked };
    const fault = await engine.fault();
    if (fault !== null) return { ok: false, code: "engine-absent", fault };
    try {
      const capture = await openCapture(env.CAPTURES, asked.key, asked.digest);
      if (capture === null) return { ok: false, code: "file-not-found" };
      return await readPage(engine, capture, asked.page, asked.picture ?? null);
    } catch (e) {
      return e instanceof DigestMismatched ? { ok: false, code: "digest-mismatch" } : failed("capture", e);
    }
  };

  return async (request, env) => {
    // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
    const answerer: Answerer = { build: env.VERSION || null, engine: engine.identity };
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === new URL(VERSION_URL).pathname) {
      const version: OcrVersion = { ok: true, worker: "ocr-worker", ...answerer, fault: await engine.fault() };
      return Response.json(version);
    }
    if (request.method === "POST" && pathname === new URL(PAGE_URL).pathname) {
      const answer = await answerOf(request, env);
      return Response.json({ ...answer, ...answerer });
    }
    const unknown: RouteUnknown = { ok: false, code: "route-unknown", ...answerer };
    return Response.json(unknown, { status: 404 });
  };
}
