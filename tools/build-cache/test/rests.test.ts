// What a test file or a check program rests on, in a small checkout.

import assert from "node:assert/strict";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { partsIn, restsOf } from "../src/rests.ts";
import { checkout, write } from "./support.ts";

const PROGRAM = `import { a } from "./a.ts";
import type { Shape } from "./types.ts";
const here = dirname(fileURLToPath(import.meta.url));
spawn(process.execPath, [join(here, "started.ts")]);
readFileSync(new URL("data/list.csv", import.meta.url));
readdirSync(join(here, "folder"));
const scratch = mkdtempSync("x");
readFileSync(join(scratch, "words.md"));
`;
const FILES = {
  "tools/ai/check.ts": PROGRAM,
  "tools/ai/a.ts": 'export * from "../../packages/x/low/contract.ts";\n',
  "packages/x/low/contract.ts": 'export { low } from "./src/low.ts";\n',
  "packages/x/low/src/low.ts": "export const low = 1;\n",
  "tools/ai/started.ts": 'import "@civicsmith/mid";\n',
  "tools/ai/data/list.csv": "a\n",
  "tools/ai/folder/one.txt": "1",
  "tools/ai/types.ts": "export type Shape = 1;\n",
  "tools/ai/other.ts": "export const other = 1;\n",
  "tools/ai/README.md": "words",
};

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a program rests on its code, all that names, followed to the end, and on nothing else", (t) => {
  const root = checkout(t, FILES);
  write(
    root,
    "packages/x/mid/package.json",
    JSON.stringify({ name: "@civicsmith/mid", exports: { ".": "./contract.ts" } }),
  );
  write(root, "packages/x/mid/contract.ts", "export const mid = 1;\n");
  const program = join(root, "tools/ai/check.ts");
  const now = () => restsOf(root, program).hash;
  const changesWith = (file: string, more: string): boolean => {
    const before = now();
    appendFileSync(join(root, file), more);
    return now() !== before;
  };
  for (const file of ["check.ts", "a.ts", "started.ts"].map((name) => `tools/ai/${name}`))
    assert.ok(changesWith(file, "export const more = 1;\n"), file);
  for (const file of ["low/contract.ts", "low/src/low.ts", "mid/contract.ts"])
    assert.ok(changesWith(`packages/x/${file}`, "export const more = 1;\n"), file);
  for (const file of ["tools/ai/data/list.csv", "tools/ai/folder/one.txt"]) assert.ok(changesWith(file, "b"), file);
  assert.ok(changesWith("tools/ai/folder/two.txt", "2"), "a file more in a folder that is read");
  for (const file of ["types.ts", "other.ts", "README.md"]) assert.ok(!changesWith(`tools/ai/${file}`, "\n"), file);
  assert.ok(!changesWith("tools/ai/a.ts", "// A word more.\n"), "a comment of what is imported");
});

test("an argument that names files counts by what is in them, wherever they stand", (t) => {
  const root = checkout(t, FILES);
  const places = ["one", "two"].map(() => mkdtempSync(join(tmpdir(), "papers-")));
  t.after(() => places.forEach((place) => rmSync(place, { recursive: true })));
  for (const place of places) {
    mkdirSync(join(place, "p"));
    appendFileSync(join(place, "p/items.json"), "[]");
  }
  const of = (...args: string[]) => restsOf(root, join(root, "tools/ai/check.ts"), args).hash;
  const [one = "", two = ""] = places.map((place) => `--papers=${place}/p`);
  assert.equal(of(one), of(two));
  assert.notEqual(of(one), of());
  assert.notEqual(of(one), of(one, "--poor"));
  appendFileSync(join(places[1] ?? "", "p/items.json"), " ");
  assert.notEqual(of(one), of(two));
});

test("a part of a program rests on its own function and what it shares, not on the other parts", (t) => {
  const program = (one: string, shared: string, parts = "first, second") =>
    `const shared = ${shared};\nasync function first(): Promise<void> {\n  ${one};\n}\nasync function second(): Promise<void> {\n  shared;\n}\nconst PARTS = [${parts}];\n`;
  const root = checkout(t);
  const of = (text: string, part: number) => {
    write(root, "tools/ai/parts.ts", text);
    return restsOf(root, join(root, "tools/ai/parts.ts"), [`--part=${part}`]).hash;
  };
  assert.deepEqual(partsIn(program("1", "1")), ["first", "second"]);
  const before = of(program("1", "1"), 2);
  assert.equal(of(program("2", "1"), 2), before);
  assert.equal(of(program("2", "1", "first, second, first"), 2), before);
  assert.notEqual(of(program("2", "1"), 1), of(program("1", "1"), 1));
  assert.notEqual(of(program("1", "2"), 2), before);
});

test("a package's test file rests on the package but for the tests it doesn't name", (t) => {
  const root = checkout(t, {
    "packages/x/top/test/one.test.ts": 'import "./near.cases.ts";\n',
    "packages/x/top/test/near.cases.ts": "",
    "packages/x/top/test/two.test.ts": "",
    "packages/x/top/src/top.ts": "",
  });
  const now = () => restsOf(root, join(root, "packages/x/top/test/one.test.ts")).hash;
  const changesWith = (file: string): boolean => {
    const before = now();
    appendFileSync(join(root, "packages/x/top", file), "\n");
    return now() !== before;
  };
  assert.deepEqual(["test/one.test.ts", "test/near.cases.ts", "src/top.ts"].map(changesWith), [true, true, true]);
  assert.deepEqual(["test/two.test.ts", "README.md"].map(changesWith), [false, false]);
});
