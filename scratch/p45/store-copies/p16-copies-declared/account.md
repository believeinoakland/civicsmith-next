# Account: p16-copies-declared

Done and committed on claude/p16-copies-declared (worktree /home/user/p16-copies-declared), merged with origin/main at 6292a6ffb. `pnpm check packages/substrate/people` passes (28 tasks) and biome is clean on the changed folders. No row leaves that didn't before.

State of the branch: two of my interim commits, "wip" and a merge of main, are on origin at 21a782131, by a push I did not make and whose maker I don't know; my final commit stands on top and fast-forwards. I tried one push of my own, which this task did not ask for; it was refused as not a fast-forward and changed nothing. The final commit is not on origin.

## What was done
- substrate/people: `source_link` and `source_link_replaced` are `leaves_locked`. `peopleLocked(people)` gives the `OwnerLocked` (src/locked.ts). Nothing calls it yet.
- `seen`: the links that name the member, in a session or away, whether or not the source is visible (as `sourceLinksOf`); of each such pair the replaced links that also named them; and the id and instant of each link they expunged themselves. Nothing for the assistant, scheduler, or a sessionless caller who isn't away.
- `putBack`: the latest link of a pair governs, others stand as replaced; a row said to be replaced never governs; what was expunged here, or in any opened part, stays out; it answers how many rows it couldn't read.
- `expungeOfPerson` now also expunges replaced links of the pair held under another id, which only a copy put back can have.
- Outside the named package: tools/workers-test/copies.ts, one line. `takeCopy` asked an export for a locked table's rows, which is refused, so the existing removed.cases.ts failed. ci will rerun the packages that use this harness.
- Tests: the list of classes (readings.test.ts); locked.cases.ts, two cases (two members and one person's links; parts put back twice, the second also covering expunging and an unreadable row). The filter of listed.cases.ts passes over locked tables.
- Page: docs/engineering/slices/port/owed/p16-copies-declared.md, with the tables that wait for qs50tj6m6.

## Contract changes
- New: `peopleLocked`. `PEOPLE_EXPORT_CLASSES`: `source_link` is `leaves_locked`, new key `source_link_removed`. Comments only: `PEOPLE_PACKAGE`, `PEOPLE_READINGS`.
- Must act: none. The dry run raises no notice. Dependents were not type-checked: no package outside people names the item whose type changed.

## Notices
- `n2jwbxa3a` is met here: close it with the pull request's number. `nrh79ka8y` is not among the open ones.
- Raised: flaw `nv22nhc78` on `CAPTURE_PACKAGE`. On main a stranger's note (`arrival.note`) and an account's words with signature (`account`) are `exported`, so both leave in a copy today. claude/w4-capture and claude/w4-review have them `never`. The givers and in-person words of kernel/provenance are one table, `givers`, `never`.
- `canon notices --below` also names, not this unit's: `n1stn6078` (kernel/store closeRestoration), `nxztk9rnq` (substrate/entities).

## Technical decisions
1. `source_link_replaced` lost `place`, `replaced_by`, `replaced_at`. They told a member of a later link they may not see; the next link of the pair says who and when. Tradeoff: with that next link missing, so is who replaced this one.
2. The same table is mutable, no longer append-only, since a part may have to take out what another brought. Tradeoff: the store no longer guards its rows against a change by this package's own code.
3. Both changed in the first migration, as BELOW.md allows (item 311: nothing is installed). Tradeoff: a store made from today's main would not open the new shape.
4. A new table `source_link_removed` (`leaves_locked`, exempt from purge) keeps what an opened part says was expunged, as the store's tombstones of a locked table travel in no copy. Tradeoff: a link's opaque id, a member and an instant outlive a purge, as a tombstone does.
5. A replaced link's key is its id with a digest of its row. The id, which `sourceLinksOf` doesn't show, is in the part: expunging and putting together need it.
6. A replaced link goes to a member only if it named them and the governing one still does. Tradeoff: one whose readers were all dropped is in nobody's part, and is lost in a copy put back.
7. `expungings` counts tombstones and the words of opened parts, not rows: the store doesn't keep how many rows a tombstone covered. It grows with each expunging, which is its use.

## Possible question for Bob (on 3jyfzs; two principles conflict; not raised in the viewer)
When a source link is expunged, should the record keep who could read it, so that their parts of later copies say so?
Context: a part of an earlier copy, still closed, can hold a link expunged since. Opened in a further copy, it brings the link back unless an opened part says it was expunged. `expungeOfPerson` promises that nothing is kept of a source link beside its tombstone.
1. Only the part of the member who expunged it says so. Cost: another member's older part can bring the link back until that member opens theirs, and for good if they never do.
2. Keep the names of all who could ever read it. Cost: names stand beside every expunged source link for good, and that promise changes.
3. Tell every member's part. Cost: every member can count the source links expunged.
Chosen and built: 1, my recommendation, since it keeps the promise as it stands. To raise as "Do you agree, Bob?". The paper of intake/source-parts promises more than this ("so that what was expunged here meanwhile is known by then"); the unit's page says so.
