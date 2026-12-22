// The Node side of the Workers test runtime: runs a package's test cases inside workerd, each case in a Durable Object
// of its own with SQLite storage, and reports each as a `node:test` subtest. The cases are written with `./cases`.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build, type Plugin } from "esbuild";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

/** The compatibility date every package is tested at. Raised deliberately, with the runtime's version. */
export const COMPATIBILITY_DATE = "2026-12-01";

/** The RPC surface of the object the cases run in, as `./cases` builds it. */
type CasesStub = {
  names(): Promise<string[]>;
  run(name: string): Promise<void>;
};

/** How a cases module is run: `data`, the file extensions (such as `.traineddata`) whose imports give the file's bytes,
 *  an `ArrayBuffer`, as a Worker's Data module does. An import of a `.wasm` file always gives the compiled module. */
export type SuiteOptions = { readonly data?: readonly string[] };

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

/** Takes the URL of a cases module, one whose `Cases` export `casesObject` made, and registers one `node:test` test
 *  named after the file, with one subtest per case. Each case runs in a fresh object, so no case sees another's
 *  storage; the bucket is one for the file. A case that throws, or whose promise rejects, fails its subtest with the
 *  error it threw. */
export function workersSuite(casesModule: URL, options: SuiteOptions = {}): void {
  const path = fileURLToPath(casesModule);
  test(path.slice(path.lastIndexOf("/") + 1), async (t) => {
    const parts = new Map<string, Part>();
    const bundled = await build({
      stdin: {
        contents: [
          `export { Cases } from ${JSON.stringify(path)};`,
          "export default { fetch() { return new Response(null, { status: 404 }); } };",
        ].join("\n"),
        resolveDir: path.slice(0, path.lastIndexOf("/")),
        loader: "ts",
      },
      bundle: true,
      format: "esm",
      platform: "neutral",
      target: "es2023",
      conditions: ["workerd", "worker", "import"],
      external: ["cloudflare:*", "node:*"],
      plugins: [partsPlugin(options.data ?? [], parts)],
      write: false,
    });
    const script = bundled.outputFiles[0]?.text;
    if (script === undefined) throw new Error("the cases module bundled to nothing");
    const runtime = new Miniflare(
      convertV4MiniflareOptions({
        modules: [{ type: "ESModule", path: "script.js", contents: script }, ...parts.values()],
        compatibilityDate: COMPATIBILITY_DATE,
        compatibilityFlags: ["nodejs_compat"],
        cf: false,
        durableObjects: { CASES: { className: "Cases", useSQLite: true } },
        r2Buckets: ["BUCKET"],
      }),
    );
    try {
      const namespace = await runtime.getDurableObjectNamespace("CASES");
      const stubFor = (): CasesStub => namespace.get(namespace.newUniqueId()) as unknown as CasesStub;
      for (const name of await stubFor().names()) {
        await t.test(name, () => stubFor().run(name));
      }
    } finally {
      await runtime.dispose();
    }
  });
}
