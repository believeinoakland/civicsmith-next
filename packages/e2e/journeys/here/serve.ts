// One copy of Civicsmith run on this machine from a release's own folder, at `https` addresses that a browser opens.
// What each program is bound to is read from the settings the release gives it, as an installer reads them, so a release
// made any other way runs the same. It knows nothing of what is walked: whoever starts it gives the copy's names, its
// secrets, and what answers in place of whatever this machine can't run.
import { extname } from "node:path";
import { convertV4MiniflareOptions, Log, LogLevel, Miniflare } from "miniflare";
import {
  filesIn,
  type InstalledValue,
  type ProgramBinding,
  type ProgramName,
  type ProgramSettings,
  placesIn,
} from "../../../dist/bundler/contract.ts";

export type Service = (request: Request) => Response | Promise<Response>;
/** A line that a program logged: which level, and what it said. */
export type Logged = { readonly level: string; readonly message: string };
/** The copy's file store for captured bytes, as a program bound to it has it. */
export type Store = Awaited<ReturnType<Miniflare["getR2Bucket"]>>;

export type Copy = {
  /** The release's folder. */
  readonly release: string;
  /** The folder the copy keeps everything in; a copy started over it again goes on where it was. */
  readonly folder: string;
  /** The port of this machine it answers at, for every address of the copy; 0 takes any that is free. */
  readonly port: number;
  /** The settings that differ from one copy to another. `address` and `keyholder_address` are among them. */
  readonly values: Readonly<Partial<Record<InstalledValue, string>>>;
  /** Gives the secret of a program's binding, the same at every start; `null` leaves an optional one out. */
  readonly secret: (program: ProgramName, binding: string, kind: string) => string | null;
  /** What answers for a program this machine can't run: a function here, or the script of a Worker that stands in for
   *  it. Such a program with nothing here is not bound at all. */
  readonly instead: Readonly<Partial<Record<ProgramName, Service | string>>>;
  /** Answers in place of the hosting platform's own AI, for the assistant's program; `null` where there is none. */
  readonly ai: Service | null;
  /** Answers every request that leaves the copy, so that none reaches the network. */
  readonly outside: Service;
  readonly logged: (line: Logged) => void;
};

export type Serving = {
  readonly port: number;
  /** Which programs of the release run here, and which are answered for or absent. */
  readonly programs: Readonly<Record<ProgramName, "runs" | "answered_for" | "absent">>;
  readonly captures: Store;
  /** Sends a request to one of the copy's addresses without a browser. */
  readonly ask: (address: string, init?: RequestInit) => Promise<Response>;
  /** Runs the main program's schedule once. */
  readonly tick: () => Promise<void>;
  readonly stop: () => Promise<void>;
};

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
};

/** What Miniflare itself says went wrong, which is of no program: a program that ended, or one that threw past its own
 *  care, whose asker is given a page of Miniflare's. */
class Said extends Log {
  readonly #logged: (line: Logged) => void;
  constructor(logged: (line: Logged) => void) {
    super(LogLevel.WARN);
    this.#logged = logged;
  }
  override log(message: string): void {
    this.#logged({ level: "error", message: `Miniflare: ${message.replaceAll(/\u001b\[\d+m/g, "")}` });
  }
}

/** The interface's files as the platform serves them: an address that holds no file gets the first page. */
function interfaceOf(read: (place: string) => Promise<Uint8Array | null>, first: string): Service {
  return async (request) => {
    const place = decodeURIComponent(new URL(request.url).pathname).slice(1);
    const found = place === "" ? null : await read(`main/interface/${place}`);
    const [name, bytes] = found === null ? [first, await read(`main/interface/${first}`)] : [place, found];
    if (bytes === null) return new Response(null, { status: 404 });
    const type = TYPES[extname(name)] ?? "application/octet-stream";
    return new Response(bytes as Uint8Array<ArrayBuffer>, { headers: { "content-type": type } });
  };
}

/** The names of a binding that answers for the platform's AI, and of the module that puts it where the program looks. */
const [AI_HERE, WITH_AI] = ["AI_HERE", "with-ai.js"];
/** A program's first module, which hands the program what it is bound to with an AI among it, as the platform would. */
const withAi = (module: string, binding: string, classes: readonly string[]): string => `
import * as program from "./${module}";
const given = (env) => ({
  ...env,
  ${binding}: {
    run: (model, inputs, { signal } = {}) =>
      env.${AI_HERE}.fetch("https://ai.invalid/" + encodeURIComponent(model), {
        method: "POST", body: JSON.stringify(inputs), signal,
      }),
  },
});
${classes.map((name) => `export class ${name} extends program.${name} { constructor(ctx, env) { super(ctx, given(env)); } }`).join("\n")}
export default { fetch: (request, env, ctx) => program.default.fetch(request, given(env), ctx) };
`;

