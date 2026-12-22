# tool/case-checker: blind verification

Judged against the canon, the contracts and the standards alone. The package's tests were not run; every probe is new and stands outside the repository. Times are this container's.

Nothing was found wrong here: one byte changed in each kind of file of a sound case leaves it refused or a finding not recreated; a manifest with a repeated or unknown key, or another format, is refused; a timestamp token with bytes after it is malformed; no citation is stale; no old id, open-work mark or foreign SQL is in the package.

## V1 (defect)

- **Where:** `packages/tool/case-checker/src/calculations.ts:104`
- **What is wrong:** A small hostile recipe makes the check throw and use memory without bound. `evaluate` is called with no bound on the rows a join yields and nothing around it, so `checkCaseFile` and `runProgram` reject where both promise never to throw, and the program prints nothing and gives no status.
- **Evidence:** Probe: a one-part case of 168,652 bytes with a crosswalk join of 20,000 rows by 20,000 rows of one key (4e8 pairs). `checkCaseFile` rejects with `RangeError: Invalid array length` from found/calc evaluate.ts:864, through calculations.ts:104 and check.ts:183. `runProgram` rejects the same way after 6 s with 0 lines printed. A bound is needed, answered as not recomputed here and never as a difference.
- **Breaks:** contract.ts `checkCaseFile` and `runProgram` ("Never throws"); 19f91f; 9wmqq4

## V2 (defect)

- **Where:** `packages/tool/case-checker/src/cells.ts:51`
- **What is wrong:** A workbook cell of another currency, a percentage or an approximation passes as its source. `decimalOf` parses both cells as figures and compares the bare number, dropping `currency`, percent and `approximate`. The same `sameCell` judges the stated results (calculations.ts:222).
- **Evidence:** Probe: the rate input is USD 93.5; a cell holding `€93.50`, `93.5%` or `about 93.5` gives no difference and no `binding_not_compared`. A stated result `3000000%` over a cell of 3000000 gives none either. Units are kept apart (`5 km` against `5 mi` differs).
- **Breaks:** mq0fdw (numbers by exact decimal value, text exactly); r1qrnb; contract `CalculationParts` on `binding` and `results`

## V3 (defect)

- **Where:** `packages/tool/case-checker/src/cells.ts:37`
- **What is wrong:** A figure that is a range is compared by its low bound alone, so a cell bound to it agrees though the high bound is nowhere in the workbook, and nothing says so.
- **Evidence:** Probe: the rate input changed to a range 93.5 to 500; the cell `93.50` gives `differs: []` and only `calculation_not_recomputed`.
- **Breaks:** mq0fdw; contract `Unconfirmed` (a result never claims more than was checked)

## V4 (defect)

- **Where:** `packages/tool/case-checker/src/reweigh.ts:180`
- **What is wrong:** Weighing under a lens has no bound in time on a hostile or merely large case. The whole chain is graded twice for each statement, and `jointly` (line 187) grades it again for each statement on each finding and axis, repeating until nothing drops. `reweigh` runs on any document that reads, before the program checks it.
- **Evidence:** Probe: one finding, two sets of reasons, one statement a leg, lens `removed`. 200 statements (195 KB) 0.19 s; 400 (385 KB) 0.87 s; 800 (765 KB) 4.0 s: over four times for each doubling, while a document may be 8 MB.
- **Breaks:** contract `openCaseFile` (every byte taken as hostile); CLAUDE.md of the package ("cheap enough to call on every read"); kr2j97

## V5 (defect)

- **Where:** `packages/tool/case-checker/src/calculations.ts:162`
- **What is wrong:** The workbook is opened and its sheet walked again for each binding and each result cell (lines 162 and 217), and the source table read again for each binding (line 156), all in one step that cannot pause. The number of bindings is bounded only by the document's 8 MB.
- **Evidence:** Probe: a 10 MB workbook of 60,000 rows. 5 bindings 3.4 s, 10 bindings 4.7 s, 20 bindings 9.1 s, about 0.4 s for each.
- **Breaks:** contract `CheckOptions.pause` and `openCaseFile` (hostile input bounded); CLAUDE.md of the package (a large case checked over several invocations of a Worker)

## V6 (defect)

- **Where:** `packages/slice/case-document/src/extracted-text.ts:56`
- **What is wrong:** `checkPassages`, changed on this branch, parses the text once but then relates every unit to every passage and joins and normalizes the matching text again for each. So its cost is passages times units, inside one step of the check.
- **Evidence:** Probe: a 1.8 MB text of 20,000 units: 200 passages 18.7 s, 400 passages 29.9 s, the units all being on the cited page.
- **Breaks:** contract of slice/case-document `checkPassages` ("reads the text once, so a long document cited many times costs one reading"); contract `openCaseFile`

## V7 (defect)

- **Where:** `packages/tool/case-checker/src/program.ts:87`
- **What is wrong:** Characters that are not seen reach the terminal as they are. `UNSEEN` goes by the categories Cc, Cf, Cs, Co, Zl and Zp and misses letters drawn as nothing, variation selectors and the blank braille cell, which the format's own list (slice/case-document/src/visible.ts:8) has.
- **Evidence:** Probe: a team address holding U+3164, U+115F, U+FE0F, U+034F and U+2800 is printed with all five raw. The test (program.test.ts:200) plants only controls and one direction mark.
- **Breaks:** contract `runProgram` (every character that is not seen is shown by its number)

