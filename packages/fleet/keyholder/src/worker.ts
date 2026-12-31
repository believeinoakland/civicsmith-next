// The program's entry, read by the bundler alone. It has four doors. The main program and the assistant's worker reach
// `MainProgram` through their bindings, the AI tester `Tester` through its own, and a provider's own program in its
// container `ProgramDoor`; nothing outside the account can reach any of them. The public address reaches the default
// export, which takes only what a browser brings. `Connection` is each connection's own object, `TestKey` that of each test's key, and
// `Place` that of each place in the gateway's store, `LastingKey` that of the team's key to its Cloudflare account. A sign-in in a provider's own program has two: `ProgramSignIn` keeps
// it, and `ProgramContainer` has the container the program runs in.

import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import { answerPrograms, type ProgramRun, programRun, programsHost } from "@civicsmith/fleet-provider-programs";
import type {
  ConnectionName,
  ProgramSignInName,
  ProviderId,
  Receipt,
  TestCredential,
  TestName,
  TokenWay,
} from "../contract.ts";
import { answerBrowser } from "./browser.ts";
import { connectionOver } from "./connection.ts";
import type {
  Brought,
  ConnectionObject,
  Deps,
  Installed,
  LastingKeyObject,
  Outside,
  PlaceObject,
  ProgramSignInObject,
  TestKeyObject,
} from "./deps.ts";
import { placeOver } from "./key-store.ts";
import { lastingKeyOver } from "./lasting-key.ts";
import { machineOf } from "./machine.ts";
import { answerMainProgram } from "./main-program.ts";
import { answerProgram, keepingOver } from "./program-door.ts";
import { programSignInOver } from "./program-sign-in.ts";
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
  readonly LASTING_KEYS?: DurableObjectNamespace<LastingKey>;
  readonly PROGRAM_SIGN_INS?: DurableObjectNamespace<ProgramSignIn>;
  readonly PROGRAM_CONTAINERS?: DurableObjectNamespace<ProgramContainer>;
  /** The providers' own programs whose images were installed, as a JSON object of each one's version. */
  readonly PROGRAMS?: string;
  readonly VERSION?: string;
};

declare global {
  namespace Cloudflare {
    /** What gives `ctx.exports` its type. */
    interface GlobalProps {
      mainModule: typeof import("./worker.ts");
    }
  }
}

/** The object asked whether the class was given containers. No sign-in has this name, and nothing is kept under it. */
const NO_SIGN_IN = "no-sign-in";

/** The one object that keeps the team's key to its Cloudflare account. */
const THE_LASTING_KEY = "lasting-key";

const random = (length: number): Bytes => crypto.getRandomValues(new Uint8Array(length));

const outside: Outside = {
  fetch: (request) => fetch(request),
  limit: (ms) => AbortSignal.timeout(ms),
  now: () => Date.now(),
};

function depsOf(env: Env): Deps {
  const { CONNECTIONS, TEST_KEYS, PLACES, LASTING_KEYS, PROGRAM_SIGN_INS } = env;
  const lacking = (["CONNECTIONS", "TEST_KEYS", "PLACES", "LASTING_KEYS", "PROGRAM_SIGN_INS"] as const).find(
    (name) => env[name] === undefined,
  );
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
    lastingKey() {
      if (LASTING_KEYS === undefined) throw new Error("no key is reached before the settings are checked");
      return LASTING_KEYS.get(LASTING_KEYS.idFromName(THE_LASTING_KEY)) as unknown as LastingKeyObject;
    },
    programSignIn(name) {
      if (PROGRAM_SIGN_INS === undefined) throw new Error("no sign-in is reached before the settings are checked");
      return PROGRAM_SIGN_INS.get(PROGRAM_SIGN_INS.idFromName(name)) as unknown as ProgramSignInObject;
    },
    ...outside,
  };
}

/** What is asked of providers' own programs, answered by the package that runs them. */
function answerForPrograms(env: Env, request: Request): Promise<Response> {
  const { PROGRAM_CONTAINERS: containers, PROGRAMS, VERSION } = env;
  return answerPrograms(
    {
      build: VERSION || null,
      whole: async () =>
        containers !== undefined && depsOf(env).installed.ok && (await containers.getByName(NO_SIGN_IN).hasContainer()),
      programs: PROGRAMS,
      random,
      reach: containers === undefined ? null : (signIn, asked) => containers.getByName(signIn).fetch(asked),
    },
    request,
  );
}

