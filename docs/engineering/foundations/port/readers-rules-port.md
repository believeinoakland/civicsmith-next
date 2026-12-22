# `found/reading`, unit R: the rules of the reading ladder

22 December 2026, branch `claude/readers-rules`. Built: `packages/found/reading/src/rules/**` and `test/rules-*.test.ts`. `contract.ts` is untouched: unit M binds it.

## What was done

| File | Holds | From |
|---|---|---|
| `tiers.ts` | `needsPdfWorker`, `picturePages`, `mergePdfWorker`, `mergePictures`; helpers `isPicturePage`, `unreadPicturesOf` | `needsTier2`, `tier3Pages`, `mergeTier2Text`, `mergeTier3Text`, `stateOcr` |
| `ocr.ts` | `ocrText` | `ocrTextFromMember` |
| `chain.ts` | `composeChain` | `layerChainFor`, `tier3Extend`, `tier4Extend`, `tier3SeedFrom`, `partsOfChain` |
| `units.ts` | `pageUnits` | `textUnitsFor`, `chunkedUnit` |
| `completeness.ts` | `completenessOf`, `unreadStands` | `completenessOf`, `stateOcr` |
| `provenance.ts` | `compareProvenance`; for the machine, `pageRecord` and `provenanceOf` | `readingprov.mjs` |
| `platform.ts` | the text digest | the same |

## Tests

- **Kept and ported, the cases of 25 old tests:** text-chain 5 (`R76`, `R77`, `R102`, `R105` twice: the award grid, picture marks, adoption); `convert-tiers` 4 (glyphs against markers, the chain in parts, white-space pages); `convert-chain` 2 (a named OCR product, and none); `words` 3 (unread words); `r9-reader` 4 (completeness, a picture owed, legibility, a page in runs); `transcribe` 4 (kept and transcribed pages); `rules` 3 (provenance).
- **Added:** the floor and confidence refusals, unanchored lines, `unreadStands`, a held chain's conversion, shared and unreadable pages, the refusals of `composeChain`, and a change past the classified pages.
- **Dropped:** sentences and notes; bindings, HTTP status and accounts (`intake/acquisition`'s); the refusal of a base with no pages (impossible by type). The loop's cases (wrong page, engine that differs, 24 calls) are unit M's.
- **Result: 35 passing, 2 skipped, of 37.** The two of `rules-units.test.ts` skip themselves until `found/formats` binds `textRuns` and run by themselves after. They passed here once against a scratch `textRuns` written to its doc comment, not against the real one.

## Contract changes

None made. Two recommended to unit M, additive in effect; no package outside `found/reading` uses either item yet:

1. `TranscriberAnswer.version` and `ReadPart`'s model `version`: `string`, not `string | null`. `y8tgfr` requires an AI step to name its version, so `composeChain` refuses `null` (`step_unnamed`), and the machine has no answer for that refusal.
2. `composeChain`'s doc: parts read by the same steps are one part.

## Notices

None: `found/reading` has no canon entry yet, and no notice is open on a package it uses.

## For the other units

- **M, binding:** import each rule from its own file; `units.ts` cannot load before unit S lands. When it has, drop the `skip` in `rules-units.test.ts`, and use `countWords` for the one-line `wordsIn` in `ocr.ts`.
- **M, calling:**
  - Give `composeChain` only pages that hold a glyph, and no part at all for a PDF or picture with no text: a lone `layer` part with no pages means a document without pages.
  - Filter a worker's pages to those asked for before a merge: `mergePdfWorker` adopts any page tier 1 lacks, and `ocrText` does not know which page was asked, so check each line's `source.page`.
  - A picture's reading with no glyph is neither `filled` nor `refused`; the page stays a picture.
- **Acquisition:** automatic retries should pass over owed pages whose `why` is `refused` (question 1).

## Decisions

1. **An OCR product's step has version `unstated`.** The old chain left it null; `found/text-chain` now requires one. The file's own string, which carries any version, stays whole in `engine`. *Cost:* a code stands where a version should.
2. **Parts with the same steps are joined**, held or new. A scan read over several visits keeps one unscoped chain. *Cost:* a chain does not show which visit read a page; the page records do.
3. **A held chain is taken apart by its stamps**, its conversion put back at the head (used when none is given), and a step whose pages cannot be read off kept so, which keeps the cap undetermined.
4. **`measuredBy` is null for unmeasured steps.** The old code stored an English sentence. *Cost:* a re-read of an imported capture gets a chain that differs from the stored one, so its content is marked stale, as by any new chain (`10xrxj`).
5. **`needsPdfWorker` counts markers, not the characters they cover,** and leaves out only `image-unread`, as measured in the old code; `no-text-layer` still weighs in a document that also has undecoded text.
6. **A filled page loses only its picture marks.** The old code dropped every mark of a page it filled; undecoded text stays stated.
7. **A confidence floor that is no figure from 0 to 1 keeps no line,** since none can be shown to pass it. *Cost:* a bad setting reads as empty pages.
8. **`compareProvenance` also looks past the classified stretch:** where that stretch is part of the document and its digests agree, a page changed beyond it is still `differs`. The old digest covered the whole text.
9. **`undecoded` is settled.** A PDF worker installed later could read such a page, but the one code also covers a worker that did no better.

## Questions

1. **`1f6hez`, technical: is a page the OCR worker refused owed or settled?** The canon says the capture "stays listed for a later read"; the old code and the contract's word "finally" say it is final. Followed the canon: `refused` is `owed`. Recommend that, with the contract's comments on `refused` and `skipped` reworded by unit M. Such a reading is `partial` either way.
2. **`e9kdw0`/`60vvqp`, technical: what does a step name when its engine's version is unknown?** Recommend folding "a version the source does not state is recorded as unstated" for a named product in a text layer, and keeping the refusal for this program's own engines and models.
