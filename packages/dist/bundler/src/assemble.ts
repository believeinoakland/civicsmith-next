// A release made from this checkout: every program bundled, what each is installed with written down, and one statement
// over all of it.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { mainConfiguration, type Release } from "@civicsmith/app-plane";
import { FEED_WORDS } from "@civicsmith/edge-words";
import { AI_LIST_KEYS, NS_AI_LIST, releaseNoticeStatement, verifySshsig } from "@civicsmith/found-signatures";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { CHECKER_VERSIONS } from "@civicsmith/tool-case-checker";
import { version as esbuildVersion } from "esbuild";
import type {
  Assembled,
  AssemblyRefused,
  BuiltWorker,
  FileKind,
  Making,
  MemberName,
  ProgramBinding,
  ProgramName,
  ProgramSettings,
  ReleasedFile,
  ReleasedImage,
  ReleaseGiven,
  WorkerRefused,
} from "../contract.ts";
import { placesUnder } from "./folder.ts";
import { browserImages, packageFolder, programImages, publishedImages } from "./images.ts";
import { builtKeyholder } from "./keyholder.ts";
import {
  IMAGES,
  INTERFACE,
  isStatable,
  LICENCES,
  LIST,
  MAKING,
  MEMBER_NAMES,
  NOTICE,
  PROGRAM_NAMES,
  SCRIPT,
  SETTINGS,
  STATEMENT,
} from "./names.ts";
import { AWAITED, type Stated, statedFor } from "./programs.ts";
import { type Listed, listText, placeOf, servicesOf, statementOf } from "./statement.ts";
import { bundled, workerOf } from "./worker.ts";

/** Where the release puts files of its own among the interface's, and the addresses the main program answers by itself. */
const OWN = "release/";
const PROGRAMS_OWN = "api/";
const CHECKER = `${OWN}check-case.mjs`;
const TEAM_COPY = `${OWN}team-copy.mjs`;
const BUILD = `${OWN}build.txt`;
/** The largest file the platform serves beside a program. */
const LARGEST_SERVED = 25 * 1024 * 1024;

const HERE = packageFolder("dist-bundler");
const ROOT = join(HERE, "../../..");
const NODE = "22";

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
const json = (value: unknown): Uint8Array => utf8(`${JSON.stringify(value, null, 2)}\n`);
const sha256 = (bytes: Uint8Array): Sha256Hex => createHash("sha256").update(bytes).digest("hex") as Sha256Hex;

type Part = { readonly path: string; readonly kind: FileKind; readonly bytes: Uint8Array };
/** A program as it was built, before what it is installed with is worked out. */
type Built = {
  readonly worker: BuiltWorker;
  readonly parts: readonly Part[];
  readonly images: readonly ReleasedImage[];
};

// ---- what is given ----

/** The first thing given that does not have its form, or `null`. */
function malformed({ notes, publishedAt, service, images }: ReleaseGiven): string | null {
  const stated = releaseNoticeStatement({ ...notes, manifest: "0".repeat(64) });
  if (!stated.ok) return stated.field;
  if (!isAddress(publishedAt)) return "publishedAt";
  if (service !== null && (!isAddress(service.address) || new URL(service.address).origin !== service.address))
    return "service.address";
  if (service !== null && !/^[A-Za-z0-9_-]{43}$/.test(service.resultsKey)) return "service.resultsKey";
  return images.every(({ digest }) => /^sha256:[0-9a-f]{64}$/.test(digest)) ? null : "images";
}

