# `slice/operations`: report on the code

23 December 2026, branch `claude/s-operations`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`.

**Done.** Every item of the contract is bound: the three acts with their history, stopping and taking over; looks in two steps, what each writes and flags; the pause and the slate; sweeps' runs; proposals; unwatched sources and a watched investigation's; the slots, feeds and readers; the eight kinds of item; the five consumers; closing an address as a document is expunged; and putting a copy back. The reader of what rests on a document is `actsResting`. In a running team no look at new bytes settles until `slice/find` gives its text index, and no sweep runs until `slice/projects` says which projects are open.

## Contract changes

No other package's code or contract imports this one; the root is to use the first four.

| Item | Change | Why |
|---|---|---|
| `OperationsStart.zone` | new | a last day is read in the team's zone (`068rfb`), and nothing given told it |
| `OPERATIONS_READINGS`, `operationsRebuild` | new | an export asks a reading of each table; the news goes on after a copy is put back, and a look that waited for a capture is let go of |
| `startOperations` | the detail is `{ package, packageCode }` | `code` met the refusal's own, as in capture and content |
| `watchInvestigation` | comment | whoever gives a transaction keeps the member's browser first: fetch can't inside one |

## Tests

**84 here:** 70 cases in workerd, 13 in plain Node, 1 on the shapes a model is told. All pass; `biome check` is clean and no citation is stale.

*Old tests:* `monitoring` (20 files, 179 tests) and `link-sweep` (8 files, 52), triaged by title; none copied, since they call the old file, relays and tables. Dropped: the gathering file and its writer, declared ops, relays, epochs, wording, the docket, Drive shells. Behaviour proved anew here: the removal window and what clears it; a move; which frequency governs and the quiet steps; an ended address; fallbacks in order; terms, the worst among them; scope, one hop, the budget with its pages counted; anomaly and silence; ratifying as owner and as member; interrupted and overlapping runs. The term matcher and the bounds were lifted from old code and rewritten in TypeScript.

*Not tested:* a list recognized as one in workerd (its daily look is tested on the row alone); a page over the size bound, held out of use, or no listing; a browser that stops at a page; `route_absent`, `pause_unread` and `backlog_unread`; `not_a_session`, which no op can meet, since the door refuses first; more than about 30 acts; real sites.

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
8. **A page the team's browser stopped at three times is `not_rendered`,** and a host that leads to a private network reads `address_not_public`: the contract has no other words.
9. **A look that waits is asked about again after ten minutes, then ever less often, to a day.** No feed tells of a file found unfit that was never in use.
10. **A sweep asks an archive for a page or a link after as many failed runs in a row as fetch is set to.**
11. **A source that moved is told until its version is taken,** or the document is found again.
12. **With no zone stated, days are read in UTC.**
13. **To choose a batch, 200 due acts are weighed.** Beyond that, one that serves a gap waits until it is among the 200 longest due.
14. **A watch of a source cited and never captured has nothing to compare with,** so its first look gives the first version.
15. **Rungs:** ratifying, pausing, resuming, setting a frequency and declining are reasoned; the rest reversible; looking now is an observation.

## Questions

- **`y830vm`, `fbs21p`** (for Bob only if the row below stands). `OWED.md` says, from an old handoff, that an administrator sets how often the team's own watch runs. The canon gives a frequency to a project's owner alone and an administrator nothing not listed; the contract refuses `no_project`, and that is what is built. *Recommend* striking the row.
- **`9vk4q9`** (technical). The words a member writes here (titles, descriptions, reasons) can't be expunged: neither the contract nor the canon's entries for this package give an act for it, as `slice/guides` has. *Recommend* an item of the contract, with the ground and the hold as elsewhere.

## Left for others

- **The composition root:** `zone`; this package among capture's `forgetters` and `resting`, with `registerRestingReader(…, actsResting)`; `watchedReader` and `standingBehind("watch")` joined with following's; the slots; `OPERATIONS_BUNDLES`, `OPERATIONS_ITEMS`, `STANDING_WORK`, `OPERATIONS_READINGS`, `operationsRebuild`; `OPERATIONS_TEAM_TEXTS` to find.
- **`slice/projects`:** calls `watchInvestigation` with `null`, and arms nothing: the next request that reaches the copy does (`heal`).
- **`intake/capture`:** what `captureUnder` answers doesn't say by which route a document came or where a redirect led; this package reads fetch's feed of attempts for it. Two acts asking one address in the same moment could read one another's route, but never an archive's unless both may ask one.
- **`intake/file-safety`:** a feed that also tells of a file found unfit before it was ever in use would make decision 9 needless.
