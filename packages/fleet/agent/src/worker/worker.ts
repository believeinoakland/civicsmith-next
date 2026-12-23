// The program's entry, read by the bundler alone. The main program reaches the default export through its binding, and
// nothing outside the account can. `Stretch` is the one class of object, by the names below: one for each run, one for
// each question asked once, and one for each sign-in the keyholder holds, which answers one call at a time.

import { DurableObject } from "cloudflare:workers";
import { type KeyholderBinding, keyholder } from "@civicsmith/fleet-keyholder";
import { type ProgramsBinding, providerPrograms } from "@civicsmith/fleet-provider-programs";
import type { AgentVersion, Held, OneAnswered, OneAsk } from "../../contract.ts";
import { ADAPTERS } from "../adapters/index.ts";
import { isAi, isLeave } from "../checks.ts";
import { type DeskBinding, deskOver } from "../desk.ts";
import { type Fields, isFields, isText, parsed } from "../values.ts";
import { type Answer, isHeld, messagesIn, PATHS, WORKER } from "../wire.ts";
import { accountsIn } from "./accounts.ts";
import { Claim } from "./claim.ts";
import { Once } from "./once.ts";
import { type AiBinding, type SendDeps, sender } from "./send.ts";
import { Stretch as Stretches } from "./stretch.ts";

/** What the worker is deployed with, under the names `agentConfiguration` gives; and, under names of the deployment's
 *  own, the bindings of its accounts. */
export type Env = {
  readonly STRETCHES?: DurableObjectNamespace<Stretch>;
  readonly DESK?: DeskBinding;
  readonly AI?: AiBinding;
  readonly GATEWAY_ID?: string;
  readonly KEYHOLDER?: KeyholderBinding & ProgramsBinding;
  readonly ACCOUNTS?: string;
  readonly VERSION?: string;
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const sendDepsOf = (env: Env): SendDeps => {
  const signIn = (name: string) => {
    const { STRETCHES } = env;
    if (STRETCHES === undefined) throw new Error("the worker was installed without its objects");
    return STRETCHES.get(STRETCHES.idFromName(`sign-in:${name}`));
  };
  return {
    fetch: (url, init) => fetch(url, init),
    ai: env.AI ?? null,
    gateway: env.GATEWAY_ID || null,
    keyholder: keyholder(env.KEYHOLDER),
    programs: providerPrograms(env.KEYHOLDER),
    accounts: accountsIn(env.ACCOUNTS, env),
    now: () => Date.now(),
    limit: (ms) => AbortSignal.timeout(ms),
    claim: (name, call) => signIn(name).claim(call),
    release: (name, call) => signIn(name).release(call),
  };
};

export class Stretch extends DurableObject<Env> {
  readonly #stretch: Stretches;
  readonly #once: Once;
  readonly #claim: Claim;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const { storage } = ctx;
    const given = {
      storage,
      sender: sender(sendDepsOf(env)),
      adapters: ADAPTERS,
      now: () => Date.now(),
      draw: () => crypto.randomUUID(),
    };
    this.#stretch = new Stretches({ ...given, desk: deskOver(env.DESK), later: (work) => ctx.waitUntil(work) });
    this.#once = new Once({
      ...given,
      pause: wait,
      schedule: (also) => this.#stretch.schedule(also),
    });
    this.#claim = new Claim(given);
  }

  takeUp(held: Held): Promise<void> {
    return this.#stretch.takeUp(held);
  }
  drop(): Promise<void> {
    return this.#stretch.drop();
  }
  /** Goes on to its end whether or not whoever asked still waits. */
  askOnce(ask: OneAsk): Promise<OneAnswered> {
    const answering = this.#once.ask(ask);
    this.ctx.waitUntil(answering.catch(() => undefined));
    return answering;
  }

  claim(call: string): Promise<boolean> {
    return this.#claim.take(call);
  }
  release(call: string): Promise<void> {
    return this.#claim.letGo(call);
  }

  override async alarm(): Promise<void> {
    const held = await this.#claim.tend();
    await this.#stretch.wake();
    // An object is for one of the three, so only one of these is ever there.
    await this.#stretch.schedule(held ?? (await this.#once.tend()));
  }
}

function askedIn(given: Fields): OneAsk | null {
  const { call, ai, leave, told, answer } = given;
  const messages = messagesIn(given.messages);
  if (!isText(call) || call === "" || !isAi(ai) || !isLeave(leave) || !isText(told)) return null;
  return messages === null || answer === undefined
    ? null
    : { call, ai, leave, told, messages, answer: answer as OneAsk["answer"] };
}

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
const versionOf = (env: Env): AgentVersion => {
  const accounts = [...accountsIn(env.ACCOUNTS, env)];
  const by = (kind: "federated" | "reference") => accounts.filter(([, one]) => one.by === kind).map(([name]) => name);
  return {
    ok: true,
    build: env.VERSION || null,
    adapters: ADAPTERS.map(({ name, version }) => ({ name, version })),
    bound: {
      desk: env.DESK !== undefined,
      gateway: env.AI !== undefined && Boolean(env.GATEWAY_ID),
      keyholder: env.KEYHOLDER !== undefined,
      federated: by("federated"),
      references: by("reference"),
    },
  };
};

/** Answers a request, or `null` for one it does not know or that is in no form it takes. */
async function answerTo(request: Request, env: Env): Promise<Fields | null> {
  const { pathname } = new URL(request.url);
  if (request.method === "GET" && pathname === PATHS.version) return versionOf(env);
  const { STRETCHES } = env;
  if (request.method !== "POST" || STRETCHES === undefined) return null;
  const given = parsed(await request.text());
  if (!isFields(given)) return null;
  const objectOf = (name: string) => STRETCHES.get(STRETCHES.idFromName(name));
  switch (pathname) {
    case PATHS.takeUp: {
      const { run, segment, bearer } = given;
      const held = { run, segment, bearer };
      if (env.DESK === undefined || !isHeld(held)) return null;
      await objectOf(`run:${held.run}`).takeUp(held);
      return { ok: true };
    }
    case PATHS.drop:
      if (!isText(given.run)) return null;
      await objectOf(`run:${given.run}`).drop();
      return { ok: true };
    case PATHS.askOnce: {
      const ask = askedIn(given);
      return ask === null ? null : await (objectOf(`once:${ask.call}`).askOnce(ask) as Promise<OneAnswered>);
    }
    default:
      return null;
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    try {
      const said = await answerTo(request, env);
      const answer: Answer = { worker: WORKER, ...(said ?? { ok: false, code: "request_unknown" }) };
      return Response.json(answer, { status: said === null ? 404 : 200 });
    } catch {
      // Its message could quote what was given, so it is neither answered nor logged.
      return new Response(null, { status: 500 });
    }
  },
} satisfies ExportedHandler<Env>;