function isAddress(text: string): boolean {
  return URL.canParse(text) && new URL(text).protocol === "https:" && !/[?#]|\/$/.test(text);
}

/** The interface's own files, each held to what a release can state and the platform serve. */
async function interfaceParts(given: string) {
  const folder = resolve(given);
  const places = await placesUnder(folder, ".").catch((): readonly string[] => []);
  if (!places.includes("index.html")) return { ok: false, code: "interface_absent" } as const;
  const parts: Part[] = [];
  for (const place of places) {
    const bytes = new Uint8Array(await readFile(join(folder, place)));
    const isOwn = place.startsWith(OWN) || place.startsWith(PROGRAMS_OWN);
    if (!isStatable(place) || isOwn || bytes.length > LARGEST_SERVED)
      return { ok: false, code: "interface_file_unfit", file: place } as const;
    parts.push({ path: `${INTERFACE}/${place}`, kind: "interface", bytes });
  }
  return { ok: true, parts } as const;
}

// ---- the programs ----

/** One of the programs a person runs on their own computer: a single file, readable as it stands. */
async function nodeProgram(
  entry: string,
): Promise<{ readonly ok: true; readonly bytes: Uint8Array } | (WorkerRefused & { readonly program: string })> {
  const result = await bundled({
    entryPoints: [join(HERE, "src/entries", `${entry}.ts`)],
    absWorkingDir: ROOT,
    bundle: true,
    format: "esm",
    platform: "node",
    target: `node${NODE}`,
    outdir: "/release",
  });
  if (!result.ok) return { ...result, program: entry };
  const [file] = result.made.outputFiles;
  if (file === undefined) throw new Error("the bundler made no program");
  return { ok: true, bytes: file.contents };
}

const partsOf = ({ modules, licences }: BuiltWorker): readonly Part[] => [
  ...modules.map(({ name, kind, bytes }) => ({ path: name, kind, bytes })),
  ...(licences === null ? [] : [{ path: LICENCES, kind: "licences" as const, bytes: licences }]),
];

/** The main program with the interface's files, the release's own among them. Its entry holds what the release fixes. */
async function builtMain(given: ReleaseGiven, stated: Stated, interfaceFiles: readonly Part[]) {
  const checker = await nodeProgram("check-case");
  if (!checker.ok) return checker;
  const teamCopy = await nodeProgram("team-copy");
  if (!teamCopy.ok) return teamCopy;
  const own = (path: string, bytes: Uint8Array): Part => ({ path: `${INTERFACE}/${path}`, kind: "interface", bytes });
  const checkerPart = own(CHECKER, checker.bytes);
  const release: Release = {
    build: given.notes.version,
    checker: {
      version: CHECKER_VERSIONS.checker,
      sha256: sha256(checker.bytes),
      size: checker.bytes.length,
      name: CHECKER.slice(OWN.length),
      runs: { runtime: "node", from: NODE },
      releasedAt: `${given.publishedAt}/main/${checkerPart.path}`,
    },
    checkerAt: `/${CHECKER}`,
    interfaceBuildAt: `/${BUILD}`,
    list: given.list ?? { text: "", signature: "" },
    listKeys: AI_LIST_KEYS,
    feedWords: FEED_WORDS,
  };
  const entry = [
    `import { mainProgram } from "@civicsmith/app-plane";`,
    `const { Store, worker } = mainProgram(${JSON.stringify(release)});`,
    `export { Store as ${mainConfiguration.storeClass} };`,
    `export default worker;`,
  ];
  const worker = await workerOf(
    { stdin: { contents: entry.join("\n"), resolveDir: HERE, sourcefile: "main.js" }, absWorkingDir: ROOT },
    stated.compatibilityFlags,
  );
  if (!worker.ok) return { ...worker, program: "main" };
  const parts = [
    ...interfaceFiles,
    checkerPart,
    own(TEAM_COPY, teamCopy.bytes),
    own(BUILD, utf8(given.notes.version)),
    { path: MAKING, kind: "making" as const, bytes: json(makingOf(given)) },
    ...partsOf(worker.value),
  ];
  return { ok: true, value: { worker: worker.value, parts, images: [] } satisfies Built } as const;
}

const makingOf = ({ source }: ReleaseGiven): Making => ({
  commit: source?.commit ?? null,
  bundler: "civicsmith-bundler/1",
  esbuild: esbuildVersion,
});

const imageParts = (sources: ReadonlyMap<string, Uint8Array>): readonly Part[] =>
  [...sources].map(([place, bytes]) => ({ path: `${IMAGES}/${place}`, kind: "image_source" as const, bytes }));

async function keyholderBuilt({ compatibilityFlags }: Stated) {
  const keyholder = await builtKeyholder();
  if (!keyholder.ok) return keyholder;
  // Bundled again only to learn what the script imports and exports: what ships is what its own build made.
  const read = await workerOf({ stdin: { contents: new TextDecoder().decode(keyholder.script) } }, compatibilityFlags);
  if (!read.ok) return { ...read, program: "keyholder" };
  const worker = { ...read.value, script: keyholder.script };
  const { sources } = keyholder;
  return {
    ok: true,
    value: { worker, parts: imageParts(sources), images: programImages(sources) } satisfies Built,
  } as const;
}

async function memberBuilt(name: MemberName, stated: Stated, images: readonly ReleasedImage[]) {
  if (name === "keyholder") return keyholderBuilt(stated);
  const folder = packageFolder(`fleet-${name}`);
  const worker = await workerOf(
    { entryPoints: { worker: join(folder, stated.entry ?? "") }, absWorkingDir: ROOT },
    stated.compatibilityFlags,
  );
  if (!worker.ok) return { ...worker, program: name };
  const made = name === "browser" ? await browserImages() : { images, sources: new Map<string, Uint8Array>() };
  const parts = [...partsOf(worker.value), ...imageParts(made.sources)];
  return { ok: true, value: { worker: worker.value, parts, images: made.images } satisfies Built } as const;
}

// ---- what each is installed with ----

type Programs = Readonly<Record<ProgramName, Built>>;

const exportsOf = (programs: Programs, name: ProgramName): readonly string[] => programs[name].worker.exports;

/** Whether what a binding names is there: the class among the program's own exports, or the entrypoint among another's. */
function isMet(programs: Programs, owner: ProgramName, binding: ProgramBinding): boolean {
  if (binding.is === "object") return exportsOf(programs, owner).includes(binding.class);
  return binding.is !== "program" || exportsOf(programs, binding.program).includes(binding.entrypoint ?? "default");
}

/** A program's settings, or the binding of it that leads nowhere. */
function settingsOf(
  programs: Programs,
  name: ProgramName,
  stated: Stated,
  calledAs: string | null,
  given: ReleaseGiven,
) {
  const { entry: _, bindings, ...its } = stated;
  const unmet = bindings.filter((binding) => !isMet(programs, name, binding));
  const refused = unmet.find(
    (one) => !AWAITED.some(({ program, binding }) => program === name && binding === one.name),
  );
  if (refused !== undefined) return { ok: false, code: "binding_unmet", program: name, binding: refused.name } as const;
  const { images } = programs[name];
  const settings: ProgramSettings = {
    format: "civicsmith-settings/1",
    program: name,
    module: SCRIPT,
    ...its,
    requestLogs: false,
    calledAs,
    bindings: bindings.filter((binding) => !unmet.includes(binding)),
    // Containers that choose among a program's images are given every one.
    containers: its.containers.map((one) =>
      one.policy === "durable-object" ? { ...one, images: images.map((image) => image.name) } : one,
    ),
    images,
    interface: name === "main" ? { binding: "ASSETS", programFirst: true, unknown: given.interface.unknown } : null,
  };
  return { ok: true, settings } as const;
}

// canon:q4ey8r — A release names its version, the main program's hash and size, and one entry per fleet member copied from the member's own manifest
export async function assembleRelease(
  given: ReleaseGiven,
): Promise<{ readonly ok: true; readonly value: Assembled } | AssemblyRefused> {
  const { version } = given.notes;
  const field = malformed(given);
  if (field !== null) return { ok: false, code: "given_malformed", field };
  if (given.list !== null) {
    const { text, signature } = given.list;
    if (!(await verifySshsig(signature, utf8(text), NS_AI_LIST, AI_LIST_KEYS)).ok)
      return { ok: false, code: "list_refused" };
  }
  const interfaceFiles = await interfaceParts(given.interface.folder);
  if (!interfaceFiles.ok) return interfaceFiles;
  const images = await publishedImages(version, given.images);
  if (!images.ok) return images;

  const stated = statedFor(given.service);
  const main = await builtMain(given, stated.main, interfaceFiles.parts);
  if (!main.ok) return main;
  const built: [ProgramName, Built][] = [["main", main.value]];
  for (const name of MEMBER_NAMES) {
    const member = await memberBuilt(name, stated[name], images.value.get(name) ?? []);
    if (!member.ok) return member;
    built.push([name, member.value]);
  }
  const programs = Object.fromEntries(built) as Programs;

  const files = new Map<string, Uint8Array>();
  const listed: Listed[] = [];
  for (const program of PROGRAM_NAMES) {
    const callers = stated.main.bindings.filter((one) => one.is === "program" && one.program === program);
    const its = settingsOf(programs, program, stated[program], callers[0]?.name ?? null, given);
    if (!its.ok) return its;
    const { settings } = its;
    const { worker, parts } = programs[program];
    const put = ({ path, kind, bytes }: Part): ReleasedFile => {
      files.set(placeOf({ program, path }), bytes);
      return { program, path, kind, sha256: sha256(bytes), bytes: bytes.length };
    };
    listed.push({
      program,
      compat: { date: settings.compatibilityDate, flags: settings.compatibilityFlags },
      services: servicesOf(settings.bindings),
      script: put({ path: SCRIPT, kind: "script", bytes: worker.script }),
      files: [...parts, { path: SETTINGS, kind: "settings" as const, bytes: json(settings) }]
        .sort((a, b) => (a.path < b.path ? -1 : 1))
        .map(put),
    });
  }

  const list = { version, programs: listed };
  const statement = utf8(statementOf(list));
  const notice = { ...given.notes, manifest: sha256(statement) };
  const noticeStated = releaseNoticeStatement(notice);
  if (!noticeStated.ok) return { ok: false, code: "given_malformed", field: noticeStated.field };
  files.set(LIST, utf8(listText(list)));
  files.set(STATEMENT, statement);
  files.set(NOTICE, json(notice));
  const toSign = { main: programs.main.worker.script, statement, notice: noticeStated.bytes };
  return { ok: true, value: { files, toSign } };
}
