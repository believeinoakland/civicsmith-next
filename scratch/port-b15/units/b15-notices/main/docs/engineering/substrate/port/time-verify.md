# substrate/time: blind verification

Checked against these sources:

- the canon entries the package implements: k02hen, e9wxw7, p3t6zb and 7ywted with all their members, 161 entries;
- the entries `contract.ts` cites, and e7h6gf (the cascade);
- the contracts of its dependencies (`kernel/record`, `kernel/store`, `found/civil-time`, `found/jurisdictions`);
- the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Probes ran in workerd from a copy of the test support held in the scratchpad. No package file was changed. The probes covered purge, overdue at the UTC/local boundary, a merge's cascade, a correction, the visibility of acts, duplicate relations, request checks and an import loop.

Checks:

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time --force` passes, with 63 time tests.
- `pnpm exec biome check packages/substrate/time` passes.
- There are no open notices on substrate/time.
- Every citation's title matches its entry's current title.
- No old ids, TODOs, process text or foreign SQL were found.

| id | severity | where | what |
|----|----------|-------|------|
| V1 | defect | src/event-acts.ts:190, 242, 286, 320-337, 357, 401, 453-454, 521, 588-589, 681; src/events.ts:41-50 | An act on an event the caller may not see writes, then throws |
| V2 | defect | src/events.ts:235-239, 276-284; src/event-reads.ts:78-84; src/tables.ts:15-27 | Purging a document leaves its events stale for ever, and nothing is flagged |
| V3 | defect | src/progressions.ts:300-301, 391 | A `before` stage is overdue at the anchor's minute or in UTC, not after the local day |
| V4 | defect | src/due.ts:50-63 | Governing lines are walked as of now, not as of the date counted |
| V5 | defect | src/start.ts:80; src/events.ts:52-55 | The event row resolver ignores the sight it is given |
| V6 | gap | src/dated-facts.ts:89-90 | Any visible bundle passes as the member's request for dated facts |
| V7 | gap | src/event-acts.ts:398-426 | A participant "corrected" to the same entity sets off the cascade |
| V8 | gap | src/start.ts:80; src/cascade.ts:31-41 | Participants are not a row kind: a correction flags every dependent of the event |
| V9 | gap | src/event-acts.ts:560-617 | The same relation with the same attestation is held twice, against its doc comment |
| V10 | gap | src/progressions.ts:480-492 | An instance may follow an entity of a kind the definition does not follow |
| V11 | gap | src/import.ts:190-196 | An import can make two events each within the other |
| V12 | gap | src/progressions.ts:345-401; contract.ts:1029-1036; test/workers/progressions.cases.ts:166-170 | `order_undetermined` is never derived, and the test citing 24qc73 does not prove it |
| V13 | gap | src/event-reads.ts:223-226; src/progressions.ts:265-275; src/handle.ts:111-118; src/scan.ts:96-115 | Sequence, instances and the overdue feed read dates the call may not see |
| V14 | gap | src/due.ts:65-71 | Two governing bodies at the same distance: one is chosen arbitrarily |
| V15 | gap | src/due.ts:108-124 | The in-force resolver is never asked for a due date's rule |
| V16 | gap | src/local-facts.ts:39-41, 249 | Confirmation horizons (183 days, year end) are not in the canon |
| V17 | gap | src/due.ts:292, 299; src/local-facts.ts:210-211; src/scan.ts:31 | Days are counted outside `found/civil-time`; `dueSince` reads today for a rule never re-read |
| V18 | gap | test/workers/*.cases.ts | Contract promises and codes tested weakly or not at all |
| V19 | gap | src/proposals.ts:180-215 | A proposal's cited passage becomes testimony text when taken up |
| V20 | standard | src/tables.ts:1-3; src/import.ts:146-150 | The tables' header says corrections are never written in place; a re-import does |
| V21 | standard | src/cascade.ts:23-26, 31-41 | The doc comment says other-scope dependents are answered; they are dropped |

## V1 (defect): an act on an event the caller may not see writes, then throws

Every act finds its event with `standing()` (src/events.ts:41-50). That checks only that the id is held, never the call's sight. A probe held an event from two dated facts of a document restricted to project A, as Ann.

- Bo's `readEvent` answers `event_unknown`, as it should.
- Bo's `chooseGoverning` on the same event committed the choice: the when moved from 2026-11-01 to 2026-11-03.
- `readBack` then threw `TypeError: time: an event just written reads event_unknown` (src/event-acts.ts:77-81).

So the write happened, but the caller got an exception rather than a code. The same path runs through:

- `attest` (190), `setWhere` (242), `setStatus` (286) and `chooseGoverning` (320);
- `addParticipant` (357) and `correctParticipant` (401, by participant id);
- `mergeEvents` (453-454), `splitEvent` (521) and `relateEvents` (588-589);
- `aliasAct` (681).

Breaks:

- the contract's `EventUnknown`: "No event has that id, or the call's sight may not see it" (contract.ts:297);
- 19f91f: an expected refusal is a code, and an exception means a defect;
- p80hn5: a fact follows its document's visibility.

## V2 (defect): purging a document leaves its events stale for ever, and nothing is flagged

`dated_fact` names its document as its bundle column, so a single-bundle purge clears it (src/tables.ts:15-27). Two things are not touched: the attestations that cite those facts, and the stored `event_when`.

`deriveWhen`'s LEFT JOIN then finds no date for the attestation (src/events.ts:235-239). So `heldWhen` differs from what is stored, every time (276-284).

A probe held an event from a dated fact plus a dated testimony, cited it from a finding, and purged the document:

- `readEvent` answered `when_stale` for good;
- `eventsFor` over the event's body threw `TypeError: time: an event's held when is stale` (src/event-reads.ts:81);
- no finding was flagged.

