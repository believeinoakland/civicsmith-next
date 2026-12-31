// Stand-ins the tests share: GitHub's signing key and tokens, a bucket, a shared cache, and a small checkout that
// Turborepo runs in under this repository's own turbo.json.

import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import type { SigningKey } from "../src/access.ts";
import type { Env } from "../src/artifacts.ts";
import type { Store } from "../src/stores.ts";

export const NOW = Date.parse("2026-12-23T12:00:00Z");
const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const generated = () =>
  crypto.subtle.generateKey({ ...algorithm, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, [
    "sign",
    "verify",
  ]) as Promise<CryptoKeyPair>;
const github = await generated();
const stranger = await generated();
export const published = async (): Promise<SigningKey[]> => [
  { ...((await crypto.subtle.exportKey("jwk", github.publicKey)) as JsonWebKey), kid: "k1" },
];

/** What GitHub says of a run of this repository's `ci` for a pull request. */
export const CLAIMS = {
  iss: "https://token.actions.githubusercontent.com",
  aud: "civicsmith-build-cache",
  exp: NOW / 1000 + 300,
  nbf: NOW / 1000 - 300,
  repository: "believeinoakland/civicsmith-next",
  repository_id: "1501071518",
  workflow_ref: "believeinoakland/civicsmith-next/.github/workflows/ci.yml@refs/pull/7/merge",
  event_name: "pull_request",
};

const encoded = (value: unknown): string => Buffer.from(JSON.stringify(value)).toString("base64url");

/** A token with some claims or header fields other than those, signed by GitHub's key or a stranger's. */
export async function tokenOf(claims: object = {}, header: object = {}, by: "github" | "stranger" = "github") {
  const signed = `${encoded({ alg: "RS256", typ: "JWT", kid: "k1", ...header })}.${encoded({ ...CLAIMS, ...claims })}`;
  const key = (by === "github" ? github : stranger).privateKey;
  const signature = await crypto.subtle.sign(algorithm, key, new TextEncoder().encode(signed));
  return `${signed}.${Buffer.from(signature).toString("base64url")}`;
}

/** A bucket in memory, which keeps to `if-none-match: *` as R2 does. */
export function bucketOf(held: Map<string, Uint8Array>): Env["PASSES"] {
  const found = (key: string) => {
    const bytes = held.get(key);
    return bytes === undefined ? null : { size: bytes.byteLength, body: new Response(bytes.slice()).body };
  };
  return {
    get: async (key: string) => found(key),
    head: async (key: string) => found(key),
    put: async (key: string, body: ReadableStream, options?: { onlyIf?: Headers }) => {
      if (options?.onlyIf?.get("if-none-match") === "*" && held.has(key)) return null;
      held.set(key, new Uint8Array(await new Response(body).arrayBuffer()));
      return {};
    },
  } as unknown as Env["PASSES"];
}

export const storeIn = (held: Map<string, Uint8Array<ArrayBuffer>>): Store => ({
  name: "memory",
  read: async (hash) => held.get(hash) ?? null,
  keep: async (hash, body) => void held.set(hash, body),
});

const REPOSITORY = fileURLToPath(new URL("../../../", import.meta.url));
export const TURBO = join(REPOSITORY, "node_modules/.bin/turbo");

export const manifest = (name: string, below: readonly string[], test: string) =>
  JSON.stringify({
    name: `@civicsmith/${name}`,
    scripts: { typecheck: "true", test },
    dependencies: Object.fromEntries(below.map((each) => [`@civicsmith/${each}`, "workspace:*"])),
    devDependencies: { esbuild: "0.28.2" },
  });

/** A checkout with this repository's turbo.json and three packages: `x/top` rests on `x/mid`, and that on `x/low`. */
export function checkout(t: TestContext, files: Readonly<Record<string, string>> = {}): string {
  const root = mkdtempSync(join(tmpdir(), "build-cache-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const importer = (name: string, below: readonly string[]) =>
    [
      `  packages/x/${name}:`,
      ...(below.length > 0 ? ["    dependencies:"] : []),
      ...below.flatMap((each) => [
        `      '@civicsmith/${each}':`,
        "        specifier: workspace:*",
        `        version: link:../${each}`,
      ]),
      "    devDependencies:",
      "      esbuild:",
      "        specifier: 0.28.2",
      "        version: 0.28.2",
      "",
    ].join("\n");
  const all: Record<string, string> = {
    "package.json": JSON.stringify({ name: "fixture", private: true, packageManager: "pnpm@10.28.0" }),
    "pnpm-workspace.yaml": 'packages:\n  - "packages/*/*"\n',
    "pnpm-lock.yaml": [
      "lockfileVersion: '9.0'\n",
      "importers:\n",
      "  .: {}\n",
      importer("low", []),
      importer("mid", ["low"]),
      importer("top", ["mid"]),
      "packages:\n\n  esbuild@0.28.2:\n    resolution: {integrity: sha512-aa}\n",
      "snapshots:\n\n  esbuild@0.28.2: {}\n",
    ].join("\n"),
    "tsconfig.base.json": "{}",
    ".node-version": "22.0.0",
    ".gitignore": ".turbo/\nnode_modules/\ndist/\n",
    "tools/build-cache/src/suite.ts": "",
    ...files,
  };
  for (const [name, below] of [
    ["low", []],
    ["mid", ["low"]],
    ["top", ["mid"]],
  ] as const) {
    all[`packages/x/${name}/package.json`] ??= manifest(name, below, "node -e 0");
    all[`packages/x/${name}/contract.ts`] ??= `export const ${name} = 1;\n`;
    all[`packages/x/${name}/test/${name}.test.ts`] ??= "// tests\n";
    all[`packages/x/${name}/CLAUDE.md`] ??= "# words\n";
  }
  for (const [path, text] of Object.entries(all)) write(root, path, text);
  copyFileSync(join(REPOSITORY, "turbo.json"), join(root, "turbo.json"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("init", "-q");
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "x");
  return root;
}

/** The same checkout on another machine: its files, and nothing Turborepo kept. */
export function elsewhere(t: TestContext, root: string): string {
  const other = mkdtempSync(join(tmpdir(), "build-cache-"));
  t.after(() => rmSync(other, { recursive: true, force: true }));
  cpSync(root, other, { recursive: true, filter: (path) => !path.includes(".turbo") });
  return other;
}

/** Lays this tool's own code in a checkout, with what of the canon's tool it reads contracts by. */
export function ownCode(root: string): void {
  const parser = "tools/build-cache/node_modules/typescript-parser";
  // Named whole, each by itself, so that `pnpm once` counts what is in them (rests.ts).
  for (const [from, to] of [
    [fileURLToPath(new URL("../src", import.meta.url)), "tools/build-cache/src"],
    [fileURLToPath(new URL("../../canon/cli", import.meta.url)), "tools/canon/cli"],
  ] as const)
    cpSync(from, join(root, to), { recursive: true });
  mkdirSync(dirname(join(root, parser)), { recursive: true });
  symlinkSync(join(REPOSITORY, parser), join(root, parser));
}

export function write(root: string, path: string, text: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

/** A checkout in which this tool's own command runs. */
export function runnable(t: TestContext, files: Readonly<Record<string, string>> = {}): string {
  const root = checkout(t, { "tsconfig.json": '{"files":[],"references":[]}', ...files });
  ownCode(root);
  write(root, ".node-version", process.version.slice(1));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "x");
  write(root, "node_modules/.bin/turbo", `#!/bin/sh\nexec "${TURBO}" --skip-infer "$@"\n`);
  execFileSync("chmod", ["+x", join(root, "node_modules/.bin/turbo")]);
  cpSync(join(root, "pnpm-lock.yaml"), join(root, "node_modules/.pnpm/lock.yaml"));
  return root;
}

/** Starts Node in a checkout, with what it says so far, and its exit code once it ends. It is killed with the test. */
export function begin(t: TestContext, root: string, args: readonly string[]) {
  const env = { PATH: process.env.PATH ?? "", HOME: "/tmp" };
  const child = spawn(process.execPath, ["--no-warnings", ...args], { cwd: root, env });
  let said = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (piece) => (said += String(piece)));
  const ended = new Promise<number | null>((done) => child.on("close", done));
  t.after(() => child.kill("SIGKILL"));
  const saying = async (what: RegExp): Promise<void> => {
    for (const until = Date.now() + 60_000; !what.test(said); await new Promise((done) => setTimeout(done, 20)))
      if (Date.now() > until || child.exitCode !== null) throw new Error(`it never said ${what}: ${said}`);
  };
  return { child, ended, said: () => said, saying };
}
