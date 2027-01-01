# Left of the joint (units 1 to 7, and the rows of a table)
Nothing to build here now; one thing once Port's joint is on main (next part). Not run: any whole suite. Types of everything that the round changes and of what stands on it pass (227 tasks, 0 failed, on 1fa2d2440c, and again 227 once b24-time was in; after that only a page under docs).
Types once more, 227 of 227, with figures in (on 255151143; after that only a page under docs).
Types of what rows changes and of what stands on it: 226 of 226, 0 failed, on 857cfcb318 (types6.txt); after that only a page under docs.
Types of what find changes and of what stands on it, intake/file-safety's too: 227 of 227, 0 failed, on its merge (types7.txt).
Ran and passed, each once: slice/action-dates day-untold and day-unfound, ui/projects action-dates (again after its words changed), ui/subjects due-date-leads; before, told2's seven; by the units, substrate/time ids-seen and substrate/obligations joined, substrate/time grade-read, passage-links, link-withdrawn, ui/subjects day-grades, link-by-passage, dates-and-links; figures': app/plane in-figures, substrate/money in-text, substrate/obligations and slice/contradiction-acts figures-in-text, ui/subjects figure-in-text and money-compared, ui/document amount-unfound, ui/matter figure-unfound; find's: slice/find short, intake/text counted, intake/interpretation newer, intake/acquisition told.

## Once Port's joint is on main (nx139b0s0; Port agreed to these lines, and only then)
Cells of a CSV file: where the extent's `sheet` is "csv", the cells are told alone. Neither file is to be changed before.
1. packages/edge/words/src/words/outside/screens.ts, after "screen.published.place-range":
   `"screen.published.place-cell_alone": { en: "cell {cell}" },` and `"screen.published.place-cells_alone": { en: "cells {range}" },`
2. packages/ui/published/src/rules.ts, above `placeIn`:
   `/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */`
   `const NO_SHEET = "csv";`
   - case "sheet-cell": `return [extent.sheet === NO_SHEET ? { key: "screen.published.place-cell_alone", values: { cell: extent.cell } } : { key: "screen.published.place-cell", values: { cell: extent.cell, sheet: extent.sheet } }];`
   - case "sheet-range": the first part likewise, `place-cells_alone` with `{ range: extent.range }`; `...run(extent.run)` stays.
   - `readAt`: `label: labelOf(extent)` in place of `label: extent.ref`, with
     `const labelOf = (extent: Extent): string => "sheet" in extent && extent.sheet === NO_SHEET ? (extent.kind === "sheet-range" ? extent.range : extent.cell) : extent.ref;`
     Check by types that `cell` and `range` are always there on the two kinds.
   src/left-out.ts takes `placeIn`, so it follows.
3. packages/ui/case/src/case-home.ts: `Placed` gains `sheet?`, `cell?`, `range?` (strings); in `placedAt`, before the page is asked:
   `if (sheet === NO_SHEET && range !== undefined) return said({ key: "screen.document.cells", values: { cells: range } });`
   `if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });`
   with `NO_SHEET` as above, exported. src/left-out-stated.ts follows.
4. packages/ui/case/src/review-file.ts, `thingNamed`, a document's place (the type of `thing.place` is to be looked at first): in place of `safe(thing.place.ref)`, for such a sheet `word("screen.document.cells", { cells: range })` or `word("screen.document.cell", { cell })`, else `safe(thing.place.ref)`.
Cases: one small file in each package: a range, a cell, a cell of a sheet by a name of its own. Old cases that name "csv" are looked for first.
ui/document tells them alone already (src/parts.ts `placeOf`), so nothing is to be built there.



