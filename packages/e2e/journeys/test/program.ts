// The main program run as it is deployed: the entry a release would have, bundled and minified, with its object, its
// two buckets, its settings, and a function for each other Worker it is bound to. The walks ask it over HTTP, as a
// member's page would. The package harness runs cases inside an object, so it cannot run a program from its own entry.
import { fileURLToPath } from "node:url";
import { mainConfiguration } from "@civicsmith/app-plane";
import { build } from "esbuild";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

type Service = (request: Request) => Response | Promise<Response>;

/** A program that runs. `ask` sends it a request at any address, and `tick` runs its schedule once. */
export type Running = {
  readonly ask: (address: string, init?: RequestInit) => Promise<Response>;
  readonly tick: () => Promise<string>;
  readonly stop: () => Promise<void>;
};

/** Returns the program as it is uploaded: one script. */
export async function bundledProgram(): Promise<string> {
  const made = await build({
    entryPoints: [fileURLToPath(new URL("./entry.ts", import.meta.url))],
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2023",
    conditions: ["workerd", "worker", "import"],
    external: ["cloudflare:*", "node:*"],
    minify: true,
    write: false,
  });
  const script = made.outputFiles[0]?.text;
  if (script === undefined) throw new Error("the entry bundled to nothing");
  return script;
}

/** Takes the program, its settings and the other Workers, and starts it over storage of its own, which ends with it; or
 *  over the folder given, which it leaves. */
export async function running(
  script: string,
  settings: Readonly<Record<string, string>>,
  services: Readonly<Record<string, Service>>,
  folder: string | null = null,
): Promise<Running> {
  const { compatibilityDate, compatibilityFlags, store, storeClass } = mainConfiguration;
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      modules: [{ type: "ESModule", path: "script.js", contents: script }],
      compatibilityDate,
      compatibilityFlags: [...compatibilityFlags],
      cf: false,
      durableObjects: { [store]: { className: storeClass, useSQLite: true } },
      r2Buckets: ["CAPTURES", "PUBLISHED"],
      bindings: { ...settings },
      serviceBindings: { ...services } as never,
      ...(folder === null ? {} : { resourcePersistencePath: folder }),
    }),
  );
  await runtime.ready;
  return {
    ask: async (address, init) => (await runtime.dispatchFetch(address, init as never)) as unknown as Response,
    tick: async () => {
      const worker = await runtime.getWorker();
      return ((await worker.scheduled({ cron: mainConfiguration.watchdog } as never)) as { outcome: string }).outcome;
    },
    stop: () => runtime.dispose(),
  };
}
