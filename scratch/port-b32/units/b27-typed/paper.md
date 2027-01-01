# A figure typed into a calculation is held against the passage cited for it (`n8myk6ymt`)
Read at 41c873800; nothing was run. SA = substrate/analysis, CC = slice/case-checks, CF = slice/case-facts, CD = slice/case-document, CW = slice/case-words, SU = ui/subjects.

## 1. The rule
A figure typed with a passage, as an input of a recipe, as a threshold's value, or as what a workbook's cells are tied to, is asked of that passage once, as it is entered: its number, and its period where one was given. The answer is kept beside the calculation: there, not there, can't be told. What isn't there is told as what a member entered, where it can't be told that is said, and a result worked out from a figure that isn't there is no fact the record shows. Nothing is refused on entry.

Follows: `s9p9w3` (held against the text, the answer kept; nothing refused; no sentence of fact on such an amount), `8ghvb1` (can't be told, with its reason), `47tz5j` (held as its source wrote it, with its own period), `ttgdfy` (tie of a workbook), `xt1he5` (a percentage is never an amount), `wh3v52` (withheld whole), `x4f8n3` (sentences of a case), `33kt9c` (the same of letters), `kqg8pf` (evidence of a duty).

How others do it: money asks at recording and keeps it (`money/src/in-text.ts`), the grade stays C; obligations and time the same. Dates of an action are asked anew at every read, because a clock makes them read "late" by themselves (ruling 39 keeps a later "not there"). No clock moves a typed figure, so money's way is taken, not that of the dates.

## 2. Where it is told
"Sees the passage" below is the same as "sees the calculation": `calculationRow` withholds a calculation whole from whoever doesn't see a document of its inputs, its threshold or its ties, and answers as of none. So a reader who doesn't see the paper reads nothing in any row, now and after, and no row needs a second wording.

| Place | Now | After |
|---|---|---|
| Calculation's page, "what went in" (SU `calculation.ts:290`) | figure, passage, how settled | beneath: "This figure wasn't found in the words cited for it, as they were read. It is what a member entered." / "Undetermined, because it can't be told from the words cited whether they give this figure"; for a period given, the two sentences of money on the year |
| the same, tied cells of a spreadsheet (`:423`) | figure, passage, "cells agree" | the same two; where not found, also "Look at the passage. If the figure or the passage was wrong, undo this tie and make it again." |
| the same, above the result (`calculation-figures.ts:650`) | counts money facts alone | where a figure beneath it wasn't found and that count says nothing: "At least one figure this rests on wasn't found in the words cited for it. The result rests on what a member entered." |
| Case, signed text and complete edition (CD `content.ts:2047`) | "As it was written where it was read: 90,000" | always "As a member of the team entered it: 90,000", true in all three states (a typed "90,000" is found in "90000", so "as it was written" is untrue even then); then a sentence for not found, for can't be told, and the same two for its period |
| the same, at the calculation | nothing | where a figure it counts wasn't found, itself, through money or beneath: one sentence, as on the page |
| Sentences of a case, claims of findings in it (CD `evidence.ts`) | input and result both bear them out | both stand among members' words: a sentence of fact can't rest on them |
| Review copy | the text that will be signed, cut | follows by itself: `copied.ts` blanks no calculation's input; the page `ui/case` draws none |
| Case as data, and the checker's book (`specification.ts:301`) | `figure.asRead` | `inText` and `countsUnfound` described, one sentence each |
| Letters and filings (`slice/filings/src/worked-out.ts:47`) | the typed figure and the result bear out a sentence | neither does where `countsUnfound`; the rest (question, terms, period) does |
| Answers to the assistant (`read_calculation`, `calculations_of`, `read_workbook`) | the figure as of its source | `inText` in the answer; `countsUnfound` in `read_calculation`; one clause in the op's purpose (`model-uses.ts`) |
| The same, text kept inside the team (`kept.ts` `calculationTold`) | digits, no print, no `says` | `inText` stays, as money keeps it: it tells of what a member entered, and quotes nothing |
| A finding resting on it (ui/question, ui/matter, reevaluation) | link and result | unchanged: no input is told there; the calculation is a press away |
| A duty it measures (`unfound.ts` `countsUnfound`) | only money facts asked | typed figures and thresholds too, also beneath: the duty reads undetermined, never met nor late |
| Published short page (`ui/published/src/about.ts:577`), spreadsheet export | no input; an input's number with no source | unchanged: neither names a source. A full copy of the team takes the new part along |

## 3. When it is asked, what is kept
- **At entry only:** `createCalculation`, `takeUpInAnalysis` (both pass `judgedOnce`), `bindWorkbookInput`. A trial doesn't ask; its page comes a step later. A proposal of a machine may carry no figure (`analysis-proposals/src/proposals.ts:87`).
- It is read inside `asFilesStand`, so a file that gives way meanwhile makes it read again. By the member's own eyes, who must see the document.
- **Kept** as JSON in `held_json` under `CALC-… in_text`: `{ [name]: { amount, period? } }`, the name an input's, `threshold`, or a tie's id. No table or column changes. It stands outside `ref`: no fingerprint, result key, file of a case or recompute moves.
- **No daily look.** What is corrected is entered anew: a new calculation, or the tie undone and made again.
- **A file that gave way, an expunged document:** the calculation is gone to everybody in that commit already; `takeWords` (`expunged.ts:282`) deletes every held part of that prefix. Nothing to write.
- **Rows from before** have no such part: each cited figure reads `{ amount: null }`, and `period: null` where one was given: can't be told, and said so. They hold up no case. No case exists, so no signed text changes.

## 4. What is "not found", and what "can't be told"
The reader is money's (`givesAmount`, app/plane `in-figures.ts`). "Not found" needs: the text read whole and by no machine, nothing hidden, no picture with words, every number there understood, at least one of them a number that may be meant, and none that could be the figure in another form.

| Passage | Answer |
|---|---|
| a scan, text read by a machine, a picture, a file not read, a document the text layer lacks | can't be told |
| typed 90,000, prints 9000, or 90000.00 | not found; found |
| a number in words: 9,000 and "nine thousand" | found; under a hundred ("twelve"), or a word left over: can't be told |
| typed as 12%, prints 12% or 12 percent | found. **New:** today every share is passed over |
| typed 12 with no unit, prints 12% (or 0.12 and 12%) | can't be told (`xt1he5`); the page's form sends no unit. The same of 12% typed where £12 or 12 is printed |
| a count with no unit: 30, prints "30 days", "30 permits" | found. **New** for a length of time; the unit isn't judged |
| a count that looks like a year, a date, a page or an identifier's part: 2019 | can't be told |
| another currency than typed, same number; rounding: 4.2 million typed as rounded, prints 4,213,000; or a table "in thousands" | can't be told |
| typed exact 4,200,000, prints 4,213,000 | not found |
| another locale: 9 000, 9.000,50, 1,5 | can't be told where digits may belong together; never "not found" |
| a cell of a table or sheet; some lines of a PDF page | as any text; for lines, the whole page is looked at before "not found" |
| zero, an empty cell, "none"; a range | can't be told, unless a 0 is printed; each end by itself, one lacking: not found |
| a period given: prints another fiscal year surely | its period not found; else can't be told |

Change in the reader: a number carries whether it is a share (`%`, or "percent" or "per cent" after it, which `parseFigure` doesn't read), and whether only its being a length of time kept it out. A figure with no currency takes lengths of time, and shares only where its own unit is `percent`. One with a currency is judged as today but for one thing: £12 is found today in "12 percent", and then can't be told.

## 5. Files
**Ours**
| File | Change | Lines |
|---|---|---|
| SA `contract.ts` | `AnalysisStart.figures: CitedReader`; `Calculation.inText?`, `.countsUnfound?: true` (told by a read and a case, not in lists); `WorkbookBinding.inText?` | 30 |
| SA `state.ts`, `held.ts` | takes the reader; `inText` among the held parts | 5 |
| SA `citations.ts` | `foundIn(state, ctx, cited)`: asks for each figure, period only where given | 20 |
| SA `calculations.ts` | asks in `judgedOnce`, holds in `write`, tells in `calculationOf` (of a workbook by its ties' ids) and the mark in `readRun` | 28 |
| SA `workbooks.ts` | asks with `judgePassage` in `bindRun`, puts it into the held part in the same transaction; `bindingsOf` tells it | 20 |
| SA `unfound.ts`, `for-case.ts`, `model-uses.ts` | typed figures, thresholds; the mark for a case; a clause | 14 |
| app/plane `in-figures.ts`, `compose.ts` | the flags of part 4; `citedReader(text, view)`, whose page look is `foundOf`'s; one line of the start | 38 |
| SU `calculation.ts`, `calculation-figures.ts` | part 2 | 30 |
| edge/words `figure-screens.ts` | 4 sentences | 14 |

**Port's, the smallest change there**
| Package | Change | Lines |
|---|---|---|
| CF `contract.ts`, `calculation-shape.ts` | `inText?: { amount: boolean or null, period?: boolean or null }` on a carried figure; `countsUnfound?: true` on `AnyCalculation`; two optional fields of the shape | 16 |
| CW `contract.ts`, `words.ts` | `label.input_as_read` reworded; 5 new sentences | 20 |
| CC `calculations.ts` | `inputStated` (`:286`) takes `calculation.inText?.[name]`; both kinds carry the mark | 8 |
| CD `content.ts`, `evidence.ts` | the sentences; `calculationTexts` as members' words where marked, in `:514`, `:578`, `:584` | 24 |
| tool/case-checker `specification.ts` | two sentences at `:301` | 2 |
| slice/filings `worked-out.ts` | `calculationTold` leaves inputs, value, denominator, cells out where marked | 4 |

**Sizes.** About 200 lines of code ours, 75 Port's, and the cases. SA stands at 99,994: about 980 bytes come (type of the reader 300, the two fields with their canon line 590, the tie 90) and must go first: the doc of `Calculation` (822 bytes) retells its fields, keep what a name doesn't say (-470); that of `startAnalysis` (1,499) retells how find searches (-400); that of `WorkbookBinding` (289) lists its fields (-130). CF stands at 99,995: about 690 come; go: `CalculationInput` (-200), `IdentifierReadings` (-150), `RecipeCalculation` (-170), `AnyCalculation` and `MoneyFactsGiven` (-190). Money's (99,988) isn't touched: analysis has a reader type of its own, since money's asks a period always. CW, CD and the checker have room.

## 6. Cases
**Old, to be brought along before any run**
- SA `test/workers/support.ts:742` and `:772`: the start gives `figures` (null of both by default, settable); `slots.cases.ts` takes its start from there.
- SA `calculations.cases.ts:178`, `:160` and `citations.cases.ts:187`, `for-case.cases.ts:319`: read, they compare refs, a read with what creation answered, and the case's inputs; none of these has the field, so they stay true if creation tells `countsUnfound` as a read does. The writer lets `createFrom` tell it too.
- SU `test/subjects.test.ts:3113` to `:3139`: inputs without `inText`; only what is sent is asserted, stays true.
- CD `test/support.ts:368` and checker `test/support.ts:760` carry `asRead` without a mark: read as "never asked", the figure shows no sentence; no old case asserts the old label (searched). `slice/publication/test/workers/support.ts:932` the same.
- app/plane `test/in-figures.test.ts`: every row there has a currency; `4.0%` at `:41` and `:56` stays passed over. No row changes.

**New**
1. in-figures: 12% of "12%" found; 12 of "12%" can't be told; £12 of "12 percent" can't be told; 30 of "30 days" found; £30 of "30 days" as today; 412 of "399 permits, 4%" not found; 2019 of "in 2019" can't be told.
2. SA: not found is kept on an input and on a threshold, answered by the read, and key and fingerprint equal those of the same calculation with the reader silent.
3. SA: a tie not found tells it in the workbook and under its id in the calculation; undone and made anew it is asked again.
4. SA: a row from before (no such part) reads as can't be told. SA `unfound.cases.ts`: a duty measured by a typed figure not found, and by one beneath, is undetermined.
5. SU: each of the three states at an input and at a tie, and the result's sentence once, not beside money's count.
6. CC: what a case states of such an input and of a workbook's; CD: the sentences in both forms, and that neither input nor result stands among what the record shows; a mark `countsUnfound: false` is no form.
7. filings: a letter's sentence with that result isn't borne out.

## 7. What is left out on purpose
- **Smaller still, and nearly as true:** reword the one label of the case and stop (1 line, CW). It makes no false claim, but the page, the letter, the duty and the sentences would go on taking the figure for the source's. So the label is changed and the rest is built.
- No lower grade: a grade D "testimony" on a tie would make a workbook "unbound" (`calculations.ts:218`) and bar the case by `v9cwcd`, against "nothing is refused for it".
- The words typed as what a figure measures and how settled it is (`says.measures`, `says.standing.words`) are words entered as the source's too and aren't asked; money facts' aren't either. If it is wanted, it is one flaw for both packages.
- The page draws no threshold's value today, so nothing is said of one there but by the result's sentence; the case names it as the input `threshold`.
- No look by day (part 3). No mark in a trial, in lists of calculations (for `countsUnfound`: each costs a read of every fact), in the spreadsheet export, on the published short page.

## 8. Decided, as rulings
1. **Asked once, at entry, and kept; never asked again.** *Tradeoff:* a scan read anew later leaves "can't be told" standing until somebody enters the figure again.
2. **Kept beside the calculation, not in the input.** *Tradeoff:* whoever draws an input looks its answer up by name.
3. **The case's label says what a member entered, always.** *Tradeoff:* a figure that was found no longer reads as a quotation of its source; the passage itself is quoted where the case has it.
4. **A result worked out from a figure not found bears out no sentence of fact in a case or letter; the calculation may still be published, with the sentence beside it.** It carries on `s9p9w3`, which says so of an amount and of a duty's measure. *Tradeoff:* a finding whose claim states that result can't go into a case until the figure or its passage is put right. This comes only of text read whole and by no machine. It also takes in money facts.
5. **The number alone is judged, not its unit; a share is only ever a share.** *Tradeoff:* 30 permits is found in "30 days", and 12 typed for "12%" can't be told.
6. **Nothing is held up by "can't be told".** *Tradeoff:* figures from scans stand in a case with that said.

**To ask of Arch (canon):** `s9p9w3`: add typed figures and thresholds of a calculation, and ruling 4; its "not built yet" on a calculation in a case then falls, but for which figure it was.

**Other open notices of substrate/analysis met by these lines: none** (`nk11dd1v5`, `nbzz8je6z`, `nc19ynjy1` stay; a refusal keeps no answer to tell). Beside them, `nmnshfj79` (CF `FigureTold`) is met in part: the case says that a money fact it counts wasn't found, not which. To meet it whole, `calculations.ts` of CC asks `factOf` for each figure listed and CF's `FigureTold` takes the same field: some 15 lines more in files Port's reader opens anyway, and best in the same landing.
