# Port report: `substrate/obligations` (level 4)

Mode RESHAPE from the old `bio-plane/src/duties`. Branch `claude/sub-l4-obligations`. Written while level 3 is checked (harvest map §6 item 281).

## What was done

- `declare.ts`, `tables.ts` (7 tables, meaning scope), `state.ts`, `start.ts`, `handle.ts`: the id kind, the closed lists, 16 ops, `OBLIGATIONS_WORK_KINDS`, the four slots (closed at the first call served), `DUT` registered as a row kind whose resolver judges the call's context (item 293), five relationship kinds with their read and re-derivation, and the consumer `obligation-transitions`.
- `fields.ts`, `acts.ts`, `held.ts`, `reads.ts`: one judge and one write site for an obligation (declaration, revision, accepted proposal); sight over every version; "in force" derived on each read.
- `occurrences.ts`, `transitions.ts`: occurrences derived as of the instant named, matches, `arisingIn`; the consumer, `transitionsOf`, `stateKnownOn`, `overdueNoticed`, `liveDeadlines`.
- `powers.ts`, `money.ts`, `neighbours.ts`, `proposals.ts`: powers and their linked uses, `setAgainst` (through `found/calc`'s `relate`, a new dependency), the one exploration's read, the assistant's proposals.
- Owed items met: the start refusal's detail is `kernelCode` (item 292); `registerCommitmentsReader` is filled by `commitmentsReader`; a money fact whose `period.period` is `null` dates a payment nowhere (item 296); sight withholds only what rests on a restricted (confidential or project) bundle, never a team-wide public document (item 298). Debt facts on no dated event: `substrate/contracts` offers no `undated` list, and obligations reads no debt-service schedule, so nothing here reads them; the limit stands with contracts.
- Not brought: `proposeReview` and `proposeFromResponse` (D15), provision-linked uses (D12), listeners (`onDutyTracked`), the ops map and declared ops, members' own `recordTransition`, words, reasons as sentences.

## Tests

All 80 old tests pass on the old code (`node --import ./test/platform-sqlite.mjs --test test/m/duties/*.test.mjs` in `civicsmith-copy/bio-plane`, 80/80); every kept test is among them.

- **Kept, re-expressed (40):** acts R1-R8 (8); contract R18 battery, R21, R22 (3); exports member-only, reported-status vocabulary, key form (3); occurrences R9-R12, R16 (8); policies R29 and R28/R29 own policy (2); records R13 consumer, R14, R15, R17 (4); response R31 x3, R23 stated basis (4); reasons trigger_undated, match_undated, due_not_computed, order_unsettled, the control (5); uses refusals, links, counts and `used_in` (3).
- **Assertions changed on purpose:** codes replace reasons; an occurrence's key no longer follows the version (contract `OccurrenceKey`), so a revision keeps it; only the system records a transition.
- **Dropped (40):** fixture checks (5), declared ops and the ops map (4), host and factory wiring (3), table read contract (1), hub past 1,000 (1: the kernel judges a hub answer), group checkpoints (1), `INTERNAL` and viewer stamps (2), `noSuchDuty` (1), listeners (1), vocab files (2), `proposeReview` (4), `proposeFromResponse` and governing view (8), member `recordTransition` (1), "never throws" (1), words (3), reason vocabulary exports and paths needing a profile changed mid-case (4: deadline_not_held, due_between_days, K3243 composite), provision-linked uses (1), uses route (1).
- **Added:** 51 workerd cases in 7 files over a real store, record, ops, registry, scheduler, work, provenance, entities, traverse, time, money, contracts, organisations and the norms core with test layers: every contract item and every refusal code, sight, the slots with fakes of their exact types. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. `OBLIGATION_ID` is opaque: a counter would tell how many obligations rest on material a caller may not see (as money's `MNY`, organisations' `LIN`). `ObligationId` unchanged. Users: `substrate/analysis` (type only, unchanged).
2. `startObligations`' detail `code` renamed `kernelCode` (item 292); its doc says obligations is a row kind, the gate's rules kept at the write site (a row never passes the gate). Users: none.
3. `InForceRead`'s clause case: `period: ContractPeriod | null`, `null` where the call cannot read it (contracts gives a period only through `readContract`, interface and assistant classes), so `obligationOf` and the consumer answer it unread. Cites `smaexf`. Users: none.
4. `OBLIGATIONS_WORK_KINDS` added: the `WorkHold` comes bound, so the composition root binds the kinds. Users: none.
5. `acceptObligationsProposal` loses `OwnWordsRequired`: neither kind vouches, so it cannot arise. Users: none.

## Notices taken

On `k7jj2s`, with `--take`: `ndrnrq8tv` (`jmqmm2`, six kinds; CLAUDE.md now says six), `nrcembnwf` (`cenxbq`), `ngr16z1yw` (`shee42`), `nr1d3dwn9` (`smaexf`, now cited), `n56sbjnma` (contracts `Period`), `nwfe7vxrf` (contracts `ClauseRef`: an unpublished instrument is read). To close with `notices-done` on the pull request.

## Decisions (technical)

1. **Sight:** an obligation is seen only where every version's source, cited passages, norms, clause, money facts and matter are; else it is unknown whole. A focus is shown only to who sees the project. A match whose event or facts the call cannot see does not govern for it. *Tradeoff:* a withheld version hides the obligation, against partial versions.
2. **Obligor:** public is an office, an organisation whose latest sector act is government, or a `body` with no sector held (the old reading); a person only under a law or order kind (statute, regulation, ordinance, court, agency); a private body by an `acts_for`/`contracts_with` line either way or a source its public body issued.
3. **Due dates:** a rule with no office takes an event trigger's entity; a dependency counts only from an event trigger (else `due_not_computed`); a rule the profiles no longer hold is answered with civil time's own undetermined count (`deadline_not_held`).
4. **State:** a governing match, then current measured evidence with a date, then the due date; an evidence source that refused makes "overdue" `source_unread`. Matches look for their occurrence within 731 days of today.
5. **Consumer:** due at once after an act or mid-pass, else hourly while any obligation is held; 1 s budget, cursor by id; transitions keyed by obligation, occurrence, state and instant, so a repeated firing appends nothing.
6. **Walk:** adoption relationships and derived `met_by`/`used_in` are `timeless`, graded as the acting member's testimony; derived ones are computed as of the moment asked (now when none).
7. **Words:** the hypothesis fence asks every word of every text; amount keys are a fixed list. **Work kinds** do not vouch.
8. **`setAgainst`** takes any duty or prohibition citing terms and naming what it reaches.

## Questions (none raised; recommendation followed meanwhile)

1. Technical, `0f52ww`: `eventsFor` admits no scheduler call and time has no synchronous events read, so the consumer cannot derive event-triggered occurrences; they get no transitions, no "Noticed" and no live deadline (members' reads derive them). Recommend time add `eventsConcerning(time, ctx, entity, kinds, from, to, limit)` (organisations' question 1 too).
2. Technical, `smaexf`: recommend contracts add a synchronous `periodOf(contracts, ctx, contract)`; `InForceRead`'s period is then never `null`.
3. Technical, `2y8h8x`: norms' `Commitment.clause.instrument` is an `InstrumentKey`, not contracts' `ContractInstrument`, so a commitment under an unpublished instrument is not answered. Recommend norms widen it.
4. Technical, `hq9mq7`: whether a `body` with no sector held is public; followed the old reading (yes).

## Fixes (from the blind verification, `obligations-verify.md`)

Fixed 14, rejected 0; V15 partly already met (`arisingIn`'s `proceedings_unreadable` is tested at `slots.cases.ts`, matters case). These supersede decisions 2 and 6 above.

- **V1 fixed:** each transition records what its state rests on (`rests`: trigger source, governing match's event or money facts, counted evidence and its ask); `transitionsOf`, `stateKnownOn`, `overdueNoticed`, `liveDeadlines` and `occurrencesOf(...).transitions` answer a transition only where the call may see all of it and the events and norms its in-force answer names (`src/rests.ts`); tested with a restricted payment, a withheld request and withheld evidence.
- **V2 fixed:** `stateKnownOn` answers `null` for a well-formed key with nothing recorded; `occurrence_unknown` only for a malformed key; tested.
- **V3 fixed:** `owes`, `owed_to` and `holds_power` hold from adoption to withdrawal (instant, UTC), not timeless; undetermined while no end is stated (item 286); tested before adoption, while standing, after withdrawal and at no moment.
- **V4 fixed:** an overridden granting portion is neither held nor undetermined on the date; contract doc says so; tested with a policy override.
- **V5 fixed (contract change):** `ObligationsProposal.fields.source` is `ProposedSource`, which adds `{ kind: "norm_proposal", proposal, path }`; held as a proposal, taken up as the norm that proposal was adopted as, refused `norm_unknown` while still proposed; tested.
- **V6 fixed:** a revision by one who may not see the stored focus keeps it (no refusal, no erasure); contract's `ObligationFields` doc says so; tested.
- **V7 fixed (stated limit):** `commitmentsReader`'s contract doc states that a clause of an unpublished instrument is not answered (norms' `Commitment` needs an `InstrumentKey`; question 3 above stands); tested with a Water Board clause.
- **V8 fixed (stated limit):** `Match` doc states the item-296 limit (period `null` and no dated event: placed nowhere, `match_undated`; no `undated` list in contracts); tested with a fiscal label money holds undetermined.
- **V9 fixed:** the consumer records nothing for a withdrawn obligation, and the feed drops a withdrawn obligation's transitions, as live deadlines do; tested.
- **V10 fixed:** a position naming a transition the call may not see is refused `position_malformed`; tested.
- **V11 fixed:** transitions are read a batch of 200 at a time by obligation, occurrence or state, stopping at the page or the day; live deadlines take the last transition per occurrence in SQL, joined to standing obligations; the commitments reader looks obligations up by a new `commits_to` column.
- **V12 fixed:** a person is an obligor only where norms' `binds` answers `binds` for the law and the person today (issued, adopted, imposed, incorporated); undetermined or benchmark is refused; tested with an imposition.
- **V13 fixed:** the contract header names six source kinds.
- **V14 fixed:** the three doc comments name their refusals by type, not by code.
- **V15 fixed:** cases now produce `evidence_read`, `source_changed` and `matched` in the same second as the last transition (cause now compares the match the last transition rested on, not instants); sight of every transition read; `registration_refused` with `kernelCode` for `dimension` (`dimension_registered`) and `scheduler` (`consumer_name_taken`); the V3 to V6 paths.
