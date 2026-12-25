# `kernel/record`: row sight and reads across team-wide scopes, blind verification

Branch `claude/kernel-row-sight`, change `ab9bf08` (with its report `d5da72a`), judged against the canon entries it cites (`s12nnt`, `ckmj2n`, `p80hn5`, `jppjc8`, `aj9ta0`, `e7h6gf` and its rules, `qa6me6`, `tnxf4b`, `fn7snk`), the record's contract, and the standards groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/kernel-record` passes (44 tasks; record 116, time 77, ties 54, contracts 49, provenance 63). `pnpm exec biome check packages/kernel/record` is clean.

Probes: a scratch workerd case in `/tmp/claude-0/s/888444826576/scratchpad/record-row-sight/` (`split.cases.ts`, `probe.test.ts`), which reuses time's test support. No repository file was changed apart from this report.

## Findings

### V1 (defect): when a member splits off the only attestation they can see, time's act throws instead of answering, and nothing is flagged
- **Where:** `packages/substrate/time/src/event-acts.ts:575` (`splitEventRun` calls `setOff`), `packages/substrate/time/src/cascade.ts:35` (`must(cascade(...))`), with `packages/substrate/time/src/events.ts:56` (`eventSeen`) and `packages/kernel/record/src/cascade.ts:113-116` (the source check).
- **What is wrong:** The cascade's source check now applies the caller's context through time's new resolver. `splitEventRun` checks `split_empty` against every attestation, hidden ones included (`event-acts.ts:556`). So a member can move out every attestation they can see and leave behind one from a document restricted away from them. The kept event's date then moves to the hidden attestation's date. `setOff` asks the record to cascade over that event under the member's context. `eventSeen` answers `false`, so `cascade` refuses `bundle_unknown`, and `must` turns that refusal into a thrown `TypeError`. The act fails with an exception and rolls back, so the split cannot be made. A dependent that cites the event is never flagged. Before this change the resolver answered "held" for any sight, so this path worked.
- **Evidence:** In the probe, Ann holds an event from her testimony (2026-12-01, public) and attests it with a dated fact (2026-11-03) from a document restricted to project A. A finding cites the event. Bo, who cannot see project A, splits off the testimony attestation. Result: `{"threw":"TypeError: time: the cascade over a held event or participant was refused (bundle_unknown)"}`.
- **Breaks:** `19f91f` (a refusal is a code, never an exception), `tnxf4b` (the removal of cited material is never silent), `fn7snk` / `cqpe2q` (each dependent is flagged when a date moves). It also breaks the contract promise of `cascade` as time uses it ("the cascade over a held event"). The record gives no way to cascade over a fact that the acting caller may move but not see. Either the record lets an owner set off a cascade whose source it holds under its own judgement, as `flagDependents` already flags unseen dependents without naming them, or time refuses the act before anything moves.

### V2 (gap): `readBundle`'s contract says it looks "as `heldAndVisible` looks", but the two answer differently through an unopened project hold
- **Where:** `packages/kernel/record/contract.ts:489-493` (`readBundle`); `packages/kernel/record/src/held.ts:75-84` (`bundleSeen`, which has no guard for `readReach(hold) === null`); `packages/kernel/record/src/reads.ts:56` and `:198` (which have that guard).
- **What is wrong:** Through a project-scoped hold not opened on a project, `heldAndVisible` finds team-wide bundles, because `readReaches` still lists every team-wide scope. `readBundle`, `readFile`, `annotationsOf`, `bundleHistory` and `dependentsOf` refuse `bundle_unknown`. The new text on `readBundle` claims the two match and also says "a project-scoped hold not opened on one reaches none". Those two promises contradict each other for this hold. `onProject` (`contract.ts:154-156`) promises such a hold "reaches no bundle until it is opened", and `heldAndVisible` breaks that. The builder's report raises this as question 2 but leaves the contract text contradictory.
- **Evidence:** `reads.cases.ts` asserts `readBundle(w.casesHold, …)` refuses. No case covers `heldAndVisible` through `w.casesHold`. Reading the code, it accepts.
- **Breaks:** `xh1y8s` (an item's doc states its promise; here two items' promises disagree), and `onProject`'s promise.

