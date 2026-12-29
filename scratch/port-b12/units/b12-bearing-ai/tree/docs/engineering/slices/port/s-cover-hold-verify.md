# `slice/case-document`: blind verification of the covered copy

23 December 2026, on `c04a741e`. The package's tests were not run. The probes are `probe.ts` and `p2.ts` in `/tmp/claude-0/s/470487297302/scratchpad/s-cover-hold`; they call `checkCaseDocument`, `checkManifest` and `writeCaseDocument` on the tests' own sound case. `slice/content` and `slice/case-drafts` were not judged here. The builder's report was read partway through, after the code and before the probes, so this is not wholly blind; V13 and V14 cite it. Nothing below speaks of the copy's bytes, of litigation holds, or of telling an office's address from a home's.

Held up: the seal itself, passage addresses and signatures over the sealed fingerprint, inputs not carried having no digest, the refusal of a blank reason (invisible characters included), and the original under its own path in a manifest.

## Findings

### V1. defect

- **Where:** `packages/slice/case-document/src/words.ts:680 (label.workbook_original); src/content.ts:1562`
- **What, and the evidence:** The signed page states a workbook's sealed fingerprint as the plain digest of the original: "SHA-256 of the workbook as it was supplied, which is not in the case file". By the contract that value is now `sealedFingerprint` unless nothing was cleaned, so the sentence is untrue, and whoever is given the original and hashes it finds a mismatch. Materials got `label.fingerprint_sealed`; workbooks got no words, and `workbook` has no `sealed` flag for the checker or a reader to go by. Probe: a case with `workbook()` prints that line. No test covers it.
- **Breaks:** contract WorkbookCalculation (contract.ts:1232); canon k8jkfx, tb4xce, aws2cd

### V2. defect

- **Where:** `packages/slice/case-document/contract.ts:2268 (home_detail_told)`
- **What, and the evidence:** The check that a case doesn't tell what it covers leaves out places the case prints. Its list is quoted words, the case's own words, a title, a timeline place, a member's account and what a calculation carries. It omits the document's `origin` address, `archivedCopy`, an archive attestation's `locator`, custody hops, author and source names, a register file's served address and name in its archive, and the text of another carried document. Probe: a covered letter with origin `https://x.example/letter?at=12+Quay+Street` gives no fault from `checkCaseDocument`, and no record check is named that would refuse it.
- **Breaks:** canon vkn739, vdyj3p; harvest map item 417

### V3. defect

- **Where:** `packages/slice/case-document/src/checks.ts:707-756 (material_not_presentable, original_carried); src/checks.ts:779 (cover_unexplained)`
- **What, and the evidence:** A covered copy may be passed off with the original, or another whole file, as its copy. `copy` is never compared: a `covered_copy` whose `copy` is its own `sha256`, or is the digest of another material that travels whole, gives no fault. `cleaned_copy` is held to exactly this rule. The first is caught only later by `checkManifest` (`original_listed`), when the case file is checked; the second by nothing here. Probe: both give `[]`.
- **Breaks:** canon vdyj3p, k8jkfx; contract Travels

### V4. gap

- **Where:** `packages/slice/case-document/src/checks.ts:768 (original_fingerprint_told); contract.ts:867`
- **What, and the evidence:** The same document can stand in one case twice, once covered and once whole under its original's plain digest, or can have its plain digest stated as another material's `container`. The document checks see nothing, though `document` is the same id. Probe with a leg on each: `checkCaseDocument` gives `[]` in all three forms (whole beside covered, whole with the address left visible beside covered, original as a carried container). A document may have two captures, so the document alone may not settle the first; but then a record check must say it, and `home_detail_told`, `copy_outdated` and `home_details_unchecked` don't, but for the archive's contents.
- **Breaks:** contract Material ("Nothing else of the case holds the original's own digest"); canon vdyj3p

### V5. gap