## To run, each once, when the last units are in and Port's joint is on main
- substrate: time, calendar, money (and by its contract whatever uses its items, as `pnpm check` finds it due), obligations, obligation-forms, datasets (reads `standsOn`)
- intake: file-safety, acquisition (both by b25-find), text, withholding, interpretation, member-sign-ins
- found: redaction, jurisdictions, recognisers, rule-questions (the last two read `other_abbreviations`)
- slice: find (b25-find), content, action-dates, plans, plan-replies, filings, contradiction-acts, breach-effects (an old case changed), public-read, register-list, register-imports, ai-use, ai-catalog
- their test worlds alone changed: slice/counsel-packets, slice/escalation
- slice/determinations (relates events and withdraws links by time's changed operations; `FigureRead`)
- app/plane (its start gives `contents` to slice/action-dates; the reader of figures, src/in-figures.ts)
- slice/export (two columns of figures more), slice/restore, tool/team-copy
- ui: action, ai, assets, document, entry, find, home, matter, projects, question, settings, subjects
- edge/words (rows too: recipe-words)
- found: ai-exchange, ai-jobs (rows; beside-a-recipe.test.ts and conditions.test.ts of ai-jobs haven't run since they last changed)
- In ci alone: ui/shell. Comments alone, nothing to run: found/passages.
- slice/case-checks uses `planImport` and `importRegister`, whose comments alone changed: nothing to run for this.
Changed old cases that haven't run since: substrate/obligations none; slice/plans day-unfound; slice/public-read face; slice/filings own-words; found/redaction pdf-compact-names; ui/question evidence; ui/find find; ui/subjects subjects; told2's: slice/ai-use calls, slice/ai-catalog own-ai, test/declared of these two and of intake/member-sign-ins, ui/ai ai, ui/entry entry; tool/team-copy taking, complete, putting-back; ui/settings settings; substrate/time import (its made-up scheduler is `class:scheduler`); substrate/money reads; slice/breach-effects figures; slice/contradiction-acts, by its world.ts alone.

## Already raised, open, and not met here (nothing to raise)
njtpakgw0 (waits for the screen that joins events), nzt0a6de7 and n2b587d4h (beside np05e9esh), nx139b0s0 ("csv" in ui/published and ui/case; above).
nb4fhdsha (withdrawing an event; five questions in ../b24-time/paper-read.md §4).
../b24-gone/notice-read-anew.md is nfaek133w, met here.

## Still to raise
Held against the canon on 1 January 2027, by what each says. Three texts:
- ../b24-joined/notice-split.md (`substrate/time`, weight 2): it names `eventIdsSeen`, which main doesn't have yet, so after the landing, or on `splitEvent`. nrsnf3mcc, open on `splitEvent`, says something else (that a joining can't be taken back).
- ../b24-figures/notice-tie-to-event.md (n4.md is an older wording of it; `substrate/money` `recordFact`, weight 3). nsexq9g6s closes only then.
- ../b24-rows/notice-or.md (`found/ai-jobs` `ProposedRecipe`, weight 3): an "or" that holds a list, or a wrapped recipe, around "always" is unwrapped, so that all its conditions must hold. The unwrapping is `found/ai-exchange`'s, and on main too; the mend lies in ai-jobs src/unasked.ts, so after the landing.

Raised already, the other seven of ../b24-figures: case-conflict (n1) is ngb2rr4r5; case-calculation (n2) nmnshfj79; objective-total (n3) nrn8m1a9f; cited-figure n8myk6ymt; differing-figures nc19ynjy1; resting-figure and found-figure together nvfsxd2z9. So nygr4g9e9 is whole. Of ../b24-joined notice-measured.md is nbzz8je6z.

For Arch: folds 16, 17 and 18, and the question on ruling 107 (pr.md). His count over the stored answers, on the head of rows, before the landing: how often a right answer now goes back, and for which names (`src/unasked.ts` of found/ai-jobs; ../b24-rows/left.md).

## Still nobody's
- An empty press still says nothing in seven places that nem8qtj4x doesn't name: ui/case finding-document.ts:60 (Port's); ui/settings ties.ts:273, translations.ts:86, bias-writing.ts:324 and 388; ui/intake source.ts:957; ui/matter figure-from.ts:202 (a year). No notice is raised on them.
- Not proved by a case: ruling 76, by the code alone (slice/ai-use src/counts.ts `sendCounts`); the empty press in ui/action, ui/projects, ui/question, ui/subjects and a plan (ui/matter plan-looking.ts).
- "Seen, not built" of ../b24-picture/left.md.
- Of figures, by no case: the two new columns of slice/export; `inText: false` of `FigureRead`; the mark on a duty's limit, in the picture of Person, among figures to bring in, on one set aside and on an adjustment; the link of a payment's day to the Timeline by its address.
- PDF's own `MacExpertEncoding`, named by the PDF's font (../b24-files/left.md).

## Room in contracts (of 100,000)
ui/shell 99,985; intake/text 99,996; intake/interpretation 99,996; substrate/money 99,869; slice/plans 99,814; substrate/time 99,787; slice/determinations 99,737; substrate/obligations 99,323. A unit still to come that adds to one shortens first.

## Needless runs: none here; 5 over all units

## From Port #44 (05:29 UTC), to run once its heads are joined, lowest first
claude/br-case-words: slice/case-words, case-document, question-reading, contradiction, reevaluation, case-checks, docket-signing, edge/words, tool/case-checker, ui/published, ui/case. `edge/words` bound.test.ts needs main's new list entries: main goes in first. Its nine new files have passed.
claude/br-cover: named with its head (found/redaction, ui/document and what rests on them; br-clean: found/images).
From b25-measure: substrate/analysis. From b25-csv: ui/published, ui/case, ui/subjects, edge/words. From b25-flag: substrate/time, slice/project-stances, slice/project-journal, slice/projects.
From br-clean: found/images, edge/words, slice/renditions, ui/case.
From br-cover: found/redaction, intake/withholding, slice/renditions, edge/words, ui/document, app/plane, and what rests on the changed contracts (slice/case-evidence).
