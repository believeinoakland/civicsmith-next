import assert from "node:assert/strict";
import { test } from "node:test";
import type { Producer } from "@civicsmith/found-formats-pdf";
import { type Chain, derivationCap, readChain, type Step } from "@civicsmith/found-text-chain";
import type { ReadPart } from "../contract.ts";
import { composeChain } from "../src/rules/chain.ts";

const layer = (tier: 1 | 2 | null, pages: readonly number[], producer: Producer | null = null): ReadPart => ({
  by: "layer",
  tier,
  container: "pdf",
  producer,
  pages,
});
const ocr = (pages: readonly number[], more: object = {}): ReadPart => ({
  by: "ocr",
  engine: "tess",
  version: "5.3",
  cap: "C",
  measuredBy: "m-1",
  calibration: null,
  pages,
  ...more,
});
const model = (pages: readonly number[], version: string | null = "3"): ReadPart => ({
  by: "model",
  model: "vision",
  version,
  pages,
});
const held = (chain: Chain, pages: readonly number[]): ReadPart => ({ by: "held", chain, pages });
const conversion: Step = { step: "convert", engine: "host-export", format: "odt" };

function chain(parts: readonly ReadPart[], before: Step | null = null): Chain {
  const composed = composeChain(parts, before);
  assert.ok(composed.ok && composed.chain !== null, JSON.stringify(composed));
  return composed.chain;
}
/** Each step's kind, with its tier or its engine, and the pages and part it is stamped with. */
const steps = (of: Chain): readonly unknown[] =>
  of.map((step) => {
    const extent = step.extent as { readonly pages: readonly number[]; readonly part?: number } | undefined;
    const what = step.step === "layer" ? `layer ${step.tier}` : [step.step, step.engine].filter(Boolean).join(" ");
    return extent === undefined ? what : [what, extent.pages, ...(extent.part === undefined ? [] : [extent.part])];
  });

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
test("a document read by both tiers and an engine has a chain in parts, each over its own pages", () => {
  const made = chain([layer(1, [2]), layer(2, [0]), ocr([1])]);
  assert.deepEqual(steps(made), [
    ["layer 1", [2]],
    ["layer 2", [0]],
    ["pixels", [1]],
    ["ocr tess", [1]],
  ]);
  assert.deepEqual(derivationCap(made), { letter: null, undetermined: "unmeasured_part" });
  assert.deepEqual(derivationCap(made, { kind: "pdf-page", ref: "page 2", page: 1 }), { letter: "C" });
});

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
test("a document read one way has a chain that names no pages, and a part of no page is left out", () => {
  assert.deepEqual(steps(chain([layer(1, []), ocr([0, 1])])), ["pixels", "ocr tess"]);
  assert.deepEqual(steps(chain([ocr([0]), ocr([1])])), ["pixels", "ocr tess"], "one engine, page after page");
  assert.deepEqual(
    steps(chain([ocr([0]), ocr([1], { calibration: "cal-2" })])).length,
    4,
    "another calibration is another part",
  );
});

// canon:33jd38 — A document that never reached a text surface carries no chain
test("a document with no text has no chain, a conversion notwithstanding, and one without pages has its layer", () => {
  assert.deepEqual(composeChain([], conversion), { ok: true, chain: null });
  assert.deepEqual(composeChain([ocr([])], null), { ok: true, chain: null });
  assert.deepEqual(composeChain([layer(1, []), layer(2, [])], null), { ok: true, chain: null });
  assert.deepEqual(steps(chain([layer(null, [])])), ["layer null"]);
});

test("a page number kept beside its transcription is in both parts, and its two producers are told apart", () => {
  assert.deepEqual(steps(chain([layer(1, [0, 1]), ocr([1, 2])])), [
    ["layer 1", [0, 1], 0],
    ["pixels", [1, 2], 1],
    ["ocr tess", [1, 2], 1],
  ]);
});

// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
test("a layer whose maker names an OCR product adds that engine's step, unmeasured; any other maker adds none", () => {
  const maker = (determination: "ocr" | "undetermined"): Producer => ({
    producer: "ABBYY FineReader 11",
    creator: null,
    determination,
    ocr: determination === "ocr" ? { engine: "ABBYY FineReader 11", field: "producer", marker: "abbyy" } : null,
    why: null,
  });
  const made = chain([layer(1, [0], maker("ocr"))]);
  assert.deepEqual(steps(made), ["layer 1", "ocr ABBYY FineReader 11"]);
  assert.deepEqual(made[1], {
    step: "ocr",
    engine: "ABBYY FineReader 11",
    version: "unstated",
    cap: null,
    field: "producer",
    marker: "abbyy",
  });
  assert.equal(derivationCap(made).letter, null);
  assert.deepEqual(steps(chain([layer(1, [0], maker("undetermined"))])), ["layer 1"]);
});

// canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("a model's reading is its pixels and then the model, with no letter; one naming no version is refused", () => {
  const made = chain([model([0])]);
  assert.deepEqual(steps(made), ["pixels", "ai_transcription vision"]);
  assert.equal(derivationCap(made).letter, null);
  const refused = composeChain([layer(1, [0]), model([1], null)], null);
  assert.deepEqual(refused, { ok: false, why: { ok: false, code: "step_unnamed", index: 1, field: "version" } });
});

// canon:8yraw6 — Calibration
test("a picture's steps rest on the engine's calibration where it has one, and on its own statement", () => {
  const made = chain([ocr([0], { cap: "B", calibration: "cal-1", measuredBy: "probe" })]);
  for (const step of made) assert.deepEqual([step.cap, step.calibration, step.measuredBy], ["B", "cal-1", "probe"]);
  assert.deepEqual(derivationCap(made), { letter: "B" });
});

// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
test("a conversion stands before every part, and refuses what is no conversion or is weaker than a part", () => {
  const made = chain([layer(1, [0]), ocr([1])], conversion);
  assert.deepEqual(steps(made), ["convert host-export", ["layer 1", [0]], ["pixels", [1]], ["ocr tess", [1]]]);
  assert.equal(derivationCap(made).letter, null);
  const misplaced = composeChain([ocr([0])], { step: "pixels" });
  assert.deepEqual(misplaced, { ok: false, why: { ok: false, code: "step_misplaced", index: 0 } });
  const stronger = composeChain([ocr([0], { cap: "A" })], { ...conversion, cap: "C", calibration: "cal-h" });
  assert.deepEqual(stronger, { ok: false, why: { ok: false, code: "chain_strengthens", claimed: "A", have: "C" } });
});

// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
test("pages kept from an earlier reading stand under the steps that read them, beside those read now", () => {
  const earlier = chain([layer(1, [4]), ocr([0, 2]), model([1])]);
  const made = chain([layer(1, [4]), held(earlier, [0, 1, 2]), ocr([3])]);
  assert.deepEqual(steps(made), [
    ["layer 1", [4]],
    ["pixels", [0, 2, 3]],
    ["ocr tess", [0, 2, 3]],
    ["pixels", [1]],
    ["ai_transcription vision", [1]],
  ]);
  // Another build of the engine reads the rest: its pages are another part.
  assert.deepEqual(steps(chain([held(earlier, [0, 1]), ocr([2], { version: "6" })])), [
    ["pixels", [0]],
    ["ocr tess", [0]],
    ["pixels", [1]],
    ["ai_transcription vision", [1]],
    ["pixels", [2]],
    ["ocr tess", [2]],
  ]);
  assert.deepEqual(steps(chain([held(earlier, [0, 2])])), ["pixels", "ocr tess"], "one part left names no pages");
});

// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
test("a held chain keeps its shared pages, its conversion at the head and the steps over all its parts", () => {
  const folio = chain([layer(1, [0, 1]), ocr([1, 2])], conversion);
  assert.deepEqual(steps(chain([held(folio, [0, 1, 2])], conversion)), steps(folio));
  assert.deepEqual(
    steps(chain([held(folio, [0, 1, 2])])),
    steps(folio),
    "the held conversion stands where none is given",
  );
  const pages = (list: readonly number[]) => ({ kind: "pages", pages: list });
  const read = readChain([
    { step: "layer", tier: 1, extent: pages([0]) },
    { step: "pixels", extent: pages([1]) },
    { step: "ai", engine: "clean", version: "1" },
    { step: "attested", member: "m1", at: "2026-01-01" },
  ]);
  assert.ok(read.ok);
  assert.deepEqual(steps(chain([held(read.chain, [0, 1])])), [
    ["layer 1", [0]],
    ["ai clean", [0]],
    ["pixels", [1]],
    ["ai clean", [1]],
    "attested",
  ]);
});

// canon:nbsz1g — A step whose pages cannot be read off makes the cap undetermined
test("a held step whose pages cannot be read off keeps the cap undetermined", () => {
  const read = readChain([{ step: "pixels", cap: "C", extent: { kind: "pages", pages: "all" } }]);
  assert.ok(read.ok);
  const made = chain([held(read.chain, [0]), ocr([1])]);
  assert.deepEqual(derivationCap(made), { letter: null, undetermined: "unreadable_pages" });
});
