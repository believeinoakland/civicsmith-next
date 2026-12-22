// The Worker's entry. The main program reaches its default export through a service binding; it hosts the class that
// holds each sign-in with its container, and the gate every request out of a container passes. No other file imports it.

import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import { answerOf, type HoldRequest, handle, sealKeyOf } from "./handler.ts";
import { Hold } from "./hold.ts";
import { mayReach, rowOf } from "./programs.ts";
import { isFields, parsed } from "./wire.ts";

/** What the worker is deployed with. */
export interface Env {
  readonly SIGN_INS: DurableObjectNamespace<SignIn>;
  /** The key states are sealed under, a secret of this worker's alone. The main program is given no copy. */
  readonly SEAL_KEY?: string;
  /** The programs whose images were installed, as a JSON object of each one's version. */
  readonly PROGRAMS?: string;
  /** The build, as it was installed. */
  readonly VERSION?: string;
}

/** The version of a program installed. A program whose version the catalog states is installed at that one alone. */
const installedOf = (env: Env): ((program: string) => string | null) => {
  const said = parsed(env.PROGRAMS ?? "");
  return (program) => {
    const stated = isFields(said) && Object.hasOwn(said, program) ? said[program] : null;
    const row = rowOf(program);
    if (typeof stated !== "string" || row === undefined) return null;
    return row.version === null || row.version === stated ? stated : null;
  };
};

const random = (bytes: number): Uint8Array => crypto.getRandomValues(new Uint8Array(bytes));
const wait = (ms: number, over?: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    over?.addEventListener("abort", () => clearTimeout(timer), { once: true });
  });

/** The way out of a program's container. The container has no network but this, so a program reaches its provider and
 *  nothing else, whatever it tries. The platform ends the container's TLS here, so each request passes through in the
 *  clear with the provider's token in it: it is sent on as it came, and nothing of it is read past its address, kept or
 *  logged. */
export class Gate extends WorkerEntrypoint<Env, { readonly program: string }> {
  override async fetch(request: Request): Promise<Response> {
    if (!mayReach(this.ctx.props.program, new URL(request.url))) return new Response(null, { status: 403 });
    // A redirect goes back to the program, whose next request is judged as this one was.
    return fetch(request, { redirect: "manual" });
  }
}

type Exports = { readonly Gate: (options: { props: { program: string } }) => Fetcher };

/** One sign-in and its container. */
export class SignIn extends DurableObject<Env> {
  private readonly hold: Hold;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.hold = new Hold(ctx.id.toString(), {
      storage: ctx.storage,
      machine: ctx.container,
      gate: (program) => (ctx.exports as unknown as Exports).Gate({ props: { program } }),
      sealKey: sealKeyOf(env.SEAL_KEY),
      installed: installedOf(env),
      now: () => Date.now(),
      wait,
      random,
      later: (work) => ctx.waitUntil(work),
    });
  }

  override async fetch(request: Request): Promise<Response> {
    return answerOf(this.hold, (await request.json()) as HoldRequest);
  }

  override alarm(): Promise<void> {
    return this.hold.tick();
  }
}

export default {
  fetch: (request, env) =>
    handle(
      {
        build: env.VERSION || null,
        sealKey: sealKeyOf(env.SEAL_KEY),
        installed: installedOf(env),
        random,
        reach: (signIn, asked) =>
          env.SIGN_INS.get(env.SIGN_INS.idFromName(signIn)).fetch("https://sign-in/", {
            method: "POST",
            body: JSON.stringify(asked),
          }),
      },
      request,
    ),
} satisfies ExportedHandler<Env>;
