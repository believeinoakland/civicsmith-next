// The installer built: its Worker with a release and its page in it, as files for whoever deploys it.
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { buildWorker, type Files, type ReadFile, type WorkerRefused } from "@civicsmith/dist-bundler";
import type { InstallerBuild } from "../../contract.ts";
import { configuration } from "../configuration.ts";
import { releaseToEmbed } from "../embed.ts";
import { MAKER_PROGRAM, MAKER_WORKER } from "../images/helper.ts";
import { pageFiles } from "./page.ts";

const entryOf = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** What the platform takes of a Worker, its modules among it, as they are uploaded. What is carried is compressed before
 *  that, and counts as it is then. */
const LARGEST = 64 * 1024 * 1024;

/** The names of the files made: the module that Cloudflare starts, the program it calls, and how it is deployed. */
export const [MAIN, PROGRAM, DEPLOYED] = ["worker.js", "program.js", "wrangler.json"] as const;

/** What an installer is built of: how a release's files are read, which version it must be, and what else a build
 *  fixes. */
export type ToBuild = Pick<InstallerBuild, "client" | "address" | "keys"> & {
  readonly read: ReadFile;
  readonly version: string;
};
export type Built = {
  readonly files: Files;
  readonly version: string;
  readonly statement: string;
  /** All that is uploaded, in bytes. */
  readonly bytes: number;
};
type Malformed = { readonly ok: false; readonly code: "build_malformed"; readonly field: "client" | "address" };

const isAddress = (address: string): boolean => {
  const read = URL.parse(address);
  // A program is served at a host's own port alone.
  return read?.protocol === "https:" && read.origin === address && read.port === "";
};

/** How `wrangler` deploys it. It takes the files as they are, and bundles nothing. */
// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
export function deployedAs(address: string) {
  const { host, hostname } = new URL(address);
  const isCloudflares = hostname.endsWith(".workers.dev");
  return {
    name: isCloudflares ? (hostname.split(".")[0] ?? "") : "civicsmith-installer",
    main: MAIN,
    no_bundle: true,
    rules: [
      { type: "ESModule", globs: ["**/*.js"] },
      { type: "Data", globs: ["**/*.bin"] },
    ],
    compatibility_date: configuration.compatibilityDate,
    compatibility_flags: [...configuration.compatibilityFlags],
    // No log of requests, by Cloudflare or sent on.
    observability: { enabled: configuration.requestLogs },
    logpush: configuration.requestLogs,
    workers_dev: isCloudflares,
    preview_urls: false,
    ...(isCloudflares ? {} : { routes: [{ pattern: host, custom_domain: true }] }),
  };
}

/** The module that Cloudflare starts: every carried file by its place, and the program given them. */
function mainModule(
  names: Readonly<Record<"release" | "page" | "maker", ReadonlyMap<string, string>>>,
  fixed: Pick<InstallerBuild, "client" | "address" | "keys">,
): string {
  const all = [...names.release, ...names.page, ...names.maker].map(([, name]) => name);
  const variable = new Map(all.map((name, at) => [name, `f${at}`]));
  const table = (of: ReadonlyMap<string, string>): string =>
    `{\n${[...of].map(([place, name]) => `  ${JSON.stringify(place)}: ${variable.get(name)},`).join("\n")}\n}`;
  return [
    `import { installerWorker } from "./${PROGRAM}";`,
    ...all.map((name) => `import ${variable.get(name)} from "./${name}";`),
    `const release = ${table(names.release)};`,
    `const page = ${table(names.page)};`,
    `const maker = ${table(names.maker)};`,
    `export default installerWorker(release, page, maker, ${JSON.stringify(fixed)});`,
    "",
  ].join("\n");
}

/** Builds the installer for one release, once that is accepted, and embeds of it exactly the files that were held to its
 *  signatures as it was. */
// canon:15dxk7 — The installer carries the release embedded in it
export async function builtInstaller({
  read,
  version,
  client,
  address,
  keys,
}: ToBuild): Promise<
  | { readonly ok: true; readonly value: Built }
  | Extract<Awaited<ReturnType<typeof releaseToEmbed>>, { readonly ok: false }>
  | WorkerRefused
  | Malformed
> {
  if (!/^[\w.-]+$/.test(client)) return { ok: false, code: "build_malformed", field: "client" };
  if (!isAddress(address)) return { ok: false, code: "build_malformed", field: "address" };

  const taken = new Map<string, Uint8Array>();
  const taking: ReadFile = async (place) => {
    const bytes = await read(place);
    if (bytes !== null) taken.set(place, bytes);
    return bytes;
  };
  const accepted = await releaseToEmbed(taking, version, keys);
  if (!accepted.ok) return accepted;
  const page = await pageFiles();
  if (!page.ok) return page;
  const program = await buildWorker(entryOf("../worker.ts"), configuration.compatibilityFlags);
  if (!program.ok) return program;
  const maker = await buildWorker(entryOf("../../maker/worker.ts"), []);
  if (!maker.ok) return maker;
  // It runs in Node, whose own modules that flag lets it import.
  const container = await buildWorker(entryOf("../../maker/program.ts"), ["nodejs_compat"]);
  if (!container.ok) return container;
  const makers = new Map([
    [MAKER_WORKER, maker.value.script],
    [MAKER_PROGRAM, container.value.script],
  ]);

  const files = new Map<string, Uint8Array>([[PROGRAM, program.value.script]]);
  const carries = (folder: string, given: ReadonlyMap<string, Uint8Array>): ReadonlyMap<string, string> =>
    new Map(
      [...given].map(([place, bytes], at) => {
        const name = `${folder}/${at}.bin`;
        files.set(name, new Uint8Array(gzipSync(bytes, { level: 9 })));
        return [place, name];
      }),
    );
  const names = {
    release: carries("release", taken),
    page: carries("page", page.files),
    maker: carries("maker", makers),
  };
  const text = (written: string): Uint8Array => new TextEncoder().encode(written);
  files.set(MAIN, text(mainModule(names, { client, address, ...(keys === undefined ? {} : { keys }) })));
  const bytes = [...files.values()].reduce((sum, one) => sum + one.length, 0);
  if (bytes > LARGEST) return { ok: false, code: "worker_too_large", bytes };

  files.set(DEPLOYED, text(`${JSON.stringify(deployedAs(address), null, 2)}\n`));
  const { statement } = accepted.value;
  return { ok: true, value: { files, version, statement, bytes } };
}
