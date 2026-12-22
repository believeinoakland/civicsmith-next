// The program's entry, read by the bundler alone. It has three doors. The main program reaches `MainProgram` through its
// binding and the AI tester `Tester` through its own, and nothing outside the account can reach either. The public
// address reaches the default export, which takes only what a browser brings. `Connection` is each connection's own
// object, `TestKey` that of each test's key, and `Place` that of each place in the gateway's store.

import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import type { ConnectionName, ProviderId, Receipt, TestCredential, TestName, TokenWay } from "../contract.ts";
import { answerBrowser } from "./browser.ts";
import { connectionOver } from "./connection.ts";
import type { Brought, ConnectionObject, Deps, Installed, Outside, PlaceObject, TestKeyObject } from "./deps.ts";
import { placeOver } from "./key-store.ts";
import { answerMainProgram } from "./main-program.ts";
import { providers } from "./providers.ts";
import type { Bytes } from "./seal.ts";
import { type GivenSettings, settingsOf } from "./settings.ts";
import { testKeyOver } from "./test-key.ts";
import { answerTester } from "./tester.ts";
import type { Fields } from "./wire.ts";

/** What the keyholder is deployed with, under the names `workerConfiguration` gives. */
export type Env = GivenSettings & {
  readonly CONNECTIONS?: DurableObjectNamespace<Connection>;
  readonly TEST_KEYS?: DurableObjectNamespace<TestKey>;
  readonly PLACES?: DurableObjectNamespace<Place>;
  readonly VERSION?: string;
};

const random = (length: number): Bytes => crypto.getRandomValues(new Uint8Array(length));

const outside: Outside = {
  fetch: (request) => fetch(request),
  limit: (ms) => AbortSignal.timeout(ms),
  now: () => Date.now(),
};

function depsOf(env: Env): Deps {
  const { CONNECTIONS, TEST_KEYS, PLACES } = env;
  const lacking = (["CONNECTIONS", "TEST_KEYS", "PLACES"] as const).find((name) => env[name] === undefined);
  const installed: Installed =
    lacking === undefined ? settingsOf(env, random) : { ok: false, code: "not-installed", setting: lacking };
  return {
    providers,
    installed,
    build: env.VERSION || null,
    connection(name) {
      if (CONNECTIONS === undefined) throw new Error("no connection is reached before the settings are checked");
      return CONNECTIONS.get(CONNECTIONS.idFromName(name)) as unknown as ConnectionObject;
    },
    testKey(name) {
      if (TEST_KEYS === undefined) throw new Error("no test's key is reached before the settings are checked");
      return TEST_KEYS.get(TEST_KEYS.idFromName(name)) as unknown as TestKeyObject;
    },
    place(name) {
      if (PLACES === undefined) throw new Error("no place is reached before the settings are checked");
      return PLACES.get(PLACES.idFromName(name)) as unknown as PlaceObject;
    },
    ...outside,
  };
}

/** The main program's door. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export class MainProgram extends WorkerEntrypoint<Env> {
  override fetch(request: Request): Promise<Response> {
    return answerMainProgram(depsOf(this.env), request);
  }
}

/** The AI tester's door. */
export class Tester extends WorkerEntrypoint<Env> {
  override fetch(request: Request): Promise<Response> {
    return answerTester(depsOf(this.env), request);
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
      ...outside,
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

/** The object of one test's key. It is reached only through this program's own doors, and answers no key opened. */
export class TestKey extends DurableObject<Env> implements TestKeyObject {
  readonly #kept: ReturnType<typeof testKeyOver>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const installed = settingsOf(env, random);
    if (!installed.ok) throw new Error(`a test's key was reached without ${installed.setting}`);
    this.#kept = testKeyOver(ctx.storage, { sealer: installed.settings.sealer, now: outside.now });
  }

  begin(test: TestName, address: string, credential: TestCredential) {
    return this.#kept.begin(test, address, credential);
  }
  give(test: TestName, ticket: string, key: string) {
    return this.#kept.give(test, ticket, key);
  }
  lend(method: string, address: string) {
    return this.#kept.lend(method, address);
  }
  goesOn() {
    return this.#kept.goesOn();
  }
  end() {
    return this.#kept.end();
  }
  override alarm(): Promise<void> {
    return this.#kept.alarm();
  }
}

/** The object of one place in the gateway's store, by which one key at a time is given to it. It stores nothing. */
export class Place extends DurableObject<Env> implements PlaceObject {
  readonly #place: PlaceObject;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const installed = settingsOf(env, random);
    if (!installed.ok) throw new Error(`a place was reached without ${installed.setting}`);
    this.#place = placeOver(outside, installed.settings.keyStore);
  }

  give(ticket: Fields, key: string) {
    return this.#place.give(ticket, key);
  }
}

export default {
  fetch: (request, env) => answerBrowser(depsOf(env), request),
} satisfies ExportedHandler<Env>;
