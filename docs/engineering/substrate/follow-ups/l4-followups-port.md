# Follow-up report: time's read of the events concerning an entity, and organisations' party reader (level 4)

Owed by harvest map §6 item 299 (organisations port, question 1, `p0bxjx`). Branch `claude/sub-l4-followups`. Mode RESHAPE from the old `bio-plane/src/events` (`eventsFor`, R27).

## What was done

- `substrate/time`: `eventsConcerning(time, ctx, entity, kinds, limit)`, synchronous, through the handle (`src/event-reads.ts`, `src/handle.ts`). It answers the standing events the entity takes part in or that are said to concern it, of the kinds asked (`null` for all), each as the call may see it, ordered by their whens (undated last), the limit's first (at most 500), with `truncated` where more were held. The kinds are filtered in the one SQL read; absorbed events are skipped.
- Sight: an event is answered only where the entity is among the participants the call may see (each cites its attestation, `vehp3e`) or in what the event concerns. An event the call sees only through other attestations is not answered for the entity, so a hidden document's participant is not disclosed (`p80hn5`). `truncated` counts only seen events.
- `substrate/organisations`: `partyReader` answers true for a standing "contracts with" line, or for a `signatory` participant (other than the contract) of a `signing` event concerning the contract; otherwise false. It passes time's refusal on as a foreign code, and answers `signatories_unread` only where time's read was cut before a signatory was found.
- CLAUDE.md of both packages names the change.

## Tests

- **Old tests shown passing on the old code:** `node --import ./test/platform-sqlite.mjs --test test/m/events/reads.test.mjs` in `bio-plane`, 11/11.
- **Kept, behaviour re-expressed (1):** R27 (taking part or concerned, ordered by when, kinds filter, cut found by reading one past). Its limit clamping is dropped: here a bad limit is refused, not clamped (the contract's form, as `eventsFor`).
- **Dropped (10 of that file):** timelines, statements and the other reads are covered by the existing time cases; none bears on this item.
- **Added, time (5 workerd cases, `test/workers/concerning.cases.ts`):** order and the cut (and no cut at an exact limit); kinds, including an empty list; sight of a hidden event and of a participant stated only by a hidden attestation, uncounted in the cut; a merged event answered once; every refusal (`arguments_malformed` for limit 0, 501, 1.5 and kinds not a list; `vocabulary_unknown`; `entity_unknown` for a non-id and an unknown id).
- **Organisations (`start.cases.ts`):** the one party-reader case was replaced by 4. They cover: false where nothing is recorded, then true for a line; signatories of signing events concerning the contract, with an award's signatory, a signing's `present` participant and an unrelated signing's signatory all read as none; a signatory on a hidden document (Ann true, Bo false); time's `entity_unknown` passed on; `signatories_unread` after 501 signings with no signatory. With the old `handle.ts` all 4 fail.
- Totals: time 89 cases (was 84), organisations 75 (was 72). `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time` 41/41 tasks; biome clean. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. `substrate/time` adds `eventsConcerning` and `EventsConcerning` (additive). Users: `substrate/organisations` (`src/handle.ts`). `substrate/money`'s `src/flows.ts` has its own internal `eventsConcerning`, which is not this item.
2. `substrate/organisations`' `partyReader`: doc comment now promises false where neither a line nor a signatory is found, and `signatories_unread` only for a cut read. Type unchanged. Users: `substrate/contracts` (`PartyReader`, `registerPartyReader`, `src/reads.ts`). Its parties now read `none_recorded` where none is held, instead of `unread`. Contracts' code needs no change.

## Notices taken

None open: `canon notices substrate/time` and `canon notices substrate/organisations` both answer "(no open notices)".

## Decisions (technical)

1. **Scope of "concerning":** taking part in or concerned, as `eventsFor` reads it. The party reader narrows the result to `signing` events and the `signatory` role. *Tradeoff:* a signatory named only on an award or renewal is not read as a party; the read stays faithful to `p0bxjx`'s "signatories are event participants" of the signing.
2. **Bound:** the caller gives a limit of at most 500, the page bound. Every candidate of the asked kinds is viewed so that the order by when is exact, as `eventsFor` does. *Tradeoff:* the work is not bounded on an entity with very many events; pushing kinds into SQL keeps the party read small.
3. **The cut:** the reader cannot tell "none" from "beyond the limit", so a cut read with no signatory answers `signatories_unread`, never false.
4. **Sight of participation:** an event is answered for an entity only through an attestation the call sees that names it, as the old code did. *Tradeoff:* a seen event whose link to the entity rests on a hidden document is left out.

## Questions

None.

## Fixes

From the blind verifier's report (`l4-followups-verify.md`).

- **V1, fixed.** A concern now cites the attestation stating it (`concern.attestation`, migration step 2, earlier rows taking the event's first attestation), as a participant does (`vehp3e`); `eventView` shows a concern only where the call sees that attestation (`p80hn5`), so `eventsConcerning` and the party reader no longer answer Bo's signing as concerning the contract. Merge and split carry each concern with its attestation; the exploration's concern hops are withheld the same way.
- **V2, fixed.** Organisations case: a signing the call sees whose signatory cites a hidden document's attestation (Ann true, Bo false); with V1's case, a signing tied to the contract only by a hidden document (failed before the fix).
- **V3, fixed.** Time cases: a hidden concern on an event attested publicly (read, `eventsConcerning`, the exploration), a split keeping each concern's sight, and the migration's backfill; the first two failed before the fix.
- **V4, fixed.** Cases for the contract named as its own signatory (false) and a signatory found within a cut read (true).
- **V5, fixed in part.** Every candidate is now only placed in time (its seen attestations and when, for the exact order); full views are built for the limit's first only. Rejected for the rest: the contract bounds the answer, not the scan, and an exact order by when needs every candidate's when. `eventsFor` keeps its shape (not this change).
- **V6, fixed.** The doc comment no longer enumerates refusals (`xh1y8s`); the bound is named by `EVENTS_CONCERNING_MAX`.
- **V7, fixed.** `SignatoriesUnread` is declared in organisations' contract (`19f91f`); the party reader reads with time's `EVENTS_CONCERNING_MAX` (`rzqj80`), passes on only time's `entity_unknown`, and treats its other refusals, of arguments it forms itself, as a defect.

Contract changes: time adds `EVENTS_CONCERNING_MAX` (additive; used by `substrate/organisations`) and rewords `eventsConcerning`'s doc comment; organisations adds `SignatoriesUnread` and rewords `partyReader`'s doc comment (type unchanged; used by `substrate/contracts`).

Open (not a finding): `eventsFor` and a timeline over an entity still list an event whose only link to the entity is a participant or concern the call may not see (the event itself is shown as the call sees it). Filtering there would change `purge.cases.ts`' assertion that a purged document's event stays listed, so it is left for a decision.

Totals: time 92 cases, organisations 79; `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time` 41/41 tasks, 521 tests; biome clean.
