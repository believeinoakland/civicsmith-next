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

## Fixes (from the blind verification, `time-verify.md`)

- **V1 fixed.** Every act finds its event, and the attestation or participant it names, under the call's sight (`seenStanding`, `attestationOfEventSeen`); an unseen one is `event_unknown` (or `part_unknown`) and nothing is written. Test: `sight.cases.ts`.
- **V2 fixed.** A new consumer `when-rebuild` rebuilds each when whose governing dated fact a purge removed and sets off `date_moved` over it; until then `readEvent` and `sequence` refuse `when_stale`, and lists show the when derived afresh instead of throwing. Test: `purge.cases.ts` (also the first `when_stale` test).
- **V3 fixed.** A `before` stage is due on the anchor's local day in the jurisdiction's zone, at day precision, whatever the anchor's precision or zone. Test: minute and instant meetings across the UTC/local boundary.
- **V4 fixed.** The governing lines are walked as of the first instant of the date counted. Test: an office part of one body in March and another in December.
- **V5 rejected (question for the coordinator).** `RowResolver` gets a bare `Sight`, and no item of `kernel/record`'s contract applies a sight to a document's bundle (`heldAndVisible` needs a `CallContext`, made only by `admitCaller`), so time cannot judge whether an event attested only by a restricted document's dated fact is seen. The resolver still answers held for any sight; time's own acts and reads apply the sight (V1, V13), and the doc comment says so.
- **V6 fixed.** `requestedBy` must be a bundle the call may see with a standing edge to the document. Contract doc changed. Test: an unrelated document and a finding citing another document are refused.
- **V7 fixed.** A correction to the entity already named answers the participant and sets off nothing. Test added.
- **V8 fixed.** Participants are a row kind (`PAR`, allocated by the store), so a finding may cite one; a correction cascades over the participant and over its event (a dependent may rest on who took part without citing the participant), and the feed names the participant. *Tradeoff:* findings citing only the event are still flagged, against missing one that rested on the participant without citing it.
- **V9 fixed.** A relation already standing on the same attestation is answered. Test added.
- **V10 fixed.** `placeInStage` refuses an entity of a kind the definition does not follow (`arguments_malformed`). Contract doc changed. Test added.
- **V11 fixed.** An import never sets a `within` that closes a loop; the event's history logs `within_refused`. Test added.
- **V12 fixed.** A present stage whose dated item's order with the item of the stage it presupposes is not settled reads `undetermined`, `order_undetermined` (undated items, documents, order nothing; out of order stays underived, w3aqjp). Test also covers `calendar_undetermined`.
- **V13 fixed.** `sequence`, an instance's items (when, grade, presence), `dueDate`'s event anchor, `relateEvents`' `precedes` check and `eventForAct` read only what the call may see; `overdueRaised` filters by `ctx`. Tests in `sight.cases.ts` and `scan.cases.ts`.
- **V14 fixed.** Two named offices equally near on the date answer undetermined (`due_undetermined`, why `office_cannot_read` naming both), never one arbitrarily. Test added.
- **V15 fixed (contract doc).** No jurisdiction deadline names a norm (its citation is text), so the contract now says the resolver is asked only for a definition's basis.
- **V16 question raised.** `qyhf3r87j` on c6qy4p asks whether K921 Q7's horizons (183 days, year end, due from 1 November) belong in the canon; the code keeps the first two meanwhile.
- **V17 fixed.** Days are counted by `found/civil-time` (`localDay`, `dayRange`, `evaluateRule`); `RuleDue.dueSince` is `null` for a rule with no dated reading (contract change). Test: the `rulesDue` case, the scan across the UTC/local boundary.
- **V18 fixed.** The tests listed above, 13 cases added (63 to 76).
- **V19 fixed.** A taken-up event, participant or relation proposal is attested through the passage's document's dated fact (the one drawn from that passage, else its only one), never as testimony; otherwise `part_unknown` (contract change). Test added.
- **V20 fixed.** The tables' header and `importSourceRows`' doc state that a source row's date is written over on re-import, the earlier one kept in the history.
- **V21 fixed.** `CascadeReach.named` answers the dependents the record named in another team-wide scope (contract change). Test: a corpus document citing the event.

Contract changes (`packages/*/*/contract.ts` users: none of `CascadeReach`, `CascadeSet`, `RuleDue`, `acceptTimeProposal`, `recordDatedFacts`, `placeInStage`, `ParticipantId`; `registerInForceResolver` is named in `substrate/norms`' contract docs only, its type unchanged): `CascadeReach.named`; `CascadeSet.participant`; `RuleDue.dueSince: string | null`; `acceptTimeProposal` adds `PartUnknown`; docs of `recordDatedFacts`, `placeInStage`, `registerInForceResolver`, `ParticipantId`, `CascadeReach`. Decisions 2, 3, 6, 7 and 10 above are superseded by V8, V1/V13, V6, V12 and V19.
