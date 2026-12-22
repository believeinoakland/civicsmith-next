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
  const files = loaded.map((url) => url.replace(/^.*\/pdf-worker\//, "")).sort();
  assert.deepEqual(files, ["contract.ts", "src/client.ts", "src/routes.ts"]);
});
