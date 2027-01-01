# Reading of the paper on `n8myk6ymt` (governs over paper.md; arch-answers.md governs over both)
Read at 41c873800 in sm-b27-old-rest. Nothing was run, no code changed. SA = substrate/analysis, CF = slice/case-facts, CC = slice/case-checks, CD = slice/case-document, CW = slice/case-words, SU = ui/subjects.
**READY TO BUILD with the mends below, by two builders (part 6).** Where this page is silent, the paper stands.

## 1. My own list, made before the paper was opened
- **Ways in:** a recipe's input; a threshold's value; a spreadsheet's tie (SA `workbooks.ts:636`, `:675`); the period said beside a recipe's input; take-up of a proposal (`above.ts:65`, threshold always null); a money fact counted; any of these in a calculation beneath; a norm's limit used as threshold.
- **The page has one way in only: the tie** (SU `calculation-forms.ts:786`). No form types a figure into a recipe or a threshold; those come through the op, or again from a calculation already held. So the tie's row and a spreadsheet's result matter most.
- **Places:** page (input, tie, result); the case's text and data; the sentence check of case and letter; a duty; the assistant's answers; figures of a determination or a harm taken from a calculation.
- The paper lacks: M1, M2, M4, M5, M7 and part 3.

## 2. Findings
**They weigh (must be in the build)**

**M1. An input left out whole would count as unfound.** SA `unfound.ts:28` goes over every input held. One left out because another state was chosen (`judged.out`, `settings.ts:46`; the case drops it, `for-case.ts:51`) is no part of the result. Then "a figure this rests on wasn't found" is untrue, and a sound result is barred. This is so today of money facts too: with no rows kept, `factsCounted` (`kept.ts:82`) falls back to all of them.
*Change:* in `countsUnfound`, skip an input whose name is in `heldOrNone(state, heldAs.read(id))?.judged?.out`.

**M2. The sentence at a spreadsheet's result would never show.** The paper puts it at SU `calculation-figures.ts:650`. That is reached only from `figuresShown`, which answers nothing for a workbook (`:897`), nor for a recipe of which nothing was chosen.
*Change:* one note in SU `calculation.ts`, directly under the result, for both engines, always where `countsUnfound`. Drop the paper's condition "where that count says nothing": the count by input stays as it is.

**M3. The result's sentence is untrue where only the period wasn't found.** `isUnfound` (`unfound.ts:16`) counts `period === false` as well. "Wasn't found in the words cited" is then said of a number that stands there.
*Change,* on the page: "At least one figure this rests on wasn't found **as entered** in the words cited for it. The result rests on what a member entered." In the case: the same, with "a member of the team". (`sum-not-found` already says "as entered".)

**M4. A way round ruling 4 in letters.** The paper lets question, terms and period still bear out a sentence (`filings/src/worked-out.ts:33`). A member who words the question "Were 90,000 permits given?" has the 90,000 borne out by it. In a case the question is members' words (CD `evidence.ts:466`); in a letter it isn't.
*Change,* smaller than the paper's: in `calculationTexts` (`worked-out.ts:59`), answer `null` where `held.calculation.countsUnfound`, in the line that does so for `ofActs`. Nothing of it bears anything out.

**M5. In a case the texts must be moved in `findingShown` too, or they vanish.** `evidence.ts:422` takes `legTexts` into `texts`, and its `membersWords` (`:434`) holds the office's words alone. The paper names `:514`, `:578` and `:584` only.
*Change:* one helper gives a calculation `{ texts, membersWords }`: where marked, `texts` is `[]` and all goes to `membersWords`, beside `definedBy`. `legTexts` (`:514`) uses its `texts`; `findingShown`, `leg` (`:578`) and `calculation` (`:584`) add its `membersWords`. So "A member of the team entered 90,000" can still be said, and "90,000 was spent" can't.

**M6. Nobody would be told why the sentence doesn't stand.** The check answers `claim_not_shown`, `sentence_fact_not_cited` or `words_not_shown`. Their words (edge/words `codes/slice-case-judging.ts`) say "add evidence that shows it", or speak of an amount to be read in again. The member has a passage and a calculation, and would look in vain. `sentence_unsupported` already says "or only what a member wrote".
*Change:* end the first three with: "If it comes from a calculation, open that: it says where a figure it rests on wasn't found in the words cited for it." The same at `screen.send.not-cited` and `screen.send.unsupported` (`action-screens.ts:1060`, `:1212`). Words only: no code and no check is added.

