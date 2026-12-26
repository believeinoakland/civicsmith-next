// Until `slice/action` and `slice/litigation-holds` have their code, the cases run over a stand-in for the little of
// each that this package asks (`workers/stand-in`): the cases are bundled with it in the place of the two packages, and
// the runtime is given the bundle. It goes with them: then a test names its cases file alone, as every package's does.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { workersSuite } from "@civicsmith/workers-test";
import { build } from "esbuild";

const own = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const NAMES: Readonly<Record<string, string>> = {
  "@civicsmith/slice-action": "action.ts",
  "@civicsmith/slice-litigation-holds": "litigation-holds.ts",
};

/** Runs the cases of a file of `workers` over the stand-ins. */
export async function suiteOverStandIns(name: string): Promise<void> {
  const outfile = join(mkdtempSync(join(tmpdir(), "action-dates-")), `${name}.cases.mjs`);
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
        name: "stand-ins",
        setup: (bundle) =>
          bundle.onResolve({ filter: /^@civicsmith\/slice-(action|litigation-holds)$/ }, ({ path, importer }) =>
            // A stand-in itself passes on the contract it stands in for.
            importer.startsWith(own("workers/stand-in/")) ? null : { path: own(`workers/stand-in/${NAMES[path]}`) },
          ),
      },
    ],
  });
  workersSuite(pathToFileURL(outfile));
}