/** Starts the copy, and answers once every program is up. */
export async function serve(copy: Copy): Promise<Serving> {
  const read = filesIn(copy.release);
  const text = async (place: string): Promise<string> => {
    const bytes = await read(place);
    if (bytes === null) throw new Error(`the release has no ${place}`);
    return new TextDecoder().decode(bytes);
  };
  const settings = await Promise.all(
    (await placesIn(copy.release))
      .filter((place) => /^[^/]+\/settings\.json$/.test(place))
      .map(async (place) => JSON.parse(await text(place)) as ProgramSettings),
  );
  /** Whether a binding is to a class whose containers this machine can't start. */
  const isContained = (of: ProgramSettings, one: ProgramBinding): boolean =>
    one.is === "object" && of.containers.some((container) => container.class === one.class);
  const runs = settings.filter((of) => !of.bindings.some((one) => one.needed && isContained(of, one)));
  const isRun = (name: ProgramName): boolean => runs.some((of) => of.program === name);

  const workers = await Promise.all(
    runs.map(async (of) => {
      const objects: Record<string, object> = {};
      const buckets: Record<string, string> = {};
      const services: Record<string, unknown> = {};
      const given: Record<string, string> = {};
      const ai = of.program === "agent" && copy.ai !== null ? of.bindings.find((one) => one.is === "ai") : undefined;
      if (ai !== undefined && copy.ai !== null) services[AI_HERE] = copy.ai;
      for (const one of of.bindings) {
        const { name } = one;
        if (one.is === "object" && !isContained(of, one)) objects[name] = { className: one.class, useSQLite: true };
        if (one.is === "files") buckets[name] = one.store;
        if (one.is === "text") given[name] = one.text;
        if (one.is === "value") {
          const value = copy.values[one.value];
          if (value !== undefined) given[name] = value;
          else if (one.needed) throw new Error(`${of.program} needs ${one.value}`);
        }
        if (one.is === "secret") {
          const secret = copy.secret(of.program, name, one.secret);
          if (secret !== null) given[name] = secret;
          else if (one.needed) throw new Error(`${of.program} needs its ${name}`);
        }
        if (one.is === "program") {
          const answers = copy.instead[one.program];
          if (typeof answers === "string") services[name] = `${one.program}-instead`;
          else if (answers !== undefined) services[name] = answers;
          else if (isRun(one.program))
            services[name] = { name: one.program, ...(one.entrypoint !== null && { entrypoint: one.entrypoint }) };
        }
      }
      if (of.interface !== null) services[of.interface.binding] = interfaceOf(read, "index.html");
      const beside = (await placesIn(copy.release)).filter(
        (place) => place.startsWith(`${of.program}/`) && /^[^/]+\/[^/]+\.(wasm|traineddata)$/.test(place),
      );
      const address = of.program === "main" ? copy.values.address : copy.values.keyholder_address;
      return {
        name: of.program,
        modules: [
          ...(ai === undefined
            ? []
            : [
                {
                  ...{ type: "ESModule", path: WITH_AI },
                  contents: withAi(
                    of.module,
                    ai.name,
                    of.bindings.flatMap((one) => (one.is === "object" ? [one.class] : [])),
                  ),
                },
              ]),
          { type: "ESModule", path: of.module, contents: await text(`${of.program}/${of.module}`) },
          ...(await Promise.all(
            beside.map(async (place) => ({
              type: place.endsWith(".wasm") ? "CompiledWasm" : "Data",
              path: place.slice(of.program.length + 1),
              contents: await read(place),
            })),
          )),
        ],
        compatibilityDate: of.compatibilityDate,
        compatibilityFlags: [...of.compatibilityFlags],
        durableObjects: objects,
        r2Buckets: buckets,
        serviceBindings: services,
        bindings: given,
        outboundService: copy.outside,
        ...(of.hasAddress && address !== undefined && { routes: [`${new URL(address).host}/*`] }),
      };
    }),
  );
  // The first is asked where no other's address is.
  workers.sort((a, b) => Number(b.name === "main") - Number(a.name === "main"));
  const standIns = Object.entries(copy.instead).flatMap(([program, script]) =>
    typeof script !== "string"
      ? []
      : [
          {
            name: `${program}-instead`,
            modules: [{ type: "ESModule", path: "worker.js", contents: script }],
            compatibilityDate: settings.find((of) => of.program === program)?.compatibilityDate,
            bindings: { VERSION: copy.values.version ?? "" },
            outboundService: copy.outside,
          },
        ],
  );

  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      host: "127.0.0.1",
      port: copy.port,
      https: true,
      cf: false,
      log: new Said(copy.logged),
      logRequests: false,
      handleStructuredLogs: ({ level, message }: Logged) => copy.logged({ level, message }),
      resourcePersistencePath: copy.folder,
      workers: [...workers, ...standIns],
    } as never),
  );
  const at = await runtime.ready;
  const main = settings.find((of) => of.program === "main");
  return {
    port: Number(at.port),
    programs: Object.fromEntries(
      settings.map(({ program }) => [
        program,
        copy.instead[program] !== undefined ? "answered_for" : isRun(program) ? "runs" : "absent",
      ]),
    ) as Serving["programs"],
    captures: await runtime.getR2Bucket("CAPTURES", "main"),
    ask: async (address, init) => (await runtime.dispatchFetch(address, init as never)) as unknown as Response,
    tick: async () => {
      const worker = await runtime.getWorker("main");
      for (const cron of main?.schedules ?? []) await worker.scheduled({ cron } as never);
    },
    stop: () => runtime.dispose(),
  };
}
