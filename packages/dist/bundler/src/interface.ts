// The interface's files, as they are served beside the main program: its program for a browser, the files of the look at
// their own addresses, and the page.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ASSETS, assetFile } from "@civicsmith/ui-assets";
import { pageHtml } from "@civicsmith/ui-shell";
import type { WorkerRefused } from "../contract.ts";
import { bundled } from "./worker.ts";

/** The folder of the interface's program, and the script a page starts it by. */
const PROGRAM = "program";
const START = "start";

/** Bundles the interface from its source, and answers its files, each by its place beneath the copy's own address.
 *
 *  The program is written as modules, so what its source brings in by `import()` becomes a file of its own, which a
 *  browser fetches only once it is asked for. Such a file is named by what it holds, so no page is given another
 *  release's under a name it knows. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
export async function interfaceFiles(
  packages: string,
): Promise<
  | { readonly ok: true; readonly files: ReadonlyMap<string, Uint8Array> }
  | (WorkerRefused & { readonly program: string })
> {
  const out = "/release";
  const entry = [
    `import { startCivicsmith } from "@civicsmith/ui-interface";`,
    `await startCivicsmith({ window, now: () => Date.now() });`,
  ];
  const result = await bundled({
    stdin: { contents: entry.join("\n"), resolveDir: join(packages, "dist/bundler"), sourcefile: `${START}.js` },
    absWorkingDir: join(packages, ".."),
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
    outdir: out,
  });
  if (!result.ok) return { ...result, program: "interface" };
  // The bundler leaves an address on the web as it stands, and the page's policy would then keep it from loading.
  const outside = Object.values(result.made.metafile.outputs).flatMap(({ imports }) =>
    imports.filter(({ external }) => external).map(({ path }) => path),
  );
  if (outside.length > 0)
    return { ok: false, code: "import_unmet", imports: [...new Set(outside)], program: "interface" };
  const files = new Map<string, Uint8Array>();
  for (const { path, contents } of result.made.outputFiles) files.set(path.slice(out.length + 1), contents);
  for (const { name, address } of ASSETS) files.set(address.slice(1), new Uint8Array(await readFile(assetFile(name))));
  files.set("index.html", new TextEncoder().encode(pageHtml(`/${PROGRAM}/${START}.js`)));
  return { ok: true, files };
}
