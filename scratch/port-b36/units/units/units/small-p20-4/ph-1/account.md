# ph-1: account
Branch claude/ph-1, commit b7696c8de, one commit over f98a4f4a3 (836). Not pushed, no pull request: neither was asked for.
`pnpm check` of found/jurisdictions, substrate/datasets, substrate/analysis, tools/template: passed (85 tasks ran, 0 failed). Biome is clean on the four folders.

**Done**
(a) found/jurisdictions, src/contacts.ts. The pattern finds what may be a number; digits joined to it by a dash or a point are then judged as one run (`runAt`): all whole numbers, each is found; a parcel's (3-4-3, 3-4-2, 3-4-3-2, one same sign) or ten digits 3-3-4 that no North American number can be, none; anything else, the whole run. "555-0100.12" and "555-0100-0107" are found whole; "024-0481-012", "-12" and "-012-00" stay.
  Like of the flaw, mended too: ten digits run together with something joined ("5105550100-0107") were lost; after a number with its area code the joined digits were left standing.
(b) substrate/datasets: the sheet's name is cut before it is held or shown, and held with the sheet's place (inside the `extent` JSON, no migration), by which it is found again, as when a table's types are corrected.
  Like, in substrate/analysis: the names of a workbook's sheets, and the names it defines, are cut wherever they stand (cells, formulas, lint, bindings, recomputes; src/sheet-names.ts), and in a proposal held, or taken up with changes.
(c) tools/template: what a hold stops is set apart and tried again a day later, so the wake is an instant to come and the feed goes on past it. README says so.
  On main no package copied the fault. By grep I looked at every consumer that reads `documentsGone` or asks a hold in its run: contradiction, import-keeping and understanding wait a day, as do standing (upkeep) and inbox (an hour); the others hear a feed without asking a hold, or go on under one. No notice raised.
(d) Cases added in the test files that are there. No case of another user of `contactFinder` holds such a run of digits (grep), so none was run.

**Existing assertions changed** (localities.test.ts): "12-555-0100", "225-0110-045-0000" and "024-0481-555-0100" stood among what is no number; by this task's rule they are found, and moved to that list.

**Contract changes, comments only; no signature, no code.** `canon merged --dry-run`: no contract notice would be raised.
- found/jurisdictions `contactFinder` (readers-civic, recognisers, register-files, interpretation, case-drafts, docket, registers, renditions, review-copies and others)
- substrate/datasets `SourceExtent`, `bindingResolver`, and the rule on what is left out (edge/words, ui/find, ui/subjects, app/plane)
- substrate/analysis `addWorkbook`, `bindWorkbookInput`, `proposeToAnalysis` (edge/words, ui/subjects)
"Must act": none for each, in docs/engineering/slices/port/owed/ph-1.md, which also has one sentence for the canon (w57fr8).

**Notices mended:** n7qrn5h6z, n8a1e7ft1. Both are still open; whoever lands this closes them. Open on substrate/analysis and not this unit's: n6pntc9rk, nn4vka7ja; by the rule of item 440 (`canon notices --below`) they stand in the way of this merge, since the unit changes that package.

**Technical decisions, with their tradeoffs**
1. A run beginning with 0 or 1 that is no parcel's ("024-0481-0107") is found: the task's "only where". The flaw notice says a number's first group begins with 2 to 9. Cost: some file numbers are marked.
2. Ten digits run together with others joined before or after are found, also "2024-5105550100" and "5105550100-abc". Cost: some long identifiers are marked. A decimal's fraction ("0.5105550100") stays.
3. The money passage of a table whose sheet's name was cut is the whole document, since a passage is found by the sheet's own name. Cost: a less exact place, for those tables alone.
4. The workbook is read for its sheets' names only where the given name is cut. It is then held to a workbook's bound of 250,000 cells, not a table's million, and refused `table_over` past it.
5. Where two sheets are left alike, analysis adds the place, "(2)"; datasets refuses the shown name (`port_refused`) and takes the file's own. An assistant's proposal of such a sheet can be taken up only with the name edited; the contract says so.
6. A defined name that is cut is held as `left_out_1` and so on, so that formulas can still call it. It is shown nowhere.

**Possible question for Bob (not raised)**
Entry vkn739, w57fr8. A column's heading that itself holds a person's number ("Pat Lee 510-555-0123") is kept as written: the contract of substrate/datasets says so, since a member writes it (lo-2). The task says a sheet's name is searched "as a column's heading is", but headings are not searched. Options: (1) leave it so; cost: a number in a heading can be published with its table. (2) cut it as the sheet's name is; cost: recipes name columns by heading, so two cut alike need telling apart, and the file's heading row must still be known. (3) refuse a declared heading that holds one, so the member writes another; cost: one more refusal and its words, and the file's own heading row must still be left out of the rows. Recommended: (3). Meanwhile it is (1), as the contract has it.
