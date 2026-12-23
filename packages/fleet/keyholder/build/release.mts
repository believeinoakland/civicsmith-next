// Builds the keyholder as it is released: one script of all it bundles, how it is to be installed, and what the images
// of providers' own programs are built from, with one digest over all of it. A script that could reach into a
// container's files is refused, so that no release has one. This is the only way the keyholder is built. Run by itself,
// it writes the release to the folder named and prints its digest, or says what was found and fails.

import { createHash } from "node:crypto";
import { lstat, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { imageSources } from "@civicsmith/fleet-provider-programs";
import { build, transform } from "esbuild";
import { workerConfiguration } from "../contract.ts";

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

/** What `src/machine.ts` may use of the platform's container: what it hands on, and nothing that reaches a file. */
const HANDED_ON = [
  "running",
  "images",
  "start",
  "monitor",
  "destroy",
  "getTcpPort",
  "interceptOutboundHttp",
  "interceptOutboundHttps",
  "setInactivityTimeout",
];

/** What a script holds that a release may not: one of `REACHES`; the platform's container named by any module but the one
 *  that cuts it down (`src/machine.ts`); or, in that one, anything done with it but naming a member of `HANDED_ON`. */
export type Reach = (typeof REACHES)[number] | "container-elsewhere" | "container-not-cut-down";

const MARK = "$reaches$";

const isText = (code: string, name: string): boolean => new RegExp(`(["'\`])${name}\\1`).test(code);

/** Whether a module's code, its names marked, takes the container in one pattern and only ever names members of it that
 *  may be handed on: it is never read by a name worked out as the program runs, returned, given another name, spread or
 *  passed on whole. */
function cutsDown(code: string): boolean {
  const taken = [...code.matchAll(/\{ \$reaches\$container: ([\w$]+) \}\) \{/g)];
  const its = taken[0]?.[1]?.replaceAll("$", "\\$");
  if (its === undefined || code.split(`${MARK}container`).length !== 2) return false;
  if (isText(code, "container") || /\barguments\b/.test(code)) return false;
  const used = new RegExp(`(?<![\\w$])${its}(?![\\w$])`, "g");
  const allowed = new RegExp(`^${its}(?:\\.(?:${HANDED_ON.join("|")})(?![\\w$])| === void 0| \\}\\) \\{)`);
  return [...code.matchAll(used)].every(({ index }) => allowed.test(code.slice(index)));
}

// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
/** Takes a module, or a script of several, and returns what in it could reach into a container's files, none where it
 *  cannot; `cuts` says that it is the module that cuts the container down. The bundler's own parser finds each name
 *  wherever it names a property, dotted, quoted, in a pattern or in a literal, and never in a comment; a text that is one
 *  of the names is found too. The rule is strict: no code may have a property of these names, whatever it belongs to. It
 *  guards against a change that reaches in, and not against code written to hide that it does, as by a name put together
 *  from parts. */
export async function reachesOf(module: string, cuts = false): Promise<readonly Reach[]> {
  const names = [...REACHES, "container"];
  const { code } = await transform(module, {
    loader: "ts",
    format: "esm",
    legalComments: "none",
    mangleProps: new RegExp(`^(?:${names.join("|")})$`),
    mangleQuoted: true,
    mangleCache: Object.fromEntries(names.map((name) => [name, `${MARK}${name}`])),
  });
  const named = (name: string): boolean =>
    new RegExp(`${MARK.replaceAll("$", "\\$")}${name}(?![\\w$])`).test(code) || isText(code, name);
  const found: Reach[] = REACHES.filter(named);
  if (cuts && !cutsDown(code)) found.push("container-not-cut-down");
  if (!cuts && named("container")) found.push("container-elsewhere");
  return found;
}

/** A release's files by their places in it, and the digest of its list of them (`LIST`), each with its own digest. */
export type Release =
  | { readonly ok: true; readonly files: ReadonlyMap<string, Uint8Array>; readonly sha256: string }
  | { readonly ok: false; readonly reaches: readonly Reach[] };

/** Where in a release its script, its configuration, the folder the images are built from and the list are. */
export const SCRIPT = "keyholder.js";
export const CONFIGURATION = "configuration.json";
export const IMAGES = "images";
export const LIST = "release.json";

const PACKAGE = fileURLToPath(new URL("..", import.meta.url));
const ENTRY = join(PACKAGE, "src/worker.ts");
const MACHINE = join(PACKAGE, "src/machine.ts");

const digest = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");
const json = (value: unknown): Uint8Array => new TextEncoder().encode(`${JSON.stringify(value, null, 2)}\n`);

/** Every file of the images' sources, by its place in the package that has them. Anything else there, as a link, stops
 *  the build: passed over, it would be missing from the image with nobody told. */
async function imageFiles(): Promise<[string, Uint8Array][]> {
  const from = dirname(fileURLToPath(import.meta.resolve("@civicsmith/fleet-provider-programs")));
  const places: string[] = [];
  for (const source of imageSources) {
    if ((await lstat(join(from, source))).isFile()) {
      places.push(source);
      continue;
    }
    for (const each of await readdir(join(from, source), { recursive: true, withFileTypes: true })) {
      const place = join(each.parentPath, each.name).slice(from.length + 1);
      if (each.isFile()) places.push(place);
      else if (!each.isDirectory()) throw new Error(`neither a file nor a folder: ${place}`);
    }
  }
  return Promise.all(places.map(async (place) => [place, await readFile(join(from, place))] as [string, Uint8Array]));
}

/** Builds the keyholder, or another entry in its place, and returns the release with its digest, or why there is none.
 *  The same source gives the same digest in whatever folder it is built. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export async function releaseOf(entry: string = ENTRY): Promise<Release> {
  const { outputFiles, metafile } = await build({
    entryPoints: [entry],
    // Each module is named in the script by its place under this folder.
    absWorkingDir: PACKAGE,
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2023",
    conditions: ["workerd", "worker", "import"],
    external: ["cloudflare:*"],
    metafile: true,
    write: false,
  });
  const script = outputFiles[0]?.contents ?? new Uint8Array();
  const reaches = new Set<Reach>();
  for (const place of Object.keys(metafile.inputs)) {
    const module = resolve(PACKAGE, place);
    for (const reach of await reachesOf(await readFile(module, "utf8"), module === MACHINE)) reaches.add(reach);
  }
  if (reaches.size > 0) return { ok: false, reaches: [...reaches] };

  const files = new Map<string, Uint8Array>([
    [SCRIPT, script],
    [CONFIGURATION, json(workerConfiguration)],
    ...(await imageFiles()).map(([place, bytes]) => [`${IMAGES}/${place}`, bytes] as const),
  ]);
  const digests = [...files].map(([place, bytes]) => [place, digest(bytes)] as const);
  const list = json(Object.fromEntries(digests.sort(([a], [b]) => (a < b ? -1 : 1))));
  return { ok: true, files: files.set(LIST, list), sha256: digest(list) };
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2];
  if (folder === undefined) throw new Error("name the folder to write the release to");
  const release = await releaseOf();
  if (release.ok) {
    for (const [place, bytes] of release.files) {
      await mkdir(dirname(join(folder, place)), { recursive: true });
      await writeFile(join(folder, place), bytes);
    }
    console.log(release.sha256);
  } else {
    console.error(`refused: it could reach into a container's files by ${release.reaches.join(", ")}`);
    process.exitCode = 1;
  }
}
