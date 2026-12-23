import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { type AskCanon, notYet } from "../src/walk.ts";
import { checkout, write } from "./support.ts";

// canon:axb1ex — `e2e/journeys`: the end-to-end walks
// canon:z0v3vz — Each package is tested alone; one end-to-end package proves only the wiring
test("the walk is due once every package is built and merged and every notice settled, and each that isn't so is named", (t) => {
  const root = checkout(t, {
    "packages/x/walk/package.json": '{"name":"@civicsmith/walk"}',
    "packages/x/walk/contract.ts": "export {};\n",
  });
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("branch", "-M", "main");
  git("remote", "add", "origin", root);
  const canon =
    (packages: readonly string[], notices: number): AskCanon =>
    (command, group) => {
      if (command === "notices") return notices === 0 ? [] : [{ title: "`x/low`: it", notices }];
      if (group === "inner") return packages.map((name) => ({ key: "k", kind: "package", title: `\`${name}\`: it` }));
      return [{ key: "inner", kind: "group", title: "Packages" }];
    };
  const due = canon(["x/low", "x/top"], 0);
  assert.deepEqual(notYet(root, due), []);
  assert.deepEqual(notYet(root, canon(["x/low", "x/new"], 3)), [
    "not begun, in the canon alone, 1: x/new",
    "not settled: 3 open notices on 1 packages",
  ]);
  const silent = () => {
    throw new Error("no answer");
  };
  assert.equal(notYet(root, silent).length, 2, "what can't be told doesn't hold");
  write(root, "packages/x/new/package.json", '{"name":"@civicsmith/new"}');
  write(root, "packages/x/new/contract.ts", "export declare const a: number;\n");
  assert.deepEqual(notYet(root, due), [
    "not built, a contract with no code behind it or behind part of it, 1: x/new",
    "not merged: this checkout isn't main as it stands",
  ]);
});
