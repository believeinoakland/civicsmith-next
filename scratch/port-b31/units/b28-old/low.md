# Part "low": substrate, kernel, found, fleet, intake, tools (branch claude/sm-b28-old-low)
By reading alone; no test ran. Types of substrate/analysis green after the one mend.

**Not reached / read thinly:** the old scan cases of substrate/calendar (scan, day-by-sight, due, recurrences) were not walked one by one: none joins, splits or parts an event, so I judged them by the code paths for an event never joined. The same for the long old suites of norms, norm-binding, organisations and people: searched for joinings, withdrawals, events named by id, raw SQL and whole answers compared, not read line by line.

## Mended
- **substrate/analysis** test/workers/fence.cases.ts (was :225): the scheduler's ask was `{ obligation, occurrence, rule: null } as never`, with no `trigger`; `keysOf` (src/evidence.ts) reads `trigger.kind` now and would have thrown. The three made-up asks of that file are one real `EvidenceAsk` (`askOf`), with no cast.

## Packages that differ
- **time**: searched aliases, splits after a joining, `within` by a hidden larger event, order of concerns, `eventWithdrawn`'s `documents`, `undone`, what went. Every split in an old case is of an event never joined, or already changed (ids-seen, sight). Nothing else.
- **calendar**: joinings in lateness:148, progressions:459, sight:681, :703; the last three changed already or hold. No case holds a position's text or the column `item`. rebuilt: by the rows, holds. Nothing else.
- **norms**, **norm-binding**: merged-votes, event-withdrawn, ids nobody holds ("EVT-2026-9999"): hold. Nothing.
- **money**: `ties`, `beneath`, `dayWithdrawn`, `did: "tied"`, the new table (readings.test goes by the declared tables; start.cases:85 builds from them), moved digest: nothing. The chain of authority isn't named in its cases any more.
- **money-sums**: authority.cases has NEVER run (moved); walked by hand against `factsWent`, `togetherRemoved`, `walked` and its own support: holds. The rest: nothing.
- **obligations**: event-withdrawn, event-goes, opened, joined, matched, seen, ahead, slots:451, powers:229-300, condition:113, resting:500-970, source-said: walked against `metBy`/`matchedTo`, `usesSeen`, `countedOf`, `keptAt`, `isAhead`: hold. Made-up evidence has every field that is read. New cases went, met-by-hidden, used-joined (due again): walked against the later commits: hold.
- **obligation-forms**, **event-forms**: no tests. event-forms stands in app/plane names.test LIBRARIES and edge/words read.ts TOLD_AS already.
- **analysis**: lists by position (calculations, fence changed; resting:509, workbooks:924, proposals:645 have one item or a count): nothing more. Asks with `trigger: {}` (evidence, slots, unfound, behind-stale, event-withdrawn) are read as no event: hold. measured-joined walked again: holds.
- **datasets**: fakes.evidence answers have every field; event-withdrawn, uses-joined walked again; sets:597-620 (joined, hidden) holds. Nothing.
- **office-acts**: stating changed already. Nothing.

## Packages not changed
patterns:240, interest-checks:955-966, like-cases:261 (joinings): hold. organisations, people, ties, traverse, judgments, policies, contracts, standards, law, entities, analysis-proposals: nothing by search. kernel, found, fleet: use nothing of it. intake: interpretation's and gathering's worlds start the real programs: nothing. tools/world*: start the real programs, no made-up answer of a changed op; tools/checks, build-cache, canon, workers-test: no list of packages that needs event-forms.

## claude/sm-b28-keepers, read only
What it makes untrue in a case of these packages: nothing beyond what it changed itself (organisations expunge:572, `at`).
- `LineSeenBy.at`: the only other made-up one is analysis test/workers/support.ts:767, of analysis's own narrower type: holds.
- `isReadSeen` of datasets asks no more for `uses.events`: each is among `rests` (acts-table.ts:167, stated.ts:172), and no old case takes `rests` away.
- organisations expunge:431-466 deletes time's event rows by SQL: `knownBy` answers none then, as `eventAttestedOnce` did: holds. expunge:471-512, people removed:188-230: walked, hold.
- `knewEvent` of slice/understanding: all five that start it give it.
- **To merge:** its `datasets/src/stated.ts` `by` and this landing's `uses-since`: walked together, hold.
