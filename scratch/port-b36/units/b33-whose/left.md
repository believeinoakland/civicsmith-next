# Left
Done, committed and pushed on claude/sm-b33-time: point 1 of build.md. Point 2 is dropped by the brief.

## To run (the last reader, at the joint)
- `pnpm check packages/substrate/time`, once. `found-day.test.ts` has passed already by `pnpm once`.
- Nothing of `app/plane` for this change: the parameter is optional and its call is the same.

## Not done here
- origin/main wasn't taken in: it is ahead by documents alone (docs/harvest), so no run rests on it.
- B3: `daysFound` has to answer in the order of the documents given, and only where the head of the text gives the day by the same `dates` as `givesDay` (days-read.md, last part).
