# What is left of claude/sm-b22-money, after its second reader

origin/main (with claude/br-walk-joint) is merged in, the marks are drawn, everything is pushed. Passed: types of ui/subjects, edge/words, ui/find, ui/home, ui/settings, ui/entry, ui/action, app/plane; `biome ci` 0 errors; package-keys right; `merged --dry-run` raises no contract notice; `r1-kept.py check` 0 not kept, no TWICE.

## To run (the next reader, once, after their mends)
`pnpm check packages/ui/subjects packages/edge/words`. A mend changes the types: run those of ui/subjects again first.
Already passed on this code, not to run again: packages/substrate/money, money-sums, organisations.
Not ui/find, ui/home, ui/shell, slice/*: only texts of theirs changed, and no test names one.

Cases that have never run:
- marks.test.ts (new, all six), walked by hand. First alone, by `pnpm once`.
- calculation-held (a calculation beneath; two lines new: one held to days within, stated for a year), money-found (alike figures; the figure that another changes), money-compared (alike events).
- subjects.test.ts: "what was committed against what was paid" (`compared`); the rule in force on a day; a table with a column of days. Made-up duties (five) have `versions` now, three of these and the power `adoption` whole; the event and the date offered have `inText`.

## To read: the marks (1f0c643c32)
- `dayDoubt`, `doubtsOf` (parts.ts); `clauseSaid`, `workedOut` (due-working.ts); `dueDoubt`, `rowOf` (due-date.ts); power.ts; standard.ts; acts-table.ts; timeline-forms.ts.
- In the list of a duty's times the mark is left out where the reason is `due_day_not_found`, which says it.
- A proceeding's list of what its orders require shows a day with no mark: its op answers no `dueInText`. Each day there leads to the page that has it.
- The rows of br-walk-people stay with subjects-1.

## Before the merge, for the coordinator
- Raise notice-*.md of this folder. notice-ui-subjects.md was raised inside nsexq9g6s, which stays open for the three acts and isn't in ids.txt.
