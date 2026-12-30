# `slice/following`: report on the code

23 December 2026, branch `claude/s-following`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: follows of a body, a register, one identifier's answer, a dataset and a policy portal; readings in two steps, with rows compared; a body's meetings, votes and seats and a proceeding's register handed on; the policies' watches; a document's meetings; watches and plans; marks, flags and proposals; the seven kinds of item; the four consumers; expunging; a copy put back. A dataset of any size is compared, in any text, which `OWED.md` had as owed. With `slice/find` on `main`, acquisition has its text index, so what a reading brings is settled in a running team too.

## Contract changes

`slice/plans`, `slice/registers` and `slice/standing` import this contract; all three still type-check, and none uses what changed but `FollowSubject`'s comment.

| Item | Change | Why |
|---|---|---|
| `FollowingStart` | `zone`, `randomness`, `joined`, `activeProject` new | a last day is read in the team's zone; ids are drawn; a member who makes no call is asked about their plan's project; a closed project's follow is not read |
| `startFollowing` | the detail is `{ package, packageCode }`; it registers what it does at an expunging | `code` met the refusal's own |
| `FOLLOWING_READINGS`, `followingRebuild`, `followsResting` | new | export, a copy put back, limiting a document |
| `InterestSource`, `registerInterestSource`, `interestTurns` and their types | new | `3gq50j`, and `../contracts/registers.md`, which waits for them |
| `DATASET_COMPARED_MAX`, `SubjectLimited` | gone | there is no bound; a standard is never limited (`thhz5q`), so nothing could be refused so |
| `FollowSubject`, `RowCounts`, `RowChanged`, `RowsUnread`, `FollowReading` | comments | which texts are read; rows no key tells apart; what of a body is not asked for again |

Below: `intake/acquisition`'s op `lines_of` is `document_lines`, since `substrate/organisations` has that name and no team could start with both. `slice/operations` and this package now say `waiting`, not `version_removed`, of a file that nobody has looked at yet, as a large one is for a moment.

## Tests

**82 here:** 66 cases in workerd, 15 in plain Node, 1 on the shapes a model is told. All pass; so do operations' (128, one new) and acquisition's (110). `biome check` is clean and no citation is stale.

