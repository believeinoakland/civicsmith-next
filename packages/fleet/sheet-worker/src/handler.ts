// The worker's two routes over the engine it is given. It reads one binding, the file store, and only by `get`; it keeps nothing between requests.

import type {
  AnsweredBy,
  RecomputeRefused,
  RecomputeRequest,
  RequestCode,
  RequestMalformed,
  RouteUnknown,
  VersionAnswer,
} from "../contract.ts";
import { workerConfiguration } from "./configuration.ts";
import { openEngine, type Sources } from "./engine.ts";
import { pinnedEngine } from "./pinned-engine.ts";
import { LIMITS, type Limits, type Outcome, overLimit, recompute, type Time } from "./recompute.ts";

/** The file store, as much of the platform's binding as the worker may use. */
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

/** What the worker runs on: the engine's module as it arrived, the clock and the randomness. The limits are given only
 *  to reach a refusal that a workbook cannot. */
export type Running = Time & Sources & { readonly engine: unknown; readonly limits?: Limits };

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

/** The request, checked in the order the contract lists its fields; or the first field found wrong. */
async function askedOf(request: Request): Promise<RecomputeRequest | RequestMalformed["field"]> {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) return "body";
  const { key, digest } = body as { readonly key?: unknown; readonly digest?: unknown };
  if (typeof key !== "string" || key === "") return "key";
  if (typeof digest !== "string" || !/^[0-9a-f]{64}$/.test(digest)) return "digest";
  return { key, digest };
}

/** Takes what the worker runs on and returns its request handler. */
export function sheetWorker(running: Running): (request: Request, env: Environment) => Promise<Response> {
  const limits = running.limits ?? LIMITS;

  async function answer(
    request: Request,
    env: Environment,
  ): Promise<Outcome | (RequestMalformed & { readonly ok: false }) | RequestCode> {
    const asked = await askedOf(request);
    if (typeof asked === "string") return { ok: false, code: "request-malformed", field: asked };
    if (!isEnabled(env)) return "not-enabled";
    const captures = env[workerConfiguration.captures];
    if (typeof captures?.get !== "function") return "store-not-bound";
    let engine: ReturnType<typeof openEngine> | null = null;
    try {
      let bytes: Uint8Array<ArrayBuffer>;
      try {
        const held = await captures.get(asked.key);
        if (held === null) return "file-not-found";
        engine = openEngine(running.engine, running);
        if (typeof engine === "string") return { ok: false, code: "engine-absent", fault: engine };
        const over = overLimit("file-bytes", held.size, limits);
        if (over !== null) return over;
        bytes = new Uint8Array(await held.arrayBuffer());
      } catch {
        return "file-unreadable";
      }
      if ((await digestOf(bytes)) !== asked.digest) return "digest-mismatch";
      return await recompute(engine, bytes, limits, running);
    } finally {
      if (engine !== null && typeof engine !== "string") engine.close();
    }
  }

  return async (request, env) => {
    const path = new URL(request.url).pathname;
    if (request.method === "GET" && path === "/version") {
      const engine = openEngine(running.engine, running);
      const fault = typeof engine === "string" ? engine : null;
      if (typeof engine !== "string") engine.close();
      const version: VersionAnswer = {
        ok: true,
        worker: "sheet-worker",
        ...answeredBy(env),
        fault,
        enabled: isEnabled(env),
        limits,
      };
      return Response.json(version);
    }
    if (request.method === "POST" && path === "/recompute") {
      const outcome = await answer(request, env);
      if (typeof outcome !== "string") return Response.json({ ...outcome, ...answeredBy(env) });
      const refused: RecomputeRefused = { ok: false, code: outcome, ...answeredBy(env) };
      return Response.json(refused);
    }
    const unknown: RouteUnknown = { ok: false, code: "route-unknown", ...answeredBy(env) };
    return Response.json(unknown, { status: 404 });
  };
}
