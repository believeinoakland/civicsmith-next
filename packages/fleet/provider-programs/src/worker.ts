// The Worker's entry. The main program reaches its default export through a service binding; it hosts the class that
// holds each sign-in with its container. What comes out of a container goes to the keyholder's own door, given to the
// platform as it is bound here, and never passes this program. No other file imports it.

import { DurableObject } from "cloudflare:workers";
import { type KeyholderBinding, programSignIns } from "@civicsmith/fleet-keyholder";
import { doorOf } from "./configuration.ts";
import { answerOf, type HoldRequest, handle } from "./handler.ts";
import { Hold } from "./hold.ts";
import { rowOf, rows } from "./programs.ts";
import { isFields, parsed } from "./wire.ts";

/** What the worker is deployed with, under the names `programsConfiguration` gives; the doors besides. */
export interface Env {
  readonly SIGN_INS: DurableObjectNamespace<SignIn>;
  readonly KEYHOLDER?: KeyholderBinding;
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

/** The keyholder's door for a program's container, or null where the worker lacks it, or the keyholder. */
const doorFor =
  (env: Env) =>
  (program: string): Fetcher | null =>
    env.KEYHOLDER === undefined ? null : ((env as unknown as Record<string, Fetcher>)[doorOf(program)] ?? null);

const random = (bytes: number): Uint8Array => crypto.getRandomValues(new Uint8Array(bytes));
const wait = (ms: number, over?: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    over?.addEventListener("abort", () => clearTimeout(timer), { once: true });
  });

/** One sign-in and its container. */
export class SignIn extends DurableObject<Env> {
  private readonly hold: Hold;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.hold = new Hold({
      storage: ctx.storage,
      machine: ctx.container,
      door: doorFor(env),
      keyholder: programSignIns(env.KEYHOLDER),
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
  fetch: (request, env) => {
    const [installed, door] = [installedOf(env), doorFor(env)];
    return handle(
      {
        build: env.VERSION || null,
        keyholder:
          env.KEYHOLDER !== undefined &&
          rows.every(({ program }) => installed(program) === null || door(program) !== null),
        installed,
        random,
        reach: (signIn, asked) =>
          env.SIGN_INS.get(env.SIGN_INS.idFromName(signIn)).fetch("https://sign-in/", {
            method: "POST",
            body: JSON.stringify(asked),
          }),
      },
      request,
    );
  },
} satisfies ExportedHandler<Env>;
