# `slice/operations`: report on the code

23 December 2026, branch `claude/s-operations`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: the three acts with their history, stopping and taking over; looks in two steps, what each writes and flags; the pause and the slate; sweeps' runs; proposals; unwatched sources and a watched investigation's; the slots, feeds and readers; the eight kinds of item; the five consumers; closing an address as a document is expunged; and putting a copy back. The reader of what rests on a document is `actsResting`. In a running team no look at new bytes settles until `slice/find` gives its text index, and no sweep runs until `slice/projects` says which projects are open.

## Contract changes

The contracts of `slice/following`, `slice/projects`, `slice/registers` and `slice/import` import this one; none of them has code. Of what changed they use `Found` (`slice/following`), which `CannotTell` is part of. The root is to use the first four.

| Item | Change | Why |
|---|---|---|
| `OperationsStart.zone` | new | a last day is read in the team's zone (`068rfb`), and nothing given told it |
| `OPERATIONS_READINGS`, `operationsRebuild` | new | an export asks a reading of each table; the news goes on after a copy is put back, and a look that waited for a capture is let go of |
| `startOperations` | the detail is `{ package, packageCode }` | `code` met the refusal's own, as in capture and content |
| `CannotTell` | `browser_stopped` new (V12) | our own browser stopping was told as a page that shows itself only in one, and marked the document unwatchable |
| `Look` | comment (V2, V3) | a source that went back and changed again is told again; an archive's copy no newer than the version judged against tells nothing |
| `watchInvestigation` | comment | whoever gives a transaction keeps the member's browser first: fetch can't inside one |

## Tests

**113 here:** 98 cases in workerd, 14 in plain Node, 1 on the shapes a model is told. All pass; `biome check` is clean and no citation is stale.

*Old tests:* `monitoring` (20 files, 179 tests) and `link-sweep` (8 files, 52), triaged by title; none copied, since they call the old file, relays and tables. Dropped: the gathering file and its writer, declared ops, relays, epochs, wording, the docket, Drive shells. Behaviour proved anew here: the removal window and what clears it; a move; which frequency governs and the quiet steps; an ended address; fallbacks in order; terms, the worst among them; scope, one hop, the budget with its pages counted; anomaly and silence; ratifying as owner and as member; interrupted and overlapping runs. The term matcher and the bounds were lifted from old code and rewritten in TypeScript.

*Found by `ci`:* one case failed by chance, since fetch draws the gap after each request at random and eleven redirects with short gaps can spend a host's allowance. The cases now fix that draw, as fetch's own do.

*Not tested:* a list recognized as one in workerd (its daily look is tested on the row alone); a listing page over the size bound in bytes (one with too many links is) or held out of use; `not_a_session`, which no op can meet, since the door refuses first; more than about 30 acts at work (450 idle ones are); real sites.

## Notices taken

All 6, to close with this pull request: `n1j89jk48` `n3htz1f9s` `n9161tg9k` `nj04mwd08` `n7h1ts1hd` `nvnkg0ykf`. Met in code: `dmsfv8` (either scheme names both, so http and https share one watch). The rest ask nothing of the code: fetch's new codes reach `FoundNotSent` by its type.

## Decided here, each with its tradeoff

