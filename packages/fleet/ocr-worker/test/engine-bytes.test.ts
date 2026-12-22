// The engine's core and language data are the bytes its fidelity was measured on, and the Worker refuses others; and what
// the real engine does over one page: one instance, no word to the log, and the error that ended it.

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
  readonly WebAssembly: {
    compile(bytes: Uint8Array): Promise<Parameters<typeof tesseract>[0]>;
    Instance: new (...given: unknown[]) => { readonly exports: object };
  };
};

test("an engine whose core did not arrive compiled, or whose language data differs by a byte, cannot be used", async () => {
  const compiled = await wasm.compile(core);
  assert.equal(await tesseract(compiled, model.slice().buffer).fault(), null);
  assert.equal(await tesseract(core as unknown as typeof compiled, model.slice().buffer).fault(), "core-not-compiled");
  const other = model.slice();
  other[1000]! ^= 1;
  assert.equal(await tesseract(compiled, other.buffer).fault(), "model-not-measured");
});

const blank = (width: number, height: number) => ({
  rgba: new Uint8Array(width * height * 4).fill(255),
  width,
  height,
});

test("a session reads every frame in one instance of the engine, and nothing it says is logged", async (t) => {
  let instances = 0;
  const Instance = wasm.Instance;
  t.mock.property(
    wasm,
    "Instance",
    class extends Instance {
      constructor(...given: unknown[]) {
        super(...given);
        instances++;
      }
    },
  );
  const logged = (["log", "warn", "error"] as const).map((name) => t.mock.method(console, name, () => {}));
  const session = tesseract(await wasm.compile(core), model.slice().buffer).open();
  assert.equal(instances, 0, "a page with nothing to read starts no engine");
  // Of the first the engine says that it guesses the resolution, of the second that it is too long.
  for (const frame of [blank(300, 200), blank(32_768, 4), blank(200, 300)])
    assert.deepEqual((await session.read(frame)).words, []);
  session.close();
  assert.equal(instances, 1);
  assert.deepEqual(
    logged.map((method) => method.mock.callCount()),
    [0, 0, 0],
  );
});

test("an engine that fails gives its own error, even when it cannot be cleaned up", async (t) => {
  const compiled = await wasm.compile(core);
  // The engine's own declarations are not found by this package's module resolution.
  const { createOCREngine }: { createOCREngine(options: object): Promise<object> } = await import(
    "tesseract-wasm" as string
  );
  const made = await createOCREngine({
    instantiateWasm(imports: object, receive: (instance: object) => void) {
      const instance = new wasm.Instance(compiled, imports);
      receive(instance);
      return instance.exports;
    },
    locateFile: (path: string) => path,
  });
  const destroyed = t.mock.method(Object.getPrototypeOf(made) as { destroy(): void }, "destroy", () => {
    throw new Error("cannot be cleaned up");
  });
  const session = tesseract(compiled, model.slice().buffer).open();
  await assert.rejects(session.read({ ...blank(50, 50), height: 51 }), /data length/);
  assert.equal(destroyed.mock.callCount(), 1);
});
