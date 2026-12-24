import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, symlink, truncate, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import {
  type BuiltWorker,
  buildWorker,
  PROGRAM_NAMES,
  type PublishedImage,
  readImages,
  sourceOf,
} from "../contract.ts";
import { asciiProgram, nodeProgram, settingsOf } from "../src/assemble.ts";
import { digestOf } from "../src/images.ts";
import { interfaceFiles } from "../src/interface.ts";
import { builtKeyholder } from "../src/keyholder.ts";
import { statedFor } from "../src/programs.ts";
import { folderOf } from "./support.ts";

const utf8 = (text: string) => new TextEncoder().encode(text);
const textOf = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

async function built(files: Readonly<Record<string, string>>, flags: readonly string[] = []) {
  const folder = await folderOf(files);
  return { folder, result: await buildWorker(join(folder, "entry.ts"), flags) };
}
const worked = ({ result }: Awaited<ReturnType<typeof built>>): BuiltWorker =>
  result.ok ? result.value : assert.fail(JSON.stringify(result));

// canon:zfq92v — A committed built artifact must be exactly what its source builds; a stale artifact fails and does not ship
test("the same source gives the same Worker in whatever folder it stands", async () => {
  const files = {
    "entry.ts": `import { part } from "./deep/part.ts"; import wasm from "./engine.wasm";
      export class Kept {} export default { fetch: () => new Response(part + typeof wasm) };`,
    "deep/part.ts": `/*! a licence of others */ export const part: string = "part";`,
    "engine.wasm": "bytes of an engine",
  };
  const [one, other] = [worked(await built(files)), worked(await built(files))];
  assert.deepEqual(one, other);
  assert.deepEqual([...one.exports].sort(), ["Kept", "default"]);
  assert.deepEqual(
    one.modules.map(({ name, kind, bytes }) => [name, kind, textOf(bytes)]),
    [["engine.wasm", "module_wasm", "bytes of an engine"]],
  );
  assert.match(textOf(one.script), /from"\.\/engine\.wasm"/);
  assert.match(textOf(one.licences ?? assert.fail()), /a licence of others/);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a script is ASCII throughout, and does what its source does", async () => {
  const source = `const name = "Zoë";
    const tagged = (parts: TemplateStringsArray, ...values: string[]) => parts.raw.join("|") + values.join();
    export const told = [
      \`“\${name}” 🏛\`, String.raw\`\\n é\`, tagged\`à \${name}\\t ü\`,
      "naïve — “quoted”".replace(/[“”—]/g, "."), /^[\\p{L}’-]+$/u.test("d’Été"), /[^é]/v.exec("éa")?.[0],
    ]; // a remark — not kept`;
  const { folder, result } = await built({ "entry.ts": source });
  assert.ok(result.ok);
  assert.ok(result.value.script.every((byte) => byte < 128));
  await writeFile(join(folder, "made.mjs"), result.value.script);
  const [made, its] = await Promise.all(["made.mjs", "entry.ts"].map((file) => import(join(folder, file))));
  assert.deepEqual(made.told, its.told);
});

test("a character that no escape stands for in a pattern refuses the build, and is never changed", async () => {
  for (const pattern of ["/\\’/", "/[🏛]/u"]) {
    const { result } = await built({ "entry.ts": `export const pattern = ${pattern};` });
    assert.equal(result.ok ? null : result.code, "script_not_ascii", pattern);
  }
});

test("a source that does not bundle is refused with what the bundler said", async () => {
  const { result } = await built({ "entry.ts": `import "./absent.ts";` });
  assert.ok(!result.ok && result.code === "build_failed");
  assert.match(result.said, /absent\.ts/);
});

test("Node's own modules are there only for a program whose flags ask for them", async () => {
  const files = { "entry.ts": `import { createHash } from "node:crypto"; export default createHash;` };
  assert.deepEqual((await built(files)).result, { ok: false, code: "import_unmet", imports: ["node:crypto"] });
  assert.ok((await built(files, ["nodejs_compat"])).result.ok);
  const own = await built({
    "entry.ts": `import { DurableObject } from "cloudflare:workers"; export default DurableObject;`,
  });
  assert.ok(own.result.ok);
});

test("a Worker over what the platform takes is refused", async () => {
  const { folder } = await built({
    "entry.ts": `import wasm from "./large.wasm"; export default wasm;`,
    "large.wasm": "",
  });
  await truncate(join(folder, "large.wasm"), 64 * 1024 * 1024);
  const result = await buildWorker(join(folder, "entry.ts"), []);
  assert.ok(!result.ok && result.code === "worker_too_large");
  assert.ok(result.bytes > 64 * 1024 * 1024);
});

// ---- where the source stands ----

const git = (folder: string, ...args: readonly string[]): string =>
  execFileSync("git", ["-C", folder, "-c", "user.name=t", "-c", "user.email=t@example.org", ...args], {
    encoding: "utf8",
  }).trim();

// canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
test("a source is confirmed only unchanged, at a commit the main line has", async () => {
  const folder = await folderOf({ "a.txt": "one" });
  const its = () => sourceOf(folder);
  assert.deepEqual(await its(), { ok: false, code: "source_unread" });
  git(folder, "init", "--quiet");
  git(folder, "add", ".");
  git(folder, "commit", "--quiet", "--no-gpg-sign", "-m", "one");
  // The main line was never fetched here, so nothing says that it has this.
  assert.deepEqual(await its(), { ok: false, code: "source_unread" });
  const commit = git(folder, "rev-parse", "HEAD");
  git(folder, "update-ref", "refs/remotes/origin/main", commit);
  assert.deepEqual(await its(), { ok: true, value: { commit } });

  const changed = { ok: false, code: "tree_changed" };
  const file = join(folder, "a.txt");
  // A file that Git was told to look past is not known to be unchanged.
  for (const [past, seen] of [
    ["--assume-unchanged", "--no-assume-unchanged"],
    ["--skip-worktree", "--no-skip-worktree"],
  ] as const) {
    git(folder, "update-index", past, "a.txt");
    await writeFile(file, "another");
    assert.deepEqual(await its(), changed, past);
    await writeFile(file, "one");
    git(folder, "update-index", seen, "a.txt");
  }
  assert.ok((await its()).ok);
  await writeFile(join(folder, "b.txt"), "added");
  assert.deepEqual(await its(), changed);
  // What this machine alone ignores is no less there.
  await writeFile(join(folder, ".git/info/exclude"), "b.txt\n");
  assert.deepEqual(await its(), changed);
  await writeFile(join(folder, ".git/info/exclude"), "");
  git(folder, "add", ".");
  git(folder, "commit", "--quiet", "--no-gpg-sign", "-m", "two");
  assert.deepEqual(await its(), { ok: false, code: "not_on_main_line" });
});

test("a source is confirmed only with what its lock names installed, unchanged since", async () => {
  const part = await folderOf({ "package.json": `{"name":"part","version":"1.0.0"}`, "index.js": "one" });
  const at = { cwd: part, encoding: "utf8" } as const;
  execFileSync("pnpm", ["pack"], at);
  const folder = await folderOf({
    ".gitignore": "node_modules/\n",
    "package.json": `{"name":"whole","private":true,"dependencies":{"part":"file:./part-1.0.0.tgz"}}`,
    "part-1.0.0.tgz": await readFile(join(part, "part-1.0.0.tgz")),
  });
  // Copied, so that what is changed here is not changed in the machine's store.
  const install = ["install", "--offline", "--config.package-import-method=copy"];
  execFileSync("pnpm", install, { ...at, cwd: folder });
  git(folder, "init", "--quiet");
  git(folder, "add", ".");
  git(folder, "commit", "--quiet", "--no-gpg-sign", "-m", "one");
  git(folder, "update-ref", "refs/remotes/origin/main", "HEAD");
  assert.ok((await sourceOf(folder)).ok);
  const file = join(folder, "node_modules/part/index.js");
  await writeFile(file, "two");
  assert.deepEqual(await sourceOf(folder), { ok: false, code: "tree_changed" });
  await writeFile(file, "one");
  await writeFile(join(folder, "node_modules/.pnpm/lock.yaml"), "another lock");
  assert.deepEqual(await sourceOf(folder), { ok: false, code: "tree_changed" });
});

// ---- what stops a program or an image ----

test("a script of another build is written in ASCII only where that changes nothing it does", async () => {
  const its = (script: string) => asciiProgram("keyholder", utf8(script), []);
  const plain = await its("// a — remark\nexport const told = `“`;");
  assert.ok(plain.ok);
  assert.equal(textOf(plain.value.script), "// a \\u2014 remark\nexport const told = `\\u201c`;");
  // A tagged template is handed its own spelling, which an escape would change.
  const tagged = await its("export const told = String.raw`“`;");
  assert.deepEqual(tagged, { ok: false, code: "script_not_ascii", near: "", program: "keyholder" });
});

test("a program that does not bundle is named", async () => {
  const made = await nodeProgram("absent");
  assert.ok(!made.ok);
  assert.deepEqual([made.code, made.program], ["build_failed", "absent"]);
});

// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
test("an interface that brings in a script from outside the release is refused, at its start or later", async () => {
  const [first, later] = ["https://cdn.example.org/first.js", "https://cdn.example.org/later.js"];
  const folder = await folderOf({
    "packages/dist/bundler/node_modules/@civicsmith/ui-interface/index.js": `
      import first from "${first}";
      export const startCivicsmith = async () => [first, await import("./inside.js")];`,
    "packages/dist/bundler/node_modules/@civicsmith/ui-interface/inside.js": `
      export const later = () => import("${later}");`,
  });
  const made = await interfaceFiles(join(folder, "packages"));
  assert.ok(!made.ok && made.code === "import_unmet");
  assert.deepEqual([made.program, [...made.imports].sort()], ["interface", [first, later]]);
});

