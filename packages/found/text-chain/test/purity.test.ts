import assert from "node:assert/strict";
import { test } from "node:test";
import {
  anchorOf,
  appendStep,
  applyConfidenceFloor,
  type Chain,
  canonicalChain,
  confidenceOf,
  convertedChain,
  derivationCap,
  layerChain,
  readChain,
  type Step,
} from "../contract.ts";
import { page } from "./support.ts";

const JUNK: unknown[] = [
  undefined,
  null,
  0,
  -1,
  1.5,
  Number.NaN,
  "",
  "x",
  "ocr",
  true,
  [],
  [null],
  [{}],
  {},
  { page: -1 },
  { kind: "pages", pages: [] },
  { step: "ocr" },
  [{ step: "layer", extent: "x", cap: "D" }],
  Symbol.for("s"),
  () => 1,
  Object.create(null),
  [
    {
      step: "layer",
      get cap(): never {
        throw new Error("hostile");
      },
    },
  ],
  new Proxy([], {
    get: () => {
      throw new Error("hostile");
    },
  }),
];

test("the readers of values from outside never throw, and answer the same twice", () => {
  for (const value of JUNK)
    for (const reader of [readChain, confidenceOf, anchorOf] as ((v: unknown) => unknown)[]) {
      const one = reader(value);
      assert.deepEqual(reader(value), one);
      assert.equal((one as { ok: boolean }).ok, false, `${reader.name} ${typeof value}`);
    }
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("the builders never throw on a step from outside, and refuse it with a code", () => {
  const base = layerChain({});
  assert.ok(base.ok);
  for (const value of JUNK) {
    const appended = appendStep(base.chain, value as Step);
    assert.equal(appended.ok, false, typeof value);
    assert.equal(typeof (appended as { code: unknown }).code, "string");
    const converted = convertedChain(value as Step, base.chain);
    assert.equal(converted.ok, false, typeof value);
    assert.equal(typeof (converted as { code: unknown }).code, "string");
  }
  for (const value of JUNK) {
    const floored = applyConfidenceFloor([value as never], 0.5);
    assert.ok(floored.ok);
    assert.equal(floored.undetermined, 1);
  }
});

/** A fixed-seed generator, so every run draws the same sequence. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("a chain built step by step reads back from its stored form as the same chain with the same cap", () => {
  const rnd = seeded(106);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)] as T;
  const caps = [null, null, "A", "B", "C"];
  const extents = [
    undefined,
    undefined,
    { kind: "pages", pages: [0] },
    { kind: "pages", pages: [1], part: 1 },
    { kind: "nope" },
  ];
  const makers: (() => object)[] = [
    () => ({ step: "layer", cap: pick(caps) }),
    () => ({ step: "pixels" }),
    () => ({ step: "ocr", engine: "e", version: "1", cap: pick(caps) }),
    () => ({ step: "ai", engine: "m", version: "1", cap: pick(caps) }),
    () => ({ step: "attested", member: "m", at: "t" }),
    () => ({ step: "typed", member: "m" }),
    () => ({
      step: "convert",
      engine: "h",
      format: "odt",
      ...(rnd() < 0.5 ? { cap: pick(caps), calibration: "CAL-1" } : {}),
    }),
    () => ({ step: "ai_transcription", engine: "v", version: "2" }),
  ];
  const first = layerChain({ cap: "C" });
  assert.ok(first.ok);
  const pool: Chain[] = [first.chain];
  let appended = 0;
  let refused = 0;
  for (let i = 0; i < 1500; i++) {
    const base = pick(pool);
    const extent = pick(extents);
    const step = { ...pick(makers)(), ...(extent ? { extent } : {}) } as Step;
    const got = appendStep(base, step);
    if (!got.ok) {
      assert.ok(got.code === "chain_strengthens" || got.code === "step_misplaced", got.code);
      refused++;
      continue;
    }
    appended++;
    const again = readChain(JSON.parse(canonicalChain(got.chain)));
    assert.ok(again.ok);
    assert.deepEqual(again.chain, got.chain);
    assert.deepEqual(derivationCap(again.chain), derivationCap(got.chain));
    assert.deepEqual(derivationCap(again.chain, page(1)), derivationCap(got.chain, page(1)));
    pool.push(got.chain);
  }
  assert.ok(appended > 300 && refused > 0, `${appended} appended, ${refused} refused`);
});
