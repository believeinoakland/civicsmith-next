# Third reading of claude/sm-b20-stale (n3d4cwks4): is what a mark names complete?

Read d741ad577b from the code before read-1, read-2 and pr.md. Two gaps found and mended in one commit (0444b76fb7). **Sound with it.**

## Everything a reading turns on, held against what is named

| Read in the judging path | Seen by | Before | Now |
|---|---|---|---|
| Payment given, or counted or left out as the calculation was made | needed to see the calculation | not named, rightly | same |
| Another payment: state, adjusted, or named by an act, withdrawn too | its paper | named | by its own id |
| The same, a row of a table that names a party through a crosswalk | the crosswalk's paper too | **missing** | by its own id |
| The same, a row of a table made in a project hidden later | the project | **missing** | by its own id |
| Act that says one or two | every payment that it names | named | by those ids |
| How settled a figure is, by a passage | that paper | named (counted, left out, waited for, every state) | same |
| The same said without a passage, a withdrawal, a date or a period given by a member | everybody | nothing to name | same |
| Which paper a table's row is read by now (its order, its standing) | that paper | named | same |
| Dates that order papers | those papers themselves | named | same |
| Period of a fiscal label | profiles and the team's own statement | nothing to name | same |
| Table input, a state beside it, the table that passed it: each declaration | paper, and project | paper named, **project missing** | both |
| `unordered`, `supersededBy` of a table | as the tables above; a new link among inputs changes only by one of these or by the table that passed one | named | same |
| How settled a table is, its period, what a member said of it | passage; else everybody | named | same |
| Cited figure | needed to see the calculation | nothing to name | same |
| Set, draw, calculation | not judged with the figures; they mark by other causes | n/a | n/a |
| Events and lines of payments | more sight only parts payments; what a payment concerns is fixed as it is recorded | left out, rightly | same |
| Target: binding, force, overrides, versions, portions, withdrawal | `ruleStands` with `wide`, `withdrawnPapers` | named, filtered by sight | same |
| Target: events | papers that attest what they date by, named; a testimony or a source's row is seen by all | rightly left out by id | same |

**The other side.** Every name is now filtered by the reading's own sight (`state.shows`), the very test by which a mark concerns somebody, so no mark is dropped at once by its own names.

## By construction, where it can be
- For payments it now is: `state.sees` of a payment's id asks money's own resolver (`seenRow`). A way of being seen that money or datasets gains later is covered with no change here.
- For tables it is by `countedThrough`, datasets' own list of what each declaration takes to be seen.
- **One list for all** (the walk of `limitsUnder`, whose id kinds are typed) isn't right for this: it holds all that could bear for any reader. It would name letters that had no part, and the case "a letter limited since ... and one that had no part in it nothing" (stale-for) holds the opposite.
- The larger way, not built: `judgeFigures` and `moneyCounted` answer with each read what it was seen by, in a record typed by input kind, so that a new kind of input doesn't compile without its row. It changes the types of substrate/money, money-sums and analysis for no gap known now. What stays by hand is a new kind of input that is judged with the figures.

## Not certain, and small
A project hidden is as a paper limited: hidden at once from whoever isn't in it. That the feed's instants fall away so is the same tradeoff as ruling 7.

## Run
Types of analysis, twice (once for each version). `pnpm once` of stale-now.test.ts, twice: the first failed in one of seven, since I told a project by the form of its id, which the tests' own projects don't have. One avoidable run. The second passed, seven cases. Each new case fails without the mend by reading; not run so. No suite. stale-for.test.ts, limits and the rest of the package run with the suite still owed (left.md).
