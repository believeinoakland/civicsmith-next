# `tool/case-checker`: the port

22 December 2026, branch `claude/tool-case-checker`. Every item of the contract is bound. The package is pure and imports only foundations, `kernel/grammar`, `slice/basis`, `slice/case-document` and `slice/seal-format`. Its 91 tests passed at the port, it type-checks, and Biome is clean.

## Needs the coordinator first: the branch holds `claude/slice-seal-format`

I merged that branch (`b1748f3`), since item 316 (g) has the checker check opened seals, and since a timestamp's time and imprint can only be read with the `found/signatures` it carries from `claude/below3`. I changed nothing in it and did not rerun its tests. **Merge `below3`, then `slice-seal-format`, then this.** The pull request then shows only this work.

## What was done

`CLAUDE.md` lists what each file in `src/` holds. The check runs in steps, one listed file or one calculation each; a step finds plain data, and `answer.ts` alone turns it into the answer, so a paused check cannot answer otherwise. The specification is one text, written out by hand, and ends with the grading method's own words.

`found/formats-container` needed no larger bounds. The contract notes' 256 MB was the old row: listing and cutting already go by the published limits (2 GB unpacked, 2 GB a file, 10,000 files), which are what `CASE_PART_BYTES` keeps a part within.

## Tests

- **Kept, by behavior (about 60 of the old 104 and most of the 75 tampered files of the battery):** each file altered or absent, signatures, keys, passages, grades, the bar, copies in place of originals, completion by a supplied file, calculations, the lens, the offline program and its imports. Every shape changed, so none was lifted.
- **Dropped:** the account's and the standards' checks (now `slice/case-document`'s), older formats and their goldens, member words, the committed program, trace registers.
- **New (91):** `open` 15, `check` 32, `calculations` 14, `lens` 11, `program` 12, `seals` 3, `specification` 4. Every refusal and every code of `Difference`, `Missing` and `Unconfirmed` has one, and so does each test `case-checker-port.md` said the build owes. One was added to `slice/case-document`.

## Contract changes

Only `slice/public-read` names this contract, and only `CheckerVersion`, which is unchanged: no notice is owed. `slice/import` and `edge/words` are its planned users.

| Item | Change | Reason |
|---|---|---|
| `CheckOptions.publishedKeys` | now `KeysTaken`: the keys, and whether they were taken after publication | limit 27 as decided: an unlisted key differs only then |
| `Difference` | `key_not_published` added | the same |
| `SignatureFault` | `other_key` added | notice on `g3tgmx`: one owner's one key signs all but a member's own words |
| `checkSeals`, `SealCheck`, `OpeningOtherCase`, `RecordNotInCase`; `--seal` and `--keys-after` | new | `k08bds`, item 316 (g) |
| `OpenCaseFile.supplied` | new | nothing said which document not included had been supplied |
| `CheckOptions.pause` | asked before each step, not each file | a calculation's inputs are held together; asked between them, a check that stops after one file would never end |
| `FindingCheck.beneath` | the findings its legs rest on, not all to any depth | 16,000 findings in a line would list 128 million; each result still counts all beneath it |
| `CalculationParts`, `calculation_differs`, `binding_not_compared` | say which of the format's new fields draw the line (`agreed`, `input_unbound`, a workbook's result cells) | `slice/case-document` gained them after this contract |
| Supplied files | the extracted text of something not included is no longer known | the case no longer states its digest (`k8jkfx`) |
| `CheckerWordKey` | keys for seals, for whether keys were compared, and for refused openings | above |
| `slice/case-document`: `checkPassages` | new, additive | `checkPassage` parses the text for each passage, so one long document cited often took a reading each. Users of that contract (`slice/publication`, `slice/public-read`) type-check |

## Notices taken

`n1jweqpe6` (`g3tgmx`), `nmqpn531n` (`k08bds`), `nezw693as` (`tsdy52`). The two on `slice/case-document` were taken on its own branch.

## Decisions, with tradeoffs

1. **An opened seal that does not agree ends the program with 1, and counts for no finding.** *Cost:* a script must read why; a silent 0 would hide it.
2. **An altered case document is held to the manifest's own entry,** so it is named once as altered and not again as four departures.
3. **A timestamp is compared to the precision the case states.** *Cost:* a case that states seconds hides a difference below one.
4. **A picture is judged as `picturePixels` shows it.** *Cost:* it is decoded twice; what that decoder refuses, a progressive JPEG among them, is `picture_not_decoded` and leaves the finding in part.
5. **A workbook this reader cannot open leaves its bindings uncompared,** never differing. A sheet or a range it lacks does differ.
6. **An image cited as itself quotes no words,** so none are said to be unconfirmed.
7. **A manifest that lists no case document is malformed,** since nothing else could name the part to ask for.
8. **The program holds at most 500 MB of one file,** and prints every control and direction mark as its number, in JSON as its escape.
9. **A lens may apply a case's statement only if it keeps it.** Otherwise it would be reversed and applied at once.
10. **The specification says how each digest and signature is made, and points to the source for the page's layout and the calculation engine.** *Cost:* a checker from the text alone can't compare the page or the complete edition, and must say so.

