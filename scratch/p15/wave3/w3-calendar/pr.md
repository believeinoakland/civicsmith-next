A member can take an item out of a stage again, with a reason, and a stage that is overdue again is told again, to each member by what they see alone. The last unit of `substrate/calendar` in wave 3 (harvest map §6 items 525, 528, 529, 531 to 535).

## What it does

- `substrate/calendar`: `takeOutOfStage`, `placingsIn`, `placingsOf` and `Instance.weakest`. A row taken out moves whole into the append-only table `taken_out`; who placed it, who took it out, when and why stay readable. An event counts once, by the id it stands under. The contract is now its paper, which leaves the folder.
- The overdue scan holds what it found of each stage in place of a verdict (`overdue_raised.observed`), and the feed is worked out for each member from what they see. What was raised ends when its event is canceled or put off, its date changed, its item taken out, or the calendar corrected; overdue again, it is raised anew.
- `substrate/time`: `eventOffs`, what tells each reader whether an event is canceled or put off, with the attestations it rests on, read by `offReadBy`; and `limitedTo` and `seenOrGone`, who could see a document as it was read. The scan keeps them, so a member is told rightly also where two documents limited to different projects cancel an event between two scans.
- Mended in the code moved from `substrate/time`: a stage's due day is counted on the holidays, the zone and the office's hours as members corrected or disputed them; a stage owes nothing only once every event it follows is canceled; a meeting canceled or put off is held on no expected day, and isn't told as unexpected.
- `edge/words`: `take_out_of_stage`, `not_placed`, and new words for `place_in_stage`. `slice/bias`: one line of its `CLAUDE.md`.

## How it was checked

A blind check of the first writing found 12 faults, all mended, each with a case. A second blind check, of `eventOffs` and what the scan keeps, found 5, all mended, with four cases in the scan's: a limited cancellation purged, a limited document in a stage purged, a day only a limited document gives, and a meeting put off twelve times. The case of `eventOffs` holds it to `readEvent` and `dateGiven` for two members. `pnpm check` of `substrate/calendar`, `substrate/time` and `edge/words` passed. `slice/following`, told of canceled and put-off meetings differently now, is run by `ci`.

## Contract changes, and who must act

None must act, and `canon merged --dry-run` raises no notice (`docs/engineering/slices/port/owed/w3-calendar.md`). New: the items above, `StagePlacing`, `NotPlaced`, `EventOffs`, `PutOffRead`, `StatusBeforeOff`, `LimitedTo`. `Instance` has one field more. `StageReading.placed` names an event by the id it stands under. `overdueRaised`'s comment says more of what ends; nobody reads it yet.

## The technical decisions, as a §6 item

**What came overdue is worked out for each reader, from what the scan found.** Technical (items 208, 243, 528, 529; `vh3ss6`). The scan sees everything and a member doesn't, so a verdict it held would tell of hidden documents or miss what a member reads. It holds what a stage may be timed from, what stands in it, and what tells each reader whether its event was off, with the attestations of each; `substrate/time` answers those (`eventOffs`), so calendar opens no table. Each stage's rows are read in order under one sight. The tradeoff: a row is added whenever what is found changes, and the scan reads each stage with rows again once a day. Who could see each thing at the scan is kept beside it, as the projects its document was limited to, so a purge changes nothing told; the contract of `kernel/record` asks a package to keep that itself. An act that takes an item out adds the row that ends what was counted from it at once. Reading: a position also names the rows passed over that may stand again before a scan. Reading: a position is refused once its reader's projects have changed so that they no longer see why the stage was raised anew, and that reader starts again; taking it would tell anyone given it of an end hidden from them. `placement` and `taken_out` share one line of numbers, which no position shows; the tradeoff is that a page of `placingsIn` reads all of the instance's rows. Of items equally weak, the one placed first gives the grade.

## What is left open

`q21epqkh7`, in the viewer: may a member take out what another member placed? The code follows what was decided there: yes, with a reason. For later packages: `slice/projects` takes `Instance.weakest`, and `ui/document` shows `placingsOf`.

No known fault of what this changes.

## Notices

Met: ncq3q58xk, nj4eqstbz, nyxxf5yaz, nn3xdjanm, nw93zrhr5.

LANDED-PAST-LIST

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
