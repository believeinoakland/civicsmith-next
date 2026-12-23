import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { environment, hostOf, toolchainOf } from "../src/machine.ts";
import { checkout, write } from "./support.ts";

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the toolchain is Node's version, the repository's settings and what every test is told, and not the list of packages", (t) => {
  const root = checkout(t, { "tsconfig.json": '{"files":[],"references":[]}' });
  const before = toolchainOf(root);
  assert.ok(before.startsWith(`${process.version}-${process.platform}-${process.arch}-`));

  write(root, "tsconfig.json", '{"files":[],"references":[{"path":"packages/x/top/test"}]}');
  write(
    root,
    "pnpm-workspace.yaml",
    '# words\npackages:\n  - "packages/*/*"\n  - "tools/a"\n\npatchedDependencies:\n  a@1: a.patch\n',
  );
  assert.equal(toolchainOf(root), before, "the packages and the patches are counted for the packages that use them");

  const said = [
    before,
    toolchainOf(root, { LANG: "C.UTF-8", TZ: "Asia/Tokyo", CI: "true" }),
    ...[
      ["tsconfig.json", '{"files":[],"compilerOptions":{"strict":false},"references":[]}'],
      ["pnpm-workspace.yaml", 'packages:\n  - "packages/*/*"\nnodeLinker: hoisted\n'],
      [".npmrc", "node-linker=hoisted\n"],
    ].map(([path = "", text = ""]) => {
      write(root, path, text);
      return toolchainOf(root);
    }),
  ];
  assert.equal(new Set(said).size, said.length);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the machine's programs count: one more, or another in its place, is another machine", (t) => {
  const folder = mkdtempSync(join(tmpdir(), "build-cache-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const said = [hostOf(folder)];
  for (const [name, text] of [
    ["ssh-keygen", "#!/bin/sh\n"],
    ["ssh-keygen", "#!/bin/sh\nexit 0\n"],
    ["openssl", "#!/bin/sh\n"],
  ] as const) {
    write(folder, name, text);
    chmodSync(join(folder, name), 0o755);
    said.push(hostOf(folder));
  }
  assert.equal(new Set(said).size, 4);
  assert.equal(hostOf(folder), said[3]);
});

test("a test is told the same everywhere, whatever is set on the machine", (t) => {
  const root = checkout(t);
  const { NODE_OPTIONS, TZ, CI, SECRET, ...rest } = environment(root, {
    PATH: "",
    NODE_OPTIONS: "--max-old-space-size=9000",
    TZ: "Asia/Tokyo",
    CI: "1",
    SECRET: "x",
  });
  assert.deepEqual([NODE_OPTIONS, TZ, CI, SECRET], [undefined, "UTC", "true", undefined]);
  assert.equal(rest.CHECK_TOOLCHAIN, toolchainOf(root));
});
