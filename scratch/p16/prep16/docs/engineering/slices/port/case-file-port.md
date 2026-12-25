# `slice/case-document`: what the published record and the checker need

22 December 2026, branch `claude/slice-case-file`. The contract changes that harvest map §6 item 316 and `FOR-BOB-published-sorted.md` list for this package, 1 to 14, with their code. The format is still `civicsmith-case/1`, since no case is published in it.

133 tests pass (105 before). The package type-checks, and so do its three users: `slice/publication`, `tool/case-checker` and `slice/public-read`. Biome is clean. No other package's tests were run.

## What was done

| # | Now |
|---|---|
| 1 | `material_signature` for every document and observation, and a text and a signature for every question of the chain. `checkManifest` says `file_missing` where one is absent |
| 2 | `writeCalculationInput`, `readCalculationInput`: the bytes of a table or a figure. An input's digest is of those, and it names the documents it was read from (`readFrom`) |
| 3 | `CalculationResults`, `calculationResults`, `calculationKey` |
| 4 | `CalculationSettings`: the closed days of each year counted over, with the office; how each identifier of a join was read, as a carried table, with its space and version. `people` stands on the input. `evaluationOptions` gives all of it to the engine |
| 5 | `WorkbookCalculation`: its cleaned copy as a file, its original by digest, its bindings, the cells its results are read from, and what recomputing it found, by which engine |
| 6 | `WithheldByOrder` for the edition before's title, and a finding's claim, role and strength. `orderedWords` moved here |
| 7 | `case_method_unknown`, which names the field and the version, told before anything else is judged |
| 8 | `Travels` `passages_only`; `CitedStandard.access`; checks `standard_text_carried`, `standard_passage_unrelied` |
| 9 | `CitedStandard.binding`; check `benchmark_called_violation` |
| 10 | `team.name` is gone, `Manifest.displayName` and an argument of `writeCompleteEdition` are new |
| 11, 12 | `stakes`, `risk`, `actions` (citable), `ChainFinding.againstOffice`; check `office_finding_unsupported` |
| 13, 14 | Sections `stakes` and `actions`, the words, and the doc comments on timestamps and on earlier versions of the checks |

Notices taken: `nf3msbwqw` (`fp4kz9`), `ntqzc445m` (`rjqgja`). No other was open on the package.

## Tests

Of the old modules, only `checkStandardsUse` bears on this list. Its 4 behaviors were kept (text carried whole, a passage not relied on, a benchmark called a violation, a binding standard that may be). Its words for members and its criteria file were dropped. Here, none was dropped, 28 were added (9 in the new `calculations.test.ts`), and those on inputs, team names and paths were rewritten to the new forms. Business days, a join, a threshold and a share are each evaluated again from the written case and its files alone.

## Contract changes beyond the list

| Item | Change | Reason | Users |
|---|---|---|---|
| `CalculationInput.readFrom` | new | an input's digest is no longer a document's, so nothing else ties it to a withheld source (`0ntazy`) | `slice/case-preparation`, `tool/case-checker` |
| `DocumentCheck` `calculation_incomplete` | new | the key, the inputs and the bindings can be judged from the document alone | the same |
| `RecordCheck` `standard_misstated`, `stake_misstated`, `actions_misstated` | new | the new facts are the record's, and nothing else holds them to it | `slice/case-preparation` |
| `CheckFault.calculation` | new | a calculation's fault named nothing | `slice/publication`, `tool/case-checker` |
| `original_carried`, `material_unlisted`, `material_not_presentable`, `calculation_undisclosed`, `metadata_missing`, `custody_incomplete`, `reference_unlisted` | say more | the new forms | the same |
| `slice/publication`: `orderedWords` removed; `OrderRef` is this package's; `verifyEdition` may answer `case_method_unknown`; `SignedAct.displayName` | | the types it uses changed; the manifest needs the name, and only its caller has it | `slice/case-signing`; `slice/public-read` uses `OrderRef`, unchanged |
| `tool/case-checker`: `SignedThing` has `material` | | item 1 | `slice/import` |

## Decisions, with tradeoffs

1. **Identifiers are carried as read**, not only by space and version. *Cost:* one more file. Otherwise a stranger needs the team's jurisdiction profile. The checker no longer needs `found/id-spaces` or `found/jurisdictions`.
2. **Closed days are stated by whole years.** A year not stated stays undetermined, as in the engine. *Cost:* some 110 dates a year in the text.
3. **Rows set aside are counted by reason, not listed.** *Cost:* a reader recomputes to see which.
4. **A table result is stated whole in the signed text.** *Cost:* a very long ranking can pass the 8 MB bound, and is then not published.
5. **A table read from something not included, or from a photo with a covered area, is not carried**, since its rows would publish it. One from a member's document is, since the cleaned copy shows the same. *Cost:* those calculations can't be recomputed from the file.
6. **The violation check reads the canon's four expressions in every form**, in claims, a finding's parts, the title and sentences. It passes what also rests on a binding norm, an obligation or another published edition. *Cost:* "the board has not met" beside a benchmark is refused, and a mixed case is not told.
7. **The form of a finding against an office is inside that finding's signed text**, since it is what the finding says. *Cost:* changing it is a new version of the finding.
8. **The key of a workbook's results is not stated**: it has no recipe to key, and its file is its identity.
9. **A sentence can no longer use the team's display name**, which is never in signed text (`j4vjy6`). It says "we" or the slug.

## Limits a member meets that the canon does not state

