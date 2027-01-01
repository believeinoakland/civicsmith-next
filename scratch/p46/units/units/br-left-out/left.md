# Left of br-left-out
No test was run, `once` neither. Typecheck (edge/words, ui/wizards, app/plane), biome and package-keys pass. Read by nobody but its writer.

## Notices
- Met: n7q1fpjg1 (ui/wizards).
- Other open ones on ui/wizards: none. On ui/action: none. So none is left with a reason.

## The ONE list of runs, at landing, lowest first
1. `pnpm check` packages/edge/words
2. `pnpm check` packages/ui/wizards
3. `pnpm check` packages/app/plane (its test/library.test.ts compares the step's text with the digest)

No new test file, so nothing goes by `once` first: test/library.test.ts holds the words, the screen and the act of each step, and ui/wizards' own test holds how a walk opens Case. No older case names this step.

## Seen, not mended
- ui/case (the case's stack): the timeline's own words there tell the owners that they choose which events stay, not that what the team published can't be left out; they only find no button beside it. One sentence in `screen.case.timeline-owners` would say it. No notice raised.
- The digest was worked out by a small script, not by running the test.
