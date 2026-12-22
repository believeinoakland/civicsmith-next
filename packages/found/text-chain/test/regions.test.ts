import assert from "node:assert/strict";
import { test } from "node:test";
import { anchorOf, applyConfidenceFloor, confidenceOf, type Region } from "../contract.ts";

const anchor = (page: number = 0, rect: readonly number[] = [0, 0, 100, 100]) => ({
  kind: "pdf-page",
  ref: "p",
  page,
  rect,
});

// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
test("the stated none, or a basis of none, is a confidence", () => {
  assert.deepEqual(confidenceOf("none"), { ok: true, confidence: "none" });
  assert.deepEqual(confidenceOf({ basis: "none" }), { ok: true, confidence: { basis: "none" } });
  assert.deepEqual(confidenceOf({ basis: "none", value: 7 }), { ok: true, confidence: { basis: "none" } });
});

// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
test("anything that is neither the stated none nor an object is refused for its shape; absent is not none", () => {
  for (const c of [undefined, null, "None", "", 0.9, 1, true, "engine", [0.5]])
    assert.deepEqual(confidenceOf(c), { ok: false, code: "confidence_shape" }, String(c));
});

// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
test("a basis other than the engine's own decode is refused as pseudo-confidence, whatever its value", () => {
  for (const basis of [undefined, null, "model", "self", "ENGINE", "Engine", "", 1, "toString", "__proto__"])
    for (const value of [0, 0.5, 0.99, 1, undefined])
      assert.deepEqual(confidenceOf({ basis, value }), { ok: false, code: "confidence_pseudo" });
});

// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
test("an engine's confidence needs a number from 0 to 1", () => {
  for (const value of [undefined, null, -0.01, 1.01, "0.5", Number.NaN, Number.POSITIVE_INFINITY])
    assert.deepEqual(confidenceOf({ basis: "engine", value }), { ok: false, code: "confidence_shape" });
  for (const value of [0, 0.25, 1])
    assert.deepEqual(confidenceOf({ basis: "engine", value }), { ok: true, confidence: { basis: "engine", value } });
});

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
test("a region below the floor or with a refused confidence becomes undetermined, its text gone, its anchor kept", () => {
  const src = anchor(2);
  const regions: Region[] = [
    { text: "low", confidence: { basis: "engine", value: 0.4 }, source: src, id: 1, words: ["low"] } as Region,
    { text: "pseudo", confidence: { basis: "model", value: 0.99 }, source: src, id: 2, words: ["pseudo"] } as Region,
    { text: "ok", confidence: { basis: "engine", value: 0.8 }, source: src, id: 3 } as Region,
    { text: "edge", confidence: { basis: "engine", value: 0.5 }, id: 4 } as Region,
    { text: "absent", id: 5 } as Region,
  ];
  const before = JSON.stringify(regions);
  const r = applyConfidenceFloor(regions, 0.5);
  assert.ok(r.ok);
  assert.equal(JSON.stringify(regions), before);
  const gone = (fields: object, why: object) => ({
    ...fields,
    text: null,
    confidence: "none",
    undetermined: true,
    why,
  });
  assert.deepEqual(r.regions, [
    gone({ source: src }, { code: "below_floor", value: 0.4, floor: 0.5 }),
    gone({ source: src }, { code: "confidence_pseudo" }),
    regions[2],
    regions[3],
    gone({}, { code: "confidence_shape" }),
  ]);
  assert.notEqual(r.regions[2], regions[2]);
  assert.equal(r.undetermined, 3);
  assert.deepEqual(applyConfidenceFloor([regions[0] as Region], null), {
    ok: true,
    regions: [regions[0]],
    undetermined: 0,
  });
  assert.deepEqual(applyConfidenceFloor([], 0.5), { ok: true, regions: [], undetermined: 0 });
});

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
test("a floor is a number from 0 to 1, and a region that is not an object is undetermined", () => {
  const region = { text: "t", confidence: { basis: "engine", value: 0.5 } };
  for (const floor of [Number.NaN, -0.1, 1.5, Number.POSITIVE_INFINITY, "0.5"])
    assert.deepEqual(
      applyConfidenceFloor([region], floor as number),
      { ok: false, code: "floor_invalid" },
      String(floor),
    );
  assert.deepEqual(applyConfidenceFloor([region], 0), { ok: true, regions: [region], undetermined: 0 });
  assert.deepEqual(applyConfidenceFloor([region], 1), {
    ok: true,
    regions: [
      { text: null, confidence: "none", undetermined: true, why: { code: "below_floor", value: 0.5, floor: 1 } },
    ],
    undetermined: 1,
  });
  for (const bad of [null, undefined, 3, "t", [region]])
    assert.deepEqual(applyConfidenceFloor([bad as never], 0.5), {
      ok: true,
      regions: [{ text: null, confidence: "none", undetermined: true, why: { code: "confidence_shape" } }],
      undetermined: 1,
    });
});

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
test("a stated none is never floored, having no number to compare", () => {
  assert.deepEqual(applyConfidenceFloor([{ text: "t", confidence: "none" }], 1), {
    ok: true,
    regions: [{ text: "t", confidence: "none" }],
    undetermined: 0,
  });
});

// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
test("an anchor is a PDF page by index from zero with a rectangle of four finite numbers, its space user unless stated", () => {
  assert.deepEqual(anchorOf(anchor()), {
    ok: true,
    anchor: { kind: "pdf-page", page: 0, rect: [0, 0, 100, 100], space: "user", ref: "p" },
  });
  assert.deepEqual(anchorOf({ kind: "pdf-page", page: 7, rect: [-1, 2.5, 3, 4], space: "image-px" }), {
    ok: true,
    anchor: { kind: "pdf-page", page: 7, rect: [-1, 2.5, 3, 4], space: "image-px" },
  });
  assert.equal(anchorOf({ kind: "pdf-page", page: 0, rect: [1, 1, 0, 0] }).ok, true);
});

// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
test("every other anchor is refused as missing, naming the field", () => {
  const cases: [unknown, string][] = [
    [undefined, "anchor"],
    [null, "anchor"],
    ["pdf-page", "anchor"],
    [3, "anchor"],
    [{}, "kind"],
    [{ ...anchor(), kind: "sheet-cell" }, "kind"],
    [{ ...anchor(), page: -1 }, "page"],
    [{ ...anchor(), page: 1.5 }, "page"],
    [{ ...anchor(), page: "0" }, "page"],
    [{ ...anchor(), page: undefined }, "page"],
    [{ ...anchor(), rect: undefined }, "rect"],
    [{ ...anchor(), rect: [0, 0, 1] }, "rect"],
    [{ ...anchor(), rect: [0, 0, 1, 1, 1] }, "rect"],
    [{ ...anchor(), rect: [0, 0, 1, Number.NaN] }, "rect"],
    [{ ...anchor(), rect: [0, 0, 1, Number.POSITIVE_INFINITY] }, "rect"],
    [{ ...anchor(), rect: [0, 0, 1, "1"] }, "rect"],
    [{ ...anchor(), rect: "0 0 1 1" }, "rect"],
    [{ ...anchor(), space: " " }, "space"],
    [{ ...anchor(), space: 3 }, "space"],
    [{ ...anchor(), ref: 3 }, "ref"],
  ];
  for (const [value, field] of cases)
    assert.deepEqual(anchorOf(value), { ok: false, code: "anchor_missing", field }, JSON.stringify(value));
});