- A standard whose access is not recorded is treated as not free: its text can't be carried whole until a member records it. This is the old behavior.
- A stake, an outward act, or a part of a finding against an office with no words is refused, and so is such a part that names no leg.

## For others

- `slice/case-preparation`: states every document an input was read from, transitively for an input that is another calculation; makes the workbook's cleaned copy; states the readings.
- `substrate/analysis`: gives no office and no resolver to the engine today, so a join through a space is undetermined there. Give each input's rows as computed over, the closed days and the readings.
- `slice/case-signing`: gives `displayName` from `slice/public-read`'s `teamIdentityOf`. `tool/case-checker` gives `case_method_unknown` as `version_not_held`.

## Questions (technical; none new for Bob)

1. `1mzf2x`, `s0qr67`, `pn8y9a`: a total across funds is flagged where it includes transfers, withdrawn facts are counted apart, and a calculation has terms and a period. The list asks for none of these in a case. *Recommend:* add them to `CaseCalculation` before the first case is published. Until then preparation can say them in `question` or `disclosed`.
2. `62dj9f` is provisional; `OutwardAct` follows it.
3. Left as told: whether the format may hold its own words (`19f91f`), and a withheld source at grade D.

## Fixes

22 December 2026, from `case-file-verify.md`. 138 tests pass (133 before). 20 findings: 18 fixed, and V7 and V14 fixed in part, the rest of each rejected. None is rejected whole.

| Id | | Why |
|---|---|---|
| V1 | fixed | `original_carried` faults a result that is a table with such a table among its inputs, naming the document and the calculation |
| V2 | fixed | The same for a workbook given such a table, since its cells are the table's |
| V3 | fixed | `WorkingCalendar.weekend` states the days of every week apart from a year's closed days, so the engine is asked as it was |
| V4 | fixed | The words are read through "did not", "never", "cannot", "failed to", "unmet" and "not conform", with a few adverbs between |
| V5 | fixed | A document is the standards and duties held in it, a calculation those of what it was read from; a sentence that cites none of these is judged as the title is |
| V6 | fixed | A figure by business days with no calendar, or by a join with no readings of its space, is `calculation_incomplete`; so are steps that are not the recipe's |
| V7 | fixed, part rejected | Cells, ranges and sheets have a form; results, bindings and every input are asked for. Rejected: a workbook with no binding is refused only where it is not said to be `unbound`, which the contract allows |
| V8 | fixed | The count of rows set aside is evidence where it is not zero; a bare zero would bear out any "$0" |
| V9 | fixed | A figure carried is stated in the case (`CalculationInput.figure`), printed, held to its digest, and evidence for a sentence |
| V10 | fixed | Each step says how many rows it was over; the edition test now makes every count distinct and looks for it |
| V11 | fixed | The words name all three ways. No test: `jfr22y` lets none check a word's English |
| V12 | fixed | `label.identifiers_not_included` says so, and no digest is printed |
| V13 | fixed | A workbook's original stays withheld whatever else has its digest; both `original_carried` and `original_listed` tell it |
| V14 | fixed, part rejected | Access must be one that a leg on a standard held there states (`material_not_presentable`). Rejected for the citation: a leg's names the portion relied on, so by the contract the two differ |
| V15 | fixed | An input not carried, and readings kept out, have no digest; `calculationKey` takes such an input by its name, since a key over its digest would tell it too |
| V16 | fixed | What each finding rests on is read once for the whole chain; 16,000 findings are a test |
| V17 | fixed | A short row of readings is passed over |
| V18 | fixed | Both have a test |
| V19 | fixed | The test reads the word by its key |
| V20 | fixed | The dead branch is gone; `parts` is `departs` |

### Contract changes

No other package's contract names a changed item, so none was changed. `slice/publication`, `tool/case-checker` and `slice/public-read` take `CaseDocument` whole and still type-check. `substrate/analysis` has a `WorkbookBinding` of its own.

| Item | Change | Reason |
|---|---|---|
| `CalculationInput` | `figure` is new; `sha256` and `figure` are `null` where it is not carried | V9, V15 |
| `IdentifierReadings.sha256` | `null` where an input is not carried | V12, V15 |
| `WorkingCalendar.weekend` | new; `years` holds the other closed days | V3 |
| `original_carried`, `calculation_incomplete`, `benchmark_called_violation`, `material_not_presentable` | say more | V1, V2, V13; V6, V7; V4, V5; V14 |
| `caseEvidence`, `calculationKey`, `evaluationOptions`, `WorkbookBinding`, `WorkbookCalculation` | doc comments | V8, V9; V15; V17; V7 |
| Fixed words | `label.calendar_weekend`, `identifiers_not_included`, `input_as_read`, `input_figure`, `input_not_included`, `step_over`; `weekday.*` | V3, V9, V10, V12, V15 |

This replaces decision 2 above (some 110 dates a year are now some 12) and the "stated digest" of what is not carried.

### Limits a member meets that the canon does not state

- A calculation over a table from a photo with a covered area, or from something not included, can give a single figure, a share or a comparison in a case, and not a table, a grouped total among them, since a group of one row is that row.
- A workbook given such a table can't be published at all: a case has no form for a workbook it does not carry.
- Beside a benchmark, a sentence that cites nothing and says "we have never met them" is refused, and must be put another way.

### Left, for the coordinator

`Material.text`, the digest of the extracted text, is still stated of a photo with a covered area. If that text is short, what is covered could be found by trying, as in V15. No finding names it. *Recommend:* state it only of what travels whole.
