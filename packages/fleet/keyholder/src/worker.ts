// The program's entry, read by the bundler alone. It has two doors. The main program reaches `MainProgram` through its
// binding, and nothing outside the account can. The public address reaches the default export, which takes only what a
// browser brings. `Connection` is each connection's own object.

import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import type { ConnectionName, ProviderId, Receipt, TokenWay } from "../contract.ts";
import { answerBrowser } from "./browser.ts";
import { connectionOver } from "./connection.ts";
import type { Brought, ConnectionObject, Deps, Installed } from "./deps.ts";
import { answerMainProgram } from "./main-program.ts";
import { providers } from "./providers.ts";
import type { Bytes } from "./seal.ts";
import { type GivenSettings, settingsOf } from "./settings.ts";

/** What the keyholder is deployed with, under the names `workerConfiguration` gives. */
export type Env = GivenSettings & {
  readonly CONNECTIONS?: DurableObjectNamespace<Connection>;
  readonly VERSION?: string;
};

const random = (length: number): Bytes => crypto.getRandomValues(new Uint8Array(length));

function depsOf(env: Env): Deps {
  const { CONNECTIONS } = env;
  const installed: Installed =
    CONNECTIONS === undefined ? { ok: false, code: "not-installed", setting: "CONNECTIONS" } : settingsOf(env, random);
  return {
    providers,
    installed,
    build: env.VERSION || null,
    connection(name) {
      if (CONNECTIONS === undefined) throw new Error("no connection is reached before the settings are checked");
      return CONNECTIONS.get(CONNECTIONS.idFromName(name)) as unknown as ConnectionObject;
    },
    fetch: (request) => fetch(request),
  };
}

/** The main program's door. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export class MainProgram extends WorkerEntrypoint<Env> {
  override fetch(request: Request): Promise<Response> {
    return answerMainProgram(depsOf(this.env), request);
  }
}

/** One connection's object. It is reached only through this program's own doors, and answers no token opened. */
export class Connection extends DurableObject<Env> implements ConnectionObject {
  readonly #kept: ReturnType<typeof connectionOver>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const installed = settingsOf(env, random);
    if (!installed.ok) throw new Error(`a connection was reached without ${installed.setting}`);
    this.#kept = connectionOver(ctx.storage, {
      providers,
      settings: installed.settings,
      random,
      fetch: (request) => fetch(request),
      limit: (ms) => AbortSignal.timeout(ms),
      now: () => Date.now(),
      later: (work) => ctx.waitUntil(work),
    });
  }

  begin(connection: ConnectionName, provider: ProviderId, way: TokenWay) {
    return this.#kept.begin(connection, provider, way);
  }
  finish(connection: ConnectionName, ticket: string, brought: Brought) {
    return this.#kept.finish(connection, ticket, brought);
  }
  confirm(connection: ConnectionName, receipt: Receipt) {
    return this.#kept.confirm(connection, receipt);
  }
  state(connection: ConnectionName) {
    return this.#kept.state(connection);
  }
  lend(connection: ConnectionName, untaken: string | null) {
    return this.#kept.lend(connection, untaken);
  }
  disconnect(connection: ConnectionName) {
    return this.#kept.disconnect(connection);
  }
  override alarm(): Promise<void> {
    return this.#kept.alarm();
  }
}

export default {
  fetch: (request, env) => answerBrowser(depsOf(env), request),
} satisfies ExportedHandler<Env>;
