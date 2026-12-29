# What content, inquiry, following, find and operations ask of the substrate: blind verification

22 December 2026, branch `claude/s-b8-sub` at `1f21a24f`. Judged against the canon, the contracts, the four standards and the task's tables. The packages' tests were not run; the probes named below were new cases in workerd. Paths are under `packages/substrate/`.

| Id | Severity | Where | Source |
|---|---|---|---|
| V1 | defect | `time/src/items.ts:82`, `:192` | `m3nb22`, `8vc2p7`, `v0nj5a` |
| V2 | defect | `time/src/items.ts:34`, `:104` | `7t12ha`, `6t0d38`; `TIME_ITEMS` |
| V3 | defect | `obligations/src/matching.ts:61-62` | `8ghvb1`; `matchOccurrence` |
| V4 | defect | `obligations/src/named.ts:86` | `occurrenceAt`, `matchOccurrence` |
| V5 | gap | `time/src/items.ts:81-90`, `:191-200` | `rw0sg1` |
| V6 | gap | `ties/src/connections.ts:329` | `rw0sg1` |
| V7 | gap | `ties/src/connections.ts:322` | `EndMentions.more` |
| V8 | gap | tests of ties, obligations, time | `2nzkzj`, `gjgwft` |
| V9 | standard | `time/test/workers/reads.cases.ts:150` | `c5whws` |
| V10 | standard | comments, listed below | `vg78jc` |

## Defects

**V1. A document a member may not see takes an item from their queue.** The producer starts from `overdue_raised`, which the scan writes with the scheduler's sight, every project's. Where a stage's document is placed but confidential, the scan reads the stage present and raises nothing, so a member who may not see it, whose own `readInstance` says `overdue`, is told of no item, or of one naming fewer bodies.
*Probe:* two bodies overdue; as Bo the item names Council and Other. With Council's minutes placed from a document restricted to a project Bo is not in, the item names Other alone, while Bo's `readInstance` of Council still says `overdue`. The gap tells Bo that hidden minutes exist. *Fix:* take the instances from the placements (or have the scan record what any sight could read overdue) and judge each under the caller's sight. The test at `items.cases.ts:155` covers a hidden meeting only, never a hidden successor.

**V2. An excused stage stays Noticed for good.** An `unless_exception` stage counts as required, and the item offers `dischargeStage`, "recording the document that excuses it". Recording one changes nothing: `readStages` looks at a discharge only where a later stage is present, so the stage reads `overdue` and the item stands.
*Probe:* one item before the discharge, one after, the stage `overdue` still. A skip with its exception document is no finding (`7t12ha`). *Fix:* no item for an instance whose stage has an exception document the call may see (or read the stage as excused in `progressions.ts`, which also changes the instance and the scan).

**V3. `matchOccurrence` says an occurrence is not the obligation's when it could not look.** `triggerNamed` answers what went unread, and `occurrenceAt` refuses `occurrence_unread`; `matchRun` drops it and refuses `occurrence_unknown`, "not one the obligation derives".
*Probe:* the trigger's source refusing (`requests_closed`): `occurrenceAt` gives `occurrence_unread` with the source and code, `matchOccurrence` gives `occurrence_unknown`. The contract line now says that the occurrence "is found as `occurrenceAt` finds it"; that is untrue a second way: `matchRun` never applies `afterWithdrawal`, so an occurrence after the obligation's withdrawal, unknown to `occurrenceAt`, was matched (probe: accepted). *Fix:* add the code and its detail to the op, and apply the withdrawal in `triggerNamed` for both.

**V4. An occurrence `occurrencesOf` lists cannot be read or, any longer, matched.** The search uses the read `concerning` over every day there is, 10 reads at most, and one read's bound for any single day; members' `occurrencesOf` pages through `eventsFor`. An event past those bounds has no recorded change either, so nothing finds it.
*Probe:* 502 events on one day: `occurrencesOf` lists 502; for either of the two left out, `occurrenceAt` refuses `occurrence_unread` and `matchOccurrence` `occurrence_unknown`. Before this change the match read `paged` within two years of today, and by that code found them: a regression for members. The same holds for an entity with more events of the kind than ten reads hold, since the search starts at year 1, not near the day asked. *Fix:* page for a caller `eventsFor` admits, and look near the day asked first, as is done for a recurrence.

## Gaps

**V5. Reading the queue walks every instance ever raised.** `standingOf` derives an instance for each entity in `overdue_raised` under the stage, whether long since met or not, and the producer does so for every stage until its page is full, synchronously, at each member's reading. Rows are never retired, so the cost only grows. The builder's report says so (decision 7); `rw0sg1` forbids it.

**V6. `connectionFrom` derives all of a document's links for any id.** `linksWith` reads the bundle of every document that links to the end, before the connection is looked up by its key, though only an id beginning `links_to:` can be one. On a hub document each read of a derived connection pays for all. *Fix:* look among the links only for such an id. (No probe; from reading.)

**V7. `more` can be true where there are no more.** It is set whenever over 500 mentions are held, stale ones counted, while `others` is said to be those the readings give now, "with whether there are more". Where the rest are all stale, content reads "several mentions" that no reading gives. And where the strongest 500 are stale, the live ones past them are missing from `others`. (No probe; from reading.) *Fix:* have `mentionsOf` leave the stale out where asked.

**V8. Promises with no test:**
- `EndMentions.others` at most 100, and `more` ever true;
- an earlier derivation's id unknown to `connectionFrom` (`ties/contract.ts:926`);
- a `Mention` that is `unchecked`;
- `occurrence_unread` for a recurrence looked through to its bound (`PIECES_MAX`, `named.ts:24`) and for events cut short;
- an item naming 100 of more instances while counting all;
- an item where the successor is hidden, or excused (V1, V2).

## Standards

**V9. A citation moved off its test.** `// canon:f49wsh` stood above "a date drawn for a finding a member may not see..." and now stands above the new `datedFactOf` test, put between the two. The new test shows nothing about when a date is drawn out, and the old one has lost its citation.

**V10. Comment lines not wrapped at the width the files keep (120),** where this change edited them: `ties/src/connections.ts:166` (185), `ties/src/derive.ts:412` (145), `obligations/contract.ts:1018` (160), `time/contract.ts:299` (136), `:916` (161). The paragraphs at `obligations/contract.ts` (`occurrenceAt`) and `ties/test/workers/derive.cases.ts:1-4` break in mid line.

## Checked, and sound

- A connection hidden, absent, withdrawn, or read from an end it has not is refused `connection_unknown` alike, for odd ends too (empty, very long, a lone surrogate, not text).
- A reference not of a reference's shape is refused by `chooseMention`, never thrown.
- A lapsed choice stands nowhere: not in `connectionsOf`, `connectionFrom` or a search, all of which go through `connectionOf`.
- An occurrence of a trigger the caller may not see is `occurrence_unknown`, though its changes are recorded.
- The scheduler gets the team's view of `expectedMeetings` alone; its own is refused.
- No state between requests: `OpenToTeam` is made for each reading. Clock and randomness are passed in; no promise is lost. No old ids, TODOs or foreign SQL. No stale citation title among those changed.
