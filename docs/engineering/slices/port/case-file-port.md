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
