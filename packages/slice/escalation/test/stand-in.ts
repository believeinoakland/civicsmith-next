// Until `slice/action-dates` has its code, the cases that attach an action run over a stand-in for the one thing this
// package asks of it, `courseOf` (`workers/stand-in/action-dates.ts`): they are bundled with it in that package's place,
// and the runtime is given the bundle. It goes with it: then a test names its cases file alone, as every package's does.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { workersSuite } from "@civicsmith/workers-test";
import { build } from "esbuild";

const own = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const STAND_IN = own("workers/stand-in/action-dates.ts");

/** Runs the cases of a file of `workers` over the stand-in. */
export async function suiteOverStandIn(name: string): Promise<void> {
  const outfile = join(mkdtempSync(join(tmpdir(), "escalation-")), `${name}.cases.mjs`);
  await build({
    entryPoints: [own(`workers/${name}.cases.ts`)],
    outfile,
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2023",
    conditions: ["workerd", "worker", "import"],
    external: ["cloudflare:*", "node:*", "*.wasm"],
    nodePaths: [own("../node_modules")],
    plugins: [
      {
        name: "stand-in",
        setup: (bundle) =>
          bundle.onResolve({ filter: /^@civicsmith\/slice-action-dates$/ }, ({ importer }) =>
            // The stand-in itself passes on the contract it stands in for.
            importer === STAND_IN ? null : { path: STAND_IN },
          ),
      },
    ],
  });
  workersSuite(pathToFileURL(outfile));
}
