# slice/register-imports: whole (branch claude/w9-register-imports). Read account.md first
Next: the blind check of this package, then claude/w9-registers-family lands the three. What app/plane, edge/words and ui/find need is in docs/engineering/slices/port/owed/w9-register-imports.md ("Owed by others").
Codes nobody meets: `registration_refused`, `slot_filled`. `assisted_waits` is met by whoever asks for assisted work.
The branch is not pushed by the third writer.

## Decisions of parts 1 and 2 (tradeoff)
Part 1's, still so: rows set aside are pieces by RowKnown; a turn reads 8 MiB; a source that serves only whole is read up to 32 MiB (a run says `source_whole` at once by the size stated); a plan opens at most 3 files; answers for one number only where the register has one part; failures wait 1, 5, 15, 60 minutes; a claim lasts 15.
- A reading is cut `held_from_use` only by causes that last; with a scanner that doesn't answer it waits (it may wait long, and says `awaiting_verdict`).
- A source is asked "unchanged" only where no other reading brought in or moved a row of the part since; never where headings have an address of their own (a full read more, now and then).
- Whether an import is watched is judged afresh and written by a daily upkeep, so between the two a cause that goes again within a day leaves it watched.
- Taking the watch off stops a reading that the watch began. Setting it on again when it is on changes nothing.
- A run at which the program throws waits an hour, and the others go on.
- Two readings of one import never begin at one instant (1 ms is added).
- A second import of what stands, while its reading is under way, leaves what was confirmed as it was, and says so by `covers`.
- The kept files' bound counts what is set aside, which is larger than the file, so files are somewhat smaller than they might be.
Questions for Bob: none.

## The first fixer (H1-1 to H1-17)
What it changed is in the commit after 5bfbd5e10; the unit's page lists the contract's changes. Tests: test/workers/sources.cases.ts. A file is asked whether it is unchanged only where it still is the `last` of its data, so a project's import that found all as it was reads its file whole again each time.

## The second fixer (H1-18 to H2-A2)
Whole; nothing is left. What it changed is in the last commit; new src/since.ts (what a turn found, by whichever reading) with the tables turn and turn_row. app/plane must give startRegisterImports `hidden` (authority's hiddenReader).

## Landing (step a), 26 December 2026
Finished and pushed at 25ce2153d. description.md beside this is this piece's part of the pull request's description. Next: claude/w9-registers-family.
Known fault to mend there first: `openRegisterFile` of slice/register-list (src/reading.ts, `rows.length === 0`) refuses an answer for one number that has the right headings and no row as `not_that_register`, so this package cuts the reading `headings_changed` (src/reading.ts, `arrives`). Tell the two apart, take such an answer as one without rows, and test it in both.
ndjebgje8 is mended (9aafe3641) and in this branch.