### V3 (gap): `heldAndVisible`'s contract still says the resolver is given the call's sight
- **Where:** `packages/kernel/record/contract.ts:608-611`.
- **What is wrong:** The doc says "a row of a registered row kind, through its owner's resolver given the call's sight". The resolver is now given the call's `CallContext` (`RowResolver`, `contract.ts:404`; `src/held.ts:102`). The report's list of changed contract items leaves out `heldAndVisible`. Its doc changes, and its callers are analysis and the substrate packages.
- **Breaks:** `xh1y8s`; the task's requirement to list every contract item changed.

### V4 (gap): the contract does not bound a resolver that calls back into `heldAndVisible`
- **Where:** `packages/kernel/record/contract.ts:396-404` (`RowResolver`), `src/held.ts:102`, `src/row-kinds.ts:16-19`.
- **What is wrong:** `RowResolver` now invites the owner to call `heldAndVisible` on its own hold. `heldAndVisible` on a row id calls `rowSeen`, which calls the resolver again. A resolver that judges a row through another row, for example a participant through its event, recurses without limit if it uses `heldAndVisible` for that step. The contract says nothing about this, and no case covers it. The builder's report (decision 2) says only that "an owner ... must bound that itself". A user of the contract learns this only from that report, not from the contract.
- **Breaks:** `xh1y8s` (what a user may rely on is stated in the contract).

### V5 (gap): reads across scopes are tested weakly for annotations and for a file's refusals
- **Where:** `packages/kernel/record/test/workers/reads.cases.ts:131`, and the case at `:116-204` as a whole.
- **What is wrong:** `annotationsOf` across scopes is asserted only as `[]` on a bundle with no annotations. A version that read annotations from the hold's own reach, not the one the bundle was found in, would still pass. The same holds for `file_unknown` and `file_large` reached across a scope, which are not exercised.
- **Breaks:** `2nzkzj` / `gjgwft` (each changed item's promise is proven).

### V6 (gap): ties' new promise that a document in a project's scope shows no link is untested
- **Where:** `packages/substrate/ties/contract.ts:248-250` (`linksTo`); `packages/substrate/ties/test/workers/support.ts:205-262`.
- **What is wrong:** The ties tests moved the captured documents to the corpus. No case holds a document in a project's scope and asserts it shows no link, which the changed doc now promises. Restricted corpus documents are covered.
- **Breaks:** `2nzkzj` / `gjgwft`.

### V7 (standard): ties cites `2swc10` above a comment that is about a theme's sight
- **Where:** `packages/substrate/ties/src/start.ts:130-132`.
- **What is wrong:** The new comment explains why the theme resolver ignores the context: "a theme is held team-wide and read by every caller". The citation placed directly above it is `2swc10`, "A theme is never the basis of a claim". A change to `2swc10` would not require a change to how a theme's sight is judged. The registration's citation already sits on `startTies` (`:97`).
- **Breaks:** `jjnbmj` (cite where a change to the entry would require a change here) and `n51h7f` (the citation is about what sits directly below it).

### V8 (standard): `dependentsOf` has a fallback that can never run
- **Where:** `packages/kernel/record/src/reads.ts:234`.
- **What is wrong:** `readReach(hold) ?? found.reach` can never take the fallback. `seen` has already returned `null` when `readReach(hold)` is `null` (`reads.ts:56`), and `dependentsOf` refuses at `:232`. The dead fallback suggests a case that does not exist.
- **Breaks:** `8d8r8x` coding standard (code that says what it does; nothing unreachable).

## Checked and found sound
- **A member citing an event whose document is hidden from them:** refused at the gate and in `judge` (`edge_target_unresolved`), and `id_unknown` from `heldAndVisible`. Covered in `time/test/workers/sight.cases.ts` and `record/test/workers/held.cases.ts`.
- **A cascade from an event the caller cannot see:** refused `bundle_unknown` (`held.cases.ts`). V1 is where this refusal goes wrong for time.
- **ties reading a corpus document's links:** works. The ties cases now run with documents in the corpus.
- **The audit:** gives the resolver the auditor's context.
- **Workers safety:** no module state added, no promise left unawaited, no clock or randomness added.
- **Nothing brought in that the contract excludes:** no old ids, no TODOs, no SQL outside the store.