**M7. How to go on, for an honest figure that no page prints** (Arch). See part 3.

**M8. "It can't be told from the words cited" is untrue of a figure from before, which nobody asked about.** Two states are told alike, and one of them in signed text.
*Change,* in the case: "It is not known whether the words cited for this figure give it." True of both. On the page money's pattern stays ("because it can't be told from the words cited whether they give this figure"), as money's rows from before read.

**They don't weigh, but follow them**
- **M9.** The sentences must go by `inText`, not stand under `figure.asRead`: a figure through the op may have no `asRead` (CD `content.ts:2047`), and would then be told with no doubt.
- **M10.** `period` stays left out, never `null`, where none was given. The case carries no `says`, so `null` would say a doubt of a period that nobody gave. A tie never has one.
- **M11.** The new label is true for a norm's limit too (the input `threshold` takes the norm's figure with its `asRead`): a member entered that as well. It has no `inText`, so no sentence follows. See notice N1.
- **M12.** A tie withdrawn must not count: `countsUnfound` of a workbook goes over the ties with `withdrawn === null`. `inputsHeld` is empty for a workbook, so the function needs that arm. A workbook is never beneath another calculation (`inputs.ts:345` wants a figure), so the arm is needed for the first alone.
- **M13.** A publisher's words on a spreadsheet that wasn't recomputed (`evidence.ts:767`) can no longer quote its result where marked. Right as it is; M6 tells why.

**Leaks: none found.** A calculation is withheld whole from whoever doesn't see a document beneath (`calculationRow`), withdrawn ties included. `inText` quotes nothing. For a text kept inside the team it tells no more than money does. The reader goes by the member's own eyes; what is hidden from them makes the text not whole, so never "not found".
**An expunged paper:** checked. `expunged.ts:282` takes every held part under the calculation's id, `in_text` too.

## 3. What a member counted or added up
**What works such a figure out today**

| Honest figure | Way | On the page? |
|---|---|---|
| Rows of a table, all or those of a kind | recipe `count` (`select` first) | yes, "count" |
| A column added up; a part of a whole | `sum`; `share` | yes, "total", "share" |
| Lines of money added up, from any paper | read each in as a money fact; `sum` over them | yes, from the money trail |
| How many payments | `count` over money facts | grammar only |
| Other figures added up, taken from each other or divided (no currency) | a spreadsheet: each figure in its own cell, each cell tied to its passage, a formula over them | yes |
| Rows that each print a number (a permit's number, a case's) | the same, with a formula that counts the tied cells | yes |
| Days between two dates of one row | `span` | yes, over a table's two columns |
| `difference`, `ratio` of two typed figures | recipe | grammar only; the spreadsheet does it |

A table can be declared only from a sheet (XLSX, ODS, XLS) or a delimited text (`readCells` of found/formats takes `CellsExtent`; canon `0pfc1w` says a PDF page's table isn't addressable).

**The sentence beside "not found"**, on the page, at a tie that stands and at a recipe's input alike (it replaces the paper's sentence for ties, edge/words `figure-screens.ts`, one key):
> "Look at the passage. If the figure or the passage is wrong, put it right: undo the tie, or work it out again. If you counted it or added it up yourself, have it worked out instead: from the table it stands in, from the figures of the money trail, or in a spreadsheet whose cells are each tied to a figure you counted."

Not in the case: that tells a reader what is so, not a member what to do.