/** The door of the main program and the assistant's worker: each has one binding, which carries the requests of two
 *  clients, the keyholder's own and that of providers' own programs. */
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
export class MainProgram extends WorkerEntrypoint<Env> {
  override fetch(request: Request): Promise<Response> {
    return new URL(request.url).hostname === programsHost
      ? answerForPrograms(this.env, request)
      : answerMainProgram(depsOf(this.env), request);
  }
}

/** The AI tester's door. */
export class Tester extends WorkerEntrypoint<Env> {
  override fetch(request: Request): Promise<Response> {
    return answerTester(depsOf(this.env), request);
  }
}

/** The door of a provider's own program, given to its container by the object that started it, which names the program in
 *  `props`: nothing in the container can. */
export class ProgramDoor extends WorkerEntrypoint<Env, { readonly program: string }> {
  override fetch(request: Request): Promise<Response> {
    return answerProgram(depsOf(this.env), this.ctx.props.program, request);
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
    const { installed, lastingKey } = depsOf(env);
    if (!installed.ok) throw new Error(`a place was reached without ${installed.setting}`);
    const { keyStore, sealer } = installed.settings;
    this.#place = placeOver({ ...outside, at: keyStore, sealer, lastingKey });
  }

  give(ticket: Fields, key: string) {
    return this.#place.give(ticket, key);
  }
}

/** The object of the team's key to its Cloudflare account. It is reached only through this program's own doors, and answers
 *  no key opened. */
export class LastingKey extends DurableObject<Env> implements LastingKeyObject {
  readonly #kept: LastingKeyObject;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const installed = settingsOf(env, random);
    if (!installed.ok) throw new Error(`the team's key was reached without ${installed.setting}`);
    const { keyStore: at, sealer } = installed.settings;
    this.#kept = lastingKeyOver(ctx.storage, { at, sealer, random, ...outside });
  }

  begin() {
    return this.#kept.begin();
  }
  give(ticket: string, key: string) {
    return this.#kept.give(ticket, key);
  }
  state() {
    return this.#kept.state();
  }
  lend() {
    return this.#kept.lend();
  }
  doubt(serial: string) {
    return this.#kept.doubt(serial);
  }
  drop() {
    return this.#kept.drop();
  }
}

/** The object of one sign-in in a provider's own program. It is reached only through this program's own doors, and
 *  answers no file and no code opened. */
export class ProgramSignIn extends DurableObject<Env> implements ProgramSignInObject {
  readonly #kept: ReturnType<typeof programSignInOver>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const installed = settingsOf(env, random);
    if (!installed.ok) throw new Error(`a program's sign-in was reached without ${installed.setting}`);
    this.#kept = programSignInOver(ctx.storage, { sealer: installed.settings.sealer, now: outside.now });
  }

  begin(signIn: ProgramSignInName, owner: string, takesCode: boolean) {
    return this.#kept.begin(signIn, owner, takesCode);
  }
  give(signIn: ProgramSignInName, ticket: string, code: string) {
    return this.#kept.give(signIn, ticket, code);
  }
  state() {
    return this.#kept.state();
  }
  takeCode(owner: string) {
    return this.#kept.takeCode(owner);
  }
  lend(owner: string) {
    return this.#kept.lend(owner);
  }
  keep(owner: string, sealed: string) {
    return this.#kept.keep(owner, sealed);
  }
  end() {
    return this.#kept.end();
  }
  override alarm(): Promise<void> {
    return this.#kept.alarm();
  }
}

/** The object of one sign-in's container, which starts the provider's own program and asks it for answers. */
export class ProgramContainer extends DurableObject<Env> {
  readonly #run: ProgramRun;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const deps = depsOf(env);
    this.#run = programRun({
      storage: ctx.storage,
      machine: machineOf(ctx),
      door: (program) => (deps.installed.ok ? ctx.exports.ProgramDoor({ props: { program } }) : null),
      keeping: keepingOver(deps),
      programs: env.PROGRAMS,
      now: outside.now,
      wait: (ms, over) =>
        new Promise((resolve) => {
          const timer = setTimeout(resolve, ms);
          over?.addEventListener("abort", () => clearTimeout(timer), { once: true });
        }),
      random,
      later: (work) => ctx.waitUntil(work),
    });
  }

  /** Whether the installation gave this class a container application, which only its objects can tell. */
  hasContainer(): boolean {
    return machineOf(this.ctx) !== undefined;
  }
  override fetch(request: Request): Promise<Response> {
    return this.#run.fetch(request);
  }
  override alarm(): Promise<void> {
    return this.#run.alarm();
  }
}

export default {
  fetch: (request, env) => answerBrowser(depsOf(env), request),
} satisfies ExportedHandler<Env>;
