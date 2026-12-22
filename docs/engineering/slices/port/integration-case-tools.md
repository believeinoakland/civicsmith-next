# Integration: the case file and the program that checks it

Two stages, one pull request. The second is at the end.

## First stage: `slice/case-document` for the checker and the published record

22 December 2026, branch `claude/case-tools`. First stage: `claude/slice-case-file` (`5b170b4`) merged without a conflict, then `origin/main` (`a53db16`, pull requests 140 and 149 to 151). Only `packages/slice/publication/contract.ts` conflicted, since both sides carried out harvest map §6 item 316. `tsconfig.json` and `pnpm-lock.yaml` needed no change after `pnpm install`.

## How it was checked

- The whole tree type-checks (62 tasks). Biome is clean on the two packages changed here.
- `slice/case-document`'s tests were run, since its code was changed here: 138 pass. `slice/publication`, the one package both sides changed, has a contract and no tests yet. `ci` runs the rest.

## How `slice/publication` was joined

- `main`'s words are kept for `filesOwed`, `nextEdition` and the docket's quotation. They now name `WithheldByOrder` and `orderedWords`, which exist.
- `OrderRef` is `slice/case-document`'s, and `verifyEdition` may answer `case_method_unknown`, as the branch had them.
- **`SignedAct.displayName`, which the branch added, is taken out again.** `main` settled later that the package reads the name in its own commit (`PublicationStart.displayName`), so no caller can give another. The two together would have given one fact two sources. `case-file-port.md` still says that `slice/case-signing` gives `displayName`: it doesn't; the composition root does.

## Technical question decided

**The digest of a document's text is stated only where the document travels whole** (`k8jkfx`, `14jzsa`). It was left open at the end of `case-file-port.md`: a photo with a covered area still stated the digest of all its text, and a short text can be found by trying words. `original_carried` now refuses it for whatever doesn't travel whole, by the one rule that already holds for inputs and readings. *Tradeoff:* someone who holds the original can't compare their extracted text with the team's, only the original's fingerprint, against a covered name being found by guessing. It was made now since the format is permanent once a case is published in it. In the tests, a sound document carried as a copy or a fingerprint no longer states a text, and one that does is asserted to be refused.

It isn't in harvest map §6 yet.

## For the next stage: `tool/case-checker`

Its contract is behind what is settled, in one thing: **opened seals** (item 316 (g), item 320, `k08bds`; the table "What other packages must do" in `../contracts/published-changes.md`). It must import `slice/seal-format` and take openings beside a case file: `readOpening`, `checkOpening`, that the team, case, edition and project are the case document's, that each line's record is one the document names, and what an opening doesn't prove. It was not made here, since it is a contract change of its own and not a small one. `slice/seal-format` has only its contract in this tree; its code is on `claude/slice-seal-format`. Until that merges, tests that run an opening can't pass here.

Also for the checker:

- `case_method_unknown` is told as `version_not_held`.
- Its bounds for a part are those of `CASE_PART_BYTES` in `slice/publication`: 500 MB, 2 GB unpacked, 10,000 files.
- "Did not recreate" for a key not on the key list only where the list was taken after the case (limit 27).
- `evaluationOptions` gives the engine all it reads, so `found/id-spaces` and `found/jurisdictions` aren't needed.
- A material carried otherwise than whole has `text: null`, so its passages answer `passage_text_not_carried`.

## Left for other packages

| Package | Change |
|---|---|
| `slice/case-preparation`, when written | States each document an input was read from, through other calculations too; makes a workbook's cleaned copy; states the readings of identifiers; gives `text` only of what travels whole |
| `substrate/analysis` | Gives the engine an office and a resolver, and each input's rows as computed over, the closed days and the readings. Today a join through a space is undetermined there |
| `slice/case-document`, before the first case is published | A calculation's total that includes transfers, the withdrawn facts set aside, and its terms and period (`1mzf2x`, `s0qr67`, `pn8y9a`). Until then they are said in `question` or `disclosed` |
| Canon | Notices `nf3msbwqw` and `ntqzc445m` are taken, and are closed with the pull request |

No question is for Bob from this stage.

## Second stage: `tool/case-checker`

22 December 2026. `claude/tool-case-checker` (`3adecc8`) merged without a conflict, then `origin/main` (`0ce949c`), which now holds `slice/seal-format` and `below3`. `tsconfig.json` and `pnpm-lock.yaml` needed no change after `pnpm install`. What the first stage listed for the checker is done; its own report is `case-checker-port.md`.

### How it was checked

The whole tree type-checks (66 tasks), and Biome is clean on what was changed. Tests were run only for the packages changed here: `found/calc` 67, `slice/case-document` 142, `substrate/analysis` 101, `tool/case-checker` 107, all passing. `ci` runs the rest.

### Changed at integration

- **A workbook's cell is compared with its source by one function,** `sameCell` in `found/calc`, with `sameStated` beside it. The checker had it; `substrate/analysis` had an older one that ignored a currency, a percentage and a range's high end, so a team could state that a cell agreed and the checker would say it differed. Both now use the one. *Tradeoff:* `found/calc` gains two items and a type that only spreadsheets need, against two copies of a rule that must never part. A differing cell's source is now shown with its currency, its unit and both ends of a range.
- **The project's id in the tests of `slice/case-document` and `tool/case-checker` is an opaque one.** `main`'s `slice/seal-format` refuses an opening whose project id has a slug, as `kernel/authority` never makes one, and the tests' made-up id had one.
- The checker says `timestamp_before_week_ended`, which `slice/seal-format` gained on `main`: its word key follows from the type, and a test was added.

### Technical questions decided

1. **A case measured against a standard whose text is sold stays "Recreated in part" until the reader supplies the standard** (`rjqgja`, `q6r1jt`). *Tradeoff:* such a case never looks fully recreated on its own, against a result that claims a check nobody made. The canon's rule already says so; Bob should be told in a line, since every such case shows it.
2. **Every finding of an edition is signed by that edition's one key** (`g3tgmx`), one published before included. *Tradeoff:* a finding carried over is signed again, against an edition whose signatures need several keys explained.

They, and the first stage's, aren't in harvest map §6 yet.

### Left for other packages

| Package | Change |
|---|---|
| `slice/case-document`, before the first case is published | Its reader takes a project id of any form; only an opaque `PROJ-` one is ever made. No sound case is affected, but the form is permanent once a case is published |
| `found/calc` | A text field's cell that reads as a number (`007` and `7`) is compared by value, and a number written for another locale (`1.050,00`) is read as printed in English. `sameCell` is now the one place to settle both |
| `found/signatures` | An item that judges a timestamp token alone, which the checker and `slice/seal-format` each work around |
| `edge/words`, `dist/bundler` | Every `CheckerWordKey`; the program's entry, and one file for each release with its digest |
| `slice/import` | Takes the team's keys itself after publication, and keeps `CheckProgress` in its own store |
| `tool/case-checker` | The lens lists each change at each finding it bears on, so a hostile case can make that list very long |

No question is for Bob from this stage.
