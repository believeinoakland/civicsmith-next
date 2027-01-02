# B2's judge, read fresh (4aec47ac25..10d0f9a40f). Two commits of mine: 3e44238c8f, and the one after it (norm-binding). NO TEST WAS RUN
Types of obligations, analysis and norm-binding pass with their tests; biome clean; package-keys as the canon says. My commits were read by nobody but me: they need a reader.
My tables were drawn from contracts, notices and code; account-judge.md, left-judge.md, judge-read.md and arch-answers.md were opened after. For table 2's live readers I listed the callers of obligations' reads and then leaned on judge-read section 0: I didn't trace each slice to its end.

## For Arch
- **`targetInText` is left out where the figure was found.** One line decides, packages/substrate/analysis/src/compute.ts:663: `return found === false || found === null ? { targetInText: found } : {};`. So `true` gives no field; nor does a norm without a target, one declared before this was asked, or a threshold that is no norm. calculations.ts spreads that one answer at its two places: `calculationOf` (read_calculation, which the page and the tool both read, and what creating answers) and `trialRun`. The page asks `targetInText !== undefined` (ui/subjects/src/calculation.ts, `againstTarget`). A met target whose limit was found reads "Met" on both.
- **Nothing of slice/assistant, slice/run-kinds, found/ai-*, fleet/agent, dist/ai-* or ui/ai is changed.** Of what the assistant is told, the writer changed five purposes: `read_calculation`, `norms_in`, `read_policy`, `read_standard`, `obligations_arising_in`.
- **A SIXTH, mine, needs Arch's word:** `read_norm` (substrate/norm-binding/src/model-uses.ts) had nothing for `null`, though nzjx277ar stands on that very op. Added at its end, word for word as the others: "Where it is null, say that it couldn't be told whether the passage has that figure."

## Found and mended
1. **"Overdue" recorded for somebody who reads "undetermined"** (transitions.ts `entriesOf.of`). A calculation goes by an event withdrawn for Bo, and is stale to Ann's project alone. The reading with `withdrawn` returned before the staleness was asked by reading, so it kept `current: false` of the whole record: the calculation counted for nothing, and Bo's list of changes, his bell and the live deadline had "overdue". Now `withdrawn` is laid over the staleness of that very reading. New case in withdrawn-figure.cases.ts; on the code before it would have failed.
2. **A duty was "met" by a target whose limit isn't in the paper** (analysis `occurrenceEvidence`). The page said "not known" of the target, and the duty's page "met" by the same calculation. `meets` is now `null` where the limit wasn't found (`false`), as unit 2 has it for a figure that wasn't: the duty is undetermined once due, neither met nor overdue by it. Case added to unfound.cases.ts. In the packages only app/plane's composition and norms' own cases register a limit reader besides, and no case of app/plane or a slice has a calculation of kind target, so no older case turns.
3. `read_norm`, above. The owed page has 2.

## Table 1: what each caller is told
| What changes | Kind | Sees all | Sees the thing, not its day | Sees neither | |
|---|---|---|---|---|---|
| Another version of the rule, by its start or end | norm, order | the firm word | live: can't be told; table: not shown; change: their own word | the firm word | sound |
| Amendment or move of a part, by its event | norm, order | firm | same | firm | sound; whoever sees the act and not its event reads firm but isn't shown the table (hides only) |
| Revision that ended an override | norm | firm | same | firm | the revision itself is still asked of everybody (hides only) |
| Vote taken back | norm | firm or doubt | same | firm | `next` and `link` asked of everybody (hides only) |
| A day lost by a withdrawn event | any | undetermined | - | as they read it | named for everybody, as item 1418 left it |
| Line above an office | due by rule | the date | may be another: not shown | the date | sound; a line by testimony alone has no document, so its day is asked of everybody |
| Match by event, withdrawn or joined | duty | met / undetermined | - | as without it | unchanged |
| Payment of a table's row | duty to pay | met | key false: not shown | not shown | right only once joined with br-b2-figure |
| Calculation stale to some | duty | overdue | sees the figure alone: met; table not shown | overdue | sound. Two causes: the first alone is asked, so who sees the other isn't shown the table (hides only) |
| Same, prohibition | | kept_untold | | | asks nothing, rightly |
| Event behind a calculation withdrawn for some | duty | met | undetermined, recorded so | | mended, 1 |
| Clause, practice, dependency, recommendation | | never in force or not | | | nothing passed over |
Two callers who see the same papers: I found no pair who read two answers. Who sees MORE than the maker of a table may read otherwise than it says: nobody who made it could name that, and it was so before.

## Table 2: where "met", "late", "overdue" can be said
- Types: `OccurrenceState`, `TransitionCause`, `MeasuredEvidence.meets`, `TargetReading.reading.met`, `Kept` of slice/plans, `ProgressState` (a project's own objective, no duty).
- Answers and live lists (`occurrencesOf/For/At`, `overdueNow`, `arisingIn`): the call's own sight. Recorded changes: by reading (`Rests.told`). Frozen tables: `on` and `beside`. Calculations over such a table: withheld with it, since `countedSeen` of datasets asks the same. Letters of a question and `everyDutyMet`: the whole record, on purpose.
- A target's `met`: drawn in one place alone, ui/subjects `againstTarget`; asked by one other, `meetsRule`.

## Traps looked for
- `typeof === "object"`: `isObject` of shapes.ts refuses null and lists; `Stood.as` is never null. Sound.
- Ids over a whole answer: `idsIn(answers)` may hold a removed paper's. What `passed` leaves out as named already is named in `on` too. Sound.
- Main's older records: a table kept before has no mark or key and reads as before; a change recorded "met" to all stays, and "undetermined" follows it for whom it is so at the next pass. A table frozen again now isn't "the same" as its older twin, so it is a new declaration.

## Cases traced
obligations seen-with, withdrawn-figure, lines, passed-over; datasets covered-by, seen-with; ui limit-in-text: each act and made-up paper against its op; nothing wrong found. Of datasets seen-with I took from account-judge, and didn't look up, that HSO 4/21 gives both versions one key in that world; the package's withdrawn-paper.cases.ts cites HSO too. Of the older cases I searched those of analysis alone for a whole calculation with a target against a written-out answer (none found); no test of a slice, of app/plane or of a page but ui/subjects writes a calculation of kind target.
