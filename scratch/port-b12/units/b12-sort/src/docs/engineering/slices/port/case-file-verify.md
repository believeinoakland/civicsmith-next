# `slice/case-document`, what the published record and the checker need: blind verification

22 December 2026, commit `e3058c4` on `claude/slice-case-file`. Judged against the canon, the contract and the task alone. The package's tests were not run; each probe was new. Paths are from the repository's root.

6 defects, 12 gaps, 2 on the standards. The first five matter most.

Found sound: signatures of every material and chain question are asked for; a document that lacks a new field is refused at its path, not read as empty; a version not held is told before the form is judged; a sentence may quote an order's words from the edition before; no state is kept between calls, and no clock or randomness is read; no old ids, open-work marks or SQL; citation titles are current. Notices `nf3msbwqw` and `ntqzc445m` are still open in the canon, to be closed with the pull request.

## V1 (defect) `packages/slice/case-document/src/checks.ts:497`

A table that is rightly not carried is still published by its result. `original_carried` looks only at the files of inputs, never at `results.output`. A recipe that sorts or selects rows of a table read from a photo with a covered area (or something carried as its fingerprint, or as the passages relied on) states those same rows whole in the signed text.

*Evidence.* Probe: input `readFrom` a photo with `covered: true`, `carried: { notCarried }`, recipe `sort` over it. `checkCaseDocument` returns no fault, and `writeCaseDocument` contains the row amounts (`3,000,000`).

*Breaks.* `k8jkfx`, `14jzsa`; contract `original_carried` (the rows of such a table are not carried) and `CalculationInput` (not carried where it would publish what the case does not).

## V2 (defect) `packages/slice/case-document/src/checks.ts:497`

A workbook's carried copy publishes the same rows. Its bound cells hold its source's values, but `original_carried` tests only `copy === original` and the inputs. So a workbook tied to a table that is itself not carried goes out with that table's rows in it.

*Evidence.* Probe: workbook whose table input is `readFrom` a photo with a covered area and `notCarried`, bound at B2:B5. No fault at all; `neededBy` (case-file.ts) then requires the workbook file.

*Breaks.* `k8jkfx`, `14jzsa`; contract `CalculationInput`, `WorkbookCalculation`.

## V3 (defect) `packages/slice/case-document/src/calculations.ts:151`

Some business-day counts cannot be made again from the case. The engine reads the weekend before it asks whether a year is covered, so a weekend day in a year with no closure list is closed and the span is counted. The case's calendar has an empty weekend and no entry for that year, so the same span is undetermined. No settings state it truly: listing the year's weekends reproduces that row but makes the year look wholly known, which counts rows the record could not count.

*Evidence.* Probe: a calendar for 2021 only, spans 2021-12-30 to 2022-01-02 and 2022-01-03 to 2022-01-06. Record: `["1", null]`. From the case with 2021 listed: `[null, null]`. With 2021 and 2022's weekends listed: `["1", "3"]`.

*Breaks.* `fp4kz9`, `r1qrnb`; contract `WorkingCalendar`, `evaluationOptions`. Stating the weekend apart from the closed days of a year would settle it.

## V4 (defect) `packages/slice/case-document/src/checks.ts:171`

"Not met" is refused only as those words. Its other forms pass: did not meet, does not meet, failed to meet, has never been met, was not fully met, unmet. So do the other forms of "nonconforming" with its negation apart: did not conform, was not conforming. The contract says "in any form of these words".

*Evidence.* Probe: claim and sentence "The lease did not meet the benchmark" on a leg whose standard is a benchmark: no fault from any check. Each form above gives 0 faults; "wasn't met" gives 1.

*Breaks.* `v1158f`, `sdy0jj`; contract `benchmark_called_violation`.

## V5 (defect) `packages/slice/case-document/src/checks.ts:176`

A sentence that calls a benchmark violated escapes when it cites the document that holds the standard, or a calculation, since `legsCited` follows only findings and legs. The contract says a sentence is judged on all it cites. An opinion that cites nothing escapes too, though it stands beside the findings it speaks of.

