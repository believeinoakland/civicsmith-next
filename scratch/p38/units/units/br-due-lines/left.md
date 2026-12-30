# Left of br-due-lines (30 December 2026)

On claude/br-due-lines, pushed; its head is the second reader's last commit; no pull request. It holds claude/br-own-words up to 4e2171b31e, and origin/main as it was then. **No test was run.** The type check of the whole tree (225) passed at 4d172d8cdd; after the second reader's mends, that of calendar, obligations, edge/words and all that stands on them (197), biome and package-keys (22 lists).

## Runs, lowest first, once every reading beneath is clean
1. found/civil-time: `pnpm check` (only types of the contract changed)
2. substrate/calendar: `pnpm -w once test/doubtful-lines.test.ts` (new), then `pnpm check` (src and test/workers/support.ts changed: all files)
3. substrate/obligation-forms: `pnpm check` (one cause more)
4. edge/words: `pnpm check`
5. substrate/obligations (src/transitions.ts too): `pnpm -w once` of test/doubted-lines.test.ts (new), then of test/lines.test.ts, test/words.test.ts and test/passed-over.test.ts; then the one `pnpm check`. It is the same run that br-own-words' left.md asks for: do it once, here, if both land together
6. slice/action-dates, ui/action, ui/subjects (both changed again by the reader): `pnpm check` of each
What br-own-words lists beyond these (substrate/analysis, by br-limits) stays as it is there.

## To be read by somebody new
The first reader's four commits are read (findings.md, second part). Read by nobody but its writer: the second reader's two commits, ways-counted.ts `leastBy` and `unknownYear`, due.ts `countedFor`, the two changed cases, two sentences of edge/words.

## Merging
Joint 39's newer commit (590741e1e7) as br-own-words' left.md says. test/workers/lines.cases.ts: its helpers moved to test/workers/lines-town.ts, and its lines now have an end stated by default. Whoever changes that file on br-own-words again meets a conflict: keep this side and add theirs.

## Doubtful
- Reading 1 of body.md is turned round: no last day, instead of overdue by the line's day.
- An action's date without a last day reads "undetermined" (`daysOf` of slice/action-dates), so it has no reminder. Only a deadline that names no list of closed days can come to it, and Oakland's profile has none.
- No case of its own: a rule that runs back with closed days not known, a year that a member disputes, a longer time that the rule allows and an office's practice counted several ways (`countedByAll`), more than 200 ways, more than eight bodies up, `areSure`, and the sentence of the calendar file.
- Each due date by a doubtful line is counted twice or more, and the walk goes further than the nearest office. Not measured.
- A row recorded "undetermined" before this has no mark that it lay between two days, so its next change still reads "What it rests on changed".
