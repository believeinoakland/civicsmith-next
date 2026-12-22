import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { REACHES, reachesOf, releaseOf } from "../build/release.mts";
import { workerConfiguration } from "../contract.ts";

// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
test("the keyholder as it is released has nothing that reaches into a container's files", async () => {
  const release = await releaseOf();
  assert.ok(release.ok, JSON.stringify(release));
  assert.match(release.sha256, /^[0-9a-f]{64}$/);
  // Each class and entrypoint an installation names is there under that name.
  const { entrypoint, testerEntrypoint, programsEntrypoint, ...its } = workerConfiguration;
  const classes = [its.connectionClass, its.testKeyClass, its.placeClass, its.programSignInClass];
  const exported = release.script.slice(release.script.lastIndexOf("export {"));
  for (const name of [entrypoint, testerEntrypoint, programsEntrypoint, its.programContainerClass, ...classes])
    assert.match(exported, new RegExp(`\\b${name}\\b`));
  // Nobody opens a shell in its containers, which the platform else allows.
  assert.equal(its.containers.ssh, false);
});

test("each name by which a container's files are reached is found, however it is written", async () => {
  for (const name of REACHES) {
    for (const script of [
      `export const f = (c) => c.${name}(["cat"]);`,
      `export const f = (c) => c?.${name};`,
      `export const f = (c) => c["${name}"]();`,
      `export const f = (c) => c[\`${name}\`]();`,
      `export const f = ({ ${name}: its }) => its();`,
      `export const f = ({ ${name} }) => ${name}();`,
      `export const f = (c) => c.start({ image: "i", ${name}: ["sh"] });`,
      `const name = "${name}"; export const f = (c) => c[name]();`,
    ])
      assert.deepEqual(await reachesOf(script), [name], script);
    assert.deepEqual(await reachesOf(`/** Never ${name}. */ export const a = 1; // c.${name}()`), []);
    assert.deepEqual(await reachesOf(`export const ${name}d = { ${name}s: "no ${name} here" };`), []);
  }
});

test("the platform's container is read in one place, and by no name worked out as the program runs", async () => {
  const once = "export const f = ({ container: its }) => its.running;";
  assert.deepEqual(await reachesOf(once), []);
  assert.deepEqual(await reachesOf(`${once} export const g = (ctx) => ctx.container;`), ["container-elsewhere"]);
  for (const script of [
    "export const f = (ctx, name) => ctx.container[name]();",
    "export const f = (ctx, name) => ctx.container?.[name]();",
    'export const f = (ctx, name) => ctx["container"][name]();',
  ])
    assert.deepEqual(await reachesOf(script), ["container-by-computed-name"], script);
});

test("a release is refused for what any module it bundles does", async () => {
  const folder = await mkdtemp(join(tmpdir(), "release-"));
  try {
    await writeFile(join(folder, "deep.js"), 'export const read = (c) => c.exec(["cat", "/home/program/auth.json"]);');
    await writeFile(join(folder, "entry.js"), 'import { read } from "./deep.js"; export default { fetch: read };');
    const entry = pathToFileURL(join(folder, "entry.js"));
    assert.deepEqual(await releaseOf(entry), { ok: false, reaches: ["exec"] });
  } finally {
    await rm(folder, { recursive: true });
  }
});