Breaks:

- rxzg3q: the when is rebuilt in the transaction of every change to its attestations. Here an attestation lost its date and nothing rebuilt it.
- tnxf4b: the removal of cited material is never silent. The governing date moved, but no `date_moved` cascade ran.
- the read contracts, which list no exception.

`when_stale` is otherwise unreachable, and untested (V18).

## V3 (defect): a `before` stage is overdue at the anchor's minute or in UTC, not after the local day

`stageDue` returns the anchor itself for `{ due: "before" }` (src/progressions.ts:300-301), at the anchor's own precision and zone. `overdueOn` compares an instant against the end of that minute or second (found/civil-time src/rules.ts:704-713).

The probe ran with the clock at 2026-12-21T17:30Z, 09:30 in Los Angeles, and placed three meetings:

- a meeting at "2026-12-21T08:00": the agenda read `overdue` at 09:30 on the meeting day itself;
- a meeting given as the instant "2026-12-21T17:00:00Z": the agenda was due `{ value: "2026-12-21T17:00:00", precision: "second", zone: "UTC" }` and read `overdue`, judged in UTC;
- a meeting with a day-precision date read `not_yet_due`, which is correct.

The scan raises these items too (src/scan.ts:49).

Breaks:

- k9t99w: due on the meeting date;
- jfns9s: overdue on the local day, never on the day in universal time;
- the contract's `StageTiming` ("`before`, on that date itself", contract.ts:925-929).

## V4 (defect): governing lines are walked as of now, not as of the date counted

`governingOffice` walks the registered lines with `at: state.now()` (src/due.ts:61), and its own doc comment says "as of the present" (50-52). The contract says time walks them "upward through traverse, as of the date counted" (contract.ts:230-233).

Suppose an office moved from one body to another between the anchor date and today. The count then uses today's body's calendar, which breaks qe1kkf and the contract item.

## V5 (defect): the event row resolver ignores the sight it is given

`startTime` registers the row kind with `(id) => eventHeld(state, id)` (src/start.ts:80). `eventHeld` answers true for any held event (src/events.ts:52-55).

The kernel/record contract's `RowResolver` promises otherwise (packages/kernel/record/contract.ts:390-397): "An id it does not hold, and one the sight may not see, are both `false`". The resolver is used:

- at the gate, so a bundle may cite an event its writer cannot see;
- in `heldAndVisible`;
- as a cascade's source.

Time's own reads hide such an event (src/events.ts:327-338), so the two answers disagree.

## V6 (gap): any visible bundle passes as the member's request for dated facts

`recordDatedFacts` requires only that `requestedBy` is a bundle the call may see and is not the document itself (src/dated-facts.ts:89-90). Nothing checks that it cites the document or is a request for it. A probe passed an unrelated document as the request, and the facts were held.

Breaks: f49wsh ("drawn out only for a capture a member cites or requests"), 25zm7h, and the contract item's "the bundle that cites it" (contract.ts:347-351).

## V7 (gap): a participant "corrected" to the same entity sets off the cascade

`correctParticipant` never compares the new entity with the old one (src/event-acts.ts:405-425). A probe corrected a participant to the entity it already held. The result:

