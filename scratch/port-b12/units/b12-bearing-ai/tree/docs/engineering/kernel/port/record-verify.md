# kernel/record: blind verification

The code was judged against its canon entries (those listed in CLAUDE.md and those cited in `contract.ts` and `src/`), the contract, the contracts of `kernel/store` and `kernel/ops`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. The porter's reasoning was not read.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-record --force` passes (70 tests), and `npx biome check packages/kernel/record` is clean. Every citation title matches its entry's current title.

The probes are workerd cases in `/tmp/claude-0/s/828311530157/scratchpad/probe/probe.cases.ts`, run with `node --test /tmp/claude-0/s/828311530157/scratchpad/probe/probe.test.ts` from the package. They reuse `test/workers/support.ts`. Each finding below names the probe (P1 to P13) that shows it.

Severity: **defect** means the behaviour breaks a canon entry or a contract promise. **gap** means something is untested, weakly tested, or neither promised nor refused where the canon expects it. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1: defect. A refused creation has already spent its id
- Where: `src/write.ts:799`, `src/write.ts:806` (with `src/write.ts:867` and `src/write.ts:916`).
- What is wrong: `prepare` calls `allocateId` (or `recordId` for a replay) before the gate runs. When the gate then answers `checks_failed`, the id ledger and counter have already been written in the caller's transaction. An owner that takes the refusal and still commits its own work also commits the spent id. For a replay, the corrected bytes are then refused with `id_held`.
- Evidence: in P1 the owner commits after a creation refused with `checks_failed`. The next creation gets `NOTE-2026-0002`, not `-0001`. The package's own test (`test/workers/promote.cases.ts:180`) only covers the case where the caller rolls back.
- Breaks: the contract at `contract.ts:702-704` ("A refusal writes nothing ... no spent id"); 5dx1qg ("A creation refused after its id was allocated leaves the id counter and ledger unchanged"); and the task's rule that nothing is written when a gate check fails.