**Left without a way, for Arch, by name**
1. **Rows that carry no number in a paper that isn't a sheet or delimited text**: names in a PDF, a web page or a Word document, or a list in running text. No table can be declared, and a name can't be tied (a tie takes a table's range or a figure). Typed in and tied to nothing it is testimony, so the spreadsheet is `unbound` and barred (`calculations.ts:218`).
2. **Things counted across several papers** (six meetings, fourteen letters). The grammar counts a frozen set or a draw; the page offers neither as a start.
3. **Days between two dates read in two papers.** `span` needs both in one table, and a date can't be tied to a passage.

In all three the calculation can still be made and published with its sentence. What can't stand is a finding's claim, or a sentence of fact, that states the number. From a scan, or a text read by a machine, nothing is held up. A way that may do for 1 to 3 without new code: the member brings their own list as a CSV, declares the table from that and counts its rows; the case then says it was read from the team's own paper. I didn't follow how such a paper is graded and told in a case, so it isn't offered in the sentence. Recommended: build now, and let Arch decide on 1 to 3 apart.

## 4. Smaller, and as true
- **S1. No reader type of its own.** SA already imports from substrate/money. `AnalysisStart.figures: FigureReader` takes money's type, and `compose.ts` gives `figureReader(text, common.view)`, the very one of `:1593`. Where no period was given, pass the calculation's own (`{ period, fiscal: null }`) and drop that half of the answer, with a comment. Saves `citedReader`, and some 300 bytes of a contract that has 6 left.
- **S2. The change in the reader is cut to two things** (`in-figures.ts`), 12 lines instead of 30:
  - For a figure with no currency, a number kept out only for being a length of time (`isLength`; not a day beside a month's name) may be it. So 30 is found in "30 days", and 45 isn't found there. It needs a flag on `Numbered`, used for `given` and in `isSure`.
  - A figure whose unit is `percent` is never answered "found": `true` becomes `null`, since the unit isn't read and "12 permits" would bear out 12% (`xt1he5`).
  - **Cut:** recognizing shares, and £12 in "12 percent", which changes money's facts and wasn't asked. Typed 12 or 12% where "12%" is printed already reads "can't be told", and holds nothing up. Typed 12 where "12 percent" is printed stays found.
- **S3. One set of sentences for typed figures and money facts** (nmnshfj79): CD has one function of `inText` that gives the lines, used at an input and in `toldWords` (`content.ts:1790`).
- **S4.** No row on the page for a threshold's value: the page has no way to enter one.

## 5. `nmnshfj79` goes in
- CF `FigureTold` (`contract.ts:1235`) takes the optional `inText` of the same form as a carried figure; the shape takes it where a figure told is laid out (`calculation-shape.ts`).
- CC `calculations.ts:118`: for each `listed` and `leftOut.listed` whose `of` is a `fact`, `factOf(money, making.ctx, fact)` and its `inText`. **SA's own `FigureTold` isn't touched:** the page already has it from money's labels (`doubtsOf`), and what money keeps doesn't change. A fact that can't be read: leave the field out.
- CD: the sentences after `label.figure_told` and `label.figure_left_out`, on the same line. The period is told flatly there today; "another year" stands beside it after this.

## 6. Who builds what
About 250 lines of code and 190 of cases: over 300, so two builders. **A first**: its contract is pushed before B compiles. One landing.

**Builder A, ours** (about 155 + 110 of cases)

| File | Change | Lines |
|---|---|---|
| SA `contract.ts` | `figures: FigureReader`; on `Calculation` `inText?: { [name]: { amount, period? } }` and `countsUnfound?: true`; on `WorkbookBinding` `inText?`. Shorten first, as the paper's "Sizes" says | 24 |
| SA `state.ts`, `held.ts` | takes the reader; `in_text` among the held parts | 5 |
| SA `citations.ts`, `calculations.ts` | asks within `judgedOnce`, after `passagesOf`; holds in `write`; told by `calculationOf`. The mark is told by `readRun`, `createFrom` and the case, not in lists | 42 |
| SA `workbooks.ts` | asks in `bindRun` beside `judgePassage`, **within `asFilesStand`** (the paper says so of both; `judgePassage` alone is there today); writes the held part in the same transaction; `bindingsOf` tells it | 22 |
| SA `unfound.ts`, `for-case.ts`, `model-uses.ts` | typed figures, thresholds, ties that stand; M1, M12; the clause | 18 |
| app/plane `in-figures.ts`, `compose.ts` | S2; one line | 14 |
| SU `calculation.ts`, `calculation-page.ts` or `-figures.ts` | the states at an input and a tie; M2; part 3's sentence. Nothing at a tie withdrawn | 24 |
| edge/words `figure-screens.ts` | not found, can't be told, result, how to go on; money's two on the year serve again | 12 |

**Builder B, Port's packages: to be asked of Port, file by file** (about 95 + 80 of cases)

| File | Change | Lines |
|---|---|---|
| slice/case-facts `contract.ts` | `inText?` on a carried figure and on `FigureTold`; `countsUnfound?: true` on `AnyCalculation`. It stands at 99,995 bytes: shorten first | 14 |
| slice/case-facts `src/calculation-shape.ts` | the same, optional; `countsUnfound` is `orAbsent(yes)` in both engines' fields | 10 |
| slice/case-words `contract.ts`, `src/words.ts` | the label reworded; five sentences: not found, not known (M8), another year, period not known, the result (M3) | 20 |
| slice/case-checks `src/calculations.ts` | `inputStated` takes `calculation.inText?.[name]`; both kinds carry the mark; part 5 | 18 |
| slice/case-document `src/content.ts`, `src/evidence.ts` | S3, M9; M5 | 28 |
| tool/case-checker `src/specification.ts` | `:301` and `:323`: the two fields, and that what is marked bears out no sentence of fact | 3 |
| slice/filings `src/worked-out.ts` | M4 | 1 |
| edge/words `codes/slice-case-judging.ts`, `action-screens.ts` (shared; these lines are Port's) | M6 | 5 |

**Cases:** the paper's 1 to 7, with these changes.
- 1: only 30 and 45 against "30 days"; £30 there as today; 12 with unit percent against "12 permits" and against "12%", both can't be told; 2019 can't be told.
- 2 and 3, add: a withdrawn tie doesn't count; an input left out whole doesn't (M1).
- 5, add: the result's sentence on a **spreadsheet's** page.
- 6, add: a money fact's line with another year; a finding's claim with that number is `claim_not_shown`; "A member of the team entered" stands.
- 7: the number in the question alone doesn't bear the letter's sentence out.

## 7. The paper's rulings
1. **Asked once, at entry, and kept: agreed.** As money does; no clock moves a typed figure.
2. **Kept beside the calculation: agreed.** Result key, fingerprint and an input's file don't move.
3. **The label always says what a member entered: agreed.** "As it was written" is untrue even of a figure found (90,000 in "90000").
4. **A result from a figure not found bears out no sentence of fact: agreed, and settled by Arch.** The rule is right: a sum rests on its figures no less than a sentence on its amount. It is wide in one way, for the record: one unfound figure among a thousand bars the whole result, and so does a year that wasn't found. That is the price of a claim that can be checked, since nobody can say how much of the result stands. It was too wide in M1, open to a way round in M4, and told nobody why (M6). Ways round that stay open and are honest enough: citing another passage that does print the number, which a reader can look up; and an entry that reads "can't be told", which the case says.
5. **The number alone is judged, not its unit: agreed; "a share is only ever a share" overruled in part** by S2. Shares aren't recognized; a figure in percent is only never called found.
6. **Nothing is held up by "can't be told": agreed, and settled by Arch.**

**Left out on purpose, part 7 of the paper: agreed,** but for the second point of its last line: the result's sentence stands for a spreadsheet as well (M2).

## 8. Notices to raise, not built here
- **N1, `substrate/norms` `Target`:** a limit that a member enters with its passage (`threshold.figure`, `threshold.cites`) is never held against it. Used as a calculation's threshold it is told with no doubt, and it is a way past ruling 4.
- **N2, `slice/determinations` `FigureRead` / `Behind` (Port's):** a harm's or a success's figure taken from a calculation that counts an unfound figure is shown with no doubt (`figures.ts:205`, ui/matter `figure-from.ts:81`), while the same from a money fact is told. And `filings/src/points.ts:134` offers either amount for a letter without the doubt. `countsUnfound`, once there, is all it needs.
- **N3, `slice/filings` (Port's):** in a letter the question and terms of **any** calculation bear out a sentence of fact (`worked-out.ts:33`); in a case they are members' words.
- **Look at with N3:** a letter that cites a held finding has the finding's own claim among its evidence (`filings/src/evidence.ts:91`). Whether a claim that the case check would stop can be cited so before the case is signed, I didn't follow to the end.

**Canon, to ask of Arch with the landing:** the paper's fold on `s9p9w3`; and its "not built yet" on a calculation in a case falls whole, since part 5 says which figure it was.