- a replacement participant was written;
- `FIND-2026-0001` was flagged;
- `participant_corrected` was added to the feed.

vydbpq is about a participant "resolved again to a *different* entity". A no-op act flags dependents for re-evaluation.

## V8 (gap): participants are not a row kind, so a correction flags every dependent of the event

Only `EVENT_ID` is registered with `registerRowKind` (src/start.ts:80). A participant's id is `par-<n>`, of no declared id kind. So:

- a finding cannot cite the participant it rests on, because the gate rejects the edge;
- `setOff` must set off `participant_corrected` over the whole event (src/cascade.ts:36-38). That flags every bundle citing the event, including those that rest only on its date or on other participants.

The task brief asked for `registerRowKind` for events and participants. The contract chose the event as the source ("set off over the event, a corrected participant's included", contract.ts:587-593).

The tradeoff is over-flagging versus a participant id kind. Each over-flagged bundle needs a recorded re-evaluation (a7tmjt), and ages into a finding if left (92rbqw).

## V9 (gap): the same relation with the same attestation is held twice, against its doc comment

The doc comment of `relateEventsRun` says: "A relation already standing with the same attestation is answered, not held twice" (src/event-acts.ts:560-562). The body always holds a new attestation and a new relation (607-616).

A probe related the same pair, with the same kind and the same testimony, twice, and got `rel-1` and `rel-2`. Each is a separate edge in the traversal read (src/neighbours.ts:148-158), and both appear in `sequence`'s cited list.

## V10 (gap): an instance may follow an entity of a kind the definition does not follow

`placeInStage` checks that the entity is held, never that its kind is in `def.follows` (src/progressions.ts:480-492). A probe placed a meeting for a `person` in a flow that follows `body`, and it was accepted.

Breaks: the contract's `Definition.follows` ("the entity kinds an instance follows", contract.ts:968-970) and 1t7tht.

## V11 (gap): an import can make two events each within the other

`relateEvents` refuses a `within` that closes a loop (src/event-acts.ts:606, 619-639). `importSourceRows` sets `event.within` from a row's `within` key with no such check (src/import.ts:190-196).

A probe imported rows a (within b) and b (within a). Both events read `within` the other.

This breaks the package's own rule that an event never lies within itself (src/event-acts.ts:560-562), and kf1hnz's "the larger event it is within". It also lets `eventsOver` in the timeline (src/event-reads.ts:263-274) walk a cycle.

## V12 (gap): `order_undetermined` is never derived, and the test citing 24qc73 does not prove it

`StageUndetermined` lists `order_undetermined` for a stage and its predecessor whose dates do not settle their order (contract.ts:1029-1036). `readStages` never produces it (src/progressions.ts:345-401).

The case "an absent stage reads missing … and undetermined without a date" (test/workers/progressions.cases.ts:166-170) cites 24qc73, but it asserts only `anchor_undated`. Two other codes are also never tested:

- `calendar_undetermined` (progressions.ts:389, 394);
- the `undetermined` reading where `overdueOn` answers undetermined.

This breaks c5whws: a test cites the requirement it proves.

## V13 (gap): sequence, instances and the overdue feed read dates the call may not see

- `sequenceRun` orders by `heldWhen`, whatever the caller sees (src/event-reads.ts:223-226). `eventView` hides the when when the call cannot see the governing attestation (src/events.ts:342, 362), yet `sequence` still answers before or after from that hidden date.
- `placedItem` uses `deriveWhen` and `governingGrade` without sight (src/progressions.ts:265-275). So an instance's `due` and overdue state come from attestations the reader may not see.
- `overdueRaised` drops its `ctx` (src/handle.ts:111-118). The contract says "what the scan raised after it that the call may see" (contract.ts:1481-1482), but each item's derivation carries the anchor event's id and `fromWhen` to every reader.

This breaks p80hn5 and the contract item.

## V14 (gap): two governing bodies at the same distance: one is chosen arbitrarily

`governingOffice` sorts paths by hop count and takes the first node the profiles name (src/due.ts:65-71). An office `part_of` two bodies on one date, both with calendar facts, takes whichever path the walk listed first.

swbmf2 says a computed deadline "states the calendar's confirmation, or says 'undetermined' with why". Here an ambiguity is answered as a definite calendar. The contract says "the nearest body" (contract.ts:232) and does not say what happens on a tie.

## V15 (gap): the in-force resolver is never asked for a due date's rule

