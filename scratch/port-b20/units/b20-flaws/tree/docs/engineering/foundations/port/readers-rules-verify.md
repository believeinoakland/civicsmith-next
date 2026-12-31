# `found/reading`, unit R (the rules): blind verification

Branch `claude/readers-rules` at fcd917e. Verified against the canon entries cited in `contract.ts`, `src/rules/` and the
tests, the groups `axwkf7`, `evj2v6` and `da01nk`, the contracts of the packages it uses, the four standards groups and
the old `reading-pipeline`. The package's own tests were not run. The probe is
/tmp/claude-0/s/207604073042/scratchpad/readers-rules/p1.ts (`node --no-warnings`). `biome check` is clean, every citation's title is current,
and no notice is open.

**defect**: behaviour breaks a canon entry or a contract promise. **gap**: untested, weakly guarded, or the contract
itself is inconsistent. **standard**: a departure from the standards.

Nothing found on: Workers safety (no module state, every promise awaited, no clock or randomness), old ids, old
comments, `TODO`, SQL, or English sentences in place of codes. No standard finding. A page's character count does not
promote it; completeness is never `whole` with a page owed. The two questions the port report already raises (a refused
page owed or settled, and the version `unstated`) are not repeated.

## V1 (defect)

- Where: `packages/found/reading/src/rules/tiers.ts:20-21,53,88,116,131`
- What: A page tier 2 wins keeps `image-content-unread`, and `isPicturePage` trusts that mark without looking at the text in hand. When tier 2 decodes a full page there, the page is still called a picture: the OCR worker is asked for it, `mergePictures` appends the OCR text after the good text instead of refusing `holds-text`, and `unreadPicturesOf` answers 0. The page's text is then doubled and searchable twice.
- Evidence: p1.ts case A: tier 1 `""` with `cid-font-no-tounicode` (3) and `image-content-unread`; tier 2 answers 100 words. picturePages = [0]; mergePictures gives filled [0], appended [0], refused [], and 1,005 characters where 500 stood. The test at rules-tiers.test.ts:105 covers only a win that yields "12". The marker means text of at most a folio (4 glyphs, formats-pdf images.ts:365), which is no longer true after such a win.
- Breaks: contract.ts `picturePages` (text is at most a page number), `mergePictures` (never replaces or adds to text a page holds), `PictureNotMerged` holds-text; canon jnzxdh

## V2 (defect)

- Where: `packages/found/reading/src/rules/tiers.ts:88,92`
- What: Characters tier 2 failed to decode are dropped from the statement. A page won or adopted gets no marker for its own U+FFFD and NUL characters, although `failedIn` has just counted them, so a reading holding undecoded text says nothing of it and can be called whole.
- Evidence: p1.ts case C: tier 1 marks 9, tier 2 answers `abc` and two U+FFFD: the page wins with `undetermined: []`. An adopted page of only U+FFFD, and an adopted empty page, also carry `undetermined: []`. The test at rules-tiers.test.ts:58 asserts the loss (u1 3, u2 1 expects `[]`). The old mergeTier2Text kept tier 2's own markers. The adopted empty page also loses the worker's `unread` reason, which the rule's argument has no field for.
- Breaks: contract.ts `PageRecord` (`marks`: what tier 1 or tier 2 could not decode on it), `LadderPage.undetermined`; canon 8ghvb1, x48v7a

## V3 (defect)

- Where: `packages/found/reading/src/rules/tiers.ts:41-46`
- What: `needsPdfWorker` counts unread pictures as undecoded: `no-text-layer`, `image-content-unread` and `image-content-undetermined` all add to the total; only `image-unread` is left out. A mostly scanned document with one bad code in a good page is sent to the PDF worker for nothing.
- Evidence: p1.ts case D: one page of 50 glyphs with one `unmapped-code` answers false; the same page beside 60 `no-text-layer` pages answers true. The tests (rules-tiers.test.ts:17-26) try only `image-unread` beside decoded text. The port report states this as decision 5, against the contract's words.
- Breaks: contract.ts `needsPdfWorker` (an unread picture being no undecoded character); canon jnzxdh

## V4 (defect)

