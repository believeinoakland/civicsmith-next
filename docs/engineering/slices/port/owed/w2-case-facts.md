# w2-case-facts: what a finding rests on, with code of its own

`slice/case-facts` holds the code moved down from `slice/case-document`, which now takes these types from it and passes none on. The contract is the paper's, word for word but for one sentence: `writeCalculationInput` also throws where its text would nest past `DATA_NESTING`, since `readCalculationInput` refuses such a text and nobody could make the calculation again. It is 74,996 bytes, and one checker reads 75,000, so whatever is added asks for a second. An address of a register's file that was removed (`registers-build.md`, A8) can be stated.

## Met

- `slice/case-facts`: the row on items that the new names leave out: `ByDay` and `AnyCalculation` are exported.
- `slice/case-facts`: every "Owes" row that `w2-case-contracts.md` has for whoever gives it its code.

## Owed by others

- `slice/registers`: `FileOrigin.address` may still not be `null` (`nz270fskv`), so nobody states a removed address yet. The case's form is ready for it.

## Owes

- `slice/case-document`, whoever moves its code: the comment of `CASE_LIMITS` says that its nesting is `DATA_NESTING`, as its paper has it. The code already takes it from there. `lensFingerprint` stands in `src/lens.ts`; `isFigure`, `lackingVouchers`, `officeTexts`, `isFindingKey` and `rowQuoted` are asked of `slice/case-facts`; `register.address_removed` is in `FixedWordKey` and has its words. `src/extracts.ts` holds what is `slice/case-judging`'s, and `rowsOf`, which the page and `caseEvidence` use.
- `slice/case-judging`, whoever moves its code: the words of its codes still stand in `edge/words`' `slice-case-document.ts`. Those that it shares with a case's facts are there named as `case-facts`' (`ELSEWHERE`).

## Must act

- `slice/case-facts` `RegisterFile`, `RegisterExtract`, `Travels`, `Material` -> `tool/case-checker`: its specification of the format (`src/specification.ts`, "A row of a public register") says that the `address` of a register's file that was `served` is null where the publisher's record tells it no more. To be done before `slice/registers` lets a case state one (`nz270fskv`).
- `slice/case-facts` `RegisterFile`, `RegisterExtract`, `Travels`, `Material` -> `slice/case-preparation`: when it states an extract and judges `extract_misstated`, an address the record no longer tells is `null`, and one it still tells never is.
- `slice/case-facts` `pixelsDigest`, `COVERED_MARK`, `sealedOriginal` -> `slice/content`: three comments of its contract name them as `slice/case-document`'s; they are `slice/case-facts`'.
- `slice/case-facts` `dayOf`, `sealedOriginal` -> `slice/case-preparation`: two comments of its contract, of `CasePreparationStart` and on asking for timestamps, name them as `slice/case-document`'s; they are `slice/case-facts`'.
- `slice/case-facts` `startPixelsDigest` -> `found/images`: the comment of its contract on reading a picture some rows at a time names it as `slice/case-document`'s; it is `slice/case-facts`'.
- `slice/case-facts` * -> none: the other items are those passed on before, with the same words, or new; `writeCalculationInput` now throws on a cell nested past what `readCalculationInput` reads, and none of its users writes one.
- `slice/case-document` * -> none: the items that left it had no user here but those this pull request mends; `FixedWordKey` has one key more.
- `slice/publication` * -> none: the same types, taken from their own package, and named as its in one comment.
