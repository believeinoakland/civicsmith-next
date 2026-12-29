fg-analysis-shown: done and committed on claude/fg-analysis-shown (worktree /home/user/fg-analysis-shown). Not pushed, no pull request. It starts at claude/fg-analysis (d23c52fad, not merged) and has origin/main at e96d41c7a merged in, without a conflict. Landing waits for fg-analysis.

DONE
- (a) ui/subjects, Calculation (new file src/calculation-figures.ts). "Work it out" asks for the period, the way of combining and which state counts. The natural resolution stands, nothing else is chosen. A suggestion (`suggestResolution`) stands in a box with a press to take it, and is sent as `accepted`.
  "Look at its figures first" tries the form (`trialEvaluation`, nothing written). It shows the figures it would be made from; or, on `figures_wait`, all of them side by side, none leading, each with "Count this one". Where nobody has said whether figures are one payment or two, the act of saying it (`sayWhetherSame`) stands there.
  A result shows the three, its figures with their periods (folded), and those left out with why (open). Money figures go by amount and kind (`factLabelsOf`).
  A cited figure is asked what it measures, its period and its standing.
- (b) slice/case-facts: `CalculationTerms.figures` and `RecipeCalculation.figures`, both optional; slice/case-document prints them and gives them as evidence; tool/case-checker's specification tells of them; slice/publication judges the new texts (its table doesn't compile without it; the task doesn't name this package). No version moves: version 1 of the format is open until a first case is signed (zsn27p). A case without the fields reads and is keyed as before.
- (c) ui-drawings.md and edge/words (66 sentences; one line in test/read.ts).
- (d) Four tests: three in ui/subjects, one in slice/case-facts. The fixture `worked` in ui/subjects now has what the contract has.

CHECKS
- `pnpm check` of the six changed packages: five passed; edge/words failed on one type not listed, was mended, and then passed. Biome clean, key lists current.
- Type-checked: slice/case-judging, import, public-read, question-reading, ui/published, ui/interface.
- The form and a result were looked at in a browser with made-up answers, at desktop and phone width, light only; pictures and script in this folder's look/. Two small changes after the last look weren't looked at: "Suggested" on one line with what is suggested, and the amount with its currency. The page of a case was printed once by a scratch script and read back.
- NOT tried: that substrate/analysis accepts the recipes the form writes over a period. The one combining the last figure was evaluated by found/calc's own engine in a test; analysis's rule that steps and terms agree (`resolution_differs`) was followed from its contract only. Nor was the refusal's form tried: the test's facts are made from the comment of `FiguresWait`.

CONTRACT CHANGES (`canon merged --dry-run`; "Must act" in owed/fg-analysis-shown.md)
- slice/case-facts: new `FiguresChosen`, `FigurePeriod`, `FigureTold`, `FigureLeftOutWhy`, `InputFigures`; changed `CalculationTerms`, `RecipeCalculation` (used by case-document, case-judging, import, case-checker). Notices: slice/case-preparation (state them), slice/case-judging (src/hour.ts passes over a period's cell as written).
- slice/case-document: `FixedLabel`, `FixedWordKey`, comment of `caseEvidence`. None must act.
- The dry run's other notices are fg-analysis's own. Its notice on ui/subjects is met here: close it with this pull request's number.

NOTICES: none taken. Eight on case-facts, case-document and case-checker, all of item 756 (a home left visible), stay open: nk9v8h8fs nkbsefffz ns23mdbj0 nwygsmhfd n2c034cax nypdmexcm nc4b9vc1x nht6agymd. bob-25-dec-late.md gives them to another job, across packages not named here. Rule 440 holds this merge for them unless the coordinator decides otherwise.

TECHNICAL DECISIONS, each with its tradeoff
1. The screen learns which figures differ by trying the form, since the shell gives a screen no refusal of an act. Cost: one more press; a member who presses "Work it out" first reads the refusal's sentences.
2. The form writes the steps for a period into the recipe (each count or sum taken period by period, then added), and takes them out again. A recipe that groups by something besides can't go back to natural and says so.
3. A share asks for no period: its part must be of the very rows of its whole. A share over a named period needs a condition on its rows.
4. A period given as a fiscal year is every body's (`*`). A calculation made over one body's keeps it, as "As before".
5. An average is rounded to 12 places, half to even, the default fg-analysis states.
6. Choosing a figure doesn't try the form again by itself, so that two tables or cited figures can be chosen to stand beside each other.
7. No form begins a calculation from cited figures; there was none, and the task asks for none. They are asked about where a calculation that has them is worked out again. A figure tied to a workbook's cell isn't asked: `bindWorkbookInput` takes nothing of it.
8. A case names a money fact by its id in the team's record, with no amount. A stranger can't look it up, but the team can point to it.
9. A sentence of a case may rest on how many figures counted, their standings, the days reached and how many were left out; never on ids or names.
10. Of an input not carried in a case, only counts and days are told, no figure.

QUESTIONS FOR BOB: none.
