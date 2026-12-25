# Follow-up report: time's lists of an entity's events read only links the call may see (level 4 fix)

Branch `claude/l4fix-time`. Owed by the open item at the end of `l4-followups-port.md` (the coordinator's question on
`eventsFor` and the timeline, after V1 of `l4-followups-verify.md`). Mode RESHAPE from the old `bio-plane/src/events`.

## What was done

- `src/events.ts`: `linkedEvents(state, ctx, target, kinds, roles)`, the one read of an entity's (or event's) events.
  An event is linked only where an attestation the call may see states the link: a participant naming the target
  (its attestation one of the event's own, as the event's view requires) or, where no roles are asked, a concern
  naming it (`p80hn5`, `vehp3e`). A link stated only by a hidden document, or only by a purged one, links nothing.
- Every list of an entity's events now reads through it: `eventsFor`, `statementsOf`, `timeline` over an entity,
  `timeline` over an event (the events said to concern it), `expectedMeetings` (a body's meetings), and
  `eventsConcerning` (which already filtered this way; its private reader is gone). `eventsOfEntity` and
  `concerningIds` are removed.
- `eventsFor` and `statementsOf` now place every candidate in time (its seen attestations and when) and read in full
  only the page answered, as `eventsConcerning` does (V5's shape, now shared as `placedInOrder`).

## Purge

The canon on purge (`0c6kn6`, `5sa174`, `a19qth`, `tnxf4b`, `arfayn`; `canon find purge`) says nothing about keeping
an event listed for an entity once the document stating the link is purged; `p80hn5` ties a fact to its document.
So: an event whose only stating attestation was purged is no longer listed to anyone (new case); one the call still
sees another attestation of the link for stays listed. `purge.cases.ts` keeps its assertion that a list shows a stale
event's when derived afresh: the council is now also named (as `organizer`) by the testimony the purge leaves, so the
event stays listed through that link. No assertion was weakened.

## Tests

- **Old tests shown passing on the old code:** `node --import ./test/platform-sqlite.mjs --test
  test/m/events/reads.test.mjs` in `bio-plane`, 11/11. Kept, re-expressed: R40's "a participant resting on a hidden
  capture is withheld ... nothing hidden is counted" for `eventsFor` (the old code filtered participants by sight but
  let any concern through, the defect fixed here). R27, R28 and R33 are already ported in `reads.cases.ts`.
- **Dropped:** none new (the rest of that file was triaged in the earlier level 4 reports).
- **Added (5 workerd cases, `test/workers/links.cases.ts`):** `eventsFor` (a concern and a participant each stated
  only by a hidden document; nothing unseen paged toward); `timeline` over an entity and over an event; `statementsOf`;
  `expectedMeetings` (matched and unexpected meetings); an event whose only stating attestation was purged, before and
  after the rebuild. Four fail on the code before this change; the `statementsOf` case passes on it too (that read
  already kept only seen stating participants) and is kept as the proof of its new doc comment.
- **Changed:** `purge.cases.ts`, one participant added as above.
- Totals: time 98 cases (was 92). Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time`
  and `pnpm exec biome check packages/substrate/time`, both pass. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

Doc comments only, each now promising the sight of the link; no signature changed, no item added.
1. `eventsFor`: users `substrate/obligations` (`src/occurrences.ts`), `substrate/organisations` (`src/checks.ts`).
2. `statementsOf`, `timeline`, `expectedMeetings`: no user outside time.

## Notices taken

None open: `canon notices substrate/time` answers "(no open notices)".

## Decisions (technical)

1. **A participant's link counts only through an attestation of its own event**, a concern's through any attestation
   (after a split a concern may cite the other event's), matching `eventView` and `concernsSeen`. *Tradeoff:* none
   visible; the two rules are those the event's view already shows.
2. **Purge:** as above, recommended reading of `p80hn5`; the canon is silent. *Tradeoff:* an entity's list loses an
   event whose link rested only on purged material; the cascade (`tnxf4b`) still flags what cited it.
3. **The timeline over an event** reads its concerning events through the same rule. The events said to be `within`
   it are not filtered by the sight of the relation's attestation: out of this task's scope, noted below.

## Questions

None for Bob. Open (technical, for the coordinator): a `within` relation stated only by a hidden document still puts
an event in the timeline over the larger event, and `Event.within` shows it; the same fix (the relation's attestation)
would close it.

## Fixes

From the blind verification (`l4fix-time-verify.md`).

- **V1, fixed.** `neighbours.ts` `citesOf` now reads a dated-fact attestation whose fact is no longer held (purged) as
  unseen, as `events.ts` `attestationSeen` does (`p80hn5`); the walk's queries read the attestation's form for it.
  Participations, concerns, relations, placements and `eventSeen` all go through it.
- **V2, fixed.** `events.ts` `withinSeen` (for `Event.within`) and `eventsWithin` (for the timeline over an event)
  read a `within` relation only through an attestation the call may see, and the event's own held `within` only where
  the call may see that event (`p80hn5`). Contract doc comments of `Event` and `timeline` say so; no signature changed.
  Users: `Event` is used by `substrate/obligations` (`src/occurrences.ts`, `src/powers.ts`), neither reading `within`;
  `timeline` has no user outside time.
- **V3, fixed.** `links.cases.ts`: the purge case now also walks the concern; new cases walk and read a `voted`
  participation whose only stating document was purged, and read a `within` relation stated only by a hidden document
  (timeline over the larger event and `readEvent`). All three fail against the code before this fix.
- Totals: time 100 tests, all pass; checks `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time`
  (41/41) and `pnpm exec biome check packages/substrate/time` pass. `tools/workers-test` not extended.
