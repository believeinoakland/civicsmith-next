// The Worker's side of the wire: each path of `wire.ts` to the object that holds the sign-in, or, for the version, to no
// object at all. What is asked is checked here, before an object is reached.

import type { Ask, ProgramsVersion } from "../contract.ts";
import { base64url, MIN_SEAL_KEY } from "./hold.ts";
import { programLimits, rows } from "./programs.ts";
import { isFields, PATHS } from "./wire.ts";

/** What a request comes to in the object of one sign-in. */
export type HoldRequest =
  | { readonly act: "open"; readonly program: string; readonly member: string }
  | ({ readonly member: string; readonly holder: string } & (
      | { readonly act: "finish"; readonly code: string | null }
      | { readonly act: "ask"; readonly ask: Ask }
      | { readonly act: "standing" }
      | { readonly act: "update"; readonly version: string }
      | { readonly act: "sign-out" }
    ));

export interface HandlerDeps {
  readonly build: string | null;
  readonly sealKey: string | null;
  readonly installed: (program: string) => string | null;
  readonly random: (bytes: number) => Uint8Array;
  /** Sends a request to the object of the sign-in named. */
  readonly reach: (signIn: string, asked: HoldRequest) => Promise<Response>;
}

/** The key states are sealed under, or null when it is not there or too short to seal with. */
export const sealKeyOf = (value: unknown): string | null =>
  typeof value === "string" && value.length >= MIN_SEAL_KEY ? value : null;

/** An answer whole in one line: the caller of an answer in lines reads its refusals so. */
const json = (body: object, status = 200): Response =>
  new Response(`${JSON.stringify(body)}\n`, { status, headers: { "content-type": "application/json" } });

const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;

const SIGN_IN = /^[\w-]{22}$/;
/** No model name begins as an option of a command does. */
const MODEL = /^[A-Za-z0-9][\w.:/@+[\]-]*$/;
const CODE_MAX = 8192;
const NAME_MAX = 512;

function askOf(v: unknown): Ask | null {
  if (!isFields(v) || typeof v.instructions !== "string" || !isText(v.prompt, Number.MAX_SAFE_INTEGER)) return null;
  const { instructions, prompt, model } = v;
  if (model === null) return { instructions, prompt, model };
  return isText(model, programLimits.modelBytes) && MODEL.test(model) ? { instructions, prompt, model } : null;
}

/** The request as the object takes it, or null when it is not in the contract's shape. */
function requestOf(path: string, v: Readonly<Record<string, unknown>>): HoldRequest | null {
  const { member } = v;
  if (!isText(member, NAME_MAX)) return null;
  if (path === PATHS.open) return isText(v.program, NAME_MAX) ? { act: "open", program: v.program, member } : null;
  const { holder } = v;
  if (!isText(holder, NAME_MAX)) return null;
  const ref = { member, holder };
  switch (path) {
    case PATHS.finish:
      // A code is one line: a second would be typed into the program as something else.
      return v.code === null || (isText(v.code, CODE_MAX) && !/[\0-\x1f\x7f]/.test(v.code))
        ? { act: "finish", ...ref, code: v.code }
        : null;
    case PATHS.ask: {
      const ask = askOf(v.ask);
      return ask === null ? null : { act: "ask", ...ref, ask };
    }
    case PATHS.standing:
      return { act: "standing", ...ref };
    case PATHS.update:
      return isText(v.version, NAME_MAX) ? { act: "update", ...ref, version: v.version } : null;
    default:
      return { act: "sign-out", ...ref };
  }
}

const POSTS: readonly string[] = Object.values(PATHS).filter((path) => path !== PATHS.version);

export async function handle(deps: HandlerDeps, request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method === "GET" && pathname === PATHS.version) {
    const version: ProgramsVersion = {
      ok: true,
      worker: "provider-programs",
      build: deps.build,
      installed: rows.flatMap(({ program }) => {
        const held = deps.installed(program);
        return held === null ? [] : [{ program, version: held }];
      }),
      sealKey: deps.sealKey !== null,
    };
    return json(version);
  }
  if (request.method !== "POST" || !POSTS.includes(pathname)) {
    return json({ ok: false, code: "route-unknown", build: deps.build }, 404);
  }
  const body: unknown = await request.json().catch(() => null);
  const asked = isFields(body) ? requestOf(pathname, body) : null;
  if (asked === null || !isFields(body)) return json({ ok: false, code: "request-malformed" });
  if (asked.act === "open") {
    const signIn = base64url(deps.random(16));
    const opened: unknown = await (await deps.reach(signIn, asked)).json();
    return json(isFields(opened) && opened.ok === true ? { ...opened, signIn } : (opened as object));
  }
  const { signIn } = body;
  if (typeof signIn !== "string") return json({ ok: false, code: "request-malformed" });
  if (!SIGN_IN.test(signIn)) return json({ ok: false, code: "sign-in-unknown" });
  return deps.reach(signIn, asked);
}

/** What the object of a sign-in answers a request with. */
export async function answerOf(
  hold: Pick<import("./hold.ts").Hold, "open" | "finish" | "ask" | "standing" | "update" | "signOut">,
  asked: HoldRequest,
): Promise<Response> {
  switch (asked.act) {
    case "open":
      return json(await hold.open(asked.program, asked.member));
    case "finish":
      return json(await hold.finish(asked, asked.code));
    case "ask": {
      const answer = await hold.ask(asked, asked.ask);
      return answer.ok
        ? new Response(answer.body, { headers: { "content-type": "application/x-ndjson" } })
        : json(answer);
    }
    case "standing":
      return json(await hold.standing(asked));
    case "update":
      return json(await hold.update(asked, asked.version));
    case "sign-out":
      return json(await hold.signOut(asked));
  }
}
