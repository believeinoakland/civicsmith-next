# Blind verification: open notices on credentials, dimension, provenance, scheduler, work and passages

Change verified: `git log origin/main..HEAD` on `claude/notices` (dbc4459): one scheduler assertion and
`notices-port.md`, which confirms 14 notices and marks one (`nxqg7sa37`) changed.

Checks: `pnpm turbo run typecheck test` over the six packages and their dependents, 32 tasks successful; `pnpm exec
biome check` on all six packages, clean.

Probe: a workers case (kept outside the worktree, at the verifier's scratchpad, `notices/probe.cases.ts`) built on
provenance's own test support. Ann, whose sight holds PRJ-2026-0001, creates a corpus document restricted to that
project (`Creation.restrictedTo`), registers a capture's bytes under it and records a fetched receipt. Bo, who sees no
project, then reads and writes. What it showed:

- `homeOf(bo)` answered `{"home":"undetermined","reason":"home_unresolved"}`.
- `receiptsOf(bo)` returned the receipt, naming `"document":"DOC-2026-0001"`, the restricted bundle.
- Bo's `promote` of a new document holding the same bytes **landed** (DOC-2026-0002), with only the warning
  `register_one_home/home_unresolved`.

## Findings

### V1: defect: `homeOf` answers a restricted home the caller may not see as unresolved
- Where: packages/kernel/provenance/src/register.ts:139-142
- What is wrong: sight is applied only by the register row's `project`. A team-wide home restricted to projects
  (record merge 3f9850afbb56) has `project` null, so `visible` passes. `readBundle` then answers `bundle_unknown`, and
  `homeOf` returns `undetermined/home_unresolved` instead of `{ home: "held", document: null }`.
- Evidence: in the probe, `homeOf(bo)` gave `{"home":"undetermined","reason":"home_unresolved"}`, but
  `homeOf(ann)` gave `held DOC-2026-0001`.
- Breaks:
  - provenance contract.ts:310-311 (`Homed`: "`document` is `null` when the caller may not see it");
  - e7qaa1, because a held home is reported as undetermined;
  - record contract `Creation`, where a restricted bundle is answered exactly as an id not held. Here the caller is
    told that a home exists but cannot be resolved.
- Notice: nnjzhnb4v / nmxb484ec (provenance's reads under the record's new sight). The report marks these
  "confirmed"; they need a change.

### V2: defect: provenance's reads show the rows of a restricted document to callers who may not see it
- Where:
  - packages/kernel/provenance/src/kernel.ts:53-61 (`visible`: "`null` for team-wide material, which every caller
    sees");
  - receipts.ts:36-39, 122-125, 151, 170, which filter on `project IS NULL OR ...`;
  - determine.ts:82-83;
  - weight.ts:28, 43;
  - receipts.ts:115 (`RAISED.project` written null for a restricted document, so the task it raises is team-wide).
- What is wrong: each read applies sight by the row's `project` column alone. Since restricted team-wide bundles
  exist, a null project no longer means seen by every caller.
- Evidence: in the probe, `receiptsOf(bo)` returned the receipt of DOC-2026-0001, naming the document and its route.
  `receiptsAt`, `awaitingDetermination` and `weightOf` share the same filter. The determination check at
  determine.ts:81 passes through `readBundle`, so it does refuse.
- Breaks:
  - jppjc8 (a policy captured from confidential material keeps that material's sight, and others get it answered as
    absent);
  - ckmj2n;
  - provenance contract `receiptsOf` / `receiptsAt` / `awaitingDetermination` ("that the context may see");
  - record contract `Creation` (a restricted bundle is "counted nowhere ... in every read").

### V3: defect: the register check lets a second home land when the writer cannot see the first
- Where: packages/kernel/provenance/src/checks.ts:39-46 (`registerCheck`)
- What is wrong: the check reads the home through the gate's reader, which now reads "as the context's sight allows"
  (record `promote`, notice nnjzhnb4v). When the home is a restricted bundle the writer cannot see, `read(home)` is
  null, so the check downgrades `home_held` (error) to `home_unresolved` (warning). The write lands, and the bytes have
  two homes.
- Further effects:
  - The audit, run under the scheduler's context, sees the home and judges the same bundle `home_held` (error). The
    check is not fed the same input at the gate and at the audit.
  - The warning itself tells the writer that an unseen home exists.
- Evidence: in the probe, bo's `promote` of DOC-2026-0002 holding the same bytes landed, with
  `warnings: [register_one_home/home_unresolved]`.
- Breaks:
  - jar177 (a capture has one home);
  - ep3cxn;
  - ta5ckm (a check is fed identical input wherever it runs);
  - record `Creation` (a restricted bundle is answered as an id not held, and "nor is a write refused on its account").
- Note: honouring record `Creation` conflicts with jar177. That conflict probably needs a canon decision rather than
  only a code fix.

### V4: gap: notices taken as "confirmed" without a case on restricted bundles
- Where: docs/engineering/substrate/follow-ups/notices-port.md (rows nmxb484ec, np4ckx31v, nnjzhnb4v, nx3cx1d25);
  packages/kernel/provenance/test/workers/*.cases.ts
- What is wrong: each confirmation rests on contexts that see what they write, or on the scheduler's context, which
  sees everything. No provenance case creates a restricted bundle or reads with a narrower sight than the writer's.
  V1-V3 go unseen as a result.
- Evidence: `grep -rn restrict packages/kernel/provenance/{src,test}` finds nothing.
- Breaks: sb2bzx gjgwft (a module's tests are kept current with the code of the modules they stand in for), and the
  task's requirement to check every call site of the changed record items.

### V5: gap: callers that carry no source are not shown to count together
- Where: packages/kernel/credentials/test/workers/window.cases.ts:75-89
- What is wrong: `SignInPaused` promises that callers carrying no `CallerSource` are counted together (contract.ts:170;
  src/window.ts:49 buckets them under `""`). The tests show only that a source-less caller is not paused by another
  address's count (line 86). No case shows ten refused source-less attempts pausing the next source-less attempt on
  another account. No case shows that a request whose address is not non-empty text counts as source-less.
- Evidence: every refused attempt in window.cases.ts passes an `address(n)`. None of them pauses a call without one.
- Breaks: xh1y8s / the task's "contract items or refusal codes untested or tested weakly" for notice n5tg3jd7q
  (ops.CallContext.source), whose confirmation cites this file.

### V6: standard: a citation no longer sits directly above its test
- Where: packages/kernel/scheduler/test/workers/firing.cases.ts:397-400
- What is wrong: the change added two prose comment lines between `// canon:06a5jy — Firing` (397) and the case
  (400). No other test citation in the kernel has prose between it and its case.
- Breaks: n51h7f (a citation sits directly above a declaration or a test); c5whws (a test's citation sits above it).

## No defect found
- kernel/credentials:
  - `issuedBefore` (src/credentials.ts:109-113) is used for sessions, AI credentials and reset links, as the
    contract (lines 102, 117, 161) promises. Tests in reactivation.cases.ts cover the same-millisecond edge.
  - The door's `source` is reached through `serve` in test support.
- kernel/dimension and kernel/work: src reads no new context field. Contexts are made only by `admitCaller`.
- kernel/scheduler: admission is by `admitPackageCaller`, so no source key is needed. `FiringReport.admission`
  carries `admission_unready` (firing.cases.ts:384).
- found/passages: contract.ts and CLAUDE.md state what fptxxv says:
  - the extent's type, canonical form, one checker and coverage test;
  - instrument key from profiles;
  - `sameInstrument`;
  - `checkPortion`;
  - nothing stored.
- provenance `createRecord` randomness: passed in by test support. `RECORD_PACKAGE` is bound only through
  `bindEveryScope`.
