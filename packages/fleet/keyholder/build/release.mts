// Builds the keyholder as it is released: one script of all it bundles. A script that could reach into a container's
// files is refused, so that no release has one. This is the only way the script is built. Run by itself, it writes the
// script to the folder named and prints its digest, or says what was found and fails.

import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, transform } from "esbuild";

/** Every name by which the platform lets the owner of a container reach the files in it: running a command in it; copying
 *  its disk, or a folder of it, and starting one from such a copy; and starting it by another command than its image's.
 *  The two for a folder are in the platform's published types and not in its documentation. */
export const REACHES = [
  "exec",
  "snapshotContainer",
  "containerSnapshot",
  "snapshotDirectory",
  "directorySnapshots",
  "entrypoint",
] as const;

/** What a script holds that a release may not: one of `REACHES`, or the platform's container read in more places than
 *  the one that cuts it down (`src/machine.ts`), or read there by a name worked out as the program runs. */
export type Reach = (typeof REACHES)[number] | "container-elsewhere" | "container-by-computed-name";

const MARK = "$reaches$";

// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
/** Takes a script and returns what in it could reach into a container's files, none where it cannot. The bundler's own
 *  parser finds each name wherever it names a property, dotted, quoted, in a pattern or in a literal, and never in a
 *  comment; a text that is one of the names is found too. The rule is strict: no code in the script may have a property
 *  of these names, whatever it belongs to. It guards against a change that reaches in, and not against code written to
 *  hide that it does. */
export async function reachesOf(script: string): Promise<readonly Reach[]> {
  const names = [...REACHES, "container"];
  const { code } = await transform(script, {
    format: "esm",
    legalComments: "none",
    mangleProps: new RegExp(`^(?:${names.join("|")})$`),
    mangleQuoted: true,
    mangleCache: Object.fromEntries(names.map((name) => [name, `${MARK}${name}`])),
  });
  const marked = (name: string, after = ""): number =>
    code.match(new RegExp(`${MARK.replaceAll("$", "\\$")}${name}(?![\\w$])${after}`, "g"))?.length ?? 0;
  const found: Reach[] = REACHES.filter((name) => marked(name) > 0 || new RegExp(`(["'\`])${name}\\1`).test(code));
  if (marked("container") > 1) found.push("container-elsewhere");
  if (marked("container", `["'\`]?\\]?\\s*(?:\\?\\.)?\\s*\\[`) > 0) found.push("container-by-computed-name");
  return found;
}

export type Release =
  | { readonly ok: true; readonly script: string; readonly sha256: string }
  | { readonly ok: false; readonly reaches: readonly Reach[] };

const ENTRY = new URL("../src/worker.ts", import.meta.url);

/** Bundles the keyholder, or another entry, and returns the script to release with its digest, or why there is none. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export async function releaseOf(entry: URL = ENTRY): Promise<Release> {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(entry)],
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2023",
    conditions: ["workerd", "worker", "import"],
    external: ["cloudflare:*"],
    write: false,
  });
  const script = outputFiles[0]?.text ?? "";
  const reaches = await reachesOf(script);
  if (reaches.length > 0) return { ok: false, reaches };
  return { ok: true, script, sha256: createHash("sha256").update(script).digest("hex") };
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2];
  if (folder === undefined) throw new Error("name the folder to write the release to");
  const release = await releaseOf();
  if (release.ok) {
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, "keyholder.js"), release.script);
    console.log(release.sha256);
  } else {
    console.error(`refused: it could reach into a container's files by ${release.reaches.join(", ")}`);
    process.exitCode = 1;
  }
}
