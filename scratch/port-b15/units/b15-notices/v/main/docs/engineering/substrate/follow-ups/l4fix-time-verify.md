# Blind verification: time's lists of an entity's events read only links the call may see (level 4 fix)

Branch `claude/l4fix-time`, change `7fa754d` (with its report `5dfd1f4`), checked against the canon (`p80hn5`,
`vehp3e`, `z04062`, `brye5m`, `aat24v`, `rxzg3q`; on purge `0c6kn6`, `5sa174`, `a19qth`, `tnxf4b`, `arfayn`), the
contract, and the standards groups `8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time`: 41/41 tasks pass.
- `pnpm exec biome check packages/substrate/time`: clean (44 files).
- `links.cases.ts` run against the code before the change (`5d2b21f`): cases 1, 2, 4 and 5 fail, case 3
  (`statementsOf`) passes, as the port report says. Each new case proves a contract promise made by this change.
- Probes (workerd, scratch cases importing the package's contract and test support): purge of the only document
  stating a concern or a participation, then `eventsFor`, `readEvent` and the exploration (`walk`); a `within`
  relation stated only by a hidden document, then the timeline over the larger event and `readEvent`; a merge that
  carries a hidden concern onto a public event, then `eventsFor` and the timeline over the entity (correct: Bo sees
  neither).

## Purge

The canon is silent on keeping an event listed for an entity once the only document stating the link is purged
(`0c6kn6`, `5sa174`, `a19qth` say what purge clears; `tnxf4b` and `arfayn` concern the cascade and references to a
purged capture, not lists). The change's reading, that the link goes with its document (`p80hn5`), is sound, and
`purge.cases.ts` keeps its assertion by adding a link the purge leaves (no assertion weakened).

## Contract changes

Doc comments only (`eventsFor`, `statementsOf`, `timeline`, `expectedMeetings`); no signature or refusal code
changed. Users of `eventsFor`: `substrate/obligations` (`src/occurrences.ts`), `substrate/organisations`
(`src/checks.ts`); both packages' tests pass. No user outside time of the other three. The report's list is right.

## Findings

### V1 (defect): the exploration still presents a link whose only stating document was purged

`packages/substrate/time/src/neighbours.ts:62-69` (`citesOf`), `:72-78` (`eventSeen`), used at `:120-127`
(participations) and `:129-136` (concerns).

`citesOf` reads a dated-fact attestation whose dated fact is no longer held (purged: `fact_document` is `NULL`) as
citing nothing, so seen; `eventSeen` likewise counts it as an attestation the call may see. `events.ts`
`attestationSeen` (`:349-353`), which every list now reads through `linkedEvents`, treats the same row as unseen. So
after a purge the walk answers a participation or concern, and an event attested only by the purged fact, that
`eventsFor`, `timeline`, `readEvent` and `eventsConcerning` no longer answer.

Evidence (scratch probes): an event held from a document's fact, concerning the council, also attested by testimony;
the document purged and the when rebuilt. `eventsFor(council)` answers `[]`, `readEvent(...).concerns` answers `[]`,
but `walk(from: event, to: council, kinds: [concerns], depth 1)` answers `reached: true`. The same with a `voted`
participation stated only by the purged fact: `eventsFor(member)` `[]`, participants `0`, walk `reached: true`.

Breaks: `p80hn5` (a fact follows its document; a purged document's fact can no longer be shown), and the package's
own promise that the exploration withholds a link as the read does (`concerning.cases.ts:166`); the header of
`links.cases.ts:1-3` claims "every list" of an entity's events, which the walk is not. The task asked for "any walk"
to follow the rule; `neighbours.ts` was not changed.

### V2 (defect): a `within` link stated only by a hidden document puts an event in the timeline over the larger event

`packages/substrate/time/src/event-reads.ts:327-335` (`eventsOver`), and `packages/substrate/time/src/events.ts:479-482`
(`eventView`'s `within`).

`eventsOver` takes the events `within` an event from the relation table and the event's `within` column without
reading the sight of the relation's attestation (nor of the attestation the `within` column was held from), while the
concerns beside them are now filtered. `eventView` shows `within` the same way.

Evidence (scratch probe): two public events; `relateEvents(small, big, within)` attested only by a restricted
document's fact. Bo's `timeline(over: [big])` answers both events, and Bo's `readEvent(small).within` answers `big`.

Breaks: `p80hn5`; the change's own contract text for `timeline` ("an entity's events, and the events said to concern
an event, are read only through an attestation the call may see stating the link") is kept, but the same leak
remains one link over. Named by the port report as an open question; it predates this change and is recorded here so
it is not lost.

### V3 (gap): no case proves the exploration after a purge

`packages/substrate/time/test/workers/links.cases.ts:148-174` (and `reads.cases.ts:500-566`).

The purge case asserts `eventsFor` only; no case walks a participation or concern whose stating document was purged,
which is how V1 went unseen. A case like the probes above, failing today, is owed with V1's fix.

Breaks: `2nzkzj` (a test proves the fix to a defect), `gjgwft` (tests kept current with the code they stand for).
