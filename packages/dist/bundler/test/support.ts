// A release as these tests make one, and a key of their own that signs it as `ssh-keygen -Y sign` does.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after } from "node:test";
import {
  type Assembled,
  assembleRelease,
  completeRelease,
  type Files,
  imagesToPublish,
  type PublishedImage,
  type ReadFile,
  type ReleaseGiven,
  type Signed,
} from "../contract.ts";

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

/** The records of images that were published for this version, as the registry would have named them. */
const published = async (): Promise<readonly PublishedImage[]> =>
  (await imagesToPublish(VERSION)).map(({ name, builtFrom }) => ({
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
    interface: {
      folder: await folderOf({ "index.html": "<!doctype html><title>Civicsmith</title>", "assets/a.css": "" }),
      unknown: "first_page",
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
    .then(assembleRelease)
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