test("a binding whose other end is not there stops the release, but for one that is awaited", async () => {
  const all = (exports: readonly string[]) =>
    Object.fromEntries(PROGRAM_NAMES.map((name) => [name, { worker: { exports }, parts: [], images: [] }])) as never;
  const scanner = statedFor(null)["file-scanner"];
  assert.deepEqual(settingsOf(all(["default"]), "file-scanner", scanner, null), {
    ok: false,
    code: "binding_unmet",
    program: "file-scanner",
    binding: "SCANNER",
  });
  assert.ok(settingsOf(all(["default", "FileScanner", "SafeViewRenderer"]), "file-scanner", scanner, null).ok);
});

test("the keyholder is taken only from a build of its own that ended well and is what it said", async () => {
  const its = async (build: string) => builtKeyholder(await folderOf({ "build/release.mts": build }));
  const writing = (list: string, digest: string) => `
    import { createHash } from "node:crypto"; import { writeFileSync } from "node:fs"; import { join } from "node:path";
    const [folder, list] = [process.argv[2], JSON.stringify(${list})];
    writeFileSync(join(folder, "release.json"), list); writeFileSync(join(folder, "keyholder.js"), "its script");
    console.log(${digest});`;
  const right = `createHash("sha256").update(list).digest("hex")`;
  const cases = [
    [`console.error("refused: it could reach in"); process.exitCode = 1;`, "refused: it could reach in"],
    [writing("{}", `"0"`), "its list is not the one it named"],
    [writing(`{ "keyholder.js": "0" }`, right), "keyholder.js is not the file it named"],
    [writing("{}", right), "it made no script"],
  ] as const;
  for (const [build, said] of cases) assert.deepEqual(await its(build), { ok: false, code: "keyholder_refused", said });
});

// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
test("an image is taken for published only as the registry answers it", async () => {
  const digestOf = (bytes: string) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
  const builtFrom = "a".repeat(64) as PublishedImage["builtFrom"];
  const config = (from: string, architecture = "amd64") =>
    JSON.stringify({ os: "linux", architecture, config: { Labels: { "org.civicsmith.built-from": from } } });
  /** What `readImages` answers where the registry has an image of this configuration; `other` is answered instead. */
  const read = async (held: string, other: (address: string) => Response | null = () => null) => {
    const manifest = JSON.stringify({ schemaVersion: 2, config: { digest: digestOf(held) } });
    const image = { name: "ai-tester", digest: digestOf(manifest), builtFrom };
    const answers = new Map([
      [`https://registry-1.docker.io/v2/civicsmith/ai-tester/manifests/${image.digest}`, manifest],
      [`https://registry-1.docker.io/v2/civicsmith/ai-tester/blobs/${digestOf(held)}`, held],
    ]);
    return readImages([image], async (address, { headers }) => {
      const instead = other(address);
      if (instead !== null) return instead;
      if (address.startsWith("https://auth.docker.io/token?")) return Response.json({ token: "leave" });
      const has = new Headers(headers).get("authorization") === "Bearer leave" ? answers.get(address) : undefined;
      return new Response(has, { status: has === undefined ? 404 : 200 });
    });
  };
  const refused = (code: string) => ({ ok: false, code, image: "ai-tester" });
  const right = config(builtFrom);
  const at =
    (part: string, status: number, body = "") =>
    (address: string) =>
      address.includes(part) ? new Response(body, { status }) : null;
  assert.deepEqual(await read(right), { ok: true, value: null });
  assert.deepEqual(await read(config("b".repeat(64))), refused("image_stale"));
  assert.deepEqual(await read(config(builtFrom, "arm64")), refused("image_unpublished"));
  assert.deepEqual(await read(right, at("/manifests/", 404)), refused("image_unpublished"));
  // Other bytes than the digest names are not that image, whatever the registry calls them.
  assert.deepEqual(await read(right, at("/manifests/", 200, "{}")), refused("image_unpublished"));
  assert.deepEqual(await read(right, at("/blobs/", 503)), refused("image_unread"));
  assert.deepEqual(await read(right, at("auth.docker.io", 429)), refused("image_unread"));
});

test("an image's digest covers every file that its Dockerfile copies, the compiler's own among them", async () => {
  const files = { Dockerfile: "FROM scratch\nCOPY container container\n", "container/a.ts": "a" };
  const its = async (more: Readonly<Record<string, string>>) =>
    digestOf(await folderOf({ ...files, ...more }), "Dockerfile", {});
  assert.notEqual(await its({ "container/tsconfig.json": "{}" }), await its({}));
  const folder = await folderOf(files);
  await symlink(join(folder, "container/a.ts"), join(folder, "container/b.ts"));
  await assert.rejects(digestOf(folder, "Dockerfile", {}), /b\.ts, which is no file/);
});
