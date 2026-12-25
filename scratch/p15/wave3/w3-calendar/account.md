# w3-calendar: account

The work is finished and committed: cdd2704c on claude/w3-calendar (worktree /home/user/w3-calendar), made from claude/w3-calendar-move at 7ae1ac4c. It is not pushed and has no pull request, since the task asks for neither. It lands after w3-calendar-move, which waits for w3-calendar-users and w3-time-acts.

## What was done
- `substrate/calendar`: `takeOutOfStage`, `placingsIn`, `placingsOf` and `Instance.weakest` are built. The act and the two reads are in the new `src/placings.ts`.
- contract.ts is the paper word for word, with each item bound, but for the comment of `overdueRaised`. The paper has left the folder.
- New table `taken_out` (append-only, exported): a placing taken out moves there whole, in the act's transaction. The same transaction forgets the instance's settled stages and ends what was raised from the item.
- An event counts once by the id it stands under: in placing it again, reading a stage, `over`, the grade, and taking it out. Before, two events since merged counted as two, and placing the merged one again was refused or held twice.
- The flaw nyxxf5yaz is mended in `src/scan.ts`, with step 4 of the migration of `overdue_raised` (`ended`, `ended_by`, `follows`).
- `edge/words`: the act `take_out_of_stage`, the refusal `not_placed`, and new words for `place_in_stage`, which said that an item can't be taken out again. `placings_in` and `placings_of` are looks, which have no words there.
- `app/plane` needed no change.

## How it was checked
`pnpm typecheck` whole. `pnpm check packages/substrate/calendar packages/edge/words` passed. Biome is clean, and the key lists of calendar, words and plane are the canon's. `app/plane`'s own tests were not run here: `ci` does.

New cases, 7:
- progressions: every move of the head's table, the refusals, both reads and their sight.
- sight: two events merged after they were placed.
- items: a stage overdue again as soon as what stood in it is taken out.
- scan: raised anew after a scan; off and on between two scans; off and on by what a member may not see; taken out and placed again.
The cases of resting and of a copy put back also cover an item taken out. No assertion was weakened.

## Contract changes, and who must act
- `overdueRaised`, its comment alone. What was raised ends at once when its item is taken out, and otherwise when a scan finds it off or on another day. It then stays left out, and the next scan raises the stage anew, from the same day too. What is on again before any scan is told to a reader whose position went past it. An end that came of a status only hidden documents state is not told. No package reads the item yet: none must act.
- `Instance.weakest` is new, and `StageReading.placed` names the standing id. Users: `ui/subjects` (it compiles as it is) and `edge/words`. None must act.
- `canon merged --dry-run`: the merge would raise no contract notice.

## Notices
- Met here: ncq3q58xk, nj4eqstbz, nyxxf5yaz. Close them with `canon notices-done` once the pull request has a number.
- npxntfkp0 and nm473151q were met by w3-calendar-users; n490ktkmr by w3-calendar-move. Nothing of the family's is left to a next unit.
- Raised: nw93zrhr5 on `slice/bias`, whose CLAUDE.md says that `substrate/time` fills `registerMeasure`; it is `substrate/calendar`. That package isn't this unit's to change.
- `canon notices --below substrate/calendar,edge/words` lists 71 in all, most on packages this only rests on. I read those on calendar and time alone. The lander sorts the rest, starting from pr.md of w3-calendar-move.

## Technical decisions, each with its tradeoff
1. A scan ends a raised row by setting `counted` to the row's own number, so the table's uniqueness lets the same count in again. Tradeoff: an ended row's count is read from its `derivation`. Dropping the constraint would have meant making the table anew.
2. An end keeps the sight of the attestation that states the status (`ended_by`). Whoever may not see it goes on reading the first row, and the row raised anew is not told to them. Tradeoff: up to two more small reads for such a row.
3. A position now also names the rows it passed over that were off but had not ended, joined by `.`. A scan runs once a day, and time's contract tells no history of a status, so this alone keeps a reader from missing a meeting canceled and restored between two scans. Tradeoff: the position grows by one id for each such row. Most go with the next scan; one stays where the scan sees something open that the caller may not.
4. The scan reads the event of every row that has not ended, once a day, in the background. Tradeoff: its work grows with what was raised, as it does already with what is placed.
5. `placement` and `taken_out` share one line of numbers, so the order placed survives a taking out. A position of `placingsIn` is made of when, stage, item and which of those alike, never the number. Tradeoff: each page reads all of the instance's rows, though it judges sight only from where the page starts.
6. Of several items equally weak, the one placed first gives the grade, as `weakest` promises; before, it was the first by stage. The letter is the same; only the scale shown can differ.

## Questions for Bob
None new. q21epqkh7 (may a member take out what another member placed?) is open in the viewer. The code follows what was decided there: yes, with a reason.
No known fault is left in what this changes.