*Evidence.* Probe: case whose relied-on finding has a benchmark leg `heldIn: [MINUTES]`. "The lease violated it." citing `material: MINUTES`, then citing a calculation read from it, then as an uncited opinion: each passes every check.

*Breaks.* `v1158f` (a case that says so of one is refused before it is signed); contract `benchmark_called_violation`.

## V6 (gap) `packages/slice/case-document/src/checks.ts:190`

A calculation passes `calculation_incomplete` though its settings are missing. A recipe that joins through a space with no readings listed for it, or counts business days with `calendar: null`, is accepted while its results state a figure that only those settings could give. This can be judged from the document alone: the recipe names the space and the unit, and the engine would have answered `resolver_absent` or `time_undetermined`.

*Evidence.* Probe: join through `parcel`, `identifiers: []`, result figure 1: no fault. Business-day span, `calendar: null`, result "1": no fault. Recomputing gives another result.

*Breaks.* `fp4kz9`, `r1qrnb`; contract `calculation_incomplete` (does not state what it needs to be made again).

## V7 (gap) `packages/slice/case-document/src/checks.ts:194`

A workbook need not say what its cells are tied to. No bindings and no result cells at all pass, even with inputs listed and `recomputed: "agrees"`; an input no binding names passes; and a blank sheet, a range of `nonsense` and an empty `inputRange` pass both the reader and the check.

*Evidence.* Probe: `workbook({}, { bindings: [], results: [] })` and a binding `{ sheet: "", range: "nonsense", inputRange: "" }`, each relied on: no fault. calculation-shape.ts gives `range` and `inputRange` the plain `text` shape.

*Breaks.* `fp4kz9`, `ttgdfy`, `r1qrnb`; contract `WorkbookBinding`, `WorkbookCalculation` (`unbound` where any is tied to none).

## V8 (gap) `packages/slice/case-document/src/evidence.ts:43`

A true sentence about rows that could not be counted cannot be supported. The page prints "Rows set aside because they could not be counted: N" but `resultTexts` leaves the count out, so a sentence that states it and cites the calculation is refused.

*Evidence.* Probe: `undeterminedRows: 12`, "The table set aside 12 rows." citing the calculation: `sentence_fact_not_cited`.

*Breaks.* `s0qr67`; contract `caseEvidence` (a calculation: its question and its results as printed).

## V9 (gap) `packages/slice/case-document/src/content.ts:1090`

A figure given as an input, a threshold among them, is nowhere in the signed text or the complete edition: only its SHA-256 is. A comparison reads as "lower" with neither amount, and a sentence that names the threshold is refused as not cited.

*Evidence.* Probe: `compare` of 4,200,000 with threshold 5,000,000. The complete edition does not contain `5000000`; "What was paid is lower than the threshold of $5,000,000." gives `sentence_fact_not_cited`.

*Breaks.* `rmmcdb` (use it to read, check and recreate the case), `78563s`, `brt1ka`.

## V10 (gap) `packages/slice/case-document/src/content.ts:1025`

How many rows each step read (`inputRows`) is in the data and never shown on the page or in the edition. The test "nothing the document states is left out of the edition" (test/edition.test.ts:98) walks texts only, so no missing number is caught.

*Evidence.* Probe: `everyForm()` states `inputRows: 5` for step `n`; its line is "Step n, sort: 2 rows".

*Breaks.* `z0mxf9` (every step with its input count).

## V11 (gap) `packages/slice/case-document/src/words.ts:504`

The instructions on checking passages leave out the new form. They say a passage of a document that travels as a copy or a fingerprint cannot be checked from the case file, and not that the same holds of one that travels as the passages relied on. A reader is sent to look for text the file does not hold. The words are fixed once a case is published.

*Evidence.* The text of `label.check_passages`, against the contract's `PassageTextNotCarried`, which lists all three.

*Breaks.* `78563s` ("How to check this case yourself"), `rjqgja`.

## V12 (gap) `packages/slice/case-document/src/content.ts:1013`

Where an input is not carried, the readings of the identifiers stay out of the file too (`neededBy`), but the edition prints their SHA-256 and does not say they are not included. `label.check_calculations` says inputs are in the file unless the page says otherwise.

