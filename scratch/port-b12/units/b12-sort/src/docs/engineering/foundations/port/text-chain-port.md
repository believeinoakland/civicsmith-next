# Port report: `found/text-chain`

Mode LIFT, from the old `bio-plane/src/textchain.mjs` (harvest map §4; §6 items 207, 271); branch `claude/found-text-chain`. A new package: contract first, then code. Pure; tests in plain Node.

## What was done

- Scaffolded `packages/found/text-chain` (package.json, tsconfig with a reference to `found/passages`, test tsconfig, `CLAUDE.md` with keys from `canon package-keys`: `sskkb9`, `pgnakq`); added to the root `tsconfig.json`; `pnpm install`.
- Wrote `contract.ts` (no contract existed) from the old module's export surface its importers used, narrowed to the chain rules the package entry implements (group `pgnakq`). Implemented in `src/`: `kinds.ts`, `read.ts` (`readChain`), `build.ts` (`appendStep`, `layerChain`, `convertedChain`, `mergedChain`), `cap.ts` (`derivationCap`, `stepCovers`), `questions.ts` (`calibrationsOf`, `isTranscribed`, `terminalStep`, `chainKindFor`, `tiersEvidenced`), `canonical.ts` (`canonicalChain`), `confidence.ts` (`confidenceOf`, `applyConfidenceFloor`), `anchor.ts` (`anchorOf`).
- `found/passages` is used for `Extent` (what `derivationCap` and `chainKindFor` are asked about) and `Rect` (an anchor's rectangle), types only.
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-text-chain` (5 tasks pass); `biome check` clean; `canon stale --local` none.

## Not brought, and where it belongs

- Attestation (`checkAttestation`, its `extentCovers`, `gradeCeiling`) and `captureBound`: group `gw1ytd` and the grades on the content axis (`z92465`, `xxh3eq`) sit under content, which `slice/content` implements; it combines `derivationCap` with the capture grade and attestations.
- Reading positions (`readingSource` and kin), the page-wise tier-2 merge, `glyphCount`: how text is produced from bytes (`ewcafk`, `xjzmzk`'s group), `intake/acquisition`'s.
- The extent algebra (`canonicalExtent`, A1 notation): already in `found/passages`.
- `describeChain`, kind labels, refusal translations and the C-35 catalogue: words; every refusal is now a code.
- The append memo (a module-level `WeakMap`): mutable module state (`kr2j97`); an append now reads the chain's cap afresh, linear in its length.

## Tests

Old tests: 149 in 13 files, all shown passing on the old code (`node --test test/m/text-chain/*.test.mjs`: 149 pass, 0 fail).
- Kept 59 and ported: kinds, reading and refusals, appending, layer, conversion and merge builders, calibrations, the cap whole and per page, mixed documents, unreadable pages, transcription and last step, rungs, kind per page, machine kinds (`chain` 36: R1-R23, R26-R33, R35-R37, R81, R91); `stepCovers` and confidence bases (`exports` R100, R101); confidence, floor and anchor (R40-R48) and the conversion ahead of a layer (R59) (`grade` 10); purity, no throw, computed rule 2 (`invariants` R82, R83, R85); the append matching a whole read (`round9` R106, now a stored round trip); the AI's reading (`transcription` 7, the attestation arm via an `attested` step).
- Dropped 90: words and translations (`words` 11, `family` 4, R38, R39, R84, R86); moved elsewhere (`extent` 11 to passages; `position` 14, `space` 5, `tier2` 8, `g48` 7, round9 R39/R73/R93/R105 x4 to acquisition; R49-R58, R59 first arm, R60 to content); internals (R34 a kind missing its rung, which the compiler now forbids; R99 `weaker`; R103, N416; R106 linear count, the memo); R24, R25 malformed chains, which no longer reach these functions (a `Chain` is only made by reading).
- Added and adapted: 56 cases in 6 files cover every contract item and every refusal code. A fixture of the old `canonicalJson` output is asserted byte for byte by `canonicalChain` (checked against the old code).
- Changed by the canon, not weakened: OCR, AI and AI-reading steps must name a version (`60vvqp`, `y8tgfr`); an attestation step its member (`4s7mpn`); a cap of `D` or any non-letter is refused rather than ignored (`xxh3eq`); an unreadable step covers neither nothing nor everything (`stepCovers` answers `null`, `nbsz1g`); the cap's undetermined answers carry a reason (`8ghvb1`).

## Contract changes

None to an existing contract: the package is new and nothing imports it yet (`grep` of `packages/*/*/contract.ts` and `src`: no users).

## Notices taken

None open (`canon notices`: none for `found/text-chain`, none for `found/passages`).

## Decisions (technical)

- **Field names**: a step holds `measuredBy`, `textSha256`; `readChain` reads the stored `measured_by`, `text_sha256`, and `canonicalChain` writes them back; unknown fields are kept as given. *Tradeoff:* imported content addresses (taken over the chain) do not move, against a closed step shape.
- **Cap letters A-C**: the capture scale's (`8399w9`), since fidelity bounds the capture grade. *Tradeoff:* a stored `D` cap is refused at read.
- **Per-page cap on shared pages**: parts covering one page are judged as parts, so a page two parts share is undetermined while either is unmeasured (`xzdsjw`, `1dsype`); the old took the weakest letter of both. *Tradeoff:* more undetermined pages, never a letter one part lends another.
- **`derivationCap` and `chainKindFor` take a passages `Extent`**: a PDF page or painted image gives the page; any other extent asks of the whole document (a floor, `wmpx5f`) or, for the kind, answers `null`.
- **Anchor space**: an anchor carries its rectangle's space (`user` unstated, a frame's pixels otherwise), unlike an extent, which `found/passages` holds to user space.
- **Refusal codes**: the old fourteen became `chain_collapsed`, `chain_empty`, `step_shape`, `step_unknown`, `step_unnamed`, `step_field_invalid` (the old calibration-reference refusal folded in), `letter_uncalibrated`, `letter_on_person`, `chain_strengthens`, `confidence_pseudo`, `confidence_shape`, `anchor_missing`; the attestation codes went with attestation.

## Questions (none raised; followed as recommended meanwhile)

1. Technical, `y8tgfr`/`60vvqp`: a stored OCR or AI step with no version is now refused at read. Recommend keeping the refusal (a calibration is of an engine version, `23q1dy`); an import without versions maps them first.
2. Technical, `xxh3eq`: may a fidelity cap be `D`? Recommend no, A-C only.
3. Technical, `w0fgpv` (`23q1dy`, `cpp0gx`, `bjhded`): the pure rules of recording a calibration (which is live for a version, when a probe is due) are not here; recommend `intake/acquisition`, beside the stored calibrations (harvest map row `calibration`).
4. Technical, `4s7mpn`/`zzyyeh`: the chain's `attested` step names its member but not its extent; the attestation record with its extent is `slice/content`'s. Recommend leaving it so.

## Fixes

From the blind verifier's findings (`text-chain-verify.md`). Checks after: `pnpm turbo run typecheck test --filter=...@civicsmith/found-text-chain` (5 tasks, 64 tests pass); `biome check` clean; `canon stale --local` none.

- **V1 fixed.** No canon entry holds the old sequence rule and `hcymyz`, `8g2e71` state it unconditionally: every derivation step that bounds what was asked and carries no letter now makes the cap undetermined (`unmeasured_step`, or `unmeasured_part` for a scoped step asked of the whole document); the `unmeasured` declaration is gone. Tests that relied on unmeasured pixels now measure them.
- **V2 fixed.** `mergedChain` keeps a step's own pages within its part's (a part whose chain is in parts counts as its parts), keeps an unreadable extent as given, and stamps an empty, unreadable extent where none of a step's pages is its part's.
- **V3 fixed.** A step is judged as given and kept only where JSON stores it exactly; one with `toJSON`, or any field the copy would change, is `step_shape`.
- **V4 fixed.** `appendStep`, `convertedChain` and `layerChain` take steps through one reader that never throws: a cycle, a big integer or a throwing getter is `step_shape` at the step's place.
- **V5 fixed.** `readChain` judges each step before copying it: a NaN or infinite tier is `step_field_invalid` (`tier`) as in `layerChain`, a NaN cap on a typing `letter_on_person`, a function field `step_field_invalid` or `step_shape`.
- **V6 fixed.** A step that cannot be stored is refused as `step_shape` with its index; `chain_empty` is kept for a value that is no list or names no step.
- **V7 fixed.** A part naming a page that is not a whole number at or above zero covers pages that cannot be read off (`nbsz1g`): its steps are stamped with its pages as given (a non-finite one stored as `null`), so the cap is undetermined.
- **V8 fixed.** New declaration `place` and code `step_misplaced`: a conversion stands only first (`ka42q5`, `0eq63q`), in `readChain`, `appendStep`, `convertedChain` (which also refuses a non-conversion head) and `mergedChain` (a later part's conversion).
- **V9 fixed.** A floor that is not a number from 0 to 1 is refused (`floor_invalid`); an undetermined region keeps only its anchor (`source`), since a reader's field such as `words` may carry the text (`r90enf`); a region that is not an object is undetermined.
- **V10 fixed.** An attestation's letter is refused as `letter_on_person`: verification is outside the cap arithmetic (`4s7mpn`), so the letter would mean nothing.
- **V11 fixed.** An AI rewrite's `place` is `after_derivation`: a chain cannot begin with one, so `isTranscribed` is never true on a rewrite alone (`y8tgfr`: a further derivation).
- **V12 fixed.** The contract now orders the clauses: an unscoped step covers every page whatever the other covers (the unreadable step is then taken to cover neither nothing nor everything, `nbsz1g`); the test asserts both orders.
- **V13 fixed.** The two history comments are rewritten.
- **V14 fixed.** `terminalStep` states the invariant (a chain names one step at least) instead of inventing a kind.
- **V15 fixed.** Citations added above the five tests (`1dsype`/`wmpx5f`, `60vvqp` x2, `yjehwf` x2).

### Contract changes (none used elsewhere: no `packages/*/*/contract.ts` imports `found/text-chain`)

- `StepKindDeclaration.unmeasured` removed and `place` added (V1, V8, V11); `attested.letter` is `never` (V10).
- `StepMisplaced` (`step_misplaced`) added to `StepRefused`; `mergedChain` may return it (V8).
- `StepShape`, `LetterOnPerson`, `CapUndetermined`, `readChain`, `appendStep`, `convertedChain`, `mergedChain`, `derivationCap` and `tiersEvidenced` docs say what the code now does (V1-V8, V12).
- `Region.source` named; `UndeterminedRegion` keeps only `source`; `FlooredRegions.ok`; `FloorInvalid` (`floor_invalid`) returned by `applyConfidenceFloor` (V9).