- **Where:** `packages/slice/case-document/contract.ts:867 (Material, the fingerprint); src/checks.ts:773`
- **What, and the evidence:** Nothing stops a plain fingerprint being published first and a covered copy later. A document stated by its fingerprint alone is sealed only "where the team ever published a copy of it". Published unsealed under a supporting finding, then relied on and covered in a later case or edition, its original's digest is already public and the house number is found by trying. `original_fingerprint_told` accepts either kind and the code comment admits the other case; no check, warning or contract sentence covers this order of events. Sealing every fingerprint stated alone, or refusing or warning at the later case, would close it.
- **Breaks:** harvest map item 417 as tasked (every other fingerprint of the original); contract Material

### V6. gap

- **Where:** `packages/slice/case-document/contract.ts:2261 (copy_outdated), 605, 624`
- **What, and the evidence:** The contract says that a timestamp's token and a member's signed account are over the sealed fingerprint, since one over the original's own digest lets it be found by trying. No check, of the document or of the record, is named for either. `copy_outdated` covers `sha256` alone. The token's file is published and holds the digest it was made over, and a signature can be tried against candidate digests with the published key. A stranger's checker sees the mismatch only once it is public.
- **Breaks:** contract Attestation, MemberAttestation, Material; canon k8jkfx

### V7. gap

- **Where:** `packages/slice/case-document/contract.ts:679 (RegisterFile.bytes); src/words.ts:98-99 (register.digest.not_stated)`
- **What, and the evidence:** Where the digest of an answer isn't stated because a cell was emptied, its exact size still is. For an answer of one row, the size less what is printed gives the length of what was left out. The page says that the digest is withheld because the cell could be worked out, and gives the size in the same sentence. Probe: 412 and 414 bytes print as such. It narrows a house number and street and does not give them.
- **Breaks:** contract RegisterFile (the reason given for a null digest); canon vkn739

### V8. defect

- **Where:** `packages/slice/case-document/src/words.ts:62 and 64`
- **What, and the evidence:** The page can contradict itself inside the signed bytes. A cover is explained by "This team's cases do not publish where a person lives.", and the same document, or another of the case, may say "A person's home address is left visible in this document". Probe: a letter with one address covered and one left visible prints both lines together. The same holds of telephone numbers. The words are fixed with the format, so they can't be mended after a case is signed.
- **Breaks:** canon vdyj3p ("the case says that something is covered and why"); contract LeftVisible

### V9. gap

- **Where:** `packages/slice/case-document/src/content.ts:1366; src/words.ts:67 (copy.own_text)`
- **What, and the evidence:** The reader isn't told when a covered copy's text is missing or partial. With `text: null` the page says nothing of the text, though the cleaned copy's words do, so a relied-on quotation can't be checked and the page doesn't say so there. Where the text lacks whole parts, the page says only that it is the copy's "with a mark where something is covered". Probe: a relied-on, quoted covered copy with `text: null` gives no fault and no line about its text.
- **Breaks:** contract Material (the text); canon rjqgja, vdyj3p

### V10. defect

- **Where:** `packages/slice/case-document/src/hour.ts:442 (OF_ITS_COMING), 466; contract.ts:2125-2142, 2365`
- **What, and the evidence:** For an unnamed source, a time of day in the reason something was left visible passes when no day is named. Probe: "Seen at 3:15 pm when they handed it over" as `leftVisible[].reason` gives no `hour_told`; the same words as `source.knows.words` do, and `selfAttested.reason` and `releases[].reasons[]` are in the same list. The contract's account of `hour_told` and of `draft_words` doesn't mention this new field either way, and no test in test/hour.test.ts covers it, with a day or without.
- **Breaks:** canon tk2hrm; contract hour_told, HourToldBy

### V11. gap

- **Where:** `packages/slice/case-document/src/case-file.ts:256-261`
- **What, and the evidence:** A text listed for a covered copy that states none is answered `file_unexplained` and not `original_listed`, since the exception is given to every covered copy and not only to one that states a text. The contract gives `original_listed` for the original's text under any path. Probe: the same manifest gives `original_listed` for a cleaned copy and `file_unexplained` for a covered one. It is still refused, under a code that says less.
- **Breaks:** contract ManifestFaultCode.original_listed

### V12. gap