*Old tests:* `following` (13 files, 99 tests) and `events/follow` (6), triaged by title; none copied, since they call old files, relays and tables. *Dropped:* declared-op fields, translations, relays and doors, epochs, pieces of a snapshot, dates of a proceeding in two lanes (the timeline's), a posting time as an event (no entry asks for it), who watches a thing (nobody may read that). *Proved anew here:* the rest, the refusals in the contract's words.

*Not tested:* `not_a_session`, which no op can meet, since the door refuses first; a body of hundreds of meetings, but for a list of 1,000 rows and its next page; real sites.

## Notices taken

All 17, to close with this pull request: `n4m5gqv5y` `n25c82q07` `npq7sze2f` `n706kktv8` `n72rpmhdb` `nnznz4h94` `n31zcmmd0` `npnj5xmp9` `nvdk9pgjf` `n4mz65qnw` `n4qy91h29` `n6ngrg9dn` `n8wr7133t` `nhg2mq5n0` `nbdva8y3e` `nfxnd2gbv` `nht8x9mgj`.

## Decided here, each with its tradeoff

1. **Rows are told apart by numbers of 53 bits, seeded by the two files,** 300,000 held at once and the files read again for the rest. *Against:* a very large file is read several times, and two rows could share a number once in some billions.
2. **What a source's list says as before is not asked for again** for 30 days, but for meetings of the last 30 days or to come. *Against:* a vote corrected with no change to its list is seen up to a month late.
3. **Votes are asked only for an item with a matter, an action, a result, a mover or a seconder.** *Against:* any other item's votes go unread.
4. **An item is an event only where it passed or failed, somebody moved or seconded it, or a vote on it could be handed on.**
5. **A seat's capacity is `other`, and a register's entry a filing only where it names who filed it:** the profiles have no words for more.
6. **An archive is never asked for a body's records,** which are the interface's answers. *Against:* an outage leaves a gap until the source answers.
7. **A policy superseded by one its readers may not all see keeps its watch,** so that its end tells nobody. *Against:* one address is read on for a policy that is over.
8. **A publisher's other routes are the same path on the other hosts of one system of the profiles.** *Against:* a route written otherwise is not found.
9. **A register read from an account counts any copy signed in or given as its member's own.**
10. **A change stays in the feed until it is set aside.** *Against:* each read of the feed works through every change ever told, which will want a bound in a large team.
11. **One answer to a plan's question answers every link of that watch that is due to the caller,** also one another plan still relies on, so nobody is asked twice.
12. **A follow's failed look is tried again within its reading,** by capture's own tries, and counts once.
13. **With no zone stated, days are read in UTC.**
14. **A stated interest is first read a week after it is stated,** since the import itself was read then.

## Questions

None is Bob's and none was raised. *Technical, decided:* `9vk4q9` reaches the words members write here; the act that expunges them is owed in the contract first, as for `slice/operations`.

## Left for others

In `OWED.md`: the composition root; `slice/registers` (`InterestSource`); the Oakland profile's words for a vote; corrections of a line or a vote already written. The slots wait for `slice/plans` (`PlanReader`), `slice/projects` (`FollowOrder`) and whoever offers a kind to be marked; `slice/standing` and `slice/find` have theirs, joined by the root. `slice/bias` renamed its op `read_policy` on `main` meanwhile.

## Fixes

23 December 2026, from the blind verifier's findings (`s-following-verify.md`): 23 checked against the sources, 23 fixed, none rejected. Each has a case that shows it.

| Id | | How |
|---|---|---|
| V1 | fixed | JSON rows are taken from the list whose records have the key, never from one that only names their fields; XML likewise. Where no list has the key and nothing seems to differ, the change is `undetermined`. |
| V2 | fixed | Rows against none are not compared: `no_rows`, `undetermined`. Rows that lost their key are all `undetermined`, none told as gone. By `FollowWrote`, `undetermined` still writes `modified`. A register's page is judged so too, where it was judged by its words; one assertion says so now. |
| V3 | fixed | A page that lists nothing, where it listed something, marks nothing gone, and its reading is not whole. |
| V4 | fixed | What stood on a page taken out, or lies under no prefix any longer, is listed no longer from that act on, and the page is asked no more. |
| V5 | fixed | Looks are taken by when they were made, each after the first `unchanged`. The first may be `first` or `changed`, since it brought what stood as the span began. |
| V6 | fixed | Such a document is left out whole (`document_unread`), told, and handed on at the next reading that can. |
| V7 | fixed | A reading under way is cut as the last day passes and as the follow is set going again. |
| V8 | fixed | Each file is read once and three numbers a row put away, in storage while many (`shelf`, never exported, cleared at the end). 600,000 rows: 5 s of processor time as CSV, was 64; 4,000,000 rows in 105 MB: 22 s, within a heap of 128 MB. Capture takes no text over 100 MB. |
| V9 | fixed | A part is worked through so many keys at a time, however many rows share one: 1,000,000 rows with 3 keys pass in 128 MB. |
| V10 | fixed | Only what is read, or waits for the team's pause alone, counts as watched. |
| V11 | fixed | Each reason is noted as it comes to hold. |
| V12 | fixed | A member's own reading, and a copy given, write the turns that passed. |
| V13 | fixed | Only the member behind it, presented, ends `browser_unread`; the daily retry waits for its turn. |
| V14 | fixed | The identifier must stand whole in the path or the query. |
| V15 | fixed | A dataset's follow leaves a change out only for whoever may see that follow. |
| V16 | fixed | A matter's status counts once it states an enactment's number or date. |
| V17 | fixed | A new entry, `taken_up`. |
| V18 | fixed | The date is an instant by `kernel/grammar`'s own parser. |
| V19 | fixed | The rows go with the listing; what another page lists too keeps its date, so nobody is told anew. |
| V20 | fixed | A member's reading takes the turn's claim, and who comes second is answered with that reading. What a feed told of is marked due before the feed is read; the case for it fails on the old code. |
| V21 | fixed | Cases for all that is listed. |
| V22 | fixed | Both comments. |
| V23 | fixed | A number that would be rounded is read as it is written, as text. |

**Found on the way, fixed:** `heldChange` saw only the first of several later versions of a policy; a log whose lines begin with a bracket could be read as JSON.

**Contract changes,** used by no contract of `slice/plans`, `slice/registers` or `slice/standing`, which type-check:

| Item | Change | Why |
|---|---|---|
| `LeftOut` | `document_unread` new | V6: nothing said that a whole document was left out |
| `FollowEntry` | `taken_up` new | V17: nothing in the history could hold the uptake |
| `RowsUnread`, `readFollowNow`, `PortalEntry`, `portalEntries`, `MARKED_CHANGED` | comments | V2, V20, V3, V4, V15 |

**Tradeoffs.** A portal or dataset truly emptied is never told as gone, only as undetermined, since an outage looks the same. A member who asks while another run reads gets that reading as it stands, under that run's name.

**Questions:** none is Bob's; none was raised.

## What the composition root must give it

- **At the start** (`FollowingStart`), beside the packages below it: `zone`, `randomness`, `joined` and `activeProject`.
- **Its slots:** `standingWatches` of `slice/standing` to `registerStandingQuestions`; later `registerPlanReader`, `registerFollowOrder`, `registerInterestSource` and a `registerMarkable` for each kind that may be marked.
- **What it offers, to its places:** `marksReader` to find's `registerMarks`; `followReader` to `substrate/time`; `followsResting` to capture's `registerRestingReader`, and following among capture's `forgetters`; `publisherRoutes` to `intake/fetch`; `watchedReader` and `standingBehind`, each joined with that of `slice/operations`; `dutyTold` to whoever puts a duty's dates before members.
- **Its declarations:** `FOLLOW_BUNDLE`, `FOLLOWING_ITEMS`, `FOLLOW_WORK`, `FOLLOWING_READINGS`, and `followingRebuild` for a copy put back.

## Landing

Merged with `main` at pull requests 296 (`slice/standing`) and 295 (the limits of items 399 to 401), 23 December 2026. The conflicts were in `OWED.md` alone. The whole tree type-checks. Both sides had changed `intake/acquisition` alone, so its tests alone were run again after each: 110 pass. A seat whose title holds a telephone number, which `substrate/organisations` now refuses, is left out as `refused`. `ci` runs the rest. None of this package's op names is another's.

The first run of `ci` failed in one case, a register's page of 9 MB: made to happen here with every processor busy. The cases' clock lets a wait end once nothing real goes on, and it did not count the reading of a stored file's bytes, so on a slow machine file safety's 8 seconds ran out while the file was still read. The clock counts it now, here and in `slice/operations`, which has the same one. No assertion and no code outside the tests changed. Both packages' tests pass again, this one's with three processors of four kept busy.

Nothing left for others was both small and settled: the Oakland words each need a source read, `InterestSource` belongs to the contract of `slice/registers`, and a correction of a line or a vote is a new promise of two dimensions. **Questions for Bob:** none.

## Text for harvest map §6

Recorded as item 406, corrected against the code and the canon first.

> **Following, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-following-port.md`, which holds every other point with its tradeoff). (a) *A dataset of any size that capture takes is compared, row by row, by numbers that stand for its rows.* *Tradeoff:* two different rows could share a number once in some billions. (b) *An answer that lists nothing where it listed something, or whose rows lost their key, is told as undetermined, never as everything removed,* since an outage looks the same (`8ghvb1`). *Tradeoff:* a list truly emptied is not told as gone. (c) *What hangs on a record that a body's list gives as before is not asked for again for 30 days,* but for meetings of the last 30 days or to come. *Tradeoff:* a vote corrected without a change to its list is seen up to a month late. (d) *Votes are asked only for an item with a matter, an action, a result, a mover or a seconder.* *Tradeoff:* any other item's votes go unread. (e) *Read by the session:* an agenda item is an event only where it passed or failed, somebody moved or seconded it, or the vote of somebody the registry knows was read. (f) *A policy superseded by one its readers may not all see keeps its watch* (`7fvqxm`), so that its end tells nobody (`m3nb22`). *Tradeoff:* one address is read on for a policy that is over. (g) *A change to what is followed stays among the items told until it is set aside.* *Tradeoff:* a large team's list will want a bound.