## V8 (gap)

- **Where:** `packages/tool/case-checker/src/open.ts:208`
- **What is wrong:** `parts[].unreadable` leaves out a listed file found damaged only when it is read, such as one with a wrong checksum. Only the listing's verdicts, the manifest and the case document are entered, so the archive given reads as sound.
- **Evidence:** Probe: the original of the minutes with a wrong CRC. The check says `file_unreadable`, `crc-mismatch`, while `OpenCaseFile.parts` is `[{given: 0, state: "read", extra: [], unreadable: []}]`. Neither names which archive given holds the damaged copy.
- **Breaks:** contract `PartGiven` (the files that could not be read out of it) and `openCaseFile`

## V9 (gap)

- **Where:** `packages/tool/case-checker/src/open.ts:135`
- **What is wrong:** `done` never settles where a caller closes `chunks` before the first read: the settling is in the `finally` of a generator that never started. `streamOf` (sources.ts) has the same form.
- **Evidence:** Probe: `chunks.return()` and then awaiting `done` was still pending after 300 ms. The test at open.test.ts:83 leaves the file only after one chunk.
- **Breaks:** contract `OpenCaseFile.file`; kr2j97 (no lost promises); streamMember's promise in found/formats-container

## V10 (gap)

- **Where:** `packages/tool/case-checker/contract.ts:835`
- **What is wrong:** Nine words the edge must write are never printed: `signature.state.*` (3), `signature.not_checked.*` (2) and `signature.key.*` (4). `program.ts` uses none, and prints nothing of `CaseCheck.signatures` in words. The tests give their words by a Proxy, so no test sees a key without a use.
- **Evidence:** Search of src/program.ts: the only `signature.` keys said are `signature.over.*` and the faults (line 139).
- **Breaks:** contract `CheckerWordKey` (every code it can meet, and its own lines); 19f91f

## V11 (standard)

- **Where:** `packages/tool/case-checker/src/program.ts:222`
- **What is wrong:** Codes are printed to the reader in place of words: `sayBar` fills `{on}` with the raw axis codes, though `lensLines` takes the same axes from `fixedWords`; and `named` (line 284) writes `case:` or `reader:` before a statement, letters no word key gives.
- **Evidence:** Read at program.ts:222 and 284, against line 294's use of `words[`axis.${axis}`]`.
- **Breaks:** 19f91f (words are bound only at the edge)

## V12 (gap)

- **Where:** `packages/tool/case-checker/src/specification.ts:27`
- **What is wrong:** The specification states the 20,000-file and 8 MB bounds and not those that make this checker refuse a part whole: 10,000 entries in one archive, 2 GiB unpacked, a 4,096-byte name. A writer who follows it may make one part of 10,001 files, which this checker calls no case file.
- **Evidence:** Probe: an archive of the manifest and 10,001 small entries gives `not_a_case_file`, the part `over-limit`. slice/publication splits within these limits, so its own cases are not affected.
- **Breaks:** ndm7nh; contract `caseFileSpecification` (enough detail that anyone can write a checker)

## V13 (gap)

- **Where:** `packages/tool/case-checker/src/answer.ts:369`
- **What is wrong:** A recipe's inputs are never compared with the documents they are said to be read from, and nothing says so. A finding on a calculation, and the calculation itself, stand as `recreated` with the figures' source unconfirmed and unsaid.
- **Evidence:** Probe: the sound recipe case, whose rents are stated as read from the lease, gives the calculation `recreated` with `unconfirmed: []`; the finding on it lists only `text_not_compared` for the lease. `Unconfirmed` has no code for it, though it has one for a leg's stated words (`stated_not_compared`).
- **Breaks:** contract `Unconfirmed` (a result never claims more than was checked); renb8p

## V14 (gap)

- **Where:** `packages/tool/case-checker/src/program.ts:269`
- **What is wrong:** Finding what stands at every finding takes the first finding's unconfirmed items, times the findings, times a search of each list, so printing grows with the square of the items on a large case.
- **Evidence:** Probe: 40 findings on 40 documents: doubling the archive attestations of each from 100 to 200 left the check at 0.9 s and took the whole program from 1.8 s to 3.4 s, at a 3.3 MB document.
- **Breaks:** contract `openCaseFile` (hostile input bounded)

## V15 (gap)

- **Where:** `packages/tool/case-checker/test/check.test.ts:152`
- **What is wrong:** Promises tested weakly or not at all: `file_too_large` (only the outer code `not_checked_here` is asserted); a lens effect of `inference_refused`; a leg on an `imported_finding`, and its entry in `restsOn`; an archive or entry refused as over a limit, encrypted, ambiguous, a link or a directory; and a cell of another currency, a percentage or a range against its source.
- **Evidence:** Search of test/*.test.ts: no occurrence of `file_too_large`, `inference_refused`, `imported_finding`, `over-limit`, `member-encrypted`, `member-ambiguous` or `symlink`. The last would have shown V2 and V3.
- **Breaks:** 2nzkzj; gjgwft; contract `RestsOnEdition`, `EntryUnreadable`, `Lens`
