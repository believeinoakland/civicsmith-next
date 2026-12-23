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
import { isFile, placesIn } from "./folder.ts";
import { malformedIn } from "./form.ts";
import { browserImages, IMAGE_NAMES, PACKAGES, programImages, publishedImages } from "./images.ts";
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
import { noticeFile } from "./notice.ts";
import { AWAITED, type Stated, statedFor } from "./programs.ts";
import { sameBytes } from "./read.ts";
import { type Listed, listText, placeOf, servicesOf, statementOf } from "./statement.ts";
import { asciiOf, bundled, workerOf } from "./worker.ts";

/** Where the release puts files of its own among the interface's. */
const OWN = "release/";
/** The folders closed to the interface's files: that one, and those whose addresses the main program answers by itself,
 *  under `public/` only some of them, and more as `slice/public-read` gains any. */
const CLOSED = [OWN, "api/", "public/"];
const CHECKER = `${OWN}check-case.mjs`;
const TEAM_COPY = `${OWN}team-copy.mjs`;
const BUILD = `${OWN}build.txt`;
/** The largest file the platform serves beside a program. */
const LARGEST_SERVED = 25 * 1024 * 1024;

const HERE = "dist/bundler";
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

// ---- the interface ----

/** Whether a file at a place may be one of the interface's: it can be stated, stands where neither the release nor the
 *  program has its own, and is no hidden file and no map of the source, which nobody means to publish. */
const isFit = (place: string): boolean =>
  isStatable(place) &&
  !CLOSED.some((folder) => place.startsWith(folder)) &&
  !place.endsWith(".map") &&
  !place.split("/").some((step) => step.startsWith("."));

/** The interface's own files, each held to what a release can state and the platform serve. */
async function interfaceParts(given: string) {
  const folder = resolve(given);
  const places = await placesIn(folder).catch((): readonly string[] => []);
  if (!places.includes("index.html")) return { ok: false, code: "interface_absent" } as const;
  const parts: Part[] = [];
  for (const place of places) {
    const unfit = { ok: false, code: "interface_file_unfit", file: place } as const;
    if (!isFit(place) || !(await isFile(folder, place))) return unfit;
    const bytes = new Uint8Array(await readFile(join(folder, place)));
    if (bytes.length > LARGEST_SERVED) return unfit;
    parts.push({ path: `${INTERFACE}/${place}`, kind: "interface", bytes });
  }
  return { ok: true, parts } as const;
}

// ---- the programs ----

/** One of the programs a person runs on their own computer: a single file, readable as it stands. */
export async function nodeProgram(
  entry: string,
  packages = PACKAGES,
): Promise<{ readonly ok: true; readonly bytes: Uint8Array } | (WorkerRefused & { readonly program: string })> {
  const result = await bundled({
    entryPoints: [join(packages, HERE, "src/entries", `${entry}.ts`)],
    absWorkingDir: join(packages, ".."),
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
async function builtMain(given: ReleaseGiven, stated: Stated, interfaceFiles: readonly Part[], packages: string) {
  const checker = await nodeProgram("check-case", packages);
  if (!checker.ok) return checker;
  const teamCopy = await nodeProgram("team-copy", packages);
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
    {
      stdin: { contents: entry.join("\n"), resolveDir: join(packages, HERE), sourcefile: "main.js" },
      absWorkingDir: join(packages, ".."),
    },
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

/** A script that a package's own build made, in ASCII as every other of the release is, and nothing else of it changed;
 *  with what it imports and exports. The bundler reads it before and after: where the two differ, an escape would have
 *  changed what the script does, as in a tagged template, and it is refused. */
export async function asciiProgram(name: MemberName, script: Uint8Array, flags: readonly string[]) {
  const text = new TextDecoder().decode(script);
  const plain = asciiOf(text);
  if ("near" in plain) return { ok: false, code: "script_not_ascii", near: plain.near, program: name } as const;
  const [before, after] = [
    await workerOf({ stdin: { contents: text } }, flags),
    await workerOf({ stdin: { contents: plain.text } }, flags),
  ];
  if (!before.ok) return { ...before, program: name };
  if (!after.ok) return { ...after, program: name };
  if (!sameBytes(before.value.script, after.value.script))
    return { ok: false, code: "script_not_ascii", near: "", program: name } as const;
  return { ok: true, value: { ...after.value, script: utf8(plain.text) } } as const;
}

async function keyholderBuilt({ compatibilityFlags }: Stated, packages: string) {
  const keyholder = await builtKeyholder(join(packages, "fleet/keyholder"));
  if (!keyholder.ok) return keyholder;
  const worker = await asciiProgram("keyholder", keyholder.script, compatibilityFlags);
  if (!worker.ok) return worker;
  const { sources } = keyholder;
  return {
    ok: true,
    value: { worker: worker.value, parts: imageParts(sources), images: programImages(sources) } satisfies Built,
  } as const;
}

async function memberBuilt(name: MemberName, stated: Stated, images: readonly ReleasedImage[], packages: string) {
  if (name === "keyholder") return keyholderBuilt(stated, packages);
  const folder = join(packages, "fleet", name);
  const worker = await workerOf(
    { entryPoints: { worker: join(folder, stated.entry ?? "") }, absWorkingDir: join(packages, "..") },
    stated.compatibilityFlags,
  );
  if (!worker.ok) return { ...worker, program: name };
  const made = name === "browser" ? await browserImages(packages) : { images, sources: new Map<string, Uint8Array>() };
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
export function settingsOf(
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
  packages = PACKAGES,
): Promise<{ readonly ok: true; readonly value: Assembled } | AssemblyRefused> {
  const field = malformedIn(given, IMAGE_NAMES);
  if (field !== null) return { ok: false, code: "given_malformed", field };
  const { version } = given.notes;
  if (given.list !== null) {
    const { text, signature } = given.list;
    if (!(await verifySshsig(signature, utf8(text), NS_AI_LIST, AI_LIST_KEYS)).ok)
      return { ok: false, code: "list_refused" };
  }
  const interfaceFiles = await interfaceParts(given.interface.folder);
  if (!interfaceFiles.ok) return interfaceFiles;
  const images = await publishedImages(version, given.images, packages);
  if (!images.ok) return images;

  const stated = statedFor(given.service);
  const main = await builtMain(given, stated.main, interfaceFiles.parts, packages);
  if (!main.ok) return main;
  const built: [ProgramName, Built][] = [["main", main.value]];
  for (const name of MEMBER_NAMES) {
    const member = await memberBuilt(name, stated[name], images.value.get(name) ?? [], packages);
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
  files.set(NOTICE, noticeFile(given.notes, notice.manifest));
  const toSign = { main: programs.main.worker.script, statement, notice: noticeStated.bytes };
  return { ok: true, value: { files, toSign } };
}
