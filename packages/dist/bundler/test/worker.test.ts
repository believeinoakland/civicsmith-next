import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { truncate, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { type BuiltWorker, buildWorker, sourceOf } from "../contract.ts";
import { folderOf } from "./support.ts";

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
  assert.deepEqual(await sourceOf(folder), { ok: false, code: "source_unread" });
  git(folder, "init", "--quiet");
  git(folder, "add", ".");
  git(folder, "commit", "--quiet", "--no-gpg-sign", "-m", "one");
  // The main line was never fetched here, so nothing says that it has this.
  assert.deepEqual(await sourceOf(folder), { ok: false, code: "source_unread" });
  const commit = git(folder, "rev-parse", "HEAD");
  git(folder, "update-ref", "refs/remotes/origin/main", commit);
  assert.deepEqual(await sourceOf(folder), { ok: true, value: { commit } });
  await writeFile(join(folder, "b.txt"), "added");
  assert.deepEqual(await sourceOf(folder), { ok: false, code: "tree_changed" });
  git(folder, "add", ".");
  git(folder, "commit", "--quiet", "--no-gpg-sign", "-m", "two");
  assert.deepEqual(await sourceOf(folder), { ok: false, code: "not_on_main_line" });
});
