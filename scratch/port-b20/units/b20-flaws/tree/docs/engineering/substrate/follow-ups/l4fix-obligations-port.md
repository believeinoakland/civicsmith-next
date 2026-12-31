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

## Fixes (from the blind verification, `l4fix-obligations-verify.md`)

- **V1 fixed.** Each event transition now records the attestation that governed the event's when as read (`Rests.governing`); `triggerSeen` answers the change only where the call sees that attestation (`rxzg3q`, `p80hn5`), so the trigger and due dates, Noticed and live deadlines follow it. Case: events "a change whose trigger date comes from an attestation the call may not see is withheld from it".
- **V2 partly fixed, the rest a question.** The consumer now records, per obligation, that its events read was cut or refused (table `events_unread`, cleared by a whole read), and `occurrencesOf` states it as `{ source: "transitions", why, code }` where the call derives an event's occurrence with no recorded change it may see (`8ghvb1`, `5zj7n7`); case: the cut case extended, and the first events case asserts no statement on a whole read. Not fixable inside obligations: `eventsConcerning` takes no window or position, so events before the window still count toward the 500 and the newest are the ones cut; `eventsFor` does not admit the scheduler. The assertion that the latest event lies past the cut stays, as the stated limit. Question for the coordinator below.
- **V3 fixed.** The promise is narrowed to what holds: the obligation's reads (`readObligation`, `obligationsOf`, `obligationOf`) state the person's binding with why (contract wording at `declareObligation`). And, as the binding reader already does (`zwe76n`, `sdy0jj`), `overdueNoticed` and `liveDeadlines` leave out a person's obligation under a law the core answers is a benchmark for them on the day read; the record (`transitionsOf`) keeps every change (`5zj7n7`, `ar2gpe`). Case: acts "once a person's law is a benchmark for them, ...".
- **V4 fixed (stated, behaviour kept).** A revision is an act of adoption judged as a declaration is (`jv1xs8`), so a benchmarked person stays refused; the rule is now in the doc comments of `reviseObligation` and `ObligorRefused`, and tested: a revision changing only `exceptions` is refused, naming another obligor and withdrawal are not.
- **V5 fixed in part.** Added: `obligorBinding` under a court's source, and on the read's date (an imposition by a statute in force from 2027: undetermined in 2026, binds in 2027); the when sight (V1); the cut's statement (V2). Rejected for the refused path of `eventsConcerning` in the consumer: unreachable, since the consumer sees every project and the trigger's entity and kind are checked at declaration (`judgeFields`); the refusal is now recorded by the same code path as the cut, which is tested.

Shown failing without the change (`src/` reverted): the V1 and V3/V4 cases and the extended cut case fail; the court and date cases pass before and after (coverage only).

Contract changes, doc comments only, no type changed: `declareObligation`, `reviseObligation`, `ObligorRefused`, `transitionsOf`, `overdueNoticed`, `liveDeadlines`, `startObligations`, `SourceUnread`. Users from `grep` of `packages/*/*/contract.ts`: `substrate/time` (fills `registerLiveDeadlines` with `liveDeadlines`; `LiveDeadlineSource` unchanged); `substrate/analysis` imports only ids, the handle and `OccurrenceEvidence`.

Totals: obligations 75 workerd cases (was 72). `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-obligations` 29/29 tasks; biome clean.

### Question (technical, `0f52ww`, `5zj7n7`)

2. The consumer's cut cannot be made right inside obligations: time's `eventsConcerning` should take inclusive local days (from, to), or a position, so the consumer reads only the window the derivation needs, newest included. Until then the cut is recorded and stated, never silent.