*Evidence.* `recipeLines` maps `label.identifiers` with no regard to `inputs[].carried`; there is no fixed word for it.

*Breaks.* contract `IdentifierReadings`; `rmmcdb`.

## V13 (gap) `packages/slice/case-document/src/facts.ts:58`

A workbook as it was supplied can be carried whole. `withheldDigests` drops its digest when a material carried whole has the same one, so a workbook also listed as `is: "document"` goes out with its hidden details, and neither `original_carried` nor `original_listed` says so.

*Evidence.* Probe: `workbook.original` equal to the digest of a listed `document` that travels whole: no fault from `checkCaseDocument`. By reading, `checkManifest` uses the same map.

*Breaks.* `k8jkfx`, `cc06b1`; contract `original_listed` (or a workbook's file as it was supplied is), `WorkbookCalculation` (never carried).

## V14 (gap) `packages/slice/case-document/src/checks.ts:531`

One document can state a standard's access and citation two ways. `Travels.passages_only` and the leg's `CitedStandard` each hold them, and nothing compares the two.

*Evidence.* Probe: material `access: "reading_room"`, `citedAs: "Code 1"`; leg `access: "paywalled"`, `citedAs: "Code 9"`, held in that material: no fault.

*Breaks.* `n8h7sd`, `b0cqe7`; contract `chainFacts` and `CaseLegFacts` (each fact is stated once).

## V15 (gap) `packages/slice/case-document/contract.ts:604`

The digest of a figure that is not carried can tell the figure. It is over a short canonical JSON of an amount, so anyone can try amounts until one matches. A table with few cells is alike, and so are identifier readings kept out.

*Evidence.* `writeCalculationInput` of a figure is `{"figure":{"currency":"USD","precision":"exact","sign":"+","value":"..."}}` with no salt. Not probed beyond its form.

*Breaks.* `k8jkfx`, `14jzsa`; contract `CalculationInput` (named, and not carried, where it would publish what the case does not).

## V16 (gap) `packages/slice/case-document/src/checks.ts:148`

`benchmark_called_violation` walks the whole chain again for every claim and sentence that has one of the words, so its time grows with the square of the case. A file from another team can hold a checker for seconds.

*Evidence.* Probe, a line of findings each claiming a violation: 2,000 findings 0.4 s, 4,000 (5.9 MB, within the bound) 1.7 s, 8,000 6.8 s. The same line without the word: 0.17, 0.32, 1.0 s. The test at test/document.test.ts:456 has no such claim.

*Breaks.* contract `CASE_LIMITS` (another team's file cannot exhaust a reader).

## V17 (defect) `packages/slice/case-document/src/calculations.ts:179`

`evaluationOptions` throws where its contract says it never does: readings whose rows have fewer cells than fields reach `stated`, which throws.

*Evidence.* Probe: a readings table of two fields with a row of one cell: `TypeError: a row has not as many cells as the table has fields`. Readings from `readCalculationInput` are always even, so only another caller meets it.

*Breaks.* contract `evaluationOptions` (Never throws).

## V18 (gap) `packages/slice/case-document/test/checks.test.ts:867`

Two of the things `metadata_missing` now promises have no test: a declared stake with no words, and an outward act with none.

*Evidence.* The test tries the title, the area and the addressee only; no other test names the check with `stakes` or `actions`.

*Breaks.* `2nzkzj`, `gjgwft`; contract `metadata_missing`.

## V19 (standard) `packages/slice/case-document/test/edition.test.ts:236`

The test checks the English form of `team.named` ("Harbor Watch (harbor-watch)") and not the word's key, as the tests around it do.

*Evidence.* The literal in the assertion.

*Breaks.* `jfr22y`.

## V20 (standard) `packages/slice/case-document/src/checks.ts:171`

The branch `(?<=\p{L})n't` of `VIOLATION` can never match, since `saysViolation` turns every `n't` into ` not` first; and `parts` (line 210), which answers whether a calculation departs from what is stated, is named for something else.

*Evidence.* Reading; "hasn't met" is found through the replacement.

*Breaks.* `8d8r8x` (coding): dead code. Minor.
