# `tool/case-checker`: the port

22 December 2026, branch `claude/tool-case-checker`. Every item of the contract is bound. The package is pure and imports only foundations, `kernel/grammar`, `slice/basis`, `slice/case-document` and `slice/seal-format`. Its 91 tests pass, it type-checks, and Biome is clean.

## Needs the coordinator first: the branch holds `claude/slice-seal-format`

I merged that branch (`b1748f3`), since item 316 (g) has the checker check opened seals, and since a timestamp's time and imprint can only be read with the `found/signatures` it carries from `claude/below3`. I changed nothing in it and did not rerun its tests. **Merge `below3`, then `slice-seal-format`, then this.** The pull request then shows only this work.

## What was done

`CLAUDE.md` lists what each file in `src/` holds. The check runs in steps, one listed file or one calculation each; a step finds plain data, and `answer.ts` alone turns it into the answer, so a paused check cannot answer otherwise. The specification is about 300 lines, written out by hand, and ends with the grading method's own words.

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
