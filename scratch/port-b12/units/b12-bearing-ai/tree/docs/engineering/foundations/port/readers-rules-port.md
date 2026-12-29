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

## Fixes

After the blind verification (`readers-rules-verify.md`): 14 fixed, one of them (V2) in part; V15 rejected; V16 waits on unit S. Each fix has a test of the case found (not run against the old code). Tests: 45 passing, 3 skipped, of 48. This section stands over what is said above where they differ (decision 5, the test count, "contract.ts is untouched").

| Finding | Result | Why, or what changed |
|---|---|---|
| V1 | fixed | A page is a picture only while its text in hand is at most a page number (4 glyphs, as `found/formats-pdf` measured it). A page tier 2 decoded in full is not asked of the OCR worker, refuses a picture's text as `holds-text`, and its picture counts as unread beside the text. |
| V2 | fixed in part | A page won or adopted carries one `unmapped-code` mark counting its own U+FFFD and NUL. Rejected: the adopted empty page's reason. `PageRecord.unread` is where the contract states why a page has no text, and unit M, which holds the worker's answer, fills it. |
| V3 | fixed | No picture mark is counted. This replaces decision 5. One case of the old test needed its scanned page to outweigh the text; it now has two undecoded marks instead. |
| V4, V5 | fixed | A held chain is taken apart page by page: each kept page stands under exactly the steps that read it, and a rewrite of some pages follows the steps that gave their text. A lone part names its pages where a kept page has no step, so that page stays `not_covered`. |
| V6 | fixed | Only a format not read by pages makes a pageless `layer` part. The test's pageless case is now a web page, and a PDF with no text has no chain. |
| V7 | fixed | `word-gap-undetermined` is left out of the undetermined characters. |
| V8 | fixed | See decision 10. |
| V9 | fixed | Different stretches answer `scopes-differ` unless a page's own digest changed or one reading had no text at all. |
| V10 | fixed | `undetermined`, with the new reason `rest-not-compared`. |
| V11 | fixed | `tier1` and `tier2` list only pages with a glyph; `pages` still has every page once. |
| V12 | fixed | A check names the pages it was made on once the document holds more, leaves out a page another part also reads, and keeps its place before a later rewrite. |
| V13 | fixed | A held chain that names another conversion (engine, version or format) is refused, `step_misplaced`. The same conversion with a new letter or calibration is accepted. |
| V14 | fixed | A refused step's `index` is its place in the document's whole chain, the conversion counted. |
| V15 | rejected | The line is the OCR worker's. By its contract (`packages/fleet/ocr-worker`) a page under a fifth legible is refused as `not-legible` with no text, and `OcrWorkerRefused` carries that here. `pageRecord` describes text already merged and cannot withdraw it. |
| V16 | waiting | `textRuns` is not bound on this branch. A test of the white-space run is added, and all three passed once here against unit S's real `textRuns` (branch `claude/readers-spine`). The skip ends by itself when it is bound; unit M then deletes it. |

### Contract changes

All in `packages/found/reading/contract.ts`. No package's contract uses any of these items.

1. `ProvenanceCompared`: the reason `rest-not-compared` (V10).
2. Doc comments only: `MergedPages` (V11), `mergePdfWorker` (V2, V8), `composeChain` (V12, V13).

### Decision

10. **A page tier 1 read nothing of, with a mark that counts no character, is won by any text tier 2 gives** (V8). `0aqrrp` asks for fewer undetermined characters. Such a mark's zero is an unknown number, which `zxxqde` says is never zero, and every character tier 2 shows there is one tier 1 failed on, so tier 2 has fewer. Nothing tier 1 read can be lost. *Cost:* it departs from the old code. A page with some text beside such a mark still keeps tier 1.

### For the other units

- **M:** state an empty adopted page's `unread` from the worker's answer. `MergedPages.tier1` and `tier2` can go to `composeChain` as they are. A kept page no held step covers has no step in the new chain, and `composeChain` answers `null` when no page has one. When unit S lands, `readByPages` in `chain.ts` can read `formatRows`' `readBy`.
- **`found/formats-pdf`, optional:** a mark of its own for characters a worker failed to decode, in place of `unmapped-code`.
