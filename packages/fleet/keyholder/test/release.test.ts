import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CONFIGURATION, IMAGES, LIST, REACHES, reachesOf, releaseOf, SCRIPT } from "../build/release.mts";
import { workerConfiguration } from "../contract.ts";

const textOf = (bytes: Uint8Array | undefined): string =>
  new TextDecoder().decode(bytes ?? assert.fail("no such file"));

// canon:3z91de — `fleet/provider-programs`: AI providers' own programs, run for the members who sign in to them
test("the keyholder as it is released has nothing that reaches into a container's files", async () => {
  const release = await releaseOf();
  assert.ok(release.ok, JSON.stringify(release));
  assert.match(release.sha256, /^[0-9a-f]{64}$/);
  // Each class and entrypoint an installation names is there under that name.
  const { entrypoint, testerEntrypoint, ...its } = workerConfiguration;
  const classes = [its.connectionClass, its.testKeyClass, its.placeClass, its.lastingKeyClass, its.programSignInClass];
  const script = textOf(release.files.get(SCRIPT));
  const exported = script.slice(script.lastIndexOf("export {"));
  for (const name of [entrypoint, testerEntrypoint, its.programContainerClass, ...classes])
    assert.match(exported, new RegExp(`\\b${name}\\b`));
});

// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
test("one digest covers the script, the configuration and all the images are built from, wherever it is built", async () => {
  const here = process.cwd();
  const release = await releaseOf();
  assert.ok(release.ok);
  try {
    process.chdir(tmpdir());
    const elsewhere = await releaseOf();
    assert.ok(elsewhere.ok);
    assert.equal(elsewhere.sha256, release.sha256);
  } finally {
    process.chdir(here);
  }
  const { files } = release;
  assert.deepEqual(
    Object.keys(JSON.parse(textOf(files.get(LIST)))),
    [...files.keys()].filter((f) => f !== LIST).sort(),
  );
  // Nobody opens a shell in its containers, which the platform else allows.
  assert.equal(JSON.parse(textOf(files.get(CONFIGURATION))).containers.ssh, false);
  // Whatever the images take from the folder they are built in is there, the locks' hashes among it.
  const copies = textOf(files.get(`${IMAGES}/container/Dockerfile`)).matchAll(/^COPY (?!--from)(?:--\S+ )*(.+) \S+$/gm);
  const taken = [...copies].flatMap(([, sources]) => (sources ?? "").split(" "));
  assert.ok(taken.length > 0);
  for (const source of taken) {
    const place = new RegExp(`^${IMAGES}/${source.replace(/\*|\$PROGRAM/g, "[^/]+")}(?:/|$)`);
    assert.ok(
      [...files.keys()].some((file) => place.test(file)),
      source,
    );
  }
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

test("no module but the one that cuts it down names the platform's container", async () => {
  for (const script of [
    "export const f = (ctx) => ctx.container;",
    "export const f = ({ container: its }) => its.running;",
    "export const f = (ctx, name) => ctx.container[name]();",
    "export const f = (ctx, name) => ctx.container?.[name]();",
    'export const f = (ctx, name) => ctx["container"][name]();',
    "export const f = (ctx, name) => { const c = ctx.container; return c[name](); };",
    "export const f = (ctx, name) => (ctx.container ?? {})[name]();",
    "export const f = (ctx, name) => Reflect.get(ctx.container, name);",
    'const name = "container"; export const f = (ctx, how) => ctx[name][how]();',
  ])
    assert.deepEqual(await reachesOf(script), ["container-elsewhere"], script);
  assert.deepEqual(await reachesOf('export const code = "container-unavailable"; // ctx.container'), []);
});

test("the module that cuts the container down names what it hands on, and does nothing else with it", async () => {
  const machine = await readFile(new URL("../src/machine.ts", import.meta.url), "utf8");
  assert.deepEqual(await reachesOf(machine, true), []);
  const start = "  return {\n";
  assert.ok(machine.includes(start));
  for (const line of [
    "  if (its.running) return its as never;\n",
    "  const whole = its;\n",
    "  Object.assign({}, { ...its });\n",
    "  const { monitor } = its;\n",
    '  Reflect.get(its, "monitor");\n',
    '  its["mon" + String("itor")]();\n',
    "  its?.[String()]();\n",
    "  its.toString();\n",
    "  look(arguments[0]);\n",
  ])
    assert.deepEqual(await reachesOf(machine.replace(start, line + start), true), ["container-not-cut-down"], line);
  for (const script of [
    "export const f = (ctx) => ctx.container;",
    `${machine}\nexport const g = (ctx: { container: Container }) => ctx.container;`,
    `${machine}\nexport const g = (ctx: any, how: string) => { const k = "container"; return ctx[k][how](); };`,
  ])
    assert.deepEqual(await reachesOf(script, true), ["container-not-cut-down"], script);
});

test("a release is refused for what any module it bundles does", async () => {
  const folder = await mkdtemp(join(tmpdir(), "release-"));
  try {
    const entry = join(folder, "entry.js");
    await writeFile(entry, 'import { read } from "./machine.js"; export default { fetch: read };');
    for (const [code, reach] of [
      ['export const read = (c) => c.exec(["cat", "/home/program/auth.json"]);', "exec"],
      // Of that name, and not the one module that may.
      ["export const read = ({ container: its }) => its.running;", "container-elsewhere"],
    ] as const) {
      await writeFile(join(folder, "machine.js"), code);
      assert.deepEqual(await releaseOf(entry), { ok: false, reaches: [reach] });
    }
  } finally {
    await rm(folder, { recursive: true });
  }
});
