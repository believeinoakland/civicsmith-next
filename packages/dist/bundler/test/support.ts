// A release as these tests make one, and a key of their own that signs it as `ssh-keygen -Y sign` does.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after } from "node:test";
import {
  type Assembled,
  completeRelease,
  type Files,
  type PublishedImage,
  type ReadFile,
  type ReleaseGiven,
  type Signed,
} from "../contract.ts";
import { assembleRelease } from "../src/assemble.ts";
import { imagesToPublish } from "../src/images.ts";
import { MEMBER_NAMES } from "../src/names.ts";
import { statedFor } from "../src/programs.ts";

/** A folder of a test's own, with the files given, which goes when the tests end. */
export async function folderOf(files: Readonly<Record<string, string | Uint8Array>>): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "bundler-"));
  after(() => rm(folder, { recursive: true, force: true }));
  for (const [place, content] of Object.entries(files)) {
    await mkdir(dirname(join(folder, place)), { recursive: true });
    await writeFile(join(folder, place), content);
  }
  return folder;
}

const VERSION = "1.2.3";

/** What a program made up for these tests exports: every class and entrypoint that a release binds. */
function classesOf(program: string): string {
  const all = Object.entries(statedFor(null)).flatMap(([owner, { bindings }]) =>
    bindings.flatMap((one) => {
      if (one.is === "object" && owner === program) return [[one.class, "DurableObject"]];
      if (one.is !== "program" || one.program !== program || one.entrypoint === null) return [];
      return [[one.entrypoint, "WorkerEntrypoint"]];
    }),
  );
  const classes = [...new Map(all as [string, string][])].map(([name, of]) => `export class ${name} extends ${of} {}`);
  return `import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
    ${classes.join("\n")}
    export default { fetch: () => new Response("${program}") };\n`;
}

const lock = (node: string) =>
  JSON.stringify({
    packages: { "": { dependencies: { it: "1.0.0" } }, "node_modules/it": { engines: { node } } },
  });

/** Makes up the packages a release is made of, in a folder of their own: programs, and the files of their images. */
export async function madeUp(): Promise<string> {
  const members = MEMBER_NAMES.filter((name) => name !== "keyholder").map((name): [string, string] => {
    const module = { "ocr-worker": "./eng.traineddata", "sheet-worker": "./sheet-engine.wasm" }[name as string];
    const uses = module === undefined ? "" : `import data from "${module}";\nglobalThis.data = data;\n`;
    return [`fleet/${name}/${statedFor(null)[name].entry}`, `${uses}${classesOf(name)}`];
  });
  const image = (named: string) => `FROM scratch\n${named}`;
  const keyholder = {
    "keyholder.js": `${classesOf("keyholder")}// a remark — kept\n`,
    "images/container/Dockerfile": image(""),
    "images/container/locks/codex/package-lock.json": lock(">=20"),
    "images/container/locks/kimi-code/package-lock.json": lock(">=24"),
    "images/container/locks/deepseek-harness/package-lock.json": lock(">=24"),
    "images/container/locks/vibe/requirements.txt": "it==1.0.0\n",
  };
  const files = {
    ...Object.fromEntries(members),
    "fleet/ocr-worker/src/eng.traineddata": "data",
    "fleet/sheet-worker/src/sheet-engine.wasm": new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0]),
    "fleet/ai-tester/container/Dockerfile": image("ARG BUILD\nCOPY fleet/ai-tester/src/ src/\n"),
    "fleet/archive-worker/container/Dockerfile": image("ARG BUILD\nCOPY fleet/archive-worker/src/ src/\n"),
    "fleet/file-scanner/container/Dockerfile.renderer": image(""),
    "fleet/file-scanner/container/Dockerfile.scanner": image(""),
    "fleet/browser/container/Dockerfile": image(""),
    "fleet/keyholder/build/release.mts": `
      import { createHash } from "node:crypto"; import { mkdirSync, writeFileSync } from "node:fs";
      import { dirname, join } from "node:path";
      const sha256 = (text) => createHash("sha256").update(text).digest("hex");
      const files = ${JSON.stringify(keyholder)};
      const write = (place, text) => {
        const at = join(process.argv[2], place);
        mkdirSync(dirname(at), { recursive: true });
        writeFileSync(at, text);
      };
      for (const [place, text] of Object.entries(files)) write(place, text);
      const list = JSON.stringify(Object.fromEntries(Object.entries(files).map(([place, text]) => [place, sha256(text)])));
      write("release.json", list);
      console.log(sha256(list));`,
    "dist/bundler/src/entries/check-case.ts": `import { told } from "made-up";\nconsole.log("check", told);\n`,
    "dist/bundler/src/entries/team-copy.ts": `import { told } from "made-up";\nconsole.log("copy", told);\n`,
    "dist/bundler/node_modules/made-up/index.js": `export const told = "alone";\n`,
    "dist/bundler/node_modules/@civicsmith/app-plane/index.js": `
      import { DurableObject } from "cloudflare:workers";
      export const mainProgram = ({ build }) => ({
        Store: class extends DurableObject {},
        AssistantDesk: { fetch: () => new Response("desk") },
        worker: { fetch: () => Response.json({ build }) },
      });`,
    "dist/bundler/node_modules/@civicsmith/ui-interface/index.js": `
      export const startCivicsmith = async ({ window, now }) => window.told(typeof now(), (await import("./later.js")).later);`,
    "dist/bundler/node_modules/@civicsmith/ui-interface/later.js": `export const later = "later";`,
    "dist/bundler/node_modules/@civicsmith/found-lawyer-file/index.js": `
      import { opens } from "made-up-locks";
      export const startLawyersPage = (words) => opens(document, words);`,
    "dist/bundler/node_modules/made-up-locks/index.js": `export const opens = (page, { title }) => { page.title = title; };`,
    "dist/bundler/node_modules/made-up-locks/LICENSE": "May be given along\r\nwith “these” words alone.\r\n",
  };
  const folder = await folderOf(
    Object.fromEntries(Object.entries(files).map(([place, content]) => [`packages/${place}`, content])),
  );
  return join(folder, "packages");
}
/** The packages every release of these tests is made of. */
export const packages = await madeUp();
/** Makes a release of them. */
export const assemble = (from: ReleaseGiven) => assembleRelease(from, packages);

