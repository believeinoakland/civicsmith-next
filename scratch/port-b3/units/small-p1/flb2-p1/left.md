# flb2-p1: what is left (branch claude/sm-b3-p1, pushed at a71bbc056)

All that the task asks for is built. What waits is one merge of claude/sm-b3-k, and the check after it.

## Why it waits

- claude/sm-b3-k at 3342009ef (merged here) doesn't compile: its merge of main brought pull request 940, whose packages (entities, money, money-sums, norm-binding, obligations, organisations, people, ties, analysis, datasets) don't state `files` yet. K's worker has that mended, uncommitted, in /home/user/sm-b3-k, and was running `pnpm check` on it at 21:40 UTC. So no `pnpm check` was made here after the merge.
- The same uncommitted work changes the notes of `kernel/passages`: `ReadThen` becomes `{ readIn, seenBy, at }`, `KeepsNotes` gets an optional `sees`, and the table `removed_note` a column `read_in`.

## Do, once K has committed that

1. `git merge claude/sm-b3-k`, `pnpm install`. Conflicts to expect, in `kernel/passages`:
   - `src/notes.ts`: keep K's text, but take out `standing` (its set, its line in the `gone === null` branch, and the `.filter` of the answer), as here: a list keeps its note.
   - `contract.ts`, the bullet of `removedNotes` on `one` and `several`: keep this branch's words.
   - `test/workers/notes.cases.ts`: `[...everything, fromCopy]` answers `both`; the case of "another entry fills no gap" is out; the case's name says "of one value until it is read again". K's new cases on `needing` run for `one` and `several`: look whether one rests on the note of a list going.
   - docs/engineering/slices/port/owed/flb2-k.md: its line on lists under "Decided", and "Must act" without judgments, calendar and contracts, are this branch's.
2. Bring the three packages to the new `ReadThen`: `python3 -I e7.py` (this folder, run from the worktree) does it in judgments `src/proceedings.ts`, calendar `src/removed.ts`, contracts `src/removed.ts`. In contracts a requirement is then read in its own document and seen with its clause's.
3. `pnpm check packages/kernel/passages packages/substrate/judgments packages/substrate/calendar packages/substrate/contracts packages/ui/subjects packages/edge/words`, then `pnpm exec biome check` on them. Type-check who uses the changed items: app/plane, substrate/obligations, datasets, patterns, analysis, money-sums, slice/watches, action, action-dates, projects, reevaluation, export (`pnpm exec tsc -b test`, and `test/workers`, in each folder). All of these passed before the merge.
4. `canon merged --dry-run`: it raised, of this unit, substrate/obligations and slice/watches alone.
5. K's pr.md (../../small-k/flb2-k/pr.md) says of lists what this branch does, at three places; its worker is still writing in it, so look that it stands. Its "Known faults" and "Must act" still name judgments, calendar and contracts.

## For who builds substrate/time and substrate/norms

calendar's need of time is on the page ("Owed by others"): its reads give nothing read in the old file from that moment, and `seenOrGone` answers of such an attestation as of one whose document was purged. When both are in, nothing changes in calendar.

Account: account.md. Page: docs/engineering/slices/port/owed/flb2-p1.md. design.md's table says what was before; the account says what is told now.
