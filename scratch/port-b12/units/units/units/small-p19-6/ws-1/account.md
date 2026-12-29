ws-1: done, committed on claude/ws-1 in /home/user/ws-1, not pushed; origin/main (with 797) is merged in.
`pnpm check packages/slice/operations packages/substrate/time packages/intake/review` passes on the merged tree (75 tasks); biome is clean; substrate/calendar, the one reader of TeamEvent's fields, type-checks.

WHAT WAS DONE
(a) nkc4a04tp: `meetingsChanged(operating, tx, document)` in slice/operations (src/start.ts, contract.ts). It joins the caller's transaction and calls `plan` for each standing act judged against the document (`SOURCE.against`) whose frequency is `per_meeting`. New helper `followsMeetings` in src/schedule.ts.
(b) nmjqcv8ad: `TeamEvent.putOffFrom` in substrate/time (`daysPutOffFrom` in src/events.ts, `dayOf` and `inOrder` in src/dates.ts, used in src/team-time.ts).
(c) n4nxwwng6: `versionsServed(reviewing, ctx, document)` and its entry type `VersionServed` in intake/review (src/versions.ts).
Tests: one new case in each package. In substrate/time an existing exact comparison of a TeamEvent also got `putOffFrom: []`. test/workers/world.ts of intake/review got a helper `restrict`, which limits by the record alone as slice/operations' world does, because capture refuses to limit what a publisher served (`public_not_limited`).
Contract sizes: slice/operations 79,379 (+932); substrate/time 85,258 (+710 over main with 797); intake/review 82,463 (+1,598).

CONTRACT CHANGES AND USERS (page: docs/engineering/slices/port/owed/ws-1.md)
- substrate/time `TeamEvent` (one field more) -> slice/watches acts. substrate/calendar reads other fields; edge/words, ui/find and ui/subjects only import the contract whole.
- slice/operations `meetingsChanged`, new -> slice/watches.
- intake/review `versionsServed`, `VersionServed`, new -> slice/watches.
`canon merged --dry-run` raises exactly those three notices, all on slice/watches.

NOTICES
Closed by this pull request: nkc4a04tp, nmjqcv8ad, n4nxwwng6.
Not taken: nek537473 (slice/operations, `Look`: one change told by two acts) is open on a package this unit changes. It isn't this unit's task, and its files (judging.ts, looks.ts) are claude/ms-1's. It must be settled, or land first, before this merges (item 440).
`canon notices --below` also names ndjebgje8 (`recordSourceStatus`) and nsqcq09ne (`SourceStatus`) on intake/capture, beneath these packages. I didn't read them; they look like claude/cs-1's or claude/ms-1's subject.

TECHNICAL DECISIONS
1. `meetingsChanged` skips acts not at `per_meeting` itself, rather than trusting `noteTurn` to leave their turn alone. Cost: how a frequency is read is asked twice.
2. Two old days are "the same day" by the team's zone (the jurisdiction's), so 19:00 and 20:00 of one evening count once and a mere change of hour isn't told as a day put off from. With no zone held, the zone of the day given now is used. A band that settles no day stays in, and two bands written alike count once.
3. "The day the event gives now" is what `dateGiven` answers. A meeting put off with no new day, or canceled, gives none, so its old days all stay in; one moved back to its first day doesn't tell that day.
4. As the code already had it (unchanged): `rescheduled` stated by an attestation other than the one giving the new day, after that day governs, reads as put off from the new day. So `putOffFrom` then names the new day too and `dateGiven` gives none.
5. `versionsServed` orders by when the source served, as `newerDocuments` does; `at` is when each came into the record, so `at` need not rise down the list.
6. Where the list begins, for a document that both its publisher and an archive served: at the archive's copy if the document entered before its publisher was seen to serve it, else at the publisher's first serving. The task says both that the document "begins the list however it came" and that an archive's copy counts only where no publisher served it. Read by the second alone, a document that came by an archive would lose every change between that and its publisher's return to it. For every other document the second is kept as written. This case is not tested.
7. A document held at its own address only by an archive's copy of an unknown day answers `null`, as `newerDocuments` does, and doesn't begin a list.
8. An archive's copy is counted once among the servings since the list began.

SEEN ON THE WAY
In the first run of `pnpm check`, "one look stops at its bound and says so..." (substrate/time, search.cases.ts) failed with "Durable Object storage operation exceeded timeout" while the machine's load was over 20. It passed in the second run; nothing it covers was mended between.

QUESTIONS FOR BOB: none.
