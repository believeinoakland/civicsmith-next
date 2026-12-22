import assert from "node:assert/strict";
import { test } from "node:test";
import {
  appendStep,
  type Chain,
  canonicalChain,
  convertedChain,
  derivationCap,
  layerChain,
  machineReadKinds,
  mergedChain,
  readChain,
  type Step,
  stepKinds,
} from "../contract.ts";
import { chain, kinds, L, letters, O, ok, pages } from "./support.ts";

const refused = (r: unknown, code: string, extra: object = {}) => {
  assert.equal((r as { ok: boolean }).ok, false, JSON.stringify(r));
  assert.deepEqual(r, { ok: false, code, ...extra });
};

// ---- the kinds ----

// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
test("every kind derives or verifies, only an attestation verifies, and it neither lowers nor raises the cap", () => {
  assert.deepEqual(Object.keys(stepKinds).sort(), [...kinds].sort());
  assert.deepEqual(
    kinds.filter((k) => stepKinds[k].role === "verification"),
    ["attested"],
  );
  for (const cap of letters) assert.deepEqual(derivationCap(chain(O(cap), ok.attested)), { letter: cap });
  assert.deepEqual(derivationCap(chain(L(null), ok.attested)), { letter: null, undetermined: "none_measured" });
});

// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
test("a text layer states its own rung, pixels and OCR are rung 3, an AI's reading rung 4, the rest no rung", () => {
  assert.equal(stepKinds.layer.tier, "step");
  assert.equal(stepKinds.pixels.tier, 3);
  assert.equal(stepKinds.ocr.tier, 3);
  assert.equal(stepKinds.ai_transcription.tier, 4);
  for (const k of ["ai", "attested", "typed", "convert"] as const) assert.equal(stepKinds[k].tier, null);
});

// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("each kind declares what it must name, what its unmeasured step does to the cap, and how it may carry a letter", () => {
  const declared = Object.fromEntries(
    kinds.map((k) => [k, [stepKinds[k].names, stepKinds[k].unmeasured, stepKinds[k].letter]]),
  );
  assert.deepEqual(declared, {
    layer: [[], "sequence", "measured"],
    pixels: [[], "sequence", "measured"],
    ocr: [["engine", "version"], "sequence", "measured"],
    ai: [["engine", "version"], "sequence", "measured"],
    ai_transcription: [["engine", "version"], "undetermined", "calibrated"],
    convert: [["engine", "format"], "undetermined", "calibrated"],
    typed: [["member"], "undetermined", "never"],
    attested: [["member"], "sequence", "measured"],
  });
  assert.ok(Object.isFrozen(stepKinds) && Object.isFrozen(stepKinds.ocr));
});

test("the machine readings are OCR, an AI's rewrite and an AI's reading, every one a derivation", () => {
  assert.deepEqual(machineReadKinds, ["ocr", "ai", "ai_transcription"]);
  assert.ok(Object.isFrozen(machineReadKinds));
  for (const k of machineReadKinds) assert.equal(stepKinds[k].role, "derivation");
});

// ---- reading a chain ----

// canon:60vvqp — Chain
test("a non-empty list of steps, each of a known kind naming what it must, reads as a chain", () => {
  for (const k of kinds) assert.equal(readChain([ok[k]]).ok, true, k);
  assert.equal(readChain(kinds.map((k) => ok[k])).ok, true);
  assert.equal(readChain([L(null), O("C"), ok.attested]).ok, true);
});

// canon:e9kdw0 — A chain, never a token
test("a single label is refused as collapsed, before anything is said of its shape", () => {
  for (const s of ["ocr", "layer", "", "anything"]) refused(readChain(s), "chain_collapsed");
});

test("a value that is no list of steps, or an empty one, is refused as empty", () => {
  for (const c of [null, undefined, [], 0, 1, true, {}, { 0: ok.layer, length: 1 }])
    refused(readChain(c), "chain_empty");
  const cyclic: unknown[] = [];
  cyclic.push(cyclic);
  refused(readChain(cyclic), "chain_empty");
});

