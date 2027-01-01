# Left (builder 1)
Branch claude/sm-b24-figures. origin/claude/br-case-holds was merged at 5be9360f42, and may have moved since.
Nothing of A-1 to A-3 is left to build. A-4 and B are builder 2's.

## To run (whole suites, by the last reader, after the mends)
app/plane, substrate/money, substrate/obligation-forms, substrate/obligations, slice/contradiction-acts, slice/determinations, slice/export, slice/breach-effects (an old case of it changed).
Money's contract changed, so whatever uses its items is due too, by `pnpm check`.
Ran and passed: the four new test files (in-figures.test.ts again after the first reader's mends). Types passed: the tests of the 127 projects of packages that name money, determinations, export or obligations.
Not covered by a case: the new columns and the item of slice/export (its old case holds that each row has only fields that the schema names); `inText` of `FigureRead` where it is `false`.

## For builder 2
- `FactLabel.inText`, `FigureState.inText`, `MoneyFact.inText`, and `FigureRead.from.inText`: `{ amount, period }`, each `true`, `false` or `null`; the whole absent of a table's row and of a figure that rests on another: say nothing then.
- docs/engineering/slices/port/owed/b24-figures.md names ui/subjects, ui/document and ui/matter as who must act: that is this landing. Add a line for the words.
- Made-up facts in tests needn't have it, since it is optional.
- substrate/money CLAUDE.md is up to date with it. ui/* were not touched.
- For the sentence of an undetermined duty nothing new is needed: `amount_unsettled` and `due_day_not_found` have their words.

## Notices to raise
The four texts beside this file, and the question for Arch in pr.md.
