# Port report: `substrate/time` (level 1)

Mode RESHAPE from the old `bio-plane/src/events`, `src/progressions`, `src/local-facts`. Branch `claude/sub-l1-time`.

## What was done

- `src/declare.ts`, `tables.ts`, `state.ts`, `start.ts`, `handle.ts`: `TIME_PACKAGE` (20 tables, meaning scope), `EVENT_ID` (opaque, sequential still read), 39 ops, the work kind, the six slots (closed at the first call served), `startTime` registering `EVT` as a row kind with `kernel/record`, 25 graded kinds with `kernel/dimension`, and `overdue-scan` with `kernel/scheduler`.
- `events.ts`, `event-acts.ts`, `relations.ts`, `import.ts`, `cascade.ts`: attestations (dated fact with passage, testimony, a source's row), the when held in `event_when`, rebuilt in each act's transaction and refused `when_stale` when it differs on read; participants corrected forward; merge and split; relations with two grades; aliases; imports matched by the source's key; the cascade set off over a moved date or a corrected participant.
- `event-reads.ts`, `neighbours.ts`, `dated-facts.ts`, `progressions.ts`, `due.ts`, `local-facts.ts`, `recurrences.ts`, `proposals.ts`, `scan.ts`: every read and act of the contract.
- Not brought: `event_uses` (D11 of the contract notes), proceeding status (judgments'), the after-read hook and office metadata (the reading slice's), the dated lane and drawn screen fields, team rules and the team's zone, listeners, words, old op tables, the out-of-order finding (`w3aqjp` defers it).

## Tests

All 290 old tests in `test/m/events`, `test/m/local-facts`, `test/m/progressions` pass on the old code (`node --import ./test/platform-sqlite.mjs --test …`, 290/290); every kept test is among them.

- **Kept, behaviour re-expressed (67):** events R6, R7, R8, R9, R11, R13, R14, R17-R21, R22, R25, R26-R33, R35, R40, R41, datedfacts R1, R2, R27 (28); local facts confirm R1 x2, R5, status R2 x3, R3 x3, due R4 x2, governing R6 x2 (13); progressions define R1-R5, basis R39, dispose R20-R22, exceptions R14 x2, instance R6, R9-R11, R24, R31, instances R44 x2, overdue R16 x3, R17, owndates R37 x2, state R46 (26).
- **Assertions changed on purpose (not weakened):** codes replace reasons; a stage over its holding is refused `stage_full` (the contract) rather than read as a finding; a dated fact's grade is the letter the reading slice gives, not provenance's; repeats answer the held item.
- **Dropped (223):** old op tables and declared-ops (19), fixtures (10), words and reasons (says, says-missing, reasons, drawn: 24), listeners and feeds (R15, R16, feeds, figures), uses (9, obligations'), recordedby (5), timelinedated (9), proceedingStatusAt, the after-read hook, Legistar parsing (R23, R24, R38: the reading slice's), team rules and their rows (rules, t46, t47, t51, rows: 32, Action's), the team's zone (team-zone, r22: 13, `kernel/instance`'s), an office's own zone's day (zones: 5, decision 9), paths' internals, the stale-cache read R10 (the contract allows no way to corrupt the held when), store-gate and table declarations (R37, R39, R42, R9), out of order (order, owndates R38).
- **Added:** 63 workerd cases (`test/workers/*.cases.ts`) over a real store, record, ops, registry, scheduler, work, entities and traverse: every contract item and every refusal code, sight on every read and walk, the cascade flagging a finding that cites an event, the feed, the scan once per local day. `tools/workers-test` not extended.

## Contract changes (users: none; grep of `packages/*/*/contract.ts` and `src`: dependents import only `Time`, `EventId`, `EventKind`, `Role`, `TimelineSource`, `LiveDeadlineSource`)

1. `TIME_WORK_KIND` added: the composition root binds it to `bindWorkPackage`; `startTime` cannot register work kinds itself. `startTime`'s doc says so.
2. `startTime`'s detail `code` renamed `kernelCode`: `code` is the refusal's own field, so the kernel's code could never be carried.
3. `CascadeLimit` loses `cascade_unsupported` (the record now takes the causes and a row source); `CascadeReach`'s doc states the reach; `CascadeFeedPosition`, `CascadeSet`, `cascadesAfter` added (decision 1).
4. `attest`, `setStatus`, `relateEvents` add `part_unknown`, `text_malformed`, `date_malformed`; `holdEvent`, `setWhere` add `date_malformed`: an unknown dated fact, a blank testimony basis and a testimony's malformed date had no code.
5. Docs: the input shapes of attestations, dated facts, source rows, stages and bases; `TextMalformed`, `HypothesisCited` (now names the id among its items), `FollowsUnreadable`, `StagesMalformed`, `RecurrenceMalformed` no longer promise details ops cannot carry.
6. Dependency `found/jurisdictions` (`rereadDue`), code only.

## Notices

None open on `y74wrq`.

## Decisions (technical)

1. **Project-scope dependents** of a team-wide event are reached through the feed `cascadesAfter`: the package that opens holds on projects (`slice/projects`) sets each cascade off again in each project's commit; every moved fact is answered `other_scope` meanwhile. *Tradeoff:* a later flag in project scopes, against no reach at all (time cannot read or commit in a project) or the record enumerating projects.
2. A corrected participant cascades with its event's id as source (`participant_corrected`), as the record's report recommended.
3. An event is seen through its attestations: a dated fact's document and its passage's must be seen; testimony and source rows always. The row resolver answers an event held, standing or absorbed, for any sight (events are team-wide). Walk hops are withheld likewise.
4. A hop's grade reads an attestation's capture letter on the connection scale (the registry refuses capture-scale hops). *Tradeoff:* one letter kept, against every time hop reading undetermined.
5. `importSourceRows` admits the interface and the scheduler; a source row's grade is capture-undetermined; a re-import updates the row's date in place, the change logged; a row dated outside the period is `body_not_followed`.
6. `recordDatedFacts` takes as request any id the call sees other than the document; a fact's id is the digest of document, passage, kind and value, so a repeat writes nothing.
7. Stage readings: absent with a later stage present is `missing`, or `skipped_without_exception` for `unless_exception`; a canceled anchor owes nothing; overdue on the body's side (after the latest candidate); a norm basis not in force gates only `overdue`; `order_undetermined` is not produced while out of order is deferred.
8. The governing office: the entity's label or alias matching a counterparty's role (or its one body), else the nearest such node the governing lines reach; none, the jurisdiction's calendar.
9. Local fact paths keep the old grammar (zone, hours, holidays with list and offices); a holiday year's confirmation lapses when the year ends, hours and zones after 183 local days; corrections are judged by shape. Every day is the view's zone, an office's own zone not read (`kernel/instance` not added).
10. A proposal of an event, participant or relation is taken up as the member's testimony citing the proposal's passage; a deadline's uptake makes nothing (its owner adopts it). A stated cause must rest on a dated fact.
11. The scan is due once per local day while anything is placed, waking at the next local day's start.

## Questions (none raised; recommendation followed meanwhile)

1. Technical, `6gszzy`: a rule with no dated reading (`rereadDue` "now") has no day it came due; `RuleDue.dueSince` answers today. Recommend the contract allow `null` there.
2. Technical, `4gc66g`: a stated cause on a member's testimony is refused `arguments_malformed`; recommend its own code (`cause_unsourced`).
3. Technical, `m5d9k3`: a document placed in a stage has no own date in time, so stages timed from it read `anchor_undated`; recommend timing from its dated facts.
4. Technical, `qe1kkf`: traverse's hops do not say a relationship's own direction, so the governing walk cannot keep to "upward"; recommend `Hop` carry it.
