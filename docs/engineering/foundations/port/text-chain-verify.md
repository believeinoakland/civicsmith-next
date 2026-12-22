# found/text-chain: blind verification

Verified against the canon entries the package implements (sskkb9, pgnakq and its groups p3zq2a, bzcvtc, fp7yjf,
0vvzgb), every entry cited in `contract.ts`, `src/` and `test/` (qc1at8, 60vvqp, 4zqfx2, e9kdw0, cbkx1t, h12s7h,
hcymyz, 1dsype, wmpx5f, yjehwf, r90enf, 33jd38, ka42q5, xzdsjw, nbsz1g, 0eq63q, 8yraw6, bfr9fv, jp2ka4, y8tgfr,
aavje3, 4s7mpn, xxh3eq, 10xrxj, xjzmzk, 8ghvb1, 6dcx6m, and 8g2e71 beside hcymyz), `contract.ts`, the contract of
`found/passages` (`Extent`, `Rect`), the old `bio-plane/src/textchain.mjs`, and the standards groups 8d8r8x, t0er24,
sb2bzx and emxdxn. Branch `claude/found-text-chain` at 58c8952.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-text-chain` passes (5 tasks, 56 cases);
`pnpm exec biome check packages/found/text-chain` is clean (21 files); `canon notices sskkb9` lists none open;
`canon stale packages/found/text-chain --local` lists no stale citation. The probes are in
/tmp/claude-0/s/637556212764/scratchpad/text-chain (probe.ts, probe2.ts; run with `node --no-warnings`).

Severities: **defect** means behaviour breaks a canon entry or a contract promise. **gap** means something is
untested, weakly guarded, or the contract itself is unclear. **standard** means a departure from the coding,
commenting, test or words-as-codes standards.

Workers safety: nothing found. The only module-level values are frozen declarations (`stepKinds`, `machineReadKinds`)
and constant tables; nothing is async; no clock or randomness is read (the property test draws from a seeded
generator). Nothing brought that the contract excludes: no old ids, no `TODO`, no SQL, no words. The canonical form
matches the old `record-grammar` `canonicalJson` (keys sorted by UTF-16 code unit, undefined dropped) over the stored
field names, so imported content addresses hold.

## Findings

### V1 (defect): an unmeasured OCR, AI rewrite, text layer or pixels step leaves the cap a letter
- Where: `packages/found/text-chain/src/kinds.ts:10`, `:19`, `:28`, `:37` (`unmeasured: "sequence"`), applied at
  `src/cap.ts:89` and `src/cap.ts:57-73`; promised at `contract.ts:63-65`.
- What: only kinds declared `unmeasured: "undetermined"` (convert, ai_transcription, typed) make the cap undetermined
  when unmeasured. Every other unmeasured derivation step is skipped, so the cap is the letter of the other steps.
- Evidence (probe.ts): `derivationCap([ocr C, ai with no cap])` is `{letter: "C"}`; `[layer no cap, ocr C]` is
  `{letter: "C"}`; `[ocr no cap, ai C]` is `{letter: "C"}`. Tests assert this (`test/cap.test.ts:26`,
  `test/transcription.test.ts:50-51`).
- Breaks: hcymyz ("A step whose fidelity was never measured makes the cap undetermined ... never resolved into a
  letter"), restated by 8g2e71 ("an unmeasured step's cap is undetermined"); y8tgfr (an AI cleaning "weakens"; here an
  unmeasured AI rewrite changes nothing). No canon entry holds the "sequence" rule (`canon find` finds none; it is the
  old module's landed rule, see the old INTERFACE-CHANGES note). If the sequence rule is wanted, it is an architecture
  question, not code; until then the code and contract.ts:63-65 contradict hcymyz.

### V2 (defect): merging a chain that is already in parts resolves an unmeasured part into a letter
- Where: `src/build.ts:75-83` (every derivation step of a part is restamped with the outer part's pages).
- What: a part's chain whose steps already carry extents (a document in parts, or a step whose pages cannot be read
  off) has those extents overwritten, so inner parts collapse into one part and an unreadable extent becomes a
  readable one.
- Evidence (probe.ts): inner = `mergedChain([{layer no cap, [0]}, {pixels, ocr C, [1]}])` has cap
  `unmeasured_part`; `mergedChain([{chain: inner, pages: [0,1]}, {pixels, ocr B, [2]}])` has cap `{letter: "C"}`, and
  page 0 (read only from the unmeasured layer) answers `{letter: "C"}`. Likewise a part whose OCR step has
  `extent: {kind: "range"}` (cap `unreadable_pages`) merged with another gives `{letter: "C"}`.
- Breaks: xzdsjw ("One part's letter never stands for another part's missing measurement"), 1dsype, nbsz1g ("never
  taken to cover ... everything"). Untested: no test merges a scoped chain. Either refuse such a part (the contract has
  no code for it) or keep the narrower extent.

### V3 (defect): `appendStep` and `convertedChain` judge the step given but store its JSON copy
- Where: `src/build.ts:10-13` (`stepRefusal(step)` then `plainCopy(step)`), used at `:17` and `:31`.
- What: a step whose copy differs from what was judged (a `toJSON`, a getter) yields a branded `Chain` holding a step
  that was never judged.
- Evidence (probe2.ts): `appendStep(layer chain, {step: "ocr", engine, version, toJSON: () => ({step: "typed", cap:
  "A"})})` returns ok with `[{step: "layer"}, {step: "typed", cap: "A"}]`; `readChain` of its canonical form refuses
  it (`step_unnamed`, index 1). `convertedChain` likewise stores `{step: "convert", cap: "A"}` with no engine, format
  or calibration.
- Breaks: the `Chain` promise (`contract.ts:131-132`, "each well formed"), aavje3 (a letter on a typing), bfr9fv (a
  conversion's letter with no calibration). `readChain` judges its copy and is safe; the builders should do the same.

### V4 (defect): the builders throw on a step with a cycle, a BigInt or a throwing getter
- Where: `src/build.ts:12` (`plainCopy` returns `undefined`, then `next.step` at `:20` and `head` at `:34` are read),
  and `src/read.ts:32-57` reading fields of the raw step.
- Evidence (probe.ts): `appendStep(chain, ocr step with a cyclic extent)` throws "Cannot read properties of undefined
  (reading 'step')"; so does a step with a BigInt extra field, and `convertedChain` with a cyclic conversion; a step
  whose `cap` getter throws makes `appendStep` throw it. `Step.extent` is typed `unknown`, so a cyclic extent passes
  the compiler.
- Breaks: 19f91f (a refusal is a code; an exception means a defect). The contract lists no code for an uncopyable
  step; `step_shape` or `step_field_invalid` at the step's index would serve. Untested: `test/purity.test.ts:53`
  covers only `readChain`, `confidenceOf`, `anchorOf`.

### V5 (defect): `readChain` reads a non-finite number as an absent field
- Where: `src/read.ts:78` (`plainCopy` through `JSON.stringify` turns `NaN`, `Infinity` into `null`, drops functions),
  then the copy is judged.
- Evidence (probe.ts): `readChain([{step: "layer", tier: NaN}])` and `tier: Infinity` are ok with `tier: null`;
  `{step: "typed", member: "m", cap: NaN}` is ok with `cap: null`; `{step: "layer", container: () => 1}` is ok with
  the field gone. `layerChain({tier: NaN})` refuses the same tier (`step_field_invalid`), so the reader and the
  builder disagree.
- Breaks: `StepFieldInvalid` (`contract.ts:173-176`: "a tier that is not a whole number at or above zero" is refused;
  `null` stands for absent, not `NaN`). Untested.

### V6 (gap): a value that is a non-empty list is refused as `chain_empty` when one step cannot be copied
- Where: `src/read.ts:78-79`.
- Evidence (probe.ts): `readChain([{step: "layer", tier: 1n}])` and a step with a cyclic field give `chain_empty`.
- What: `ChainEmpty` is "The value is not a list of steps, or names none" (`contract.ts:144`); this value is a list
  naming one step. The code says nothing of which step; `step_shape` or `step_field_invalid` with its index would.
  Untested (the cyclic case tested at `test/chain.test.ts:88-90` is a cyclic list, not a cyclic step).

### V7 (gap): `mergedChain` silently drops pages it cannot read from a part
- Where: `src/build.ts:63-64`.
- Evidence (probe.ts): a layer part with letter A over `[0, -1, 2.5, NaN]` beside OCR C over `[1]` is stamped
  `pages: [0]`, and the cap is `{letter: "C"}`; a part listing pages that cannot be read off is taken to cover only
  the readable ones. The test asserts the dropping (`test/chain.test.ts:318`, `:323`).
- Breaks, arguably: nbsz1g ("A step whose pages cannot be read off makes the cap undetermined"). The contract
  (`contract.ts:273-275`) states the stamp but not what happens to an unreadable page; it should say, and the safe
  reading is that the part's pages cannot be read off.

### V8 (gap): `appendStep` accepts a conversion after steps that read the converted bytes
- Where: `src/build.ts:16-26`; `convertedChain` at `:30-41` accepts any kind as the conversion.
- Evidence (probe.ts): `appendStep([layer B], convert)` gives `["layer", "convert"]`; `convertedChain(ocr A, ...)` and
  `convertedChain(attested, ...)` put an OCR step or an attestation at the head.
- Breaks, arguably: 0eq63q ("A conversion step sits ahead of every step that read the converted bytes") and ka42q5.
  The cap is still undetermined while the conversion is unmeasured, so no letter is wrong, but the chain records an
  order the canon rules out and `chainKindFor` then answers `convert` for the page. The contract has no code for it.
  Untested.

### V9 (gap): the confidence floor accepts any number, and an undetermined region keeps every other field
- Where: `src/confidence.ts:51-72`.
- Evidence (probe.ts): `applyConfidenceFloor(regions, NaN)` floors nothing (`value < NaN` is false); a floor of 2
  floors every region. A region `{text: "x", words: ["secret"], confidence: 0.1 engine}` below the floor keeps
  `words: ["secret"]`. A `null` region throws.
- Breaks, arguably: r90enf ("Its text is discarded: not kept beside a flag, and not indexed"); a reader's region that
  carries its text in another field keeps it. The contract (`contract.ts:410`, `:424-426`) promises "every other field
  kept" and says nothing of a floor outside 0 to 1. Untested.

### V10 (gap): an attestation may carry a letter, which nothing reads
- Where: `src/kinds.ts:79-80` (`attested`: `letter: "measured"`).
- Evidence (probe.ts): `readChain([{step: "attested", member: "m", cap: "A"}])` is ok.
- What: 4s7mpn puts attestation outside the cap arithmetic, and `derivationCap` ignores it, but the chain records a
  letter on a member's check unrefused, while a letter on a member's typing is refused (aavje3). The contract does not
  say whether a verification's letter is meaningful; either refuse it (as `never`) or say what it means.

### V11 (gap): `isTranscribed` counts an AI rewrite as a transcription
- Where: `src/questions.ts:15`; asserted for every derivation kind at `test/questions.test.ts:29`.
- Evidence (probe.ts): a chain of one `ai` step gives `isTranscribed` true and cap `{letter: "A"}`.
- What: y8tgfr says text an AI cleaned "is not a transcription"; `contract.ts:334-335` says any derivation counts.
  Also nothing refuses an `ai` step (one that "rewrote text another step produced", `contract.ts:44`) with no step
  before it. The contract should say which y8tgfr's sentence governs.

### V12 (gap): `tiersEvidenced`'s promise and its test disagree on a rung both unscoped and unreadable
- Where: `contract.ts:364-365`; `src/questions.ts:48-52`; `test/questions.test.ts:65`.
- What: the contract says two steps of one rung cover "every page where either is unscoped, and pages that cannot be
  read off where either's cannot"; when one is unscoped and the other unreadable both clauses apply. The code and the
  test answer `all` (probe2.ts). The contract should state the precedence.

### V13 (standard): comments carry history
- Where: `src/build.ts:61` ("as it always read"), `src/build.ts:66` ("reads as it always did").
- Breaks: 253mer (a comment never carries process or history); the reason (a one-part chain stays unscoped) can be
  said without reference to earlier chains.

### V14 (standard): `terminalStep` invents a kind for an empty chain
- Where: `src/questions.ts:17` (`?? { step: "layer" }`).
- Evidence (probe.ts): `terminalStep([])` gives `"layer"`.
- What: a `Chain` is never empty, so the fallback is unreachable for a well-typed caller, but where it is reached it
  answers a fact nobody recorded instead of failing. 8ghvb1 (undetermined is stated, never a default); a plain
  non-null assertion or a thrown defect would say what the invariant is.

### V15 (standard): tests prove requirements without citing them
- Where: `test/cap.test.ts:48` (the floor for any other extent: wmpx5f, xjzmzk), `test/chain.test.ts:85` and `:93`
  (refusals under e9kdw0's shape-first reading), `test/regions.test.ts:19` and `:31` (yjehwf).
- Breaks: c5whws (the citation of the requirement a test proves sits directly above it).

## Untested contract items and codes

- `appendStep` refusing `letter_uncalibrated` (only through `readChain`); `layerChain` refusing a `cap` that is no
  letter.
- `mergedChain` with a part already in parts or scoped (V2), with unreadable page entries beside readable ones (V7).
- Any builder given a step that cannot be copied (V4), and `readChain` given non-finite numbers (V5).
- `applyConfidenceFloor` with a floor outside 0 to 1 or `NaN` (V9).
- `derivationCap` asked about a painted image's page with a rectangle, and about a page that is not a whole number at
  or above zero (it answers `not_covered`, probe.ts; `pageOf` at `src/cap.ts:42-47` does not judge it).
