# `slice/following`: verification of the code

23 December 2026, over `claude/s-following` at 6bbeee4b. Read blind against the canon, `contract.ts` and the contracts below it. The package's own tests were not run. "Probed" means that a case of mine, run in workerd or plain Node over the unchanged code, showed it; the rest is read from the code.

Paths are under `packages/slice/following/`. 16 defects, 6 gaps, 1 standard.

## Defects

**V1. A dataset's rows are taken from the wrong list, and a change is missed.** `src/rows/json.ts:155` (`placeOf`), called from `src/rows/read.ts:20` without the key. The rows are the least deep list, then the longest; the follow's key is never asked, though `plainRows` asks it. An answer in ArcGIS's or CKAN's form names its fields in one list of records and its rows in another: with fewer rows than fields, or rows nested deeper, the list of fields is compared. Probed: `{fields:[3], features:[2]}` with a feature's value changed gives `changed routine`, counts all 0, nothing written on the document. *Breaks* `v4vvtc` (changes keyed field by field), `j2vacr`, `FollowSubject` (`dataset`).

**V2. An outage page, or an emptied list, is told as every row removed and one added.** `src/rows/plain.ts:176`, `src/rows/read.ts:20`, `src/rows/compare.ts:72`. A version whose rows have a key is set against one that has none by treating both as plain lines. Probed: a CSV that answers `Service temporarily unavailable.` with status 200, and a JSON list that becomes `[]`, both give `{added: 1, removed: 3}`, `changed changed`, and `modified` on the document, which flags whatever cites it. The added "row" is the text itself. `{"data":[]}` gives `no_rows`, so two empty answers are told differently. *Breaks* `RowsUnread` (`no_rows`: "the answer holds no rows"), `FollowJudged` (`undetermined` where they could not be compared), `8ghvb1`.

**V3. A portal's outage page makes every policy "gone", and the next reading tells of them all again.** `src/portal.ts:48`, `noteListed`, `newlyListed`. A page with no entry at all is taken as a listing that lists nothing. Probed: a listing of two, a day of "The service is unavailable" with status 200, then the listing again: `gone` answers both that day, and `FOLLOW_CHANGED` is raised anew (`newly_listed`, 2) for two policies told of already. *Breaks* `FOLLOW_CHANGED` ("newly lists"), `yhdy2t`, `8ghvb1`.

