# Follow-up report: `substrate/obligations` after level 4 (V12 revised, event triggers, contracts' period)

Coordinator's follow-up batch from the obligations port (questions 1 and 2, fix V12), under Bob's delegation (items 208, 243). Branch `claude/l4fix-obligations`. Mode RESHAPE; old code `bio-plane/src/duties` (R29 and the event read in `#triggers`).

## What was done

1. **V12 revised** (`src/fields.ts`, `src/held.ts`, `src/handle.ts`): a person named obligor under a law or an order is refused only where norms' `binds` answers `benchmark` (or refuses); `undetermined`, a law's default (`pb1xbd`), is held. Every read derives `Obligation.obligorBinding` (the core's `Binding` on the read's date, with `why`; `null` for any other obligor). The binding reader leaves out an obligation the person owes under a law that is a benchmark for them on the date.
2. **Event triggers in the consumer** (`src/occurrences.ts`, `src/transitions.ts`, `src/rests.ts`): `triggersOf` takes how events are read; the consumer reads through time's `eventsConcerning` (any caller), members still through `eventsFor` (paged, windowed). Either way only an event the call sees naming the trigger's entity (a participant or a concern it may see, `namesEntity`) starts an occurrence. Each transition records the entity (`rests.concerning`); it is answered only where the call sees the event and its naming that entity, so Noticed and live deadlines follow. The cut: the first `EVENTS_CONCERNING_MAX` (500) events of the kind by when, undated last; past it, `unread` says `truncated` and the event gets no transition (members' reads still derive it).
3. **Contracts' period** (`substrate/contracts` `src/reads.ts`, `src/start.ts`): `periodOf(contracts, ctx, contract)`, synchronous, the period as `readContract` gives it with the call's sight. Obligations' `periodOf` uses it for every caller, so `obligationOf` and the consumer set the period beside a clause's obligation; a transition whose period cites a clause the call may not see is withheld (`periodSeen`).
CLAUDE.md of both packages updated.

## Tests

- **Old tests shown passing on the old code:** `node --import ./test/platform-sqlite.mjs --test test/m/duties/*.test.mjs` in `bio-plane`, 80/80. No further old test kept: the old R29 asked the member to state `source.binds`, which the task's rule replaces.
- **Assertion changed on purpose (task 1):** acts case "who may owe": a person under an ordinance the record does not say binds them is now held (was `obligor_refused`).
- **Assertion changed on purpose (task 3):** reads case on a clause's obligation: `obligationOf` answered `period: null`; it now answers the period for Ann and the scheduler, withheld bound for Bo.
- **Added (obligations, 4 cases + 2 extended):** `acts.cases.ts` undetermined held with `not_recorded`, `binds` after an imposition, an office's `null`, benchmark refused on declaration and revision; `events.cases.ts` (new, 3): event-triggered transitions, Noticed and live deadlines; sight of a hidden event and of a public event whose concern only a hidden document states (transitions, Noticed, live deadlines, Bo's own derivation); the cut at 501 events; `reads.cases.ts` period for every caller and the transition withheld from Bo; `slots.cases.ts` binding reader with a benchmark.
- **Added (contracts, 1):** `periodOf` equals `readContract`'s period for Ann, Bo, the assistant, and refuses `not_a_contract`, `record_absent`.
- Shown failing without the change: with `src/` and `contract.ts` reverted, all 3 events cases, both acts cases and the reads case fail; with only the entity-naming check removed from `triggerSeen`, the sight case fails.
- Totals: obligations 64 workerd cases (was 60), contracts 48 (was 47). `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-obligations --filter=...@civicsmith/substrate-contracts` 35/35 tasks; biome clean. `tools/workers-test` not extended (the test world registers the `cites` edge kind for the intake package, test support only).

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. contracts adds `periodOf` (additive). Users: `substrate/obligations` (`src/held.ts`).
2. obligations' `Obligation` adds `obligorBinding: Binding | null` (norms' `Binding`, additive to an answer). Users of `Obligation`: none outside obligations (`substrate/analysis` imports only ids, the handle and `OccurrenceEvidence`).
3. obligations' doc comments reworded, types unchanged: `ObligorRefused`, `declareObligation` (V12), `bindingReader` (benchmark left out; user `substrate/organisations` via `registerBindingReader`), `InForceRead` (period `null` only with no record), `startObligations` (the consumer's events read and its cut), `occurrencesOf` (naming the entity), `transitionsOf` (event naming and period clauses in sight).

## Notices taken

None open: `canon notices substrate/obligations` and `canon notices substrate/contracts` answer "(no open notices)".

## Decisions (technical)

1. **Members keep `eventsFor`, the consumer `eventsConcerning`.** *Tradeoff:* members' reads stay windowed and paged to 5,000; the consumer may miss events past its cut, which members still see.
2. **Naming the entity is required on both paths** (as `eventsConcerning` already does). *Tradeoff:* a seen event linked to the entity only by a hidden attestation starts no occurrence for that call, consistent with `p80hn5`; it narrows members' reads slightly from before.
3. **`obligorBinding` is derived on each read**, never stored, as the core's answer is (`0b5p2p`); the binding reader drops only a benchmark, never undetermined.
4. **A transition whose period cites an unseen clause is withheld whole**, not re-rendered with the caller's period, since a recorded change is never rewritten (`ar2gpe`).

## Questions (none raised; recommendation followed meanwhile)

1. Technical, `0f52ww`: `eventsConcerning` has no window and orders oldest first, so on an entity with more than 500 events of the kind the consumer's cut drops the most recent. Recommend time's `eventsConcerning` take inclusive local days (from, to), or a position, so the consumer reads the window the derivation needs.