- **Where:** `packages/slice/case-document/src/checks.ts:725-731 (hides)`
- **What, and the evidence:** A table the case itself says is not carried because of a covered copy can still be told by a workbook's cells or a result that is a table. For a photo with an area covered, `original_carried` faults this; for a covered copy `hides` answers no, even where the input says `notCarried` with that very document. Probe: the same workbook gives `original_carried` over the photo and not over the covered copy. The contract leaves only a carried table to the record.
- **Breaks:** contract original_carried; canon vdyj3p, k8jkfx

### V13. gap

- **Where:** `packages/slice/case-document/contract.ts:871, 1993; src/checks.ts:755`
- **What, and the evidence:** The covered copy's text and its digest are stated, which the canon forbids as it stands: "A document's text, and the fingerprint of its text, are stated only where the document travels whole; for any other the case states the original's fingerprint alone." Item 417 (3) reads the same. The contract cites k8jkfx on the very items that depart from it. The builder's report asks for the entry's words on the original's fingerprint to change, and not for this clause. The entry must be changed, or the text left out.
- **Breaks:** canon k8jkfx; harvest map item 417 (3)

### V14. gap

- **Where:** `packages/slice/case-document/contract.ts:708-716 (HomeDetail, LeftVisible)`
- **What, and the evidence:** The format lets a telephone number be left visible with a reason. The canon says that numbers are "never published, with one exception: a home address", and item 417 records that Bob wasn't asked of numbers. The task asks for both, and the report raises it as a question; until it is answered the contract breaks the entry it cites, and the format can't be narrowed once a case is signed.
- **Breaks:** canon vkn739; harvest map item 417 (Not asked)

### V15. gap

- **Where:** `packages/slice/case-document/src/words.ts:628; src/content.ts:1418`
- **What, and the evidence:** The words for a sealed fingerprint are wrong where the document isn't carried at all. For a sealed `fingerprint` form the page says the original's own would tell "what the copy leaves out", then "Not included: only its fingerprint, origin and archived copy are stated": there is no copy in the case. Nor is the reader told that a file fetched from the origin can't be matched to it, which is what a fingerprint alone is for. Probe prints both lines.
- **Breaks:** canon 14jzsa, aws2cd

### V16. defect

- **Where:** `packages/tool/case-checker/src/specification.ts:279`
- **What, and the evidence:** The published specification contradicts itself on timestamps. Line 279 says that each token "is an RFC 3161 timestamp token over the digest of the original". Line 159, new, says that a timestamp is over the fingerprint as stated, which is sealed for a copy. Someone writing a checker from line 279 would expect the original's plain digest, the one thing that must not be published.
- **Breaks:** canon ndm7nh; contract Attestation

### V17. gap

- **Where:** `packages/slice/case-document/test/covered.test.ts; test/hour.test.ts`
- **What, and the evidence:** Promises without a test: an observation that travels as a covered copy (`material_not_presentable`); a table read from a covered copy (`hides`); something left visible in a photo's copy (`cover_unexplained`); a text listed though none is stated; the original listed under another path than its own, which the contract describes; the workbook's sealed fingerprint; the hour in a reason for leaving something visible.
- **Breaks:** canon 2nzkzj; the contract items named

### V18. standard

- **Where:** `packages/slice/case-document/test/covered.test.ts:182-183`
- **What, and the evidence:** The last assertion proves nothing: the keys of an object are always distinct, so `kinds.length === new Set(kinds).size` can't fail. It neither ties `LeftOutOfCopy` to the words nor to `found/redaction`'s `LeftOut`, whose list this one copies by hand.
- **Breaks:** canon 2nzkzj

### V19. standard

- **Where:** `packages/slice/case-document/contract.ts:781-792; 743, 1233, 2467`
- **What, and the evidence:** `sealedOriginal` and `sealedFingerprint` throw a TypeError on a secret of another form, which the test proves, and their doc comments don't say so, as `pixelsDigest`'s does. Three changed doc comments were not wrapped again and run to 146, 163 and 138 characters.
- **Breaks:** canon xh1y8s
