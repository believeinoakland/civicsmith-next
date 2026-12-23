// What a case that fails says, of a suite run in a program of its own.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("a case that fails says what went wrong and at which line of the cases", () => {
  const suite = fileURLToPath(new URL("./failing-suite.ts", import.meta.url));
  const { NODE_TEST_CONTEXT: _, ...env } = process.env;
  const args = ["--no-warnings", "--test-reporter=spec", suite];
  const { status, stdout } = spawnSync(process.execPath, args, { env, encoding: "utf8" });
  assert.equal(status, 1);
  const [, answer = "", rejection = ""] = stdout.slice(stdout.indexOf("failing tests:")).split("✖ a ");
  assert.match(answer, /^wrong answer[^]*\+ \{ a: 1 \}[^]*at \S*test\/workers\/failing\.cases\.ts:7:12\n/);
  assert.match(rejection, /^promise that rejects[^]*TypeError: gone/);
});
