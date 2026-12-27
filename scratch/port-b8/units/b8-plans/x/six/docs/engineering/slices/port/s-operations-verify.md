# `slice/operations`: verification

Checked blind against the package's contract, its canon entries and the four standards groups. The package's own tests were not run. The probes ran in workerd, on a copy of the package outside the repository; "by reading" marks what was not run.

Tried and found right: two members checking one address at the same moment flag a change once; a removal's wait starts again after a look that found the document. Every citation's title in the contract and src/ matches its entry (those of keys cited only in tests were not compared), and nothing of the old code (ids, comments, open work, foreign SQL) was found.

## V1 (defect)

`packages/slice/operations/src/judging.ts:235`

In a request with several addresses, an address the held version did not come from marks that version `unwatchable` when it serves only a shell. `writeSource` doesn't ask whether the look's address is the version's own (`isItsSource`, line 275, guards flags alone), and `judge` (line 80) tests for a shell before `other_address`. The address that does hold the document then finds it unchanged and writes `unchanged` over it, so the status flips at every turn. For a request made for a project, that puts a fresh date on the document each day, which tells the whole team that someone looks at it.

*Evidence:* Probe: sam's request for the hidden project, publisher's address a shell, mirror serving the document. After the first turn the document's `source` was null; a day later it was `unchanged` with that turn's instant, for ann, who can't see the project.

