import assert from "node:assert/strict";
import { test } from "node:test";
import type { Extent } from "@civicsmith/found-passages";
import {
  type Chain,
  convertedChain,
  derivationCap,
  layerChain,
  mergedChain,
  type Step,
  stepCovers,
} from "../contract.ts";
import { chain, kinds, L, letters, O, ok, P, page, pages, weakest, whole } from "./support.ts";

const letter = (l: string) => ({ letter: l });
const undetermined = (why: string, step?: string) =>
  step === undefined ? { letter: null, undetermined: why } : { letter: null, undetermined: why, step };

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
test("over the whole document the cap is the weakest letter of its derivation steps, none where there are none", () => {
  for (const a of letters)
    for (const b of letters) {
      assert.deepEqual(derivationCap(chain(O(a), { ...ok.ai, cap: b })), letter(weakest(a, b)));
      assert.deepEqual(
        derivationCap(chain(L(a), O(a), P(b), { ...ok.ai, cap: b }, ok.attested)),
        letter(weakest(a, b)),
      );
    }
  assert.deepEqual(derivationCap(chain(ok.attested)), undetermined("none_measured"));
  assert.deepEqual(derivationCap(chain(O("B")), whole), letter("B"));
});

// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
// canon:8g2e71 — A step's fidelity is measured only where it informs a material decision, and each calibration names that decision
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("a derivation step with no letter makes the cap undetermined, whatever the steps around it measured", () => {
  for (const k of kinds.filter((x) => x !== "attested" && x !== "convert"))
    for (const a of letters) {
      const unmeasured = undetermined("unmeasured_step", k);
      assert.deepEqual(derivationCap(chain(O(a), ok[k])), unmeasured, `${a} then ${k}`);
      assert.deepEqual(derivationCap(chain(O(a), ok[k]), page(0)), unmeasured, `${a} then ${k}, a page`);
      if (k !== "ai") assert.deepEqual(derivationCap(chain(ok[k], O(a))), unmeasured, `${k} then ${a}`);
    }
  assert.deepEqual(derivationCap(chain(O("C"), ok.ai)), undetermined("unmeasured_step", "ai"));
  assert.deepEqual(derivationCap(chain(L(null), O("C"))), undetermined("unmeasured_step", "layer"));
  assert.deepEqual(derivationCap(chain(L(null))), undetermined("unmeasured_step", "layer"));
  assert.deepEqual(derivationCap(chain(ok.pixels, O("B"))), undetermined("unmeasured_step", "pixels"));
});

// canon:wmpx5f — A one-figure summary of a mixed document takes its weakest page, and is only a floor
test("asked about one page, only the steps covering it bound the answer", () => {
  const c = chain(L("B", { extent: pages([0, 1]) }), O("C", { extent: pages([2]) }), { ...ok.ai, cap: "B" });
  assert.deepEqual(derivationCap(c, page(0)), letter("B"));
  assert.deepEqual(derivationCap(c, page(2)), letter("C"));
  assert.deepEqual(derivationCap(c, page(9)), letter("B"));
  assert.deepEqual(derivationCap(c), letter("C"));
  const scoped = chain(L("B", { extent: pages([0]) }), O(null, { extent: pages([1]) }));
  assert.deepEqual(derivationCap(scoped, page(0)), letter("B"));
  assert.deepEqual(derivationCap(scoped, page(1)), undetermined("unmeasured_step", "ocr"));
  assert.deepEqual(derivationCap(scoped, page(5)), undetermined("not_covered"));
});

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:wmpx5f — A one-figure summary of a mixed document takes its weakest page, and is only a floor
test("an extent's page is a PDF page's or a painted image's; any other extent is asked of the whole document", () => {
  const c = chain(L("A", { extent: pages([0]) }), O("C", { extent: pages([1]) }));
  const at = (e: object) => derivationCap(c, { ref: "r", ...e } as Extent);
  assert.deepEqual(at({ kind: "pdf-page", page: 0, rect: [0, 0, 1, 1] }), letter("A"));
  assert.deepEqual(at({ kind: "image", page: 0 }), letter("A"));
  assert.deepEqual(at({ kind: "image", part: "ab12" }), letter("C"));
  assert.deepEqual(at({ kind: "doc-para", para: 0 }), letter("C"));
  assert.deepEqual(at({ kind: "document" }), letter("C"));
});

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:xzdsjw — A mixed document's cap is undetermined unless every part is measured
test("a mixed document's cap is the weakest over its parts, undetermined while any part has no letter", () => {
  assert.deepEqual(derivationCap(chain(L("B", { extent: pages([0]) }), O("C", { extent: pages([1]) }))), letter("C"));
  assert.deepEqual(
    derivationCap(
      chain(L(null, { extent: pages([0]) }), { ...ok.pixels, extent: pages([1]) }, O("C", { extent: pages([1]) })),
    ),
    undetermined("unmeasured_part"),
  );
  assert.deepEqual(
    derivationCap(
      chain(L("A", { extent: pages([0]) }), P("C", { extent: pages([1]) }), O("C", { extent: pages([1]) })),
    ),
    letter("C"),
  );
  // Two parts over the same pages are still two: the layer part's missing letter is never the OCR part's.
  const shared = mergedChain([
    { chain: chain(L(null)), pages: [0, 1] },
    { chain: chain(ok.pixels, O("C")), pages: [0, 1] },
  ]) as Chain;
  assert.deepEqual(derivationCap(shared), undetermined("unmeasured_part"));
  assert.deepEqual(derivationCap(shared, page(1)), undetermined("unmeasured_step", "layer"));
  const measured = mergedChain([
    { chain: chain(L("B")), pages: [0, 1] },
    { chain: chain(P("C"), O("C")), pages: [0, 1] },
  ]) as Chain;
  assert.deepEqual(derivationCap(measured), letter("C"));
});

// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
test("an unmeasured conversion or a member's typing makes the cap over what it covers undetermined", () => {
  assert.deepEqual(derivationCap(chain(ok.convert, O("C"))), undetermined("unmeasured_step", "convert"));
  assert.deepEqual(derivationCap(chain(ok.convert, O("C")), page(3)), undetermined("unmeasured_step", "convert"));
  const scoped = chain({ ...ok.convert, extent: pages([0]) }, O("C", { extent: pages([1]) }));
  assert.deepEqual(derivationCap(scoped, page(0)), undetermined("unmeasured_step", "convert"));
  assert.deepEqual(derivationCap(scoped, page(1)), letter("C"));
  assert.deepEqual(derivationCap(scoped), undetermined("unmeasured_part"));
  assert.deepEqual(derivationCap(chain(O("C"), ok.typed)), undetermined("unmeasured_step", "typed"));
  assert.deepEqual(derivationCap(chain({ ...ok.convert, cap: "B", calibration: "cal" }, O("C"))), letter("C"));
});

// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
test("a host's conversion ahead of a text layer leaves the cap undetermined whatever the layer measured", () => {
  const convert = {
    step: "convert",
    engine: "google-export",
    format: "odt",
    cap: null,
    calibration: null,
    measuredBy: "unmeasured",
  } as Step;
  for (const layerCap of [null, ...letters]) {
    const layer = layerChain({ tier: 1, container: "odt", cap: layerCap, calibration: layerCap ? "CAL-1" : null });
    assert.ok(layer.ok);
    const c = convertedChain(convert, layer.chain);
    assert.ok(c.ok);
    assert.deepEqual(
      c.chain.map((s) => s.step),
      ["convert", "layer"],
    );
    assert.deepEqual(derivationCap(c.chain), undetermined("unmeasured_step", "convert"));
    assert.deepEqual(derivationCap(c.chain, page(0)), undetermined("unmeasured_step", "convert"));
    // The control: the layer alone reads its own letter.
    assert.deepEqual(
      derivationCap(layer.chain),
      layerCap ? letter(layerCap) : undetermined("unmeasured_step", "layer"),
    );
  }
  const calibrated = convertedChain({ ...convert, cap: "B", calibration: "CAL-7" }, chain(L("C")));
  assert.ok(calibrated.ok);
  assert.deepEqual(derivationCap(calibrated.chain), letter("C"));
});

// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
test("a step whose pages cannot be read off makes the cap undetermined for every page and the whole document", () => {
  for (const bad of [
    pages([]),
    { kind: "pages", pages: [-1] },
    { kind: "range" },
    "0-1",
    { kind: "pages", pages: [0], part: -1 },
    { kind: "pages", pages: [1.5] },
    3,
  ]) {
    const c = chain(O("C"), { ...ok.ai, cap: "C", extent: bad });
    assert.deepEqual(derivationCap(c), undetermined("unreadable_pages"));
    for (const n of [0, 1, 7]) assert.deepEqual(derivationCap(c, page(n)), undetermined("unreadable_pages"));
  }
});

// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
test("a step covers every page unscoped, its own pages when scoped, and neither nor none when unreadable", () => {
  for (const n of [0, 5]) assert.equal(stepCovers({ step: "ocr" }, n), true);
  assert.equal(stepCovers({ step: "ocr", extent: null }, 0), true);
  const scoped = { step: "ocr", extent: { kind: "pages", pages: [1, 3] } } as const;
  for (const [n, want] of [
    [1, true],
    [3, true],
    [0, false],
    [2, false],
    [-1, false],
  ] as const)
    assert.equal(stepCovers(scoped, n), want, String(n));
  assert.equal(stepCovers({ step: "ocr", extent: { kind: "pages", pages: [0], part: 1 } }, 0), true);
  for (const bad of [
    { kind: "pages", pages: [] },
    { kind: "pages", pages: [-1] },
    { kind: "pages", pages: [0.5] },
    { kind: "range", pages: [0] },
    { kind: "pages", pages: [0], part: -1 },
    { kind: "pages", pages: [0], part: "0" },
    "all",
    [0],
    0,
    { kind: "pages" },
  ])
    for (const n of [0, 1]) assert.equal(stepCovers({ step: "ocr", extent: bad }, n), null, JSON.stringify(bad));
});
