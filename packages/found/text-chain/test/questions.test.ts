import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Chain,
  calibrationsOf,
  chainKindFor,
  isTranscribed,
  mergedChain,
  stepKinds,
  terminalStep,
  tiersEvidenced,
} from "../contract.ts";
import { chain, kinds, L, O, ok, page, pages, whole } from "./support.ts";

// canon:8yraw6 — Calibration
test("the calibrations a chain rests on are named once each, in the order first named, of any kind of step", () => {
  const c = chain(
    { ...L(null), calibration: "b" },
    { ...O("C"), calibration: "a" },
    { ...ok.ai, calibration: "b" },
    { ...ok.attested, calibration: "c" },
    ok.pixels,
  );
  assert.deepEqual(calibrationsOf(c), ["b", "a", "c"]);
  assert.deepEqual(calibrationsOf(chain(ok.layer)), []);
});

// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("a chain is a transcription exactly when a step derived the text, a text layer included", () => {
  for (const k of kinds.filter((x) => x !== "ai"))
    assert.equal(isTranscribed(chain(ok[k])), stepKinds[k].role === "derivation", k);
  assert.equal(isTranscribed(chain(ok.attested, ok.attested)), false);
  assert.equal(isTranscribed(chain(ok.attested, ok.layer)), true);
  // An AI's rewrite is never alone: it follows the derivation that made the text it cleaned.
  assert.equal(isTranscribed(chain(ok.layer, ok.ai)), true);
});

test("the last step is the last entry's kind, never mixed", () => {
  for (const k of kinds.filter((x) => x !== "convert")) assert.equal(terminalStep(chain(ok.layer, ok[k])), k);
  assert.equal(terminalStep(chain(ok.convert)), "convert");
  const shared = mergedChain([
    { chain: chain(L(null)), pages: [0] },
    { chain: chain(ok.pixels, O("C")), pages: [0] },
  ]) as Chain;
  assert.equal(terminalStep(shared), "ocr");
});

// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
test("rungs group by the kind's rung or the layer's own, list their steps and the union of what they cover", () => {
  const c = chain(
    { step: "layer", tier: 1, extent: pages([0, 2]) },
    { step: "pixels", extent: pages([1]) },
    O("C", { extent: pages([3]) }),
    { step: "layer", tier: 1, extent: pages([4]) },
    { step: "layer" },
    { step: "layer", tier: 2 },
  );
  assert.deepEqual(tiersEvidenced(c), [
    { tier: 1, steps: ["layer", "layer"], covers: [0, 2, 4] },
    { tier: 3, steps: ["pixels", "ocr"], covers: [1, 3] },
    { tier: null, steps: ["layer"], covers: "all" },
    { tier: 2, steps: ["layer"], covers: "all" },
  ]);
  const covers = (...steps: object[]) => tiersEvidenced(chain(...steps))[0]?.covers;
  assert.equal(covers({ step: "layer", tier: 1, extent: pages([0]) }, { step: "layer", tier: 1 }), "all");
  assert.equal(
    covers({ step: "layer", tier: 1, extent: pages([0]) }, { step: "layer", tier: 1, extent: pages([]) }),
    "unreadable",
  );
  assert.equal(covers({ step: "layer", tier: 1, extent: pages([]) }, { step: "layer", tier: 1 }), "all");
  assert.equal(covers({ step: "layer", tier: 1 }, { step: "layer", tier: 1, extent: pages([]) }), "all");
});

test("kinds that are no rung add none, and rungs come in the order they first ran", () => {
  assert.deepEqual(tiersEvidenced(chain(ok.convert, ok.attested, ok.typed, ok.ai)), []);
  assert.deepEqual(
    tiersEvidenced(chain(O("C"), { step: "layer", tier: 2 }, { step: "layer", tier: 1 }, ok.pixels)).map((t) => t.tier),
    [3, 2, 1],
  );
});

// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
test("a page reads as its covering parts' last kind, mixed where they differ, unknown where it cannot be told", () => {
  for (const k of kinds.filter((x) => stepKinds[x].role === "derivation" && x !== "convert"))
    assert.equal(chainKindFor(chain(ok.layer, ok[k], ok.attested), page(4)), k);
  assert.equal(chainKindFor(chain(ok.convert, ok.attested), page(4)), "convert");
  const part = mergedChain([
    { chain: chain(L(null)), pages: [0, 2] },
    { chain: chain(ok.pixels, O("C")), pages: [1] },
  ]) as Chain;
  assert.equal(chainKindFor(part, page(0)), "layer");
  assert.equal(chainKindFor(part, page(2)), "layer");
  assert.equal(chainKindFor(part, page(1)), "ocr");
  assert.equal(chainKindFor(part, page(3)), null);
  for (const shared of [[0, 1], [1]]) {
    const c = mergedChain([
      { chain: chain(L(null)), pages: [0, 1] },
      { chain: chain(ok.pixels, O("C")), pages: shared },
    ]) as Chain;
    assert.equal(chainKindFor(c, page(1)), "mixed");
    assert.equal(chainKindFor(c, page(0)), shared.includes(0) ? "mixed" : "layer");
  }
  const same = mergedChain([
    { chain: chain(L(null)), pages: [0] },
    { chain: chain(L(null)), pages: [0] },
  ]) as Chain;
  assert.equal(chainKindFor(same, page(0)), "layer");
  // An unscoped step after the parts answers alone; one before them is history.
  assert.equal(chainKindFor(chain(...part, ok.ai), page(1)), "ai");
  assert.equal(chainKindFor(chain(ok.convert, ...part), page(0)), "layer");
  assert.equal(chainKindFor(chain(ok.convert, ...part), page(7)), "convert");
  assert.equal(chainKindFor(chain(...part, ok.attested), page(1)), "ocr");
  assert.equal(chainKindFor(chain(ok.attested), page(0)), null);
  assert.equal(chainKindFor(chain(...part, { ...ok.ai, extent: pages([]) }), page(0)), null);
  assert.equal(chainKindFor(chain(ok.layer, { ...ok.ai, extent: pages([]) }, ...part), page(0)), null);
  assert.equal(chainKindFor(part, whole), null);
  assert.equal(chainKindFor(part, { kind: "sheet-cell", ref: "A1", sheet: "S", cell: "A1" }), null);
});