*Breaks:* contract `Look` (`unwatchable` where only a shell is served or held; a project's own confirmation is not written on the document); m3nb22, 2x4bv8.

## V2 (defect)

`packages/slice/operations/src/judging.ts:87`

A source that changes, goes back, and changes again to the same version is never told the second time, and its document goes on reading `unchanged`. The return to the accepted version writes `unchanged` on it; the next look finds the other version again, `judgedBefore` makes it `again`, so nothing is flagged and `modified` is not written back.

*Evidence:* Probe A, B, A, B: status of A was `modified`, then `unchanged` at 10:30; the look at 11:30 found `changed`, `flagged: false`, and A still read `unchanged` at 10:30. If the project set the first item aside, nothing tells of it.

*Breaks:* j2vacr, vxyv0j, vv9nz7; contract `Look` (a changed source goes on reading as changed).

## V3 (defect)

`packages/slice/operations/src/judging.ts:276`

An archive's copy that differs from the accepted version is flagged as the source having changed, though the copy may be older than that version. The document is marked `modified`, what cites it is flagged, a Noticed item says the source serves another version, and the feed gives `changed` news. The publisher at that moment only refuses. `servedBefore` (line 206) also takes an archive's copy for what the source served.

*Evidence:* Probe: a watch accepted a version fetched on 22 December 2026; the site then answered 403 three times; the archive's copy was dated 1 April 2026 and held other text. The archive look was `changed`, `flagged: true`; the document read `modified`; items gave `source_moved`/`modified`; one `changed` in the feed.

*Breaks:* contract `Look.route` (an archive's copy says nothing of the publisher now), `QUIET_LOOKS` (it "says nothing of the source today"), `SourceMovedCode`; j2vacr. 0904w6 makes the copy a re-fetch, not a later version: compare its archived date first.

## V4 (defect)

`packages/slice/operations/src/looks.ts:164`

A removal is confirmed across a look at which the source served the file. Only a look that has a document ends the wait, so one that found a file and didn't take it in (`not_taken`, over the size limit) doesn't. The next "not found" is confirmed at once and flagged as possible concealment.

*Evidence:* Probe: 404; an hour later 200 with a file over the limit (`not_taken`); two days later a first new 404, answered `confirmed: true`, `first` the old instant, `flagged: true`, status `removed`. The same happens across a page that answered as a shell (`not_rendered`); whether that ends the wait should be decided with it.

*Breaks:* 9jg1bq; contract `FoundRemoved` (none between that found it there).

## V5 (defect)

`packages/slice/operations/src/looks.ts:155`

A watch set going again against a new version carries on the removal of the old one. The first "not found" after it stands again is confirmed at once, since `removedAs` counts back over looks made before it was stopped. The other way round, `isRemovalTold` (line 176) keeps a real removal of the new version from being flagged when the old one's was flagged.

*Evidence:* Probe: one 404, watch stopped; three weeks later ann captured the address, which served, and watched that document; its first look got a 404 and was `confirmed: true`, `first` 22 December, `flagged: true`, and the new document read `removed`. The second half is by reading.

*Breaks:* 9jg1bq; contract `watchDocument` (judged against the document now given).

## V6 (defect)

`packages/slice/operations/src/items.ts:364`

A watch whose last day has passed still raises items. `lastFound` (out of reach, archive due) and `isPaused` (line 262) ask only whether the act stands, and an ended watch does. A request that asked once and has its document raises the To-do too, which nothing but a takeover clears, and `standingBehind` (readers.ts:123) lists it among what would pause.

*Evidence:* Probe: an ended watch, two days on, gave `source_out_of_reach`; once its member left it gave `act_paused` too, `why: [member_gone, ended]`. A `once` request with its document gave `act_paused`, `why: [member_gone, done]`.

*Breaks:* 068rfb; contract `setWatchEnd` (no item raised), `OPERATIONS_ITEMS` (a To-do for each act that paused).

## V7 (defect)

`packages/slice/operations/src/items.ts:237`

The key of a source-moved item is the act and the version met, without the version it was judged against. After members take newer versions, a source that goes back to an earlier version raises an item under the key of one long settled. If that one was set aside, the new change is hidden.

*Evidence:* Probe: A, B (taken), D (taken), B again raised an item at each step, the first and the third both keyed `<act>:<B>` (key by reading; `ReadItem` gives none). `kernel/notice` keeps a setting aside under the key.

*Breaks:* contract `kernel/notice` `Item` (another thing never takes the key); qahm3n; `OPERATIONS_ITEMS`.

## V8 (defect)

`packages/slice/operations/src/looking.ts:290`

A look a member asked for, whose capture finishes in the scheduler's call, is recorded as that member's though the fetch presented as the member behind the act. `mandateOf` (readers.ts:83) answers with the member behind whenever the act runs, and only asks who asked when it does not.

*Evidence:* Probe: ann's running watch, bo's `checkNow` while the browser was away. The look says `as: bo`; the receipt of the document it brought says `onBehalfOf: ann`.

*Breaks:* dn5xhj; contract `Behind` (a fetch in a member's own `checkNow` presents as that member), `Look.as`.

## V9 (defect)

`packages/slice/operations/src/looking.ts:240`

Turns missed for less than a day leave no `not_run` entry, unless the cause was the pause. Why an act didn't run is noted only by the daily going over (`goOver`, consuming.ts:334), so an hourly act whose member left and came back, or was taken over, within that time shows a gap in its looks and nothing that explains it.

*Evidence:* Probe: an hourly request, its member gone six hours and back: looks at 11:30 and then 17:31, history `made` alone.

*Breaks:* contract `ActEntry` (`not_run`: no gap in its looks goes unexplained); sygewt.

## V10 (defect)

`packages/slice/operations/src/term.ts:9`

A term that is accepted can take so long over one listing page that the run never gets through it. Matching is linear, but 4,000 states over 2,048 characters is about 0.2 s for one text, and `readPage` (running.ts:303) matches every link of a page, up to 10,000 links or 50,000 sitemap entries, times 20 terms, in one go without looking at its time limit. The object would be stopped mid-page, its claim would expire, and the next run would begin the same page again.

*Evidence:* Measured in Node for `/(.{0,99}){0,19}~/`, which `termOf` accepts: 207 ms on 2,048 characters, 4.9 ms on 60. So 10,000 links of 60 characters take about 50 s for one term. The restart loop is by reading.

*Breaks:* contract `term_too_large` (larger than can be matched in bounded time); 1080ds; p5p0rd.

## V11 (defect)

`packages/slice/operations/src/running.ts:145`

A sweep's archive fallback departs from the rule in two ways. Pages and links (line 450) count only three failures in a row, never two with the first fourteen days old, so a weekly or monthly sweep waits for the third. And the team's own pacing ends the count: `held_back` sets a link's `failed` to 0 (line 395) and breaks a page's row of failures (line 150).

*Evidence:* By reading. `looks.ts` does both rightly for watches and requests (`fallbackFrom`, `countOf`). The table comment promises `since when`, and `failed_ms` is never written.

*Breaks:* g578c6; fyjjkw; 9vj5qy.

## V12 (gap)

`packages/slice/operations/src/fetching.ts:123`

A page at which the team's own browser stops each time is told as `not_rendered`, and judging.ts:235 then writes `unwatchable` on the document for everyone, though the comment above the case says it tells nothing of the source.

*Evidence:* By reading; no case has a browser that stops.

*Breaks:* ah7554; 9vj5qy; contract `Look` (`unwatchable` where only a shell is served or held).

## V13 (gap)

`packages/slice/operations/src/consuming.ts:207`

The archive fallback can be starved. The 200 soonest fallbacks are read first and those of acts that don't run are dropped after, so 200 of a member who left hide every other one, and the consumer wants no wake.

*Evidence:* By reading; `turns` pages past such acts, `fallbacks` does not.

*Breaks:* g578c6; n8zqgv; zk9t2b.

## V14 (gap)

`packages/slice/operations/src/items.ts:380`

A source out of reach is raised as of its last look, not as of when it went out of reach, so one out of reach for weeks reads as new at each look under one key. `failingAt` has the right instant.

*Evidence:* By reading: `since: look.at`, key `<act>:<code>`.

*Breaks:* contract `kernel/notice` `ItemRaised` (when an item was raised); mx7hf5.

## V15 (gap)

`packages/slice/operations/src/running.ts:345`

A format not taken is remembered by the sweep's version, and a takeover or a new ratification makes a new version too. Every such file is then fetched again though the sweep says what it said.

*Evidence:* By reading: `takeOver` calls `revise`, which writes a version (acting.ts:127).

*Breaks:* contract `LinkSkipped` (`format_not_taken_before`: asked for again once the sweep is changed), `takeOverAct` (changes nothing it says).

## V16 (gap)

`packages/slice/operations/test/workers/enduring.cases.ts:155`

The rebuild is tried by emptying three tables in place, not on a copy put back. The harness's `takeCopy`, `putBack` and `differing`, which other owners' cases use, would show any row that a copy doesn't bring back. A sweep's open run is not tried at all, though `operationsRebuild` has three statements for it.

*Evidence:* No import of `@civicsmith/workers-test/copies` in the package; other packages' cases use it, `slice/looks` among them.

*Breaks:* tools/workers-test/README.md (A copy put back); 2nzkzj; contract `operationsRebuild`.

## V17 (gap)

`packages/slice/operations/test/workers/looking.cases.ts:51`

Contract words that no test meets: `not_rendered`, `version_removed`, `not_taken` for a watch or request, `own_host`, `too_many`, `allowance_spent`, `only_machinery`, `pause_unread`, `backlog_unread`, `sweep_changed`, `route_absent`, `held_by_our_pacing`, and a listing page `too_large` or with `no_links_readable`. The port report owns to some. V1, V4 and V12 lie behind the first and third.

*Evidence:* Search of test/ for each word.

*Breaks:* 2nzkzj; gjgwft; the contract's own types.

## V18 (standard)

`packages/slice/operations/src/running.ts:403`

Comments that don't say what the code does: `HOLDS` is a set of codes, not "the most a run asks for in one go"; `noteKind` (judging.ts:151) answers nothing; `watchOf` (watching.ts:56) never answers `null`; the `RUN` table (tables.ts:132) has no `ready` column; `SWEPT` (tables.ts:177) says "since when" of `failed_ms`, which nothing writes.

*Evidence:* By reading.

*Breaks:* 253mer.

## V19 (standard)

`packages/slice/operations/src/sight.ts:66`

Dead code: `seenDocument` is exported and used nowhere, and the column `failed_ms` (tables.ts:186) is declared and never written or read. Take the column out, or use it for V11, before the table ships, since a later change needs a migration.

*Evidence:* Search of src/, contract.ts and test/.

*Breaks:* h6t7f0 for the column; no standard names the export.