1. **The row says where an act stands, and its bundle what was asked.** An expunging must stop watches its member may not see, and is given no context to write their bundles. *Against:* the bundle reads `standing` until the next run, seconds later.
2. **A request that asks once is asked for daily until its document is held.** The contract gives it no interval.
3. **Capture's own tries after a failure (an hour, then a day) are each a look.** So three failures come in a day, and the archives are asked then. *Against:* a source down for a day and a half has its archive asked.
4. **A listing page that serves other bytes reads `changed`, `undetermined`.** Nothing compares two lists; its links say what is new.
5. **A run stops as its sweep reaches its ceiling,** cut by `backlog_full`, and the rest waits. *Against:* a run may end after a few documents.
6. **A fetch that our own pacing holds back counts towards the run's budget once,** when it is asked for.
7. **A file with no scanner leaves the look `waiting`,** not `held_from_use`, since adding a scanner clears it. One that is encrypted, unscannable, too large or flagged is `held_from_use`.
8. **A host that leads to a private network reads `address_not_public`:** the contract has no other word.
9. **A look that waits is asked about again after ten minutes, then ever less often, to a day.** No feed tells of a file found unfit that was never in use.
10. **A sweep asks an archive for a page or a link after as many failed runs in a row as fetch is set to.**
11. **A source that moved is told until a version is taken;** a removal also until anything is served there again.
12. **With no zone stated, days are read in UTC.**
13. **To choose a batch, 200 due acts are weighed.** Beyond that, one that serves a gap waits until it is among the 200 longest due.
14. **A watch of a source cited and never captured has nothing to compare with,** so its first look gives the first version.
15. **Rungs:** ratifying, pausing, resuming, setting a frequency and declining are reasoned; the rest reversible; looking now is an observation.

## Questions, as settled

Neither is Bob's, so none was raised.

- **An administrator setting how often the team's own watch runs: no.** `OWED.md` asked for it from an old handoff, "if its code can". The canon and his own words settle it: a frequency is set only by an owner of a project (`fbs21p`; his K1019), an administrator's powers are a closed list without it (`y830vm`), and item 340 (a) took "nobody can pace the team's own watch" as its tradeoff. The code refuses `no_project`, and the row is struck.
- **Expunging the words a member writes here: owed, by this package.** The canon already asks it (`9vk4q9`, `00hq97`), so only the means was open. Decided: one act, for any member who contributes and may see the act, on the four grounds and under a litigation hold as `slice/guides`' `expungeGuideWords` has it, by `kernel/record`'s `expungeHistory` for the bundles. It changes the contract, which comes before code, so it is a row of `OWED.md` and not part of this pull request. *Tradeoff:* until it is built, such words can be replaced and never removed from the history.

## What can now be relied on

**`slice/following`:** `addressClosed`, asked before each fetch; the types `Found` (with `browser_stopped`), `Behind`, `WatchEnd`, `Frequency`, `PauseNow` and `NotRunning`, whose codes the code gives; `fetchingPause`. It offers what fills `registerAlsoWatched`, and the readers that the root joins with `watchedReader` and `standingBehind("watch")`. No two acts share a fetch, so a follow and a watch of one address each ask.

**`slice/projects`:** `watchInvestigation`, given `null`, which may be repeated after a write cut short and never stops a watch a member asked for; `newsAfter`, once for each look that found something new, by a position the reader keeps, with no sight applied; `registerRestingSources` for what objectives rest on; `registerProjectStanding`, without whose answer no sweep and no watch for an investigation's sake runs.

## Left for others

- **The composition root:** `zone`; this package among capture's `forgetters` and `resting`, with `registerRestingReader(…, actsResting)`; `watchedReader` and `standingBehind("watch")` joined with following's; the slots; `OPERATIONS_BUNDLES`, `OPERATIONS_ITEMS`, `STANDING_WORK`, `OPERATIONS_READINGS`, `operationsRebuild`; `OPERATIONS_TEAM_TEXTS` to find.
- **`slice/projects`:** calls `watchInvestigation` with `null`, and arms nothing: the next request that reaches the copy does (`heal`).
- **`intake/capture`:** what `captureUnder` answers doesn't say by which route a document came or where a redirect led; this package reads fetch's feed of attempts for it. Two acts asking one address in the same moment could read one another's route, but never an archive's unless both may ask one.
- **`intake/file-safety`:** a feed that also tells of a file found unfit before it was ever in use would make decision 9 needless.

## Fixes