The contract says time asks the resolver where "a progression definition's basis or a rule a due date is counted on names a norm" (contract.ts:179-180). Only `basisUndetermined` asks it (src/progressions.ts:321-327). `dueDateRun` counts every rule without asking (src/due.ts:108-124). The contract states a promise the code does not keep, which breaks xh1y8s.

## V16 (gap): confirmation horizons are not in the canon

`LAPSE_DAYS = 183` for hours and zones, and a holiday year lapsing on 1 January of the next year (src/local-facts.ts:39-41, 249). These come from the old canon (K921 Q7 in bio-plane src/local-facts/index.mjs:60-67).

c6qy4p says only "A confirmation lapses at its horizon". No entry states a horizon. The old code also made a year's entry due from 1 November of the year before; that was dropped silently.

A requirement the canon does not hold belongs to architecture as a question (253mer). This breaks 7e3qd3: the canon is the one place for requirements.

## V17 (gap): days are counted outside the engine

- `rulesDueRun` takes today's local day with `Intl.DateTimeFormat` (src/due.ts:292).
- `addDays` (src/local-facts.ts:210-211) and `nextDayStart` (src/scan.ts:31) add days by millisecond arithmetic.

wp5k15 says "One engine does every day computation. No other part of the system counts days." `found/civil-time` offers `localDay` and `dayRange`.

`dueSince` also reads today for a rule `rereadDue` answers `now` (src/due.ts:299): a shipped rule never re-read. The contract's `RuleDue.dueSince` is "the day it came due for re-reading" (contract.ts:1287-1290), so the answer changes every day.

## V18 (gap): contract promises and codes tested weakly or not at all

- `when_stale` appears in no test (0 occurrences), though six items list it.
- The scan case cites jfns9s (test/workers/scan.cases.ts:8-12), but its clock stays at 17:30Z, where the UTC day and the Los Angeles day agree. A probe at 2026-12-26T03:00Z read `not_yet_due` and at 08:30Z read `overdue`, which is correct, but no test pins this.
- The k9t99w case tests only day-precision meetings (test/workers/progressions.cases.ts:126-163), so V3 passes.
- No case tests sight in `chooseGoverning`, `attest`, `mergeEvents`, `splitEvent`, `relateEvents` or `correctParticipant` (V1).
- No case tests a document purge (V2).
- No case tests `governingOffice` as of a past date (V4).

This breaks 2nzkzj (a contract promise is proven by a test) and gjgwft.

## V19 (gap): a proposal's cited passage becomes testimony text when taken up

When an `event` or `participant` proposal is taken up, it is held as a testimony. The basis is the string `"<document>: <ref>"` (src/proposals.ts:108-110, 180-215), graded D for the member.

The passage the proposal cites is no longer a citation:

- `citesOf` and the traversal read never see the document;
- the event is attested by the member's word, not by the document;
- an event taken up has no when.

The contract says "A captured document attests only through a dated fact" (contract.ts:413-419), and a864g2 and e21cm5 hold an event from a cited passage. 6kg9g3 lists the assistant proposing dated facts and events from passages.

## V20 (standard): the tables' header says corrections are never written in place; a re-import does

src/tables.ts:1-3 says: "A withdrawal or a correction is written beside what it ends, never in its place." `importSourceRows` updates the attestation's `value`, `precision` and `zone` in place (src/import.ts:146-150). The earlier date is kept only as text in `event_change.other`.

The comment states what the code does not do, which breaks 253mer. The behaviour itself is not silent, because the change is logged.

## V21 (standard): the doc comment says other-scope dependents are answered; they are dropped

`setOff`'s doc comment says every fact is answered unreached "beside the dependents the cascade saw in another team-wide scope" (src/cascade.ts:23-26). The body never reads `reached.unreached` (36-41): those dependents are neither answered nor kept.

`CascadeReach.unreached` holds only facts (contract.ts:597-600), so the comment and the contract item disagree on what is answered. This breaks 253mer and xh1y8s.

### How a team-wide event's project-scope dependents are reached

This is the design question the brief raised, not a finding.

Each cascade is written to the `cascade` table in the commit that sets it off (src/cascade.ts:41). `cascadesAfter` serves that feed, positioned and oldest first, to the package that opens holds on projects. That package sets each cascade off again in each project's scope.

The tradeoffs:

- Nothing is lost: the feed row commits with the act.
- Project-scope flags lag behind the act until that package polls.
- The feed is never pruned.
- `CascadeSet` carries the event, but for `participant_corrected` not which participant changed (V8).
- Every act answers each moved fact `other_scope`, even with no project holding a dependent.
