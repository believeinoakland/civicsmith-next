import assert from "node:assert/strict";
import { test } from "node:test";
import {
  appendStep,
  type Chain,
  calibrationsOf,
  chainKindFor,
  derivationCap,
  isTranscribed,
  machineReadKinds,
  mergedChain,
  readChain,
  type Step,
  stepKinds,
  tiersEvidenced,
} from "../contract.ts";
import { chain, L, letters, O, ok, P, page, pages } from "./support.ts";

const AIT = (x: object = {}) => ({ ...ok.ai_transcription, ...x });
const PIX = ok.pixels;
const unmeasured = { letter: null, undetermined: "unmeasured_step", step: "ai_transcription" };

// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("an AI's reading of a page is a derivation, a machine reading on rung 4, apart from an AI's rewrite", () => {
  assert.equal(stepKinds.ai_transcription.role, "derivation");
  assert.equal(stepKinds.ai_transcription.tier, 4);
  assert.ok(machineReadKinds.includes("ai_transcription"));
  assert.equal(isTranscribed(chain(AIT())), true);
  assert.equal(stepKinds.ai.tier, null);
});

// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("an AI's reading names the model that read the page and its version", () => {
  for (const field of ["engine", "version"])
    for (const v of [undefined, null, "", "  ", 5])
      assert.deepEqual(readChain([AIT({ [field]: v })]), { ok: false, code: "step_unnamed", index: 0, field });
});

// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
test("unmeasured, an AI's reading leaves the cap undetermined whatever else the chain measured", () => {
  assert.deepEqual(derivationCap(chain(P("C"), AIT())), unmeasured);
  assert.deepEqual(derivationCap(chain(L("B"), P("B"), AIT())), unmeasured);
  for (const c of letters) {
    const ocr = chain(P(c), O(c));
    const appended = appendStep(ocr, AIT() as Step);
    assert.ok(appended.ok, c);
    assert.deepEqual(derivationCap(appended.chain), unmeasured);
    // The controls: without the AI's reading the OCR letter stands, a member's check leaves it standing, and any
    // other derivation with no letter leaves the cap undetermined too.
    assert.deepEqual(derivationCap(ocr), { letter: c });
    assert.deepEqual(derivationCap(chain(...ocr, ok.attested)), { letter: c });
    for (const s of [{ ...ok.ai }, ok.layer, PIX, O(null)])
      assert.deepEqual(
        derivationCap(chain(...ocr, s)),
        { letter: null, undetermined: "unmeasured_step", step: s.step },
        `${c} ${JSON.stringify(s)}`,
      );
  }
});

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
test("in a mixed document only the pages the AI read are undetermined, and so is the whole document", () => {
  const doc = mergedChain([
    { chain: chain(P("C"), O("C")), pages: [0, 1] },
    { chain: chain(P("C"), AIT()), pages: [2] },
  ]) as Chain;
  assert.deepEqual(derivationCap(doc, page(2)), unmeasured);
  assert.deepEqual(derivationCap(doc), { letter: null, undetermined: "unmeasured_part" });
  assert.deepEqual(derivationCap(doc, page(0)), { letter: "C" });
  const ocrOnly = mergedChain([
    { chain: chain(P("B"), O("B")), pages: [0, 1] },
    { chain: chain(P("C"), O("C")), pages: [2] },
  ]) as Chain;
  assert.deepEqual(derivationCap(ocrOnly), { letter: "C" });
});

// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
test("an AI's reading takes a letter only with its calibration named, and then bounds like any step", () => {
  for (const cap of letters) {
    assert.deepEqual(readChain([AIT({ cap })]), { ok: false, code: "letter_uncalibrated", index: 0 });
    const measured = chain(P("A"), AIT({ cap, calibration: "CAL-AIT-1" }));
    assert.deepEqual(calibrationsOf(measured), ["CAL-AIT-1"]);
    assert.deepEqual(derivationCap(measured), { letter: cap });
  }
  assert.deepEqual(appendStep(chain(P("C"), O("C")), AIT({ cap: "B", calibration: "CAL-AIT-1" }) as Step), {
    ok: false,
    code: "chain_strengthens",
    claimed: "B",
    have: "C",
  });
});

// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
test("a member's check recorded in the chain leaves the AI's reading undetermined", () => {
  assert.deepEqual(derivationCap(chain(P("C"), AIT(), ok.attested)), unmeasured);
});

// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
test("the chain says what happened: rung 4 evidenced and the page read by the AI", () => {
  assert.deepEqual(
    tiersEvidenced(chain(PIX, AIT({ extent: pages([2]) }))).map((t) => [t.tier, t.steps, t.covers]),
    [
      [3, ["pixels"], "all"],
      [4, ["ai_transcription"], [2]],
    ],
  );
  const doc = mergedChain([
    { chain: chain(PIX, O("C")), pages: [0] },
    { chain: chain(PIX, AIT()), pages: [1] },
  ]) as Chain;
  assert.equal(chainKindFor(doc, page(1)), "ai_transcription");
  assert.equal(chainKindFor(doc, page(0)), "ocr");
});
