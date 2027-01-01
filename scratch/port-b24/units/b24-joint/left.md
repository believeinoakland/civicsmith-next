# Left of the joint (units 1 to 7)
Nothing to build here now; one thing once Port's joint is on main (next part). Not run: any whole suite. Types of everything that the round changes and of what stands on it pass (227 tasks, 0 failed, on 1fa2d2440c, and again 227 once b24-time was in; after that only a page under docs).
Ran and passed, each once: slice/action-dates day-untold and day-unfound, ui/projects action-dates (again after its words changed), ui/subjects due-date-leads; before, told2's seven; by the units, substrate/time ids-seen and substrate/obligations joined, substrate/time grade-read, passage-links, link-withdrawn, ui/subjects day-grades, link-by-passage, dates-and-links.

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
- substrate: time, calendar, money, obligations, obligation-forms, datasets (reads `standsOn`)
- intake: text, withholding, interpretation, member-sign-ins
- found: redaction, jurisdictions, recognisers, rule-questions (the last two read `other_abbreviations`)
- slice: content, action-dates, plans, plan-replies, filings, public-read, register-list, register-imports, ai-use, ai-catalog
- their test worlds alone changed: slice/counsel-packets, slice/escalation
- slice/determinations (relates events and withdraws links by time's changed operations)
- app/plane (its start gives `contents` to slice/action-dates)
- slice/export, slice/restore, tool/team-copy
- ui: action, ai, assets, document, entry, find, home, matter, projects, question, settings, subjects
- edge/words
- In ci alone: ui/shell. Comments alone, nothing to run: found/passages.
- slice/case-checks uses `planImport` and `importRegister`, whose comments alone changed: nothing to run for this.
Changed old cases that haven't run since: substrate/obligations none; slice/plans day-unfound; slice/public-read face; slice/filings own-words; found/redaction pdf-compact-names; ui/question evidence; ui/find find; ui/subjects subjects; told2's: slice/ai-use calls, slice/ai-catalog own-ai, test/declared of these two and of intake/member-sign-ins, ui/ai ai, ui/entry entry; tool/team-copy taking, complete, putting-back; ui/settings settings; substrate/time import (its made-up scheduler is `class:scheduler`).

## Already raised, open, and not met here (nothing to raise)
njtpakgw0 (waits for the screen that joins events), nzt0a6de7 and n2b587d4h (beside np05e9esh), nx139b0s0 ("csv" in ui/published and ui/case; above).
nb4fhdsha (withdrawing an event; five questions in ../b24-time/paper-read.md §4).
../b24-gone/notice-read-anew.md is nfaek133w, met here.

## Still to raise
../b24-joined/notice-split.md (`substrate/time`, weight 2): it names `eventIdsSeen`, which main doesn't have yet, so after the landing, or on `splitEvent`. notice-measured.md is raised (nbzz8je6z).

## Still nobody's
- An empty press still says nothing in seven places that nem8qtj4x doesn't name: ui/case finding-document.ts:60 (Port's); ui/settings ties.ts:273, translations.ts:86, bias-writing.ts:324 and 388; ui/intake source.ts:957; ui/matter figure-from.ts:202 (a year). No notice is raised on them.
- Not proved by a case: ruling 76, by the code alone (slice/ai-use src/counts.ts `sendCounts`); the empty press in ui/action, ui/projects, ui/question, ui/subjects and a plan (ui/matter plan-looking.ts).
- "Seen, not built" of ../b24-picture/left.md.
- PDF's own `MacExpertEncoding`, named by the PDF's font (../b24-files/left.md).

## Room in contracts (of 100,000)
ui/shell 99,985; intake/text 99,964; slice/plans 99,814; substrate/time 99,787; substrate/obligations 99,323. A unit still to come that adds to one shortens first.

## Needless runs: none here; 5 over all units
