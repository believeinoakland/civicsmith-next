// The Worker's two routes over an engine: reading a page, and saying which build and engine answer.

import type { Answerer, CaptureStore, NoSuchRoute, OcrVersion, PageReading, PageRefusal } from "../contract.ts";
import { type CaptureBucket, openCapture } from "./capture.ts";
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

// canon:zj31fe — Scratch
const STORES: { readonly [S in CaptureStore]: true } = { bio: true, scratch: true };

/** The request's first malformed part, or the capture's key and the page. */
async function requestOf(
  request: Request,
): Promise<{ readonly key: string; readonly page: number } | Bare<PageRefusal>> {
  const bad = (field: "body" | "sha256" | "store" | "page"): Bare<PageRefusal> => ({
    ok: false,
    code: "bad-request",
    field,
  });
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) return bad("body");
  const { sha256, store, page } = body as Record<string, unknown>;
  if (typeof sha256 !== "string" || !/^[0-9a-f]{64}$/.test(sha256)) return bad("sha256");
  // A name that is no namespace is refused here, never looked up: "no such capture" would say something of the record.
  if (typeof store !== "string" || !Object.hasOwn(STORES, store)) return bad("store");
  if (typeof page !== "number" || !Number.isSafeInteger(page) || page < 0) return bad("page");
  return { key: `${store}/captures/${sha256}`, page };
}

const STATUS: { readonly [C in PageRefusal["code"]]?: number } = {
  "bad-request": 400,
  "capture-not-found": 404,
  "not-configured": 503,
  "engine-absent": 503,
};

/** The Worker's handler over `engine`. */
export function member(engine: OcrEngine): (request: Request, env: OcrEnv) => Promise<Response> {
  const answerOf = async (request: Request, env: OcrEnv): Promise<Bare<PageReading | PageRefusal>> => {
    if (env.CAPTURES === undefined) return { ok: false, code: "not-configured" };
    const asked = await requestOf(request);
    if ("ok" in asked) return asked;
    const fault = await engine.fault();
    if (fault !== null) return { ok: false, code: "engine-absent", fault };
    try {
      const capture = await openCapture(env.CAPTURES, asked.key);
      if (capture === null) return { ok: false, code: "capture-not-found" };
      return await readPage(engine, capture, asked.page);
    } catch (e) {
      return failed("capture", e);
    }
  };

  return async (request, env) => {
    // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
    const answerer: Answerer = { build: env.VERSION || null, engine: engine.identity };
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === new URL(VERSION_URL).pathname) {
      const version: OcrVersion = { ok: true, ...answerer, fault: await engine.fault() };
      return Response.json(version);
    }
    if (request.method === "POST" && pathname === new URL(PAGE_URL).pathname) {
      const answer = await answerOf(request, env);
      return Response.json({ ...answer, ...answerer }, { status: answer.ok ? 200 : (STATUS[answer.code] ?? 200) });
    }
    const none: NoSuchRoute = { ok: false, code: "no-such-route", ...answerer };
    return Response.json(none, { status: 404 });
  };
}
