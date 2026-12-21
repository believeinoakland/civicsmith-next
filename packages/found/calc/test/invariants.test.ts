// The package's invariants: no code generated from strings and no module loaded while it runs; no clock, randomness or
// network read. The battery runs in a child process where each of those is disallowed or throws, and its answers
// must equal an ordinary run's.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import * as c from "../contract.ts";
import { battery } from "./fixtures/battery.ts";
import { evaluate, hashing, methodVersion } from "./support.ts";

const locked = () =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [
        "--no-warnings",
        "--disallow-code-generation-from-strings",
        fileURLToPath(new URL("./fixtures/locked.ts", import.meta.url)),
      ],
      { encoding: "utf8" },
    ),
  );
const ordinary = () => JSON.parse(JSON.stringify(battery(c, hashing)));

// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
test("no eval, no Function, no dynamic import: every item answers with code generation disallowed and no module loaded after start-up; a recipe is data only", () => {
  const { answers, late, evalBlocked } = locked();
  assert.equal(evalBlocked, true, "the child really disallows code generation");
  assert.deepEqual(late, [], "no module was imported while the items ran");
  assert.deepEqual(answers, ordinary());
  assert.equal(answers.check.ok, false);
  const code = {
    method: methodVersion,
    inputs: [{ name: "t", kind: "table" }],
    steps: [
      { op: "select", as: "s", from: "t", where: [{ field: "a", test: "eq", value: "x" }], expr: "process.exit(1)" },
    ],
    output: "s",
  };
  assert.equal(evaluate(code, { t: { fields: [], rows: [] } }).code, "recipe_invalid");
});

// canon:2gfktb — The same recipe over the same inputs gives the same result
test("pure: no clock, no randomness and no network are read (they throw in the locked run), and the answers are the same; exact decimals throughout", () => {
  const { answers } = locked();
  assert.deepEqual(
    answers.arith.slice(0, 4).map((f: any) => f.value),
    ["0.3", "2", "2.25", "0.66667"],
  );
  assert.equal(answers.decimals, "0.3");
  assert.deepEqual(answers.z.result, { value: "0.90", sign: "-", precision: "exact" });
  assert.equal(answers.c.result.value, "2");
  assert.deepEqual(answers, ordinary());
});
