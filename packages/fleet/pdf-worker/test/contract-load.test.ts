// What importing the contract brings with it. In a file of its own, so that nothing is loaded before it is watched.

import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
test("the contract loads none of the engine", async () => {
  const loaded: string[] = [];
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const found = next(specifier, context);
      loaded.push(found.url);
      return found;
    },
  });
  try {
    await import("../contract.ts");
  } finally {
    hooks.deregister();
  }
  // The table of limits, which its configuration quotes, is the one other package it brings.
  const from = (url: string): string =>
    url.replace(/^.*\/pdf-worker\//, "").replace(/^.*\/(found\/runtime-limits)\/.*$/, "$1");
  const files = [...new Set(loaded.map(from))].sort();
  assert.deepEqual(files, [
    "contract.ts",
    "found/runtime-limits",
    "src/client.ts",
    "src/configuration.ts",
    "src/routes.ts",
  ]);
});
