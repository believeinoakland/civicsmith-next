# Left (both builders)
Branch claude/sm-b24-figures. origin/claude/br-case-holds was merged at 5be9360f42, and may have moved since.
origin/claude/br-case-holds and origin/claude/sm-b24-joint were merged twice more by builder 2, all clean. Nothing of A or B is left to build.

## To run (whole suites, by the last reader, after the mends)
app/plane, substrate/money, substrate/obligation-forms, substrate/obligations, slice/contradiction-acts, slice/determinations, slice/export, slice/breach-effects (an old case of it changed).
Builder 2's: edge/words (test/say.test.ts holds the new sentences), ui/subjects, ui/document, ui/matter; ui/action for its three wordings. Types of all five, and of substrate/obligations after the merge, passed.
Ran and passed, each once: ui/subjects figure-in-text.test.ts and money-compared.test.ts, ui/document amount-unfound.test.ts, ui/matter figure-unfound.test.ts. No needless run.
Money's contract changed, so whatever uses its items is due too, by `pnpm check`.
Ran and passed: the four new test files (in-figures.test.ts again after the first reader's mends). Types passed: the tests of the 127 projects of packages that name money, determinations, export or obligations.
Not covered by a case: the new columns and the item of slice/export (its old case holds that each row has only fields that the schema names); `inText` of `FigureRead` where it is `false`.

- No case draws: the mark on a duty's limit, in the picture of Person, among the figures to bring in, on one set aside, and on an adjustment; each is one call of `amountDoubt` or `doubtsOf`. Nor the link of a payment's day to the Timeline by its address.

- The last reader (982aa67789) changed words of Money trail, ui/subjects money-figures.ts, money-states.ts, due-limits.ts; the types of edge/words and ui/subjects passed, and figure-in-text.test.ts ran once more, alone, and passed. The suites above stay due, none more.

## Notices to raise
The eight texts beside this file, and the question for Arch in pr.md. ids.txt: nygr4g9e9 and nsexq9g6s are whole only with the texts raised that pr.md names beside each.