After the blind verification (`s-operations-verify.md`), 23 December 2026. All 19 findings were checked against the sources and found real; 19 fixed, none rejected. Cases are in `test/workers/judging`, `explaining`, `matching` and `rebuilt`.

| Finding | | Why, and what was done |
|---|---|---|
| V1 | fixed | Only the address the version came from says how its source stands. The same hole let a mirror write `unchanged` over a confirmed removal; closed too. |
| V2 | fixed | A version is told again once a look between found the one judged against. A document that was said to stand reads `modified` again. The feed still gives a version once, as `newsAfter` says. |
| V3 | fixed | An archive's copy no newer than the version judged against (its last fetch, or the last look that found it) flags, writes and tells nothing. Where a date can't be told, it flags. |
| V4 | fixed | Anything the source served ends a removal's wait, taken in or not, and a page only a browser shows. |
| V5 | fixed | Looks before the act was set going against another version don't count, and a removal is told once for each version judged against. |
| V6 | fixed | One rule, `looksItself`, for the paused To-do, the items of reach and `standingBehind`. |
| V7 | fixed | The key names both versions and the look that flagged. Found with it: taking an earlier version again brought its old items back; looks before a version was taken now raise none. |
| V8 | fixed | The look is recorded as the member capture notes the document arrived for, else as the mandate has it. |
| V9 | fixed | Why a turn is not taken is noted as it passes, once, by a wake of `standing-findings`. |
| V10 | fixed | A term's machine has at most 1,000 states, not 4,000, and a page is matched in goes of bounded work, each written, so that a run goes on where it stopped. |
| V11 | fixed | Pages and links use the figures looks do, `failed_ms` included, and our own holds neither count nor end the count. |
| V12 | fixed | A word of its own, `browser_stopped`, which writes nothing, counts as no failure and ends no removal's wait. |
| V13 | fixed | Fallbacks are read past those of acts that don't run. |
| V14 | fixed | Raised as of the first look of the run that failed, or was held back, whichever the item says. |
| V15 | fixed | Remembered by a digest of what the sweep says. |
| V16 | fixed | The harness's copy, with a sweep's run open, in place of the case that emptied tables. |
| V17 | fixed | A case for each word named. |
| V18 | fixed | The five comments say what the code does. |
| V19 | fixed | `seenDocument` is gone; `failed_ms` serves V11. |

*Left for `intake/capture`, with what is above:* `captureUnder` doesn't say when an archive took the copy it brought. So where one brings bytes already held by an earlier copy, the earlier copy's date is used, and a source that went back to that text since may go untold by the archive.

*Questions for Bob:* none new.

## Text for harvest map §6

Recorded as item 402, corrected against the code and the canon first.

> **Standing intake, monitoring and sweeps, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-operations-port.md`, which holds every other point with its tradeoff). (a) *Nobody sets how often the team's own watch runs, an administrator included* (`fbs21p`, `y830vm`; Bob's K1019; item 340 (a)): daily for a list, weekly for the rest, and less often, to monthly, while nothing changes (`3ws79s`, `79x0sj`). *Tradeoff:* a busy page can't be watched closer without a project. (b) *A named request that asks once is asked for daily until its document is held.* *Tradeoff:* the site is asked more often than the member may expect. (c) *A failed look is tried after an hour, then a day, and each try counts,* so the three failures of `g578c6` come in about a day, and an archive is asked. *Tradeoff:* a short outage can bring an archive's copy. (d) *An archive's copy no newer than the version judged against tells nothing;* where either date can't be told, the change is flagged (`vv9nz7`). *Tradeoff:* a needless flag at times. (e) *A sweep's run stops once its ceiling of documents awaiting a member is reached* (`4r17eb`), and the rest waits. *Tradeoff:* a run may end after a few documents. (f) *A listing page that changed reads `undetermined`;* its links say what is new. (g) *With no zone stated, days are read in UTC.* (h) *Read by the session:* `9vk4q9` reaches the words members write on these acts; the act that expunges them is owed.