/** The records of images that were published for this version, as the registry would have named them. */
const published = async (): Promise<readonly PublishedImage[]> =>
  (await imagesToPublish(VERSION, packages)).map(({ name, builtFrom }) => ({
    name,
    builtFrom,
    digest: `sha256:${createHash("sha256").update(name).digest("hex")}`,
  }));

export const COMMIT = "0123456789abcdef0123456789abcdef01234567";

/** What a release is made from here, but for what a test gives otherwise. */
export async function given(other: Partial<ReleaseGiven> = {}): Promise<ReleaseGiven> {
  return {
    notes: {
      version: VERSION,
      date: "2026-12-23",
      security: false,
      notes: { members: "What members see.", administrators: "What administrators see.", must_do: "" },
    },
    list: null,
    service: { address: "https://list.example.org", resultsKey: "A".repeat(43) },
    publishedAt: "https://releases.example.org/1.2.3",
    images: await published(),
    source: { commit: COMMIT },
    ...other,
  };
}

let made: Promise<Assembled> | null = null;
/** The one release that a file of tests makes and reads. */
export const assembled = (): Promise<Assembled> => {
  made ??= given()
    .then(assemble)
    .then((release) => (release.ok ? release.value : assert.fail(JSON.stringify(release))));
  return made;
};

export const readOf =
  (files: Files): ReadFile =>
  async (place) =>
    files.get(place) ?? null;

// ---- signing ----

const u32 = (n: number) => Buffer.from([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const counted = (...values: readonly (string | Uint8Array)[]) =>
  Buffer.concat(values.flatMap((value) => [u32(Buffer.byteLength(value)), Buffer.from(value)]));

export type Signer = { readonly line: string; readonly sign: (message: Uint8Array, namespace: string) => string };

/** A new key: its public line, and an armored signature over a message in a namespace. */
export function signer(): Signer {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const raw = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  const wire = counted("ssh-ed25519", raw);
  return {
    line: `ssh-ed25519 ${wire.toString("base64")} test`,
    sign: (message, namespace) => {
      const digest = createHash("sha512").update(message).digest();
      const over = Buffer.concat([Buffer.from("SSHSIG"), counted(namespace, "", "sha512", digest)]);
      const made = counted("ssh-ed25519", sign(null, over, privateKey));
      const whole = Buffer.concat([Buffer.from("SSHSIG"), u32(1), counted(wire, namespace, "", "sha512", made)]);
      const lines = whole.toString("base64").match(/.{1,70}/g) ?? [];
      return ["-----BEGIN SSH SIGNATURE-----", ...lines, "-----END SSH SIGNATURE-----", ""].join("\n");
    },
  };
}

export const NAMESPACES: Readonly<Record<Signed, string>> = {
  main: "bio-release",
  statement: "bio-release-fleet",
  notice: "bio-release-notice",
};

/** The three signatures over what a release has to be signed. */
export const signaturesBy = ({ sign }: Signer, { toSign }: Assembled): Record<Signed, string> => ({
  main: sign(toSign.main, NAMESPACES.main),
  statement: sign(toSign.statement, NAMESPACES.statement),
  notice: sign(toSign.notice, NAMESPACES.notice),
});

/** The release's files, completed by the key given. */
export async function completed(by: Signer): Promise<Map<string, Uint8Array>> {
  const release = await assembled();
  const added = await completeRelease(readOf(release.files), signaturesBy(by, release), [by.line]);
  assert.ok(added.ok, JSON.stringify(added));
  return new Map([...release.files, ...added.value]);
}