**V4. A listing page taken out of a portal leaves its policies "listed now" for ever.** `src/acting.ts` (`changeFollow` cuts and clears nothing but a body's), `src/portal.ts` (`entriesOf`). Probed: listings changed from two pages to one; three days later `portalEntries` still lists the policy of the page no longer read, and `gone` is empty. *Breaks* `PortalEntry` ("whether it links to it now"), `changeFollow` (listing pages after the first may be corrected).

**V5. An address is said to have been watched without a break when it was not.** `src/readers.ts:256` (`unbroken`). (a) The span is taken by look number, and a copy given with an earlier date has a later number, so `first > last`, no look is read, and `every` of none is `true`. Probed: a refused look today, then a member's copy dated ten days ago: watched "from five days ago to two days ago" answers `true` with no look in between. (b) The look that begins the span is accepted whatever it found but a removal: probed with `refused` first, `true`. `slice/operations` asks that each be `unchanged`. The answer establishes contemporaneity by its strongest route. *Breaks* `c3bj1m`, `watchedReader` ("answers as the one of `slice/operations`").

**V6. What cannot be read when it is handed on is marked handed on, with nothing left out, and is never tried again.** `src/handing.ts:295`, `:297`, `:327`, with the row written in `handOn`; `sourcesOf` skips a document that has one. This covers a register whose words the profiles lack, one over its bound, a file unreadable for a moment, and a body whose number is withdrawn between the two steps. Probed: a proceeding's docket while `register_words` is missing gives `whole: true`, `handed` all 0, `rows: null`, no row left out and no item; three days after the words came, still no event. *Breaks* `HandedOn` and `LeftOut` (left-out rows are handed on again at the next whole reading), `dnexe7`, `8ghvb1`.

**V7. A body followed anew after its follow ended goes on with the old reading, over the old period.** `src/acting.ts:141-165` (`follow`, set going) and `src/consuming.ts` (`noteEnds`): neither cuts a reading under way, as `stop` and `changeFollow` do. Probed: a reading under way as the last day passed; followed again from 2025-01-01; the follow went on with the 2026-12-01 lists and settled `whole: true`, never having asked for the new period. *Breaks* `followSubject` ("it stands again as now asked"), `FollowReading.whole`.

**V8. A dataset with many rows is compared in one go that outlasts an invocation, and then never settles.** `src/rows/compare.ts` (`eachDifference`), `src/judging.ts` (`judge`). Nothing is kept between parts, and every part reads both files from the start, so the work grows with the square of the rows. Measured here: 600,000 rows took 64 s of processor time as CSV (108 MB each) and 99 s as JSON (132 MB each); the limit is 300 s (`found/runtime-limits`, `cpuMs`). By extrapolation, somewhat over a million rows is past it. The look then waits, is begun again from nothing each day, and no item says so. *Breaks* `RowsUnread` ("a dataset itself may be of any size"), `p5p0rd`, `mz962p`, and what `OWED.md` asked of this port.

**V9. A key that few rows differ in holds every row at once.** `src/rows/compare.ts:87`. "Rows fall to parts alike" is false of a key that repeats: all rows of one key fall to one part, which is gathered with no bound (`Infinity`). Probed: 1,000,000 rows with 3 key values exhaust a heap of 128 MB, and took 456 MB with room; the same with distinct keys passes. A member may name any field as the key. *Breaks* the bound `HELD_ROWS` states, `FollowSubject` (`dataset`: "of whatever size").

**V10. An address read by nobody counts as watched for the team.** `src/readers.ts:280` (`alsoWatched`) asks only `isLive`. Probed: `true` for a team follow behind a fee, which is never fetched, and for one whose member has left. `slice/operations` then does not propose monitoring a source that an objective or a published finding rests on. *Breaks* `registerAlsoWatched` ("already looks at a document's address"), `r449qm`, `n7m2m0`.

**V11. The history of turns that passed gives one reason, not every one.** `src/consuming.ts:349`: only a row whose `idle` is null is noted, so a reason that begins later is not added. Probed: paused three days, then the member gone three days: `why: ["fetching_paused"]`, `turns: 5`. *Breaks* `FollowEntry` ("every reason that held"), `mz962p`.

**V12. Turns that passed are lost once a member reads it there and then.** `src/reading.ts:286` (`finish`) moves `read_ms` with no `noteMissed`, as does `giveReading`. Probed: seven days paused, `readFollowNow`, then resumed: the history holds `made` alone. *Breaks* `FollowEntry` ("written once, when it is read again"), `sygewt`.

**V13. One member's reading clears another's unread browser.** `src/reading.ts:301` sets `blocked = NULL` after any reading, one that presented as the caller included. Probed: a policy's watch behind cy was `browser_unread`; ann's `readFollowNow` made it `runs: true`, cy still behind it, and its item went. It fails again at its next turn, a week later. *Breaks* `m3nvka`, `mz962p`, `takeOverFollow`.

**V14. An identifier is found where it is not the one asked for.** `src/subjects.ts:110` looks for it anywhere in the address. Probed, all accepted: `/filer/14229` as `1422`, which follows another filer; `s3.example.org/filers?all=1` as `3`, which stands in the host alone. *Breaks* `wy6nt9`, `IdentifierUnnamed`.

**V15. A hidden project's follow changes what an outsider is told.** `src/items.ts:452` (`isKept`): a change is left out because any follow of a dataset met it, whether the reader may see that follow or not. Probed: ann marked a document and was told `newer_copy`; after a follow of sam's hidden project looked at the address, the item was gone. *Breaks* `m3nb22`, and the contract's head ("answers a call that may not see one as though it had never been made").

**V16. A matter's own status is taken for its enactment's.** `src/body.ts:179`. `facts.status` is `MatterStatusName`. Probed: `Agenda Ready` to `In Committee` is judged `changed` and writes `modified`, which flags what cites it. *Breaks* `FollowJudged` ("only the number, date and status of its enactment count, since the rest moves with its normal business").

## Gaps

**V17. The uptake of a proposal whose follow stood is in no history.** `src/acting.ts:141` returns before `note`. Probed: `stood: true`, and `followHistory` shows only `made` with `from: null`; the proposal's row, which has it, is never exported. *Breaks* `acceptFollow` ("the uptake is kept in the follow's history"), `b386fv`.

**V18. A copy's date is read by `Date.parse` alone.** `src/following.ts:197`. Probed: `taken: "1"` is accepted, and the reading stands at 2001-01-01, from which the next turn is counted. *Breaks* `giveReading` ("the instant").

**V19. The addresses an expunged listing named stay.** `src/forget.ts:29` clears the document of a `listed` row and keeps its `address`, which came from the page and may carry a name. Probed: after the expunging, `jane-doe-home.txt` is still in following's exported rows. *Breaks* `2tmbhk`, `d5kpaf`.

**V20. A member's reading takes no claim.** `src/following.ts:133`. Probed: `readFollowNow` by two members with the scheduler's turn at once: one step was fetched twice and has two looks. *Breaks* `c4p7nt`. In the same file of consumers, `src/consuming.ts:285` and `:301`: a feed is read to its end before what it told of is taken up, so a run that reaches its 20 seconds leaves the rest until each one's own `check_ms`, up to a day (read, not probed).

**V21. What no case shows.** Item codes `overdue`, `not_taken`, `policy_watch`, `source_gone`, `source_changed`, `named_in`, `parts_changed`, `found_in_several_ways`, `by_two_looks`; `FOLLOW_UNREAD` for `refused`, `body_unread` and `address_closed`; `FOLLOW_CHANGED` that offers a norm's declaring for a standard's page; `LeftOut` `name_alone` and `refused`; `MeetingUntold` `notice_unread` and `notice_undetermined`; `PolicyVersion.heldChange` as `true` or `null`; an interest that `came: "cut"`; the refusals `address_malformed` and `address_not_public`; that what is overdue goes before an open gap, and an aspiration after it; `FollowReading`'s figures where the call may not see one of its documents; `changeFollow` of a portal's pages. *Breaks* `gjgwft`, `2nzkzj` (each is a promise that nothing else proves).

**V23. Numbers past 2^53 are read rounded.** `src/rows/json.ts:62`. Probed: two rows keyed 9007199254740993 and 9007199254740992 become one key, `key_repeated`, and the page shows the wrong key. A source that writes long ids as numbers has its rows undetermined with a reason that is not true. *Breaks* `RowChanged` ("the key the source gives it").

## Standards

**V22. Two comments say what the code does not do.** `src/readers.ts:212`: `followsResting` is said to answer "a flag for a second look", which it never reads, nor does the contract ask it. `src/rows/compare.ts:87`: "where the first part fits the others do" (V9). *Breaks* `253mer`.

## Looked for and not found

State kept between requests, promises let go, clock or chance taken from the platform; old ids, old comments, open work or SQL of another package's; a dataset's difference told as an item of its own; a hidden follow named by an id, a count or a refusal; a follow whose member left that says nothing; a removal told before a day has passed or told twice.
