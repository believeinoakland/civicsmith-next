# `slice/following`: report on the code

23 December 2026, branch `claude/s-following`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: follows of a body, a register, one identifier's answer, a dataset and a policy portal; readings in two steps, with rows compared; a body's meetings, votes and seats and a proceeding's register handed on; the policies' watches; a document's meetings; watches and plans; marks, flags and proposals; the seven kinds of item; the four consumers; expunging; a copy put back. A dataset of any size is compared, in any text, which `OWED.md` had as owed. In a running team nothing new is settled until `slice/find` gives its text index.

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
3. **Votes are asked only for an item with a matter, an action, a result or a mover.** *Against:* any other item's votes go unread.
4. **An item is an event only where it passed or failed, or somebody moved it.**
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

In `OWED.md`: the composition root; `slice/registers` (`InterestSource`); `slice/bias` (its op `read_policy`); the Oakland profile's words for a vote; corrections of a line or a vote already written. The slots wait for `slice/plans` (`PlanReader`), standing questions (`StandingQuestions`), `slice/projects` (`FollowOrder`) and whoever offers a kind to be marked; `slice/find` reads `marksReader`.
