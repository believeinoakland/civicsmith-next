Three reads and acts that `slice/watches` rests on: a watch set to look before each meeting has its next turn worked out anew as the meetings change, a moved meeting tells the days it was put off from, and each version that an address served is told with when it came. It is the unit claude/ws-1.

## What it does

- `slice/operations`: `meetingsChanged(operating, tx, document)`. The package that offers the meeting clock says in its own transaction that the clock may now answer otherwise for a document; the next turn of each standing `per_meeting` act judged against it is worked out anew (`nkc4a04tp`).
- `substrate/time`: `TeamEvent.putOffFrom` tells each day an event was put off from, by every status that put it off. `eventPutOffFrom(time, ctx, event)` tells the same days in the caller's own sight (`nmjqcv8ad`).
- `intake/review`: `versionsServed(reviewing, ctx, document)` answers what a document's own address served since it first served that document, one entry each time it served another than just before, with when that turn came into the record (`n4nxwwng6`).

## How it was checked

- `pnpm check packages/slice/operations packages/substrate/time packages/intake/review`: 75 tasks, 0 failed. After the last change of code, in `intake/review` alone, `pnpm check packages/intake/review`: 41 tasks, 0 failed. `substrate/calendar`, which reads `TeamEvent`, typechecks. After `main` with 806 was merged in, without a conflict, `pnpm check packages/slice/operations`, the one package both sides changed: 73 tasks, 0 failed.
- New cases in each package, a copy fetched through a web archive among them. Another worker read the unit against its contracts and the canon; what it found is mended.

## Contract changes, and who must act

- `substrate/time` `TeamEvent`, one field more. Must act: `slice/watches`, which leaves such a day out of the meetings expected. `substrate/calendar` reads other fields; `edge/words`, `ui/find` and `ui/subjects` import the contract whole and need nothing.
- `substrate/time` `eventPutOffFrom`, new; no user yet. It is for the mend of `substrate/calendar`.
- `slice/operations` `meetingsChanged`, new. Must act: `slice/watches`, which calls it.
- `intake/review` `versionsServed` and `VersionServed`, new. Must act: `slice/watches`, which takes it in place of `heldAt` with `observationsOf`.
- `canon merged --dry-run`: three contract notices, all on `slice/watches`, which meets them as its family lands. What is owed: `docs/engineering/slices/port/owed/ws-1.md`.

## Technical decisions, for harvest map §6

**A moved meeting tells its old days, and an address tells its versions by when each came** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) `meetingsChanged` works out anew only the turns of acts at `per_meeting`, and arms nothing. *Tradeoff:* the caller calls `armActs` once its transaction has committed. (2) Two dates are one day where both lie on one local day of the team's zone or of a zone either is written in; a date that settles no day stays in. *Tradeoff:* an old day may be told that was the same day. (3) A `rescheduled` that leaves open whether the event was moved from a day or to it tells both days, since the record can't settle it. *Tradeoff:* one of them may be a day it wasn't put off from. (4) An entry of `versionsServed` is dated by the latest of when it and the one before it were served and entered, so `at` may fall down the list. *Tradeoff:* a reader takes each entry by its own `at`. (5) An archive's copy gives a turn only where it is known to have brought its document in at that address, since nothing tells when a copy of a document already held came. *Tradeoff:* such a turn is left out, and the contract says so.

Nothing to fold.

## Left open

- `substrate/calendar` `expectedMeetings` answers the day that a meeting was moved from as an absence. It is so on `main`, this branch doesn't change that package, and the notice `nzsv4mkrt` carries it. What its mend needs is here.

No question was raised for Bob.

## Known faults

None in what this branch adds.

## Notices

Closed by this pull request: `nkc4a04tp`, `nmjqcv8ad` and `n4nxwwng6`.

`canon notices --below` for the three packages names `nmjqcv8ad` and `n4nxwwng6` alone, which this closes. Two others stand near it, and it lands past them:

- `nzsv4mkrt` (`substrate/calendar`, `expectedMeetings`): that package isn't changed here, and its mend needs what this adds; see "Left open".
- `nc1veya21` (`slice/standing-acts`): a changed requirement on what a standing request brings in, on a package this branch doesn't change.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
