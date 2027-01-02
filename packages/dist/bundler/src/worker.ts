// One Worker bundled, by the one recipe every program of a release is bundled by.
import { basename, dirname } from "node:path";
import { type BuildOptions, type BuildResult, build } from "esbuild";
import type { BuiltWorker, WorkerRefused } from "../contract.ts";

/** What the platform takes of a Worker, its modules among it, before it is compressed. */
const LARGEST = 64 * 1024 * 1024;

/** What a module beside a script is, by its file's ending. */
const MODULES = { ".wasm": "module_wasm", ".traineddata": "module_data" } as const;
const endingOf = (name: string) => name.slice(name.lastIndexOf(".")) as keyof typeof MODULES;

/** Where the bundler is told to put what it makes. Nothing is written there. */
const OUT = "/release";

export type Made = BuildResult<{ write: false; metafile: true }>;

/** Bundles, writing nothing, and answers what the bundler said where the source does not. */
export async function bundled(
  options: BuildOptions,
): Promise<{ readonly ok: true; readonly made: Made } | WorkerRefused> {
  try {
    const made = await build({ ...options, logLevel: "silent", write: false, metafile: true });
    return { ok: true, made };
  } catch (failure) {
    return { ok: false, code: "build_failed", said: String(failure instanceof Error ? failure.message : failure) };
  }
}

/** What a script for a browser would still fetch: the bundler leaves an address on the web as it stands, and the page's
 *  policy would then keep it from loading. */
export const outsideOf = ({ metafile }: Made): readonly string[] => [
  ...new Set(
    Object.values(metafile.outputs).flatMap(({ imports }) =>
      imports.filter(({ external }) => external).map(({ path }) => path),
    ),
  ),
];

/** Writes a script's last characters outside ASCII as escapes, or answers what stands around one that has none.
 *
 *  With templates lowered and comments taken out, the bundler has escaped every string and name, so such a character
 *  stands only in a regular expression. There an escape of four digits is the same character with any flag, unless a
 *  backslash stands before it, or it takes two units, which some flags read as two characters. */
export function asciiOf(script: string): { readonly text: string } | { readonly near: string } {
  const stuck = /[\u{10000}-\u{10ffff}]|(?<=(?:^|[^\\])(?:\\\\)*\\)[^\x00-\x7f]/u.exec(script);
  if (stuck !== null) return { near: script.slice(Math.max(0, stuck.index - 40), stuck.index + 40) };
  return { text: script.replace(/[^\x00-\x7f]/g, (one) => `\\u${one.charCodeAt(0).toString(16).padStart(4, "0")}`) };
}

/** Which of a script's imports the platform does not have as it starts: its own modules, and Node's where a flag asks
 *  for them. */
const unmet = (imports: readonly string[], flags: readonly string[]): readonly string[] =>
  imports.filter(
    (name) => !name.startsWith("cloudflare:") && !(name.startsWith("node:") && flags.includes("nodejs_compat")),
  );

export async function buildWorker(
  entry: string,
  flags: readonly string[],
): Promise<{ readonly ok: true; readonly value: BuiltWorker } | WorkerRefused> {
  return workerOf({ entryPoints: { worker: entry }, absWorkingDir: dirname(entry) }, flags);
}

/** `buildWorker`, over an entry given as the bundler takes one. */
export async function workerOf(
  entry: Pick<BuildOptions, "entryPoints" | "stdin" | "absWorkingDir">,
  flags: readonly string[],
): Promise<{ readonly ok: true; readonly value: BuiltWorker } | WorkerRefused> {
  const result = await bundled({
    ...entry,
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2023",
    conditions: ["workerd", "worker", "import"],
    // `openRelease` stands in one contract with what makes a release, which names the bundler. A Worker that opens one
    // carries nothing of that, and one that used it would have an import that isn't met.
    external: ["cloudflare:*", "node:*", "esbuild"],
    minify: true,
    charset: "ascii",
    supported: { "template-literal": false },
    legalComments: "external",
    loader: Object.fromEntries(Object.keys(MODULES).map((ending) => [ending, "copy" as const])),
    assetNames: "[name]",
    outdir: OUT,
  });
  if (!result.ok) return result;
  const { outputFiles, metafile } = result.made;
  const script = outputFiles.find(({ path }) => path.endsWith(".js"));
  const facts = Object.values(metafile.outputs).find(({ entryPoint }) => entryPoint !== undefined);
  if (script === undefined || facts === undefined) throw new Error("the bundler made no script");

  const imports = facts.imports.filter(({ external }) => external).map(({ path }) => path);
  const missing = unmet(imports, flags);
  if (missing.length > 0) return { ok: false, code: "import_unmet", imports: missing };
  const plain = asciiOf(script.text);
  if ("near" in plain) return { ok: false, code: "script_not_ascii", near: plain.near };

  const modules = outputFiles
    .filter(({ path }) => endingOf(path) in MODULES)
    .map(({ path, contents }) => ({ name: basename(path), kind: MODULES[endingOf(path)], bytes: contents }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  const bytes = new TextEncoder().encode(plain.text);
  const size = modules.reduce((sum, module) => sum + module.bytes.length, bytes.length);
  if (size > LARGEST) return { ok: false, code: "worker_too_large", bytes: size };
  const licences = outputFiles.find(({ path }) => path.endsWith(".LEGAL.txt"))?.contents ?? null;
  return { ok: true, value: { script: bytes, modules, exports: facts.exports, licences } };
}
