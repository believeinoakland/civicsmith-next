A package that rests on how an office is read can now tell that the office was corrected to another and then confirmed again, though the answer is the same as before. This mends the flaw `n6bmcr5dn` (`officeReadAs` of `substrate/organisations`), one of those found on main that no job had (rulings 531 and 533).

## What it does

- **`officeActsMark(organisations, office)`** is new, beside `officeReadAs`. It answers an opaque mark of the latest act on the office and on each office its corrections lead to. The mark changes with every act kept on any of them, stays the same while there is none, and never returns to an earlier value. It applies no sight and is told to nobody.
- `officeReadAs` answers as before. Both now go by one following of corrections (`followed`, in `src/office-acts.ts`).
- There is no new table and no migration.
- The stale title of `vkn739` is brought up to the canon's in comments of the package. Nothing it promises changed.

## How it was checked

- One new case in `test/workers/lines.cases.ts`: the mark differs after an office was corrected and confirmed again, also where that office is one that corrections lead to, and is the same when asked twice with no act between.
- `pnpm check packages/substrate/organisations` passed on the final code: 28 tasks, 26 of them from the cache.
- A second agent read it and found one thing, a stale canon title, which is mended.
- `main` was merged in after that. It brought documents alone, so nothing was run again.
- The key lists are what the canon says.
- **Not tested in the repository:** that a team's copy put back answers the same mark. It is read from the contract of `kernel/store`'s `restoreRows`, and a probe over a copy of the rows found it so.

## Contract changes, and who must act

- `officeActsMark` -> none: new, and nothing on `main` uses it.
- `ContactInText` -> none: only the title cited above it changed.

`canon merged --dry-run`: "The merge would raise no contract notice."

## Technical decisions (text for a §6 item)

> **An office's acts are told by a mark, not a feed.** 26 December, the session (technical). A held check is void as soon as anything it covered changes, and stays void when the change is undone (`4v8k5m`). `officeReadAs` answers the present alone, so an office corrected and confirmed again between two looks went untold. The notice offered a feed of the acts, or an opaque version of what the answer rests on; the second was taken, as the smaller. (1) The mark moves with every act kept on the office or on one its corrections lead to, also when an office never corrected is confirmed for the first time. *Tradeoff:* a held check resting on that office is then void and is run again, though nothing it states changed. An act that leaves an office as it was is not kept, and moves nothing. (2) The mark is worked out at each asking from the acts themselves, not kept in a row. *Tradeoff:* one indexed read for each office on the way, as `officeReadAs` makes, against a row to keep in step. *Reading:* it never comes again because acts are only added, each with a greater `seq`.

## What is left open

- **`slice/determinations`**, whose code is not on `main`, has still to take the mark into its `DeterminationMark`: one line, given in [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-21-1/docs/engineering/slices/port/owed/fl21-1.md). It belongs to that package's own branch. Until it is in, a case held there would keep its check through such a change.

Known faults in what this changes: none. Questions for Bob: none.

## Notices

- `n6bmcr5dn`: met whole. This pull request closes it.
- `n10tfk990` (`setStatus`) and `n3tfbfaem` (`startTime`), flaws of `substrate/time`, which this package uses, stay open. Both ask for changes inside `substrate/time`, which this branch doesn't touch, and stay with that package's own jobs. This merge neither rests on them nor makes them worse: an office's acts have nothing to do with an event's date.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
