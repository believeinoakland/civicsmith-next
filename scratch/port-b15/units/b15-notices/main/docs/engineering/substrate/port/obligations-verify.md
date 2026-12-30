# `substrate/obligations`: blind verification

Verified against the canon entries the package implements (k7jj2s, s2gq7p and its groups, p3t6zb and its groups, and every key cited in `contract.ts`), the contracts of its dependencies, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks, run from the worktree: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-obligations` passed (29 tasks; obligations 58 of 58 cases), and `pnpm exec biome check packages/substrate/obligations` passed. Every citation's title matches its entry's current title. No old ids, `TODO`s, process comments or SQL outside the store's handle were found.

I ran probes as workerd cases in the scratchpad, using the package's own `test/workers/support.ts`. Their results appear as evidence below (P1 to P6).

Severity: **defect** means behavior that breaks a canon entry or a contract promise. **gap** means a promise that is untested or tested weakly, or a limit that is not stated. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1 (defect): recorded transitions leak what rests on material the reader may not see
- **Where:** `src/transitions.ts:56-82` (`recordFor` derives under the scheduler's context); `src/transitions.ts:166-179`, `:185-201` and `:206-233` (the reads filter only by whether the obligation is seen); `src/occurrences.ts:493` (`transitions: transitionsFor(...)`, unfiltered); `src/transitions.ts:239-261` (live deadlines built from the stored trigger).
- **What:** The consumer derives each state with the scheduler's sight, which is every project. A state that rests on a confidential match or event is then recorded with its derivation, and every member who can see the obligation reads it through `transitionsOf`, `stateKnownOn`, `overdueNoticed`, `occurrencesOf(...).transitions` and `liveDeadlines`.
- **Evidence (P1):** A pay obligation rests on team-wide material. Ann matches its occurrence to a money fact from a document restricted to project A, and the consumer fires. Bo's own derivation then says `overdue` with `match: null`. His `occurrence.transitions`, his `transitionsOf` and his `stateKnownOn` all answer `met`. So Bo learns that a confidential payment discharged the duty. Occurrences triggered by an event Bo cannot see are recorded and fed to him the same way.
- **Breaks:** p80hn5, and Bob's sight ruling (item 298: withhold what rests on confidential material). It also breaks the contract's `transitionsOf` and `overdueNoticed` promises ("that the call may see"), and `liveDeadlines` ("each occurrence ... the call may see").

### V2 (defect): `stateKnownOn` refuses an occurrence that has nothing recorded instead of answering `null`
- **Where:** `src/transitions.ts:198`.
- **What:** If no transition is recorded for the key yet, the read refuses `occurrence_unknown`. The contract (`contract.ts:880-891`) says it answers "`null` when none was recorded". A plan step that waits on a just-adopted obligation's occurrence gets a refusal until the next firing.
- **Evidence (P2):** A duty is declared and its occurrence's key is read from `occurrencesOf`. `stateKnownOn` on that key then answers `{"ok":false,"code":"occurrence_unknown"}`.
- **Breaks:** the `stateKnownOn` promise; y3fgrd.

### V3 (defect): adoption relationships are marked timeless, so as-of reads of the exploration are wrong
- **Where:** `src/neighbours.ts:170-173` (`valid: {from: null, to: null}`, `timeless: true`); `src/neighbours.ts:227` (the `standing` test reads today's withdrawal).
- **What:** `owes`, `owed_to` and `holds_power` are presented as holding at every moment.
  - An obligation adopted in 2026 is answered for a walk as of 2020.
  - An obligation withdrawn today vanishes from a walk as of last year, when it stood.
- **Breaks:** kernel/dimension's `NeighboursPage` ("holding or undetermined at the moment asked") and its `timeless` meaning ("holds at all times, as a resolution or a declared relation does"; item 286). Also fhtf5y ("answering as of a date").

### V4 (defect): `powersOf` reports an overridden power as "undetermined"
- **Where:** `src/powers.ts:156-157`.
- **What:** `InForceAnswer.answer` can also be `"overridden"`, which only a portion gets. Every answer that is neither `in_force` nor `not_in_force` is pushed into `undetermined`, so an overridden granting portion is listed as a power whose force is undetermined.
- **Breaks:** the `powersOf` promise ("those whose instrument's force is undetermined apart"); acxg6s. Untested.

### V5 (defect): a proposal whose source is still a proposal in the norms is refused, not held as a proposal
- **Where:** `contract.ts:1088-1089` (the promise); `src/fields.ts:443-454` (`judgeProposed`, then `judgeHeld`, then `sourceNorm`, then `normOf`); `src/proposals.ts:37`.
- **What:** The contract says "a source still a proposal in the norms is held only as a proposal here". The implementation asks `normOf`, which answers only held norms, so such a proposal is refused `norm_unknown`. Nothing implements the promise and no case tests it.
- **Breaks:** the `proposeToObligations` promise; 9bkqg6; ab57jr.

### V6 (defect): a revision by a member who cannot see the focus is refused with the wrong code, or erases the focus
- **Where:** `src/acts.ts:48` and `:123`.
- **What:** `reviseRun` merges the stored fields, including a focus on a project the reviser cannot see, and then refuses that focus `arguments_malformed`. If the reviser sets `focus: null`, the revision is accepted and silently drops a project focus they could not see.
  - The wrong code tells the member that a hidden focus exists.
  - The accepted revision rewrites a field that was withheld from them.
- **Evidence (P3):** The obligation has focus `PRJ-2026-0001`. Bo revising `observers` answers `arguments_malformed`. Bo revising with `focus: null` writes version 2.
- **Breaks:** the `ObligationFields.focus` promise ("shown only to who may see the project"); wt0wed; the `reviseObligation` promise ("the whole is checked again as at its declaration"). Neither path is tested.

### V7 (gap): the commitments reader drops a clause whose instrument is unpublished at source, and the contract does not say so
- **Where:** `src/handle.ts:143`; `contract.ts:281-286`.
- **What:** `commitmentOf` answers nothing for a clause whose `instrument` is `{ key: "unpublished_at_source", ... }`, because norms' `Commitment.clause.instrument` is an `InstrumentKey`. The contract promises "each standing obligation whose source is a contract's clause ... commits its obligor to that norm". The norms core reads the answer as complete, so a commitment is shown as none.
- **What is owed:** a stated limit in the contract, or a contract notice on `substrate/norms`' `Commitment`.
- **Breaks:** 2y8h8x and dmshf0 (commitments listed apart; never "as none"). Untested.

### V8 (gap): the owed debt-fact limit (item 296) is stated nowhere
- **Where:** `contract.ts:714-718` (`Match`) and `contract.ts:955-962` (`setAgainst`); `src/occurrences.ts:282-292` (`factDate`).
- **What:** `substrate/contracts` offers no `undated` list. Debt facts on no dated event have no schedule row, so the port owes a statement of that limit. The contract states none.
  - In `factDate`, a fact on no dated event falls back to `period.period`, which may be `null`. The match then reads `match_undated` without saying why.
  - The `null` `MoneyFact.period.period` case of item 296 is handled, but no case tests it.

### V9 (gap): a withdrawn obligation's occurrences still reach "Noticed" after its withdrawal
- **Where:** `src/transitions.ts:56-59` (the consumer records for withdrawn obligations) and `src/transitions.ts:224-226` (the feed does not filter withdrawal). Compare `src/transitions.ts:254`, where live deadlines drop withdrawn ones.
- **Evidence (P5):** The obligation is withdrawn on its trigger day, a month before its due date. After the due date, `overdueNoticed` answers its `overdue` transition.
- **Breaks:** 6t0dsw ("an overdue occurrence of an adopted obligation") and the `overdueNoticed` doc ("of adopted obligations"). It is also inconsistent with `liveDeadlines`. Untested.

### V10 (gap): `overdueNoticed` accepts a position that names a transition the caller may not see
- **Where:** `src/transitions.ts:216-222`.
- **What:** The position check asks only whether the row at `write_order = after` is an overdue transition. It does not ask whether the call may see it.
- **Evidence (P6):** Bo is accepted with Ann's position on a hidden obligation's transition. A junk number is refused. Probing positions therefore tells a member where hidden overdue transitions sit.
- **Breaks:** p80hn5. The contract's "a position this package did not make" is also not what is checked.

### V11 (gap): whole-table scans on everyday reads
- **Where:** `src/transitions.ts:168-173` (`transitionsOf` loads every transition after the position, then filters by obligation, occurrence, day and sight in memory); `:224-226` (`overdueNoticed`); `:244` (`liveDeadlines` reads every transition ever recorded, on each call); `src/handle.ts:126` (`commitmentsReader` runs `seenHeld` and its several reads on every standing obligation for each norm asked).
- **What:** The transition table is append-only and only grows, and nothing indexes these reads by obligation or day.
- **Breaks:** rw0sg1 ("nothing in a dimension may slow members' everyday reads").

### V12 (gap): a person is accepted as obligor under any law, not only one that binds them by name or role
- **Where:** `src/fields.ts:575-576`.
- **What:** Any norm of a law kind (`statute`, `regulation`, `ordinance`, `court`, `agency`) lets any person be the obligor. Whether that law binds the person by name or role (`whomItBinds`) is never asked. The contract (`contract.ts:489-491` and `:543-545`) promises "a person only where a held law or order binds them".
- **Breaks:** zwe76n. The test (`acts.cases.ts`) only covers a person under a non-law source.

### V13 (standard): the contract's header says five source kinds; there are six
- **Where:** `contract.ts:5` ("its source is one of five kinds: a held norm, a court's source, measured practice, a dependency, or a contract's clause").
- **What:** `SourceKind` and cenxbq have six; `recommendation` is missing from the header.
- **Breaks:** xh1y8s (the contract states its promises truly) and 7e3qd3.

### V14 (standard): item doc comments list refusal codes
- **Where:** `contract.ts:255-257` (`registerProceedingReader`: "refused `proceedings_unreadable`"), `contract.ts:266-268` (`registerHypothesisTest`: "`hypothesis_cited`", "`hypotheses_unreadable`") and `contract.ts:896-899` (`overdueNoticed`: "`position_malformed`", "`arguments_malformed`").
- **Breaks:** xh1y8s ("its refusal codes are listed once, in its type ... the item's doc comment does not enumerate them").

### V15 (gap): contract items, causes and refusals untested or weakly tested
- **Transition causes:** only `first_derived`, `due_passed` and `matched` are asserted (`transitions.cases.ts`). `evidence_read` and `source_changed` are never produced in a case. `causeOf` (`src/transitions.ts:45`) compares the match's instant with `>`, so a match made in the same second as the last recorded transition is recorded `source_changed` rather than `matched`; P1 shows this.
- **Sight:** no case reads transitions, the feed, live deadlines or `stateKnownOn` as a member who cannot see the governing match or the trigger (V1).
- **Registration:** `registration_refused` with `kernelCode` (item 292) is tested only for `kernel/record` (`slots.cases.ts:60-65`), not for `kernel/dimension` or `kernel/scheduler`.
- **Other refusals:** `arisingIn`'s `proceedings_unreadable` is untested.
- **Other paths:** `powersOf` with an overridden portion (V4), the exploration as of an earlier date (V3), a proposal resting on a norm still proposed (V5), and a revision across a hidden focus (V6) are all untested.
- **Breaks:** sb2bzx 2nzkzj and gjgwft (every promise proved by a test).