### V2: defect. A cited bundle can be retired through `promote`
- Where: `src/own-checks.ts:123-156` (the gate's `state_legal`); the cited-retirement check exists only in `src/state.ts:64-74`.
- What is wrong: the check "retirement is refused while a live edge cites the item" runs only inside `changeState`. A revision through `promote` that sets `current_state` to a retired state passes the gate even while a live edge cites the bundle.
- Evidence: in P13 a note is cited by another note, and a member revises it to `retired` through `promote`. It answers `promoted`.
- Breaks: gse9ge; 1zq178; vvzh0h (a guarantee must be enforced by what the store controls, on every write path); the contract's `RetirementCited` (`contract.ts:797-800`).

### V3: defect. A transition through `promote` needs no state-history entry, reason, true author or real instant
- Where: `src/own-checks.ts:147-153`.
- What is wrong: `state_legal` looks only at the last `state_history` entry, and only at its `to` and `from`. If the history was empty, a transition records no entry at all. An entry that is added is not checked for a reason, for an author equal to the caller, or for the write's instant.
- Evidence: in P12, a revision from draft to retired with `state_history: []` lands. So does one whose entry names `by: "bo"`, sets `at: 1999-01-01`, has no reason, and is written by ann.
- Breaks: mht3h3 (each entry has the instant, from, to, the author and one sentence); ca16ch (the record names the actor); q7cwva; the `changeState` promise that "the record fills in" the entry, which `promote` bypasses.

### V4: defect. Retirement ignores citations held in project scopes
- Where: `src/state.ts:65`, which goes through `src/reads.ts:431-444`. `edgesTo` reads only the reach's own project and the team-wide scopes.
- What is wrong: a corpus bundle cited by a project's bundle can be retired.
- Evidence: in P3 a case in PROJECT_A cites a note, and `changeState` of the note to `retired` answers `promoted`.
- Breaks: gse9ge ("a project's edge is severed" first); contract `RetirementCited` (`contract.ts:797-800`), which has no scope limit.

### V5: defect. A gated deletion flags no dependent held in another scope, and gives no sign of it
- Where: `src/cascade.ts:216-225` (`held.project === reach.project`, then `bundleRow(reach, id) === null → continue`), called from `src/deletion.ts:146`.
- What is wrong: dependents found in other team-wide scopes are dropped silently. Dependents in project scopes are never looked for. Nothing in the answer, the detail or the feed names them.
- Evidence: in P4, deleting a note cited by a project case answers `flagged: []`. The same `continue` drops a dependent from another team-wide scope even though `dependentsOf` reports it.
- Breaks: vts0jw ("a cascade to every object that refers to it"); tnxf4b; the contract of `deleteBundle` (`contract.ts:856-861`: "over every bundle that refers to it"). `cascade`'s own disclaimer (`contract.ts:995-996`) is not repeated on `deleteBundle`.

### V6: defect. A machine can lift the guard against authored corrections
- Where: `src/write.ts:490` (`member_authored` is rewritten from the last write), with the guard at `src/write.ts:780-788`.
- What is wrong: after any non-member landing on a member's bundle, the bundle no longer counts as member-authored. That landing can be a mechanical write within its declared fields, or a non-binding `changeState` or `recordReevaluation` by an assistant or the scheduler. An assistant may then write an authored correction of the member's sentences.
- Evidence: in P2 the scheduler makes a mechanical `refresh_title`. The assistant's authored revision of the body then answers `promoted`, where `correction_unauthored` was expected.
- Breaks: wy73wr ("No machine writes an 'authored' correction onto a member's bundle"). The contract's wording ("whose live version a member authored", `contract.ts:678-679`) is narrower than the entry, and should be raised with architecture.

### V7: defect. An accretive add by a non-member is refused as a correction
- Where: `src/write.ts:780-788`. The guard applies to every target that has a live bundle, accretive adds included.
- Evidence: in P5 the assistant appends to a member's body as an accretive add and is refused with `correction_unauthored`.
- Breaks: the contract's `CorrectionUnauthored` (`contract.ts:678`), which covers only "an authored revision"; 7k1wtx and m3y9mz (an accretive add only adds, and cannot correct).

### V8: gap. A second cascade on a bundle already flagged leaves no readable trace of its event
- Where: `src/cascade.ts:228` (`WHERE flag_at IS NULL`) and `src/cascade.ts:230-237`.
- What is wrong: the bundle is still returned as flagged and gets a `flagged` feed row. But its event (cause and source) survives only in the feed's `entry` column, which `Change` does not expose. `agedFlags` shows only the first event, so a gated deletion that reaches an already-flagged dependent is invisible as a deletion.
- Breaks: cqpe2q ("the flag, the instant it was set, and the event that set it"); tnxf4b.

### V9: gap. A new citation of a bundle removed by gated deletion is accepted
- Where: `src/write.ts:217-223` (`resolves` counts deleted bundles) and `src/own-checks.ts:205-211` (`read` returns null, so the retired-target check is skipped).
- What is wrong: a write may add a fresh edge to material taken out of the live record, while a retired bundle may not be newly cited.
- Breaks: aj9ta0 ("an existing object or a preserved retired one"); 1zq178, by analogy.

### V10: gap. Nothing refuses registration after startup
- Where: `src/kernel.ts:128`, `:148`, `:198`, `:212`; `src/checks.ts:348`.
- What is wrong: `bindRecordPackage`, `registerCheck`, `registerAuditCheck`, `registerEdgeKind` and `declareMechanicalOperation` are all documented "Called at startup", but the kernel has no sealed state. A check registered while requests are served judges from the next write. The kernel's catalog is mutable state shared across requests.
- Evidence: in P7 `registerCheck` after a write is accepted.
- Breaks: the contract's "Called ... at startup" (`contract.ts:117`, `:264`, `:510`, `:551`, `:1103`); kr2j97 (no state between requests); w090xd and k0shae (the catalog changes only by a reviewed revision).

### V11: standard. A base from another bundle throws instead of being refused
- Where: `src/write.ts:725`.
- What is wrong: a revision or migration whose `base` is a `VersionKey` of a different bundle, or of none, throws a `TypeError`. The value is caller data, a branded key the record itself issued.
- Evidence: in P6, `base` set to another bundle's version throws "a write's base is a version of its bundle".
- Breaks: 19f91f (an expected refusal is a code, never an exception). `changeState`, `deleteBundle` and `recordReevaluation` answer `base_stale` for the same input.

### V12: standard. `changeState` reads the clock twice for one write
- Where: `src/state.ts:75`, then `src/write.ts:1006` inside `prepareOwnWrite`.
- What is wrong: the state-history entry's instant and the version's instant come from two separate reads, so they can fall on different seconds.
- Breaks: q7cwva (the instant is the real time of the write: one instant); kr2j97.

### V13: gap. The promised log-entry check does not exist
- Where: `src/own-checks.ts:231-238` (`write_complete`).
- What is wrong: `createRecord`'s doc comment (`contract.ts:80-81`) promises a check that written files are "complete, with a log entry and a refreshed last-updated instant". `write_complete` judges only `last_updated`.
- Breaks: 9gqj2n, invariant 13; qntnsa.

### V14: gap. The no-spent-id test covers only a rolled-back caller
- Where: `test/workers/promote.cases.ts:180-193`.
- What is wrong: `inTx` rolls back on every refusal, so the test cannot see V1.
- Breaks: sb2bzx 2nzkzj (the contract's "A refusal writes nothing" is not proven).

### V15: gap. A test asserts the behaviour behind V4 and V5 instead of the requirement
- Where: `test/workers/reads.cases.ts:98-105`.
- What is wrong: the test asserts that a project case citing a note is not among the note's dependents. No test covers retirement or deletion of material that a project or another scope cites.
- Breaks: gse9ge and vts0jw are left unproven.

### V16: gap. Writes in the wrong scope are untested
- Where: `test/workers/` (no case).
- What is wrong: no case shows that a write through a hold, with a transaction opened in another scope or on another project, is refused. P11 shows it throws, which is correct, but nothing proves it.
- Breaks: the contract's "A hold writes bundles only in its owner's scope" (`contract.ts:117`); s12nnt.

### V17: gap. The landing half of "one commit" is untested
- Where: `test/workers/` (no case).
- What is wrong: no case shows that an owner refusing after a landed `promote` leaves no version and no feed row. P10 passes, but nothing proves it.
- Breaks: contract `contract.ts:4-5` and `:697-703`; 3w8gyg; 5dx1qg.

### V18: gap. The flag's survival and some re-evaluation refusals are untested
- Where: `test/workers/lifecycle.cases.ts:265-288`.
- What is wrong: no case shows that a revision, state change or annotation of a flagged bundle keeps the flag and writes `reeval_pending: true`, which a7tmjt's "cleared only by" requires. `recordReevaluation`'s `type_not_owned` and `checks_failed` are never exercised.
- Breaks: a7tmjt; sb2bzx 2nzkzj.

### V19: standard. Comment typos and overlong comment lines
- Where: `contract.ts:917`, `:942`, `:1013` ("the call's context , ..." has a stray space); `contract.ts:601-602` and `:861`, and `src/own-checks.ts:23` (comment lines of 121 to 156 columns, where the rest of the package wraps at 120).
- Breaks: t0er24 xh1y8s (the doc comments state the promise cleanly); 8d8r8x vg78jc (one formatter's width).

## Checked and found sound

- A stale base on `promote` is kept as a branch, answers `Diverged` and is classified.
- `changeState`, `deleteBundle` and `recordReevaluation` refuse a stale base with `base_stale`.
- A binding transition by a non-member or a machine is refused, through `changeState` and through the gate.
- A mechanical write is confined to its declared fields (body and other files included), and a mechanical creation lands at the lowest state.
- The change feed row is written in the version's transaction (P10).
- A write through a transaction in another scope throws (P11).
- A gated deletion keeps every version, its texts and an append-only entry.
- The cascade goes one hop, takes in severed edges, and only a recorded re-evaluation clears the flag.
- Annotations are append-only, and their addressing records who answered and when.
- A creation with no recorded team and none stated is refused with `team_unstated`.
- A replay is written verbatim, its team included.
- Reads apply sight. An out-of-sight project's bundle answers `bundle_unknown` on every read and write item.
- Annotating works for every admitted class (P8).
- No old ids, TODOs, process comments, randomness or module-level mutable state were found.
- The store notice's rules (no plain INSERT into append-only tables, indexes named after their table) are met.