## Left to others

- `edge/words`: every `CheckerWordKey`; how a key's words are filled is on `CheckerWords`. `dist/bundler`: the entry, and one file per release with its digest.
- `slice/import`: takes the team's keys itself after publication, so `afterPublication` is true. It keeps `CheckProgress` in its own store.
- `found/signatures`: an item that judges a token alone. This package and `slice/seal-format` each wrap one as a response first.
- **Cost that grows faster than the case:** the lens lists each change at each finding it bears on, so a hostile case where thousands of findings rest on one leg with thousands of statements is slow. An honest one is instant. A line of 4,000 findings is checked in 6 seconds.

## Questions (technical; none new for Bob)

1. `rjqgja`, `q6r1jt`: a case measured against a standard whose text is sold is never better than "Recreated in part" until the reader supplies the standard. *Recommend:* keep, since the rule has a result name what is missing; tell Bob in a line, as it is seen by every such case. Built so.
2. `g3tgmx`: may an edition hold a finding signed by another owner, for one published before? Each edition signs its own, by one key. *Recommend:* no; built so (`other_key`).

## Fixes

22 December 2026, from `case-checker-verify.md`. All 15 findings hold against the canon and the contracts. 15 fixed, none rejected.

| Finding | | What was done |
|---|---|---|
| V1 | fixed | `evaluate` takes `cells`, a bound counted over all it reads and makes; past it a recipe is "not recomputed here" (`work_over_bound`), never a difference. Nothing is caught: an exception stays a defect. The results are compared without being written out, which could overflow a string |
| V2 | fixed | what a cell states beside its number (currency, percentage, approximate, rounded) must be its source's; a bare number still agrees by value, as spreadsheets keep no unit. A stated result may say neither more nor less than its cell |
| V3 | fixed | a range agrees only with both its ends |
| V4 | fixed | a statement is tried only on what it bears on, within a bound of legs; past it `LensMade.untold` says so, and the strengths stand |
| V5 | fixed | `readSheets` opens a workbook once and reads each sheet once; each input is read once; empty cells past both are skipped; at most 8,388,608 cells of a workbook are compared, the rest said not to be |
| V6 | fixed | `extentsBeside` reads each extent once, and the words beside a place are gathered once; past a bound a passage is "not looked for", which leaves the finding in part. A phrase repeated over and over no longer costs its square |
| V7 | fixed | the program shows every default-ignorable character and the blank of braille by number |
| V8 | fixed | the contract says that opening finds only what it reads; a damaged file names its archive (`given`), in `file`, in `Missing` and in the program's `{file}` |
| V9 | fixed | a reading closed before its first bytes is read on to its end, so `done` settles |
| V10 | fixed | the program prints each signature, whether it holds and how its key stands |
| V11 | fixed | axes, parts of the case, whose a statement is and which text was refused are printed in words |
| V12 | fixed | the specification states the four bounds of a part |
| V13 | fixed | `input_not_compared`, for each input said to be read from a document |
| V14 | fixed | what stands at every finding is counted in one pass. No test of its own: only time shows it, and no test may depend on load. What is printed once is tested |
| V15 | fixed | a test for each promise named. A directory cannot be a listed file, since its name ends in `/`, and is tested as an entry beside the case |

**Measured on this container:** the worst recipes found stop after 0.3 to 15 s, and one of dates only after 40 s, since civil time takes about 0.15 ms for each pair; a lens on 8,000 statements takes 1.9 s; 400 passages over 20,000 units, once the best part of a minute, take 0.5 s.

### Contract changes

| Item | Change | Contracts that use it |
|---|---|---|
| `found/calc` `EvaluateOptions.cells`, `EvaluationRefusalCode` `work_over_bound` | additive (V1) | `slice/case-document` (`EvaluateOptions`), this one |
| `found/formats` `readSheets`, `SheetExtent` | new (V5) | none |
| `found/passages` `extentsBeside` | new (V6) | none |
| `slice/case-document` `checkPassages`, `PassageNotLookedFor` | one more refusal (V6); `checkPassage` unchanged | none |
| here: `Missing.file_unreadable.given`, `OpenCaseFile.file` | V8 | none |
| here: `not_checked_here` `passages_too_many`, `calculation_not_recomputed` `work_over_bound`, `input_not_compared`, `LensMade.untold` | V6, V1, V13, V4 | none |
| here: `CheckerWordKey` `lens.statement.*`, `refused.of.*`, and the keys of the codes above | V11 | none; `edge/words` is planned |

`substrate/analysis`, `slice/publication`, `slice/public-read`, `found/reading` and `fleet/sheet-worker` type-check.

### Left

- **`substrate/analysis` has V2 and V3 too:** `src/workbooks.ts` compares cells by the same bare number, so a case may state a binding `agreed` that this checker now finds differing. The two must agree before a case with a workbook is published.
- A text field's cell that reads as a number (`007` and `7`) is still compared by value, in both packages, where `mq0fdw` says text exactly; and a number written for another locale (`1.050,00`) is read as printed in English. Neither was in the findings.
- The lens still lists every change at every finding it bears on, so a hostile document can make that list very long (see "Left to others").