test("a step that is not an object, or of no listed kind, is refused with its place", () => {
  for (const s of [null, undefined, "layer", 3, [], [ok.layer], true])
    refused(readChain([ok.layer, s]), "step_shape", { index: 1 });
  for (const s of [{}, { step: "mixed" }, { step: "OCR" }, { step: "toString" }, { step: "__proto__" }, { step: 1 }])
    refused(readChain([s]), "step_unknown", { index: 0 });
});

// canon:e9kdw0 — A chain, never a token
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
test("a step missing a field its kind must name is refused, naming the field", () => {
  for (const k of kinds)
    for (const field of stepKinds[k].names)
      for (const v of [undefined, null, "", "  ", 3, {}])
        refused(readChain([{ ...ok[k], [field]: v }]), "step_unnamed", { index: 0, field });
  for (const k of ["layer", "pixels"] as const) assert.equal(readChain([{ step: k }]).ok, true);
});

test("a field of the wrong form is refused, naming the field; null stands for absent", () => {
  for (const [field, bad] of [
    ["engine", 5],
    ["at", 1],
    ["container", {}],
    ["measured_by", 7],
    ["text_sha256", []],
    ["tier", -1],
    ["tier", 1.5],
    ["tier", "1"],
    ["calibration", ""],
    ["calibration", "  "],
    ["calibration", 5],
    ["calibration", {}],
    ["calibration", false],
  ] as const) {
    const named = field === "measured_by" ? "measuredBy" : field === "text_sha256" ? "textSha256" : field;
    refused(readChain([{ ...ok.layer, [field]: bad }]), "step_field_invalid", { index: 0, field: named });
  }
  for (const cap of ["D", "Z", "a", 1])
    refused(readChain([L(cap as never)]), "step_field_invalid", { index: 0, field: "cap" });
  for (const field of ["engine", "tier", "cap", "calibration", "measured_by", "container"])
    assert.equal(readChain([{ ...ok.layer, [field]: null }]).ok, true, field);
  for (const k of kinds) assert.equal(readChain([{ ...ok[k], calibration: "cal-1" }]).ok, true);
});

// canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
test("a conversion or an AI's reading stating a letter with no calibration is refused; with one it reads", () => {
  for (const k of ["convert", "ai_transcription"] as const) {
    for (const cap of [...letters, "Z"]) {
      refused(readChain([{ ...ok[k], cap }]), "letter_uncalibrated", { index: 0 });
      if (cap !== "Z") assert.equal(readChain([{ ...ok[k], cap, calibration: "cal-1" }]).ok, true);
    }
    assert.equal(readChain([{ ...ok[k], cap: null }]).ok, true);
  }
  for (const k of ["layer", "pixels", "ocr", "ai"] as const) assert.equal(readChain([{ ...ok[k], cap: "C" }]).ok, true);
});

// canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
test("a member's typing stating a letter is refused, calibration or not", () => {
  for (const cap of [...letters, "Z"]) {
    refused(readChain([{ ...ok.typed, cap }]), "letter_on_person", { index: 0 });
    refused(readChain([{ ...ok.typed, cap, calibration: "cal-1" }]), "letter_on_person", { index: 0 });
  }
});

test("stored field names are read into the step's names, and fields the grammar does not name are kept", () => {
  const read = chain({ ...ok.typed, text_sha256: "ab", extra: { x: [1] } }, { ...ok.layer, measured_by: "probe-1" });
  assert.equal(read[0]?.textSha256, "ab");
  assert.equal(read[1]?.measuredBy, "probe-1");
  assert.deepEqual((read[0] as unknown as { extra: unknown }).extra, { x: [1] });
  refused(readChain([{ ...ok.layer, measuredBy: "x" }]), "step_field_invalid", { index: 0, field: "measuredBy" });
});

// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
test("a chain's canonical form is the stored form with keys sorted, whatever order or spelling it was read in", () => {
  const stored = [
    {
      step: "convert",
      engine: "google-export",
      format: "odt",
      cap: null,
      calibration: null,
      measured_by: "unmeasured",
    },
    { tier: 1, step: "layer", container: "odt", extent: { pages: [0, 1], kind: "pages" }, odd: true },
  ];
  const form = canonicalChain(chain(...stored));
  assert.equal(
    form,
    '[{"calibration":null,"cap":null,"engine":"google-export","format":"odt","measured_by":"unmeasured","step":"convert"},' +
      '{"container":"odt","extent":{"kind":"pages","pages":[0,1]},"odd":true,"step":"layer","tier":1}]',
  );
  assert.equal(canonicalChain(chain(...[...stored].map((s) => Object.fromEntries(Object.entries(s).reverse())))), form);
  const built = layerChain({ cap: "C" });
  assert.ok(built.ok);
  assert.equal(
    canonicalChain(built.chain),
    '[{"calibration":null,"cap":"C","container":null,"measured_by":null,"step":"layer","tier":null}]',
  );
});

// ---- building ----

test("appending refuses the step as reading would, at the place it would take", () => {
  const c = chain(ok.layer);
  refused(appendStep(c, { step: "nope" } as unknown as Step), "step_unknown", { index: 1 });
  refused(appendStep(c, null as unknown as Step), "step_shape", { index: 1 });
  refused(appendStep(c, { step: "ocr" }), "step_unnamed", { index: 1, field: "engine" });
  refused(appendStep(c, { ...ok.typed, cap: "C" } as Step), "letter_on_person", { index: 1 });
  refused(appendStep(c, { ...ok.layer, measured_by: "x" } as unknown as Step), "step_field_invalid", {
    index: 1,
    field: "measuredBy",
  });
});

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
test("a derivation stronger than the chain's cap is refused; an equal or weaker one is appended to a new chain", () => {
  for (const [i, have] of letters.entries())
    for (const [j, cap] of letters.entries())
      for (const k of ["ocr", "ai", "layer", "pixels"] as const) {
        const c = chain(O(have));
        const step = { ...ok[k], cap } as Step;
        const r = appendStep(c, step);
        if (j < i) refused(r, "chain_strengthens", { claimed: cap, have });
        else {
          assert.ok(r.ok);
          assert.deepEqual(r.chain, [...c, step]);
          assert.notEqual(r.chain, c);
          assert.notEqual(r.chain[1], step);
        }
      }
  const c = chain(O("C"));
  const step = O("C") as Step;
  const before = JSON.stringify([c, step]);
  appendStep(c, step);
  appendStep(c, O("A") as Step);
  assert.equal(JSON.stringify([c, step]), before);
});

test("a verification step, or a step or chain with no letter, is appended whatever the cap", () => {
  for (const have of letters) {
    const r = appendStep(chain(O(have)), { ...ok.attested } as Step);
    assert.ok(r.ok);
    assert.equal(r.chain.length, 2);
  }
  const unmeasured = appendStep(chain(L(null)), O("A") as Step);
  assert.ok(unmeasured.ok);
  const none = appendStep(chain(O("C")), O(null) as Step);
  assert.ok(none.ok);
});

// canon:h12s7h — The cap is computed; a caller never declares it
test("what a caller claims on a chain or a step beyond its letter changes nothing", () => {
  const claims = { derivation_cap: "A", chainCap: "A", strengthens: false, allow: true, verified: true };
  const c = chain({ ...O("C"), ...claims });
  refused(appendStep(c, { ...ok.ai, cap: "A", ...claims } as Step), "chain_strengthens", { claimed: "A", have: "C" });
  const base = chain({ ...L("B"), ...claims });
  refused(convertedChain({ ...ok.convert, cap: "C", calibration: "k", ...claims } as Step, base), "chain_strengthens", {
    claimed: "B",
    have: "C",
  });
  assert.deepEqual(derivationCap(chain(O("B"), { ...ok.ai, cap: "C", chain_cap: "A" })), { letter: "C" });
});