- Where: `packages/found/reading/src/rules/chain.ts:92-122`
- What: A held chain that `readChain` accepts can be refused whole. Steps are grouped by identical page lists, so a rewrite step over some of a layer's pages becomes a part of its own, with no derivation before it, and `chainOf` refuses it as `step_misplaced`. No reading that keeps such pages can be composed.
- Evidence: p1.ts case F: held `layer` over [0,1,2] then `ai` over [1], pages [0,1,2] kept: `{ok:false, why:{code:"step_misplaced", index:0}}`.
- Breaks: contract.ts `composeChain`/`ReadPart` held (pages under the chain they were read by); canon 322252, y8tgfr

## V5 (defect)

- Where: `packages/found/reading/src/rules/chain.ts:86-116`
- What: A kept page can end under steps that never read it. Pages are taken only from the scoped steps, so a page covered by an unscoped step alone, or by no step, falls out without a word; when one part then remains, its chain is written unscoped and claims every page.
- Evidence: p1.ts case E: held `layer` (unscoped) then `ai` over [1], pages [0,1] kept: the result is an unscoped `layer, ai`, so page 0 is stated as rewritten by an AI. Case G: held `layer` [0], `pixels`/`ocr` [1], pages [1,2] kept: the result is an unscoped `pixels, ocr`, and page 2's cap moves from `not_covered` to letter C.
- Breaks: canon nbsz1g, 322252, 1dsype; contract.ts `composeChain` (each part's own steps, stamped with its pages)

## V6 (defect)

- Where: `packages/found/reading/src/rules/chain.ts:145-147`
- What: A PDF or a picture with no text gets a chain. Any lone `layer` part with no pages is taken as a document without pages, whatever its `container`, though a `pdf` part always has pages to list. The rule relies on its caller to leave the part out.
- Evidence: p1.ts case H: composeChain([layer tier 1, container pdf, pages []], null) gives a one-step chain, while the same part beside a second empty part gives null (rules-chain.test.ts:76). The pageless case at rules-chain.test.ts:77 is itself built with container `pdf`, so the test holds the wrong case in place; the port report leaves the matter to unit M.
- Breaks: canon 33jd38; contract.ts `composeChain` (a part of no page is left out; a document with no text has no chain; one without pages is not left out)

## V7 (defect)

- Where: `packages/found/reading/src/rules/tiers.ts:71-72`
- What: Word gaps are counted as undetermined characters. `word-gap-undetermined` states a number of joins, not of characters, and it is added into tier 1's figure, so tier 2 can win a page on which tier 1 failed no character at all and tier 2 failed some.
- Evidence: p1.ts case B gap: tier 1 `abc` with `word-gap-undetermined` 5, tier 2 `abcd` and two U+FFFD: tier 2 wins. Undetermined characters went from 0 to 2.
- Breaks: canon 0aqrrp, e9yzxn (figures that share a name are not thereby comparable); contract.ts `mergePdfWorker`; formats-pdf contract.ts:323-325

## V8 (gap)

- Where: `packages/found/reading/src/rules/tiers.ts:71-72`
- What: A page tier 1 could not read at all can never be won. `page-unreadable`, `content-stream-undecodable`, `text-extraction-error`, `page-over-bound` and `form-stream-undecodable` are written with count 0, so tier 1's figure is 0 and nothing is fewer. The PDF worker is asked because of these very markers (`needsPdfWorker` counts them), and its text is then thrown away.
- Evidence: p1.ts case B: for each of the five, needsPdfWorker is true and mergePdfWorker of an empty page with a full page of text gives tier2 []. The old code did the same. No test covers a marker of count 0. The letter of 0aqrrp permits it, so the remedy (for example, a page of no glyph with such a marker is won by any text) needs the coordinator's decision.
- Breaks: canon x48v7a, jnzxdh against 0aqrrp; contract.ts `PageUnread` undecoded (text no reader decoded, or the worker did no better)

## V9 (defect)

- Where: `packages/found/reading/src/rules/provenance.ts:138-145`
- What: Two readings of the same pages are said to differ when only what was classified changed. The scope check is skipped when one side has no digest; the comparison then finds null against a digest and answers `differs` with no page changed, a change that did not happen.
- Evidence: p1.ts case N: page 0 empty and page 1 `b` in both; the earlier scope is pages 0 to 1 (no digest), the later is the whole document: `{compared:"differs", changed:[]}`. The comment at line 138 says any text beside such a reading is another, which is false when the earlier pages hold it. Not tested.
- Breaks: contract.ts `ProvenanceCompared` (different stretches are undetermined, `scopes-differ`; `differs` means another text was read); canon 7kjcr1

## V10 (gap)

- Where: `packages/found/reading/src/rules/provenance.ts:142-144`
- What: For a document without pages of which only the first units were classified, equal digests answer `agrees`, defined as the same text was read, though the units after that stretch were never compared and have no digest of their own. A changed tail reads as agreement.
- Evidence: p1.ts case O: two provenances with scope units 0 to 10, `pages: null` and the same first piece give `{compared:"agrees"}`, and nothing in the record can say otherwise. The code's comment answers for pages only. No code of the contract states this, so it is unit M's to settle in the contract.
- Breaks: contract.ts `ProvenanceCompared` agrees; canon 7kjcr1, 8ghvb1

## V11 (gap)

- Where: `packages/found/reading/src/rules/tiers.ts:95-99`
- What: Pages with no glyph are credited to a tier: they appear in `tier1` or `tier2`, and an adopted page of nothing is `tier2`. Passed on to `composeChain` as they stand, they put blank and unread pages under a layer step. `composeChain` cannot tell, and only a sentence in the port report warns unit M.
- Evidence: p1.ts case C: adopted pages `""` and three U+FFFD are listed in tier2; rules-tiers.test.ts:96 expects the unread page 5 in tier1. The contract's `MergedPages` (every page once, and which tier each came from) asks for this, so contract and canon disagree.
- Breaks: canon brst8e (a page of white space is attributed to no tier)

## V12 (gap)

- Where: `packages/found/reading/src/rules/chain.ts:98,117`
- What: A member's check in a held chain is carried, with no pages stated, into a chain that now holds newly read pages, so it stands over text the member never saw. It is carried even when only some of the pages it stood over are kept.
- Evidence: p1.ts case I: held `pixels, ocr, attested` over [0] with a new `ocr` over [1]: the composed chain has `attested` with no extent beside parts [0] and [1]. The test at rules-chain.test.ts, `a held chain keeps its shared pages`, tries a check only with every page kept and none added.
- Breaks: canon 4s7mpn (attestation is scoped to its extent)

## V13 (gap)

- Where: `packages/found/reading/src/rules/chain.ts:151`
- What: A second held part's conversion is dropped silently: the first one found stands at the head of both, so pages read from one conversion are stated as read from another. The same holds for a held conversion that differs from the one given.
- Evidence: p1.ts case K: held `convert a, layer` over [0] and held `convert b, layer` over [1] give the unscoped chain `convert a, layer`. Within one capture this should not arise, but the types allow it and nothing refuses it.
- Breaks: canon 0eq63q, e9kdw0

## V14 (gap)

- Where: `packages/found/reading/src/rules/chain.ts:155-156`
- What: A refused step's `index` counts within its own part, not in the chain, while a refusal by the conversion or by the merge counts in the whole chain. The answer does not say which part was refused, so a caller cannot find the step.
- Evidence: p1.ts case L: [layer over 0, ocr over 1 with a blank version] answers index 1; in the chain it would join the step is index 2. rules-chain.test.ts holds the part-relative figure for a model with no version.
- Breaks: found/text-chain contract.ts `StepRefused` (`index` is the step's place in the chain read or the chain it would join)

## V15 (gap)

- Where: `packages/found/reading/src/rules/provenance.ts:41-54`
- What: Nothing in the rules holds the under-a-fifth line. A page answered with 1 word in 10 legible keeps its text, digest and producer and is only `partlyLegible`; the rule rests entirely on the worker refusing it. No test covers a share under a fifth.
- Evidence: p1.ts case R: legibility {words 10, read 1} gives legible 0.1, partlyLegible true, unread null and a digest of the text.
- Breaks: canon vv4y3c (under a fifth legible yields no text, and says so); contract.ts `PageUnread` not-legible

## V16 (gap)

- Where: `packages/found/reading/test/rules-units.test.ts:7-14; packages/found/reading/src/rules/units.ts:9-33`
- What: `pageUnits` is unproven. Both of its tests skip themselves until `found/formats` binds `textRuns`, and a skipped test passes silently. Neither would cover the branch at units.ts:16, a white-space run left out with its number kept.
- Evidence: The port report counts 2 skipped of 37, and says they passed once against a scratch `textRuns` only. The skip must be removed and the two tests run when unit S lands.
- Breaks: canon sb2bzx group (2nzkzj, gjgwft); contract.ts `pageUnits`
