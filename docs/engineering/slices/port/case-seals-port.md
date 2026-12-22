# `tool/case-checker` and `slice/case-document`: what was left before the first published case

22 December 2026, branch `claude/s-case-seals`. Two parts: checking opened weekly seals, and what a calculation and a project's id must be in the case format before it is permanent.

## Opened seals: already built

The checker's port and its integration had already built and tested this part (items 316 (g) and 320): `checkSeals`, `SealCheck`, `OpeningOtherCase`, `RecordNotInCase`, `--seal`, and word keys for every fault of `slice/seal-format`, `timestamp_before_week_ended` among them. I read it against `k08bds`, `t3ek38` and both contracts, and changed no code or contract. Two promises had no test, and now have one: an opening of another team, and a seal the program refuses as `opening_malformed`.

## The case format

| Item in `slice/case-document` | Change | Reason |
|---|---|---|
| `CalculationTerms`; `terms` on every calculation | new: what it counts, the population, the measure's definition, the date it measures | `pn8y9a`, `3m3nmn`, `k1agqy` |
| `period` on every calculation | new, a `DateTime` | `pn8y9a` |
| `MoneyFactsGiven`; `RecipeCalculation.moneyFacts` | new: how many withdrawn facts were left out, and whether transfers between funds were counted; `null` where it was given no money facts | `1mzf2x`, `s0qr67` |
| `RecordCheck` | `calculation_misstated` added | the engine reads none of these facts, so nothing else would hold a case to the record |
| `calculation_incomplete` | also a blank question, or a blank part of the terms | the same |
| `CaseDocument.project` | only an opaque `PROJ-` id is read | `a7ncz0`; as `slice/seal-format` reads it |
| `caseEvidence` | a calculation also holds its terms, period and what is said of its money facts | a sentence may state them |
| `FixedLabel` | seven labels added | they are shown in the signed page and the complete edition |

The versions stay `civicsmith-case/1` and `civicsmith-checks/1`, since no case has been published under them.

**Who uses these.** `slice/publication` lists every text field that a court order can reach, so it does not compile until new ones are judged there. I added the three texts of the terms, as words an order reaches, and completed one test's calculation. `slice/public-read` type-checks unchanged. `tool/case-checker`'s published specification states every new field and check. Its contract text is unchanged, but `CheckerWordKey` gains `not_judged.calculation_misstated` through `RecordCheck`. `edge/words` and `slice/case-preparation` are planned users.

## Tests

- `slice/case-document`: 144 pass. Two are new (words a calculation must give; what is said of money facts). Four gained cases or a longer list: forms refused, sentences, the form that uses everything, the list of checks.
- `tool/case-checker`: 107 pass, two of them extended as above. After that run I split one row of the specification and reran `specification.test.ts` alone: 4 pass.
- `slice/publication`: 70 pass, run once since its code changed.
- After the first run, `slice/case-document` changed only in the wrapping of one comment and in its `CLAUDE.md`; it was not rerun.
- No old test was kept or dropped here: the two ports triaged them, and the old case format had none of these fields.
- Biome is clean on the three packages, and the four that use the contract type-check.

## Notices taken

None: neither package has an open notice.

## Decisions, with tradeoffs

1. **Transfers and withdrawn facts are the publisher's word, and the checker does not judge them.** It says so, as for every record check. *Cost:* a case that hides a transfer passes the checker, though its rows are carried for a reader to see. Judging it would fix the column names of `substrate/analysis` in the permanent format.
2. **`moneyFacts` is `null` for a recipe given no money facts,** not zero and false. *Cost:* one more form. A "no transfers" about a table nobody read for them would claim too much.
3. **A workbook has no `moneyFacts`,** since its cells are tied to tables and figures only.
4. **The count of withdrawn facts is printed even when it is zero; the line on transfers only when there are some.** *Cost:* a reader without the line must look at the facts beneath the page to see `false`.
5. **What was out of view is not stated.** `substrate/analysis` withholds such a calculation whole (`wh3v52`), so its count is always zero.
6. **A project's id with a slug or a number in order is refused when a case is read,** not reported as a check's fault. *Cost:* such a case doesn't open at all. `kernel/authority` never made one.

## Left for other packages

| Package | Change |
|---|---|
| `substrate/analysis` | A calculation over another calculation's figure reports no transfers and nothing withdrawn, even where that other one has them (`bindInput`, the `calculation` branch). That falls short of `1mzf2x` for a total of totals. Best fixed there |
| `slice/case-preparation`, when written | Judges `calculation_misstated`; gives `moneyFacts` through other calculations, each withdrawn fact counted once |
| `edge/words`, when written | Words for `not_judged.calculation_misstated` |

## Questions (technical; none is for Bob as it stands)

1. **`pn8y9a`, `zwwx4j`, `9aeeeh`, `2cw2bn`: should a case also state a calculation's kind, its method note and a workbook's second check?** `9aeeeh` says a check is "disclosed" and `2cw2bn` asks for the methodology, but no entry says a member's note is published. *Recommend:* decide before the first case is published, since the format is permanent after that. Not built: the recipe, settings and inputs already let anyone make the calculation again, and publishing members' notes is a change members would see, so it may become one for Bob.
2. **`t3ek38`, `k08bds`: should the checker compare several openings of one week?** Two parts of one week with different roots can't come from one sealed list, and today each is checked alone. *Recommend:* add a fault for it to `SealCheck`. Not built: no entry asks for it, and `slice/seal-format` says it does not judge it.
3. **`a7ncz0`: should a case's id be read as strictly as the project's?** `slice/publication` makes only opaque ones, but the reader takes any form, and the specification's example has a slug. *Recommend:* keep the reader as it is, since a published case is public by its title, and correct the example.
