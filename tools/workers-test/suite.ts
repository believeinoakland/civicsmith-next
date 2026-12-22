// The Node side of the Workers test runtime: runs a package's test cases inside workerd, each case in a Durable Object
// of its own with SQLite storage, and reports each as a `node:test` subtest. The cases are written with `./cases`.

import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

/** The compatibility date every package is tested at. Raised deliberately, with the runtime's version. */
export const COMPATIBILITY_DATE = "2026-12-01";

/** The RPC surface of the object the cases run in, as `./cases` builds it. */
type CasesStub = {
  names(): Promise<string[]>;
  run(name: string): Promise<void>;
};

/** Takes the URL of a cases module, one whose `Cases` export `casesObject` made, and registers one `node:test` test
 *  named after the file, with one subtest per case. Each case runs in a fresh object, so no case sees another's
 *  storage. A case that throws, or whose promise rejects, fails its subtest with the error it threw. */
export function workersSuite(casesModule: URL): void {
  const path = fileURLToPath(casesModule);
  test(path.slice(path.lastIndexOf("/") + 1), async (t) => {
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
      write: false,
    });
    const script = bundled.outputFiles[0]?.text;
    if (script === undefined) throw new Error("the cases module bundled to nothing");
    const runtime = new Miniflare(
      convertV4MiniflareOptions({
        modules: true,
        script,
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
