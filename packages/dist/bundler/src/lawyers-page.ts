// The page by which a lawyer opens a locked file, as the main program writes each file into it: its script bundled for a
// browser, with its words and the licences of what others wrote in it, and the page around that.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { LAWYERS_PAGE_WORDS } from "@civicsmith/edge-words";
import { lawyersShell } from "@civicsmith/found-lawyer-file";
import type { WorkerRefused } from "../contract.ts";
import { bundled, type Made, outsideOf } from "./worker.ts";

const PROGRAM = "lawyers-page";

/** The folders of others' packages that something in the bundle came from, by each package's name. This repository's own
 *  are found by their place in it, or by their scope. */
function othersIn({ metafile }: Made): ReadonlyMap<string, string> {
  const folders = new Map<string, string>();
  for (const { inputs } of Object.values(metafile.outputs))
    for (const [path, { bytesInOutput }] of Object.entries(inputs)) {
      const [, folder, name] = /^(.*\bnode_modules\/((?:@[^/]+\/)?[^/]+))\//u.exec(path) ?? [];
      if (bytesInOutput > 0 && folder !== undefined && name !== undefined && !name.startsWith("@civicsmith/"))
        folders.set(name, folder);
    }
  return new Map([...folders].sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** A package's licence, whole, or `null` where none stands beside it. */
async function licenceIn(folder: string): Promise<string | null> {
  const file = (await readdir(folder)).find((name) => /^licen[cs]e(?:\.(?:md|txt))?$/iu.test(name));
  return file === undefined ? null : (await readFile(join(folder, file), "utf8")).replaceAll("\r\n", "\n").trim();
}

/** Builds the page. The bundler keeps a line of some packages' licences and nothing of others', and each asks that its text
 *  go with every copy; each file is one, so the texts stand whole at the script's head. One that can't stand there, or is
 *  lacking, stops the page. */
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
export async function lawyersPage(
  packages: string,
): Promise<{ readonly ok: true; readonly bytes: Uint8Array } | (WorkerRefused & { readonly program: string })> {
  const root = join(packages, "..");
  // The words go in as they are, since in a browser's bundle the package that has them gives none of a program built apart.
  const entry = `import { startLawyersPage } from "@civicsmith/found-lawyer-file";
startLawyersPage(${JSON.stringify(LAWYERS_PAGE_WORDS)});`;
  const result = await bundled({
    stdin: { contents: entry, resolveDir: join(packages, "dist/bundler"), sourcefile: `${PROGRAM}.js` },
    absWorkingDir: root,
    bundle: true,
    format: "iife",
    platform: "browser",
    target: "es2023",
    minify: true,
    charset: "ascii",
    legalComments: "inline",
    outdir: "/release",
  });
  if (!result.ok) return { ...result, program: PROGRAM };
  const outside = outsideOf(result.made);
  if (outside.length > 0) return { ok: false, code: "import_unmet", imports: outside, program: PROGRAM };
  const [script] = result.made.outputFiles;
  if (script === undefined) throw new Error("the bundler made no script");

  const licences: string[] = [];
  for (const [name, folder] of othersIn(result.made)) {
    const text = await licenceIn(join(root, folder));
    if (text === null || text.includes("*/"))
      return { ok: false, code: "build_failed", said: `no licence that can be given along: ${name}`, program: PROGRAM };
    licences.push(`${name}\n\n${text}`);
  }
  const head = licences.length === 0 ? "" : `/*\n${licences.join("\n\n")}\n*/\n`;
  return { ok: true, bytes: new TextEncoder().encode(await lawyersShell(head + script.text, LAWYERS_PAGE_WORDS)) };
}
