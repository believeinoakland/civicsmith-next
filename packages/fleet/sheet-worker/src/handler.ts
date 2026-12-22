// The worker's two routes over the engine it is given. It reads one binding, the captures' file store, and only by
// `get`; it keeps nothing between requests.

import type { AnsweredBy, CaptureStore, RecomputeRefused, RequestCode, VersionAnswer } from "../contract.ts";
import { workerConfiguration } from "./configuration.ts";
import { openEngine, type Sources } from "./engine.ts";
import { pinnedEngine } from "./pinned-engine.ts";
import { LIMITS, type Limits, type Outcome, overLimit, recompute, type Time } from "./recompute.ts";

/** The captures' file store, as much of the platform's binding as the worker may use. */
// canon:qjapzr — A fleet member holds no record and writes nothing to it
type Captures = {
  get(key: string): Promise<{ readonly size: number; arrayBuffer(): Promise<ArrayBuffer> } | null>;
};

/** What the platform gives the worker, by the names in `workerConfiguration`. */
export type Environment = {
  readonly CAPTURES?: Captures;
  readonly VERSION?: string;
  readonly SHEET_RECOMPUTE?: string;
};

/** What the worker runs on: the engine's module as it arrived, the clock and the randomness. The limits are given only to reach a
 *  refusal that a workbook cannot. */
export type Running = Time & Sources & { readonly engine: unknown; readonly limits?: Limits };

const STORES: readonly unknown[] = ["bio", "scratch"] satisfies readonly CaptureStore[];

const STATUS: Readonly<Record<RequestCode, number>> = {
  "capture-malformed": 400,
  "store-unknown": 400,
  "not-enabled": 200,
  "store-not-bound": 503,
  "capture-absent": 404,
  "capture-unreadable": 502,
  "capture-altered": 502,
  "route-unknown": 404,
};

// canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
const isEnabled = (env: Environment): boolean =>
  env[workerConfiguration.enabled.setting] === workerConfiguration.enabled.on;

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
const answeredBy = (env: Environment): AnsweredBy => ({
  build: env[workerConfiguration.version] || null,
  engine: pinnedEngine,
});

const digestOf = async (bytes: Uint8Array<ArrayBuffer>): Promise<string> =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

/** The digest a request's capture has and the key it is held under in the file store, or why the request names none. */
async function captureOf(request: Request): Promise<{ readonly digest: string; readonly key: string } | RequestCode> {
  const body: unknown = await request.json().catch(() => null);
  const { capture, store } = (body ?? {}) as { readonly capture?: unknown; readonly store?: unknown };
  if (typeof capture !== "string" || !/^[0-9a-f]{64}$/i.test(capture)) return "capture-malformed";
  if (!STORES.includes(store)) return "store-unknown";
  const digest = capture.toLowerCase();
  return { digest, key: `${store}/captures/${digest}` };
}

/** Takes what the worker runs on and returns its request handler. */
export function sheetWorker(running: Running): (request: Request, env: Environment) => Promise<Response> {
  const limits = running.limits ?? LIMITS;

  async function answer(request: Request, env: Environment): Promise<Outcome | RequestCode> {
    const named = await captureOf(request);
    if (typeof named === "string") return named;
    if (!isEnabled(env)) return "not-enabled";
    const captures = env[workerConfiguration.captures];
    if (typeof captures?.get !== "function") return "store-not-bound";
    let engine: ReturnType<typeof openEngine> | null = null;
    try {
      let bytes: Uint8Array<ArrayBuffer>;
      try {
        const held = await captures.get(named.key);
        if (held === null) return "capture-absent";
        engine = openEngine(running.engine, running);
        if (typeof engine === "string") return { ok: false, code: "engine-absent", detail: engine };
        const over = overLimit("file-bytes", held.size, limits);
        if (over !== null) return over;
        bytes = new Uint8Array(await held.arrayBuffer());
      } catch {
        return "capture-unreadable";
      }
      if ((await digestOf(bytes)) !== named.digest) return "capture-altered";
      return await recompute(engine, bytes, limits, running);
    } finally {
      if (engine !== null && typeof engine !== "string") engine.close();
    }
  }

  return async (request, env) => {
    const path = new URL(request.url).pathname;
    if (request.method === "GET" && path === "/version") {
      const engine = openEngine(running.engine, running);
      const absent = typeof engine === "string" ? engine : null;
      if (typeof engine !== "string") engine.close();
      return Response.json({
        ok: true,
        answeredBy: answeredBy(env),
        engineAbsent: absent,
        enabled: isEnabled(env),
        limits,
      } satisfies VersionAnswer);
    }
    const outcome: Outcome | RequestCode =
      request.method === "POST" && path === "/recompute" ? await answer(request, env) : "route-unknown";
    if (typeof outcome !== "string") return Response.json({ ...outcome, answeredBy: answeredBy(env) });
    const refused: RecomputeRefused = { ok: false, code: outcome, answeredBy: answeredBy(env) };
    return Response.json(refused, { status: STATUS[outcome] });
  };
}
