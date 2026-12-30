// The installer's page as it is carried: its program bundled for a browser, the files of the look at their addresses,
// and the page itself.
import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { WorkerRefused } from "@civicsmith/dist-bundler";
import { ASSETS, assetFile } from "@civicsmith/ui-assets";
import { pageHtml } from "@civicsmith/ui-shell";
import { build } from "esbuild";
import { PAGE } from "../pages.ts";

const ENTRY = fileURLToPath(new URL("../page/start.ts", import.meta.url));

/** Where the bundler is told to put what it makes. Nothing is written there. */
const OUT = "/installer";
/** The folder of the page's program, and the script that the page starts it by. */
const [PROGRAM, START] = ["program", "start"] as const;

/** Bundles the page's program from its source, as a release's interface is (`dist/bundler`), and answers every file, each
 *  by its address without the first slash. What the source brings in by `import()` is a file of its own, named by what it
 *  holds. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
export async function pageFiles(): Promise<
  { readonly ok: true; readonly files: ReadonlyMap<string, Uint8Array> } | WorkerRefused
> {
  const made = await build({
    entryPoints: { [START]: ENTRY },
    absWorkingDir: dirname(ENTRY),
    bundle: true,
    splitting: true,
    format: "esm",
    platform: "browser",
    target: "es2023",
    minify: true,
    charset: "ascii",
    legalComments: "eof",
    entryNames: `${PROGRAM}/${START}`,
    chunkNames: `${PROGRAM}/[name]-[hash]`,
    outdir: OUT,
    logLevel: "silent",
    write: false,
    metafile: true,
  }).catch((failure: unknown) => String(failure instanceof Error ? failure.message : failure));
  if (typeof made === "string") return { ok: false, code: "build_failed", said: made };
  // The bundler leaves an address on the web as it stands, and the page's policy would then keep it from loading.
  const outside = Object.values(made.metafile.outputs).flatMap(({ imports }) =>
    imports.filter(({ external }) => external).map(({ path }) => path),
  );
  if (outside.length > 0) return { ok: false, code: "import_unmet", imports: [...new Set(outside)] };
  const files = new Map<string, Uint8Array>();
  for (const { path, contents } of made.outputFiles) files.set(path.slice(OUT.length + 1), contents);
  for (const { name, address } of ASSETS) files.set(address.slice(1), new Uint8Array(await readFile(assetFile(name))));
  files.set(PAGE, new TextEncoder().encode(pageHtml(`/${PROGRAM}/${START}.js`)));
  return { ok: true, files };
}