test("a text layer's chain is one step, every field present and null where not given", () => {
  const blank = layerChain({});
  assert.ok(blank.ok);
  assert.deepEqual(blank.chain, [
    { step: "layer", tier: null, container: null, cap: null, measuredBy: null, calibration: null },
  ]);
  const fields = { tier: 2, container: "pdf", cap: "B", measuredBy: "M-1", calibration: "cal-7" } as const;
  const full = layerChain(fields);
  assert.ok(full.ok);
  assert.deepEqual(full.chain, [{ step: "layer", ...fields }]);
  refused(layerChain({ calibration: " " }), "step_field_invalid", { index: 0, field: "calibration" });
  refused(layerChain({ tier: -2 }), "step_field_invalid", { index: 0, field: "tier" });
});

// canon:ka42q5 — A conversion made at fetch time is a step in the chain, ahead of the text layer
test("a conversion is refused as reading would refuse it", () => {
  const c = chain(ok.layer);
  refused(convertedChain({ step: "convert", engine: "x" }, c), "step_unnamed", { index: 0, field: "format" });
  refused(convertedChain(null as unknown as Step, c), "step_shape", { index: 0 });
  refused(convertedChain({ ...ok.convert, cap: "B" } as Step, c), "letter_uncalibrated", { index: 0 });
});

// canon:cbkx1t — Every derivation step weakens and none strengthens; the cap is the minimum over the steps
test("a measured conversion refuses a chain with a derivation stronger than itself; verification is never compared", () => {
  const conv = (cap: string) => ({ ...ok.convert, cap, calibration: "cal" }) as Step;
  for (const [i, c] of letters.entries())
    for (const [j, s] of letters.entries()) {
      const r = convertedChain(conv(c), chain(L(null), O(s)));
      if (j < i) refused(r, "chain_strengthens", { claimed: s, have: c });
      else assert.ok(r.ok);
    }
  assert.ok(convertedChain(conv("C"), chain(L(null), ok.attested)).ok);
  assert.ok(convertedChain({ ...ok.convert } as Step, chain(O("A"))).ok);
});

// canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
test("a conversion goes first, ahead of copies of the chain's steps, neither input changed", () => {
  const step = { ...ok.convert } as Step;
  const c = chain(L(null, { tier: 1 }), O("C"));
  const before = JSON.stringify([step, c]);
  const r = convertedChain(step, c);
  assert.ok(r.ok);
  assert.deepEqual(r.chain, [step, ...c]);
  assert.notEqual(r.chain[0], step);
  r.chain.slice(1).forEach((s, i) => assert.notEqual(s, c[i]));
  assert.equal(JSON.stringify([step, c]), before);
});

// canon:33jd38 — A document that never reached a text surface carries no chain
test("a document of no parts has no chain", () => {
  assert.equal(mergedChain([]), null);
});

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
test("a document of one part has that part's chain, unscoped and unchanged", () => {
  const c = chain(L(null), O("C"));
  assert.equal(mergedChain([{ chain: c, pages: [0, 1] }]), c);
});

// canon:1dsype — A document read by more than one method has a chain in parts, and its cap as a whole is undetermined while any part is unmeasured
test("several parts join in order, each derivation stamped with its part's pages, verification unstamped", () => {
  const att = { ...ok.attested, extent: { kind: "document" } };
  const r = mergedChain([
    { chain: chain(L(null), att), pages: [3, 1, 1, -1, 2.5, 2] },
    { chain: chain(O("C")), pages: [] },
    { chain: chain(ok.pixels, { ...ok.ai, cap: "C" }), pages: [4] },
  ]) as Chain;
  assert.deepEqual(r, [
    { step: "layer", cap: null, extent: pages([1, 2, 3]) },
    att,
    { ...O("C"), extent: pages([]) },
    { step: "pixels", extent: pages([4]) },
    { ...ok.ai, cap: "C", extent: pages([4]) },
  ]);
  // A part of no pages covers pages that cannot be read off, never the whole document.
  assert.deepEqual(derivationCap(r), { letter: null, undetermined: "unreadable_pages" });
  const shared = mergedChain([
    { chain: chain(L(null)), pages: [0, 1] },
    { chain: chain(ok.pixels, O("C")), pages: [1, 0] },
  ]) as Chain;
  assert.deepEqual(
    shared.map((s) => s.extent),
    [pages([0, 1], 0), pages([0, 1], 1), pages([0, 1], 1)],
  );
});
