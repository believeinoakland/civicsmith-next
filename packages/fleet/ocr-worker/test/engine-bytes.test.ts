// The engine's core and language data are the bytes its fidelity was measured on, and the Worker refuses others.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { tesseract } from "../src/engine.ts";
import { ENGINE } from "../src/identity.ts";
import { sha256 } from "./support.ts";

const asset = (name: string) => new Uint8Array(readFileSync(new URL(`../src/assets/${name}`, import.meta.url)));
const core = asset("tesseract-core.wasm");
const model = asset("eng.traineddata");

test("the files are the ones named by digest", () => {
  assert.equal(sha256(core), ENGINE.coreSha256);
  assert.equal(sha256(model), ENGINE.modelSha256);
});

// Node has it; its types here do not say so.
const { WebAssembly: wasm } = globalThis as unknown as {
  readonly WebAssembly: { compile(bytes: Uint8Array): Promise<Parameters<typeof tesseract>[0]> };
};

test("an engine whose core did not arrive compiled, or whose language data differs by a byte, cannot be used", async () => {
  const compiled = await wasm.compile(core);
  assert.equal(await tesseract(compiled, model.slice().buffer).fault(), null);
  assert.equal(await tesseract(core as unknown as typeof compiled, model.slice().buffer).fault(), "core-not-compiled");
  const other = model.slice();
  other[1000]! ^= 1;
  assert.equal(await tesseract(compiled, other.buffer).fault(), "model-not-measured");
});
