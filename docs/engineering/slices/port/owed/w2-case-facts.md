# w2-case-facts: what a finding rests on, with code of its own

`slice/case-facts` holds the code moved down from `slice/case-document`, which now takes these types from it and passes none on. The contract is the paper's, word for word but for one sentence: `writeCalculationInput` also throws where its text would nest past `DATA_NESTING`, since `readCalculationInput` refuses such a text and nobody could make the calculation again. It is 74,996 bytes, and one checker reads 75,000, so whatever is added asks for a second. An address of a register's file that was removed (`registers-build.md`, A8) can be stated.

## Met

- `slice/case-facts`: the row on items that the new names leave out: `ByDay` and `AnyCalculation` are exported.
- `slice/case-facts`: every "Owes" row that `w2-case-contracts.md` has for whoever gives it its code.
- `tool/case-checker`: its specification of the format says that the `address` of a register's file that was served is null where the publisher's record tells it no more, as `w2-case-contracts.md` asks of the pull request that changes `RegisterFile`.
- `ui/published`: it asks the words that moved with their codes under `slice/case-facts`' name, and `edge/words` sends them to a stranger's browser with those of `slice/case-document`.
- `slice/content`, `ui/published`: the notices `nyz9y9rza`, `n6fs076fd` and `nmv8j1tjq` ask nothing more of their code.

## Owed by others

- `slice/registers`: `FileOrigin.address` may still not be `null` (`nz270fskv`), so nobody states a removed address yet. The case's form is ready for it.

## Owes

- `slice/case-document`, whoever moves its code: the comment of `CASE_LIMITS` says that its nesting is `DATA_NESTING`, as its paper has it. The code already takes it from there. `lensFingerprint` stands in `src/lens.ts`; `isFigure`, `lackingVouchers`, `officeTexts`, `isFindingKey` and `rowQuoted` are asked of `slice/case-facts`; `register.address_removed` is in `FixedWordKey` and has its words. `src/extracts.ts` holds what is `slice/case-judging`'s, and `rowsOf`, which the page and `caseEvidence` use.
- `slice/case-judging`, whoever moves its code: the words of its codes still stand in `edge/words`' `slice-case-document.ts`. Those that it shares with a case's facts are there named as `case-facts`' (`ELSEWHERE`).

## Must act

- `slice/case-facts` `RegisterFile`, `RegisterExtract`, `Travels`, `Material` -> `slice/case-preparation`: when it states an extract and judges `extract_misstated`, an address the record no longer tells is `null`, and one it still tells never is.
- `slice/case-facts` * -> none: the other items are those passed on before, with the same words, or new; `writeCalculationInput` now throws on a cell nested past what `readCalculationInput` reads, and none of its users writes one.
- `slice/case-document` * -> none: the items that left it had no user here but those this pull request mends; `FixedWordKey` has one key more.
- `slice/publication` * -> none: the same types, taken from their own package, and named as its in one comment.
- `slice/content` * -> none: three comments name `slice/case-facts` as the holder of `pixelsDigest`, `COVERED_MARK` and `sealedOriginal`, and two name `kernel/passages` as what is given the passage reader and asks it.
- `slice/case-preparation` * -> none: two comments name `slice/case-facts` as the holder of `dayOf` and `sealedOriginal`.
- `found/images` * -> none: one comment names `slice/case-facts` as the holder of `startPixelsDigest`.
