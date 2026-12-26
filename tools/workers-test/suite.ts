// The Node side of the Workers test runtime: runs a package's test cases inside workerd, each case in a Durable Object
// of its own with SQLite storage, and reports each as a `node:test` subtest. The cases are written with `./cases`.

import { readFile } from "node:fs/promises";
import { findPackageJSON, SourceMap } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { type BuildOptions, build, type Plugin } from "esbuild";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

/** The compatibility date every package is tested at. Raised deliberately, with the runtime's version. */
export const COMPATIBILITY_DATE = "2026-12-01";

/** The RPC surface of the object the cases run in, as `./cases` builds it. */
type CasesStub = {
  names(): Promise<string[]>;
  run(name: string): Promise<void>;
};

/** How a cases module is run: `data`, the file extensions (such as `.traineddata`) whose imports give the file's bytes,
 *  an `ArrayBuffer`, as a Worker's Data module does; and `instead`, by the name of a package whose contract still
 *  declares what it has no code for, the module that stands in for it until it has. An import of a `.wasm` file always
 *  gives the compiled module. */
export type SuiteOptions = {
  readonly data?: readonly string[];
  readonly instead?: Readonly<Record<string, URL>>;
};

/** One file uploaded beside the script, as Miniflare takes it. */
type Part = { readonly type: "CompiledWasm" | "Data"; readonly path: string; readonly contents: Uint8Array };

/** Leaves the imports of wasm and data files out of the script and collects the files, once each, as its parts. */
function partsPlugin(data: readonly string[], parts: Map<string, Part>): Plugin {
  const extensions = [".wasm", ...data].map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return {
    name: "parts",
    setup(bundle) {
      bundle.onResolve({ filter: new RegExp(`^\\.{1,2}/.*(${extensions.join("|")})$`) }, async (args) => {
        const file = join(args.resolveDir, args.path);
        const contents = await readFile(file);
        // Looked up after the read, since two imports of one file may be resolved at once.
        let part = parts.get(file);
        if (part === undefined) {
          part = { type: file.endsWith(".wasm") ? "CompiledWasm" : "Data", path: `part-${parts.size}`, contents };
          parts.set(file, part);
        }
        return { path: `./${part.path}`, external: true };
      });
    },
  };
}

/** Bundles the cases at `path` into one script, with the files uploaded beside it. */
function bundled(path: string, options: SuiteOptions, parts: Map<string, Part>, more: BuildOptions = {}) {
  const { data = [], instead = {} } = options;
  return build({
    stdin: {
      contents: [
        `export { Cases } from ${JSON.stringify(path)};`,
        "export default { fetch() { return new Response(null, { status: 404 }); } };",
      ].join("\n"),
      resolveDir: dirname(path),
      loader: "ts",
    },
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2023",
    conditions: ["workerd", "worker", "import"],
    external: ["cloudflare:*", "node:*"],
    // What a starter of `tools/world` imports is found among the packages that the tested package itself declares.
    nodePaths: [join(dirname(findPackageJSON(pathToFileURL(path)) ?? path), "node_modules")],
    alias: Object.fromEntries(Object.entries(instead).map(([name, module]) => [name, fileURLToPath(module)])),
    plugins: [partsPlugin(data, parts)],
    outfile: join(dirname(path), "script.js"),
    ...more,
    write: false,
  });
}

/** Returns what turns a frame of the bundled script into the file and line it was written at. */
async function placesOf(path: string, options: SuiteOptions): Promise<(stack: string) => string> {
  const { outputFiles } = await bundled(path, options, new Map(), { sourcemap: "external" });
  const map = new SourceMap(JSON.parse(outputFiles.find((file) => file.path.endsWith(".map"))?.text ?? "{}"));
  return (stack) =>
    stack
      .split("\n")
      .flatMap((frame) => {
        const [, line, column] = frame.match(/script\.js:(\d+):(\d+)\)?$/) ?? [];
        if (line === undefined || column === undefined) return [];
        const place = map.findEntry(Number(line) - 1, Number(column) - 1);
        if (!("originalSource" in place)) return [];
        const file = relative(process.cwd(), resolve(dirname(path), place.originalSource));
        return [`    at ${file}:${place.originalLine + 1}:${place.originalColumn + 1}`];
      })
      .slice(0, 8)
      .join("\n");
}

/** Takes the URL of a cases module, one whose `Cases` export `casesObject` made, and registers one `node:test` test
 *  named after the file, with one subtest per case. Each case runs in a fresh object, so no case sees another's
 *  storage; the bucket is one for the file. A case that throws, or whose promise rejects, fails its subtest with the
 *  error it threw and the files and lines it was thrown through. */
export function workersSuite(casesModule: URL, options: SuiteOptions = {}): void {
  const path = fileURLToPath(casesModule);
  test(path.slice(path.lastIndexOf("/") + 1), async (t) => {
    const parts = new Map<string, Part>();
    const { outputFiles } = await bundled(path, options, parts);
    const script = outputFiles[0]?.text;
    if (script === undefined) throw new Error("the cases module bundled to nothing");
    const started = (): Miniflare =>
      new Miniflare(
        convertV4MiniflareOptions({
          modules: [{ type: "ESModule", path: "script.js", contents: script }, ...parts.values()],
          compatibilityDate: COMPATIBILITY_DATE,
          compatibilityFlags: ["nodejs_compat"],
          cf: false,
          durableObjects: { CASES: { className: "Cases", useSQLite: true } },
          r2Buckets: ["FILES"],
        }),
      );
    let runtime = started();
    let places: ((stack: string) => string) | undefined;
    try {
      const newObject = async (): Promise<CasesStub> => {
        const namespace = await runtime.getDurableObjectNamespace("CASES");
        return namespace.get(namespace.newUniqueId()) as unknown as CasesStub;
      };
      for (const name of await (await newObject()).names()) {
        await t.test(name, async () => {
          try {
            await (await newObject()).run(name);
          } catch (error) {
            // The error comes back without where it was thrown, which `./cases` adds as the script has it. One that lacks
            // that may be the runtime's own, which has reset the object: what the cases' modules still count of its
            // work never ends, and a later case would wait for it without end. So that one gets a runtime of its own.
            if (!(error instanceof Error) || !("thrownAt" in error)) {
              await runtime.dispose();
              runtime = started();
              throw error;
            }
            places ??= await placesOf(path, options);
            error.stack = `${error.name}: ${error.message}\n${places(String(error.thrownAt))}`;
            delete error.thrownAt;
            throw error;
          }
        });
      }
    } finally {
      await runtime.dispose();
    }
  });
}
