# Port report: `kernel/record` (level 3)

Mode REDESIGN (harvest map §6 items 197, 211, 215-217). Branch `claude/kernel-record`. Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-record` (70 node:test entries, 64 cases, all pass) and `npx biome check packages/kernel/record` (clean).

## What was ported

From old `bio-plane/src/promotion` and the bundle, file and history parts of `record-core`: the one write path (computed digests, sizes, instants and ids; base compare; history kept), the divergence classifier, the mechanical field-set rule, the producing team, retirement under citation, the 1 MiB inline bound. Rewritten to the contract: one set of tables in every scope (`bundles`, `versions`, `texts`, `edges`, `annotations`, `addressings`, `deletions`, `feed`), every write joining the caller's transaction, a check catalog with a registration seam (the record's 12 own gate checks and 1 own audit check), and no import of any registering package. Not brought: the old fact registry, post-commit listeners, project creation, forks, reopening, counsel fences, the release signature check, old ids and comments.

## Tests

- Old tests triaged: about 95 in `test/m/promotion`. Kept as behaviour seen through the contract and ported (14): R1 (now: a stale base is kept as a branch, as `343836` and the contract say), R2, R3, R5, R6/R48, R7 (no `bundle.md` only), R8, R13, R14 (now the `id_readable` check), R15, R16, R17, R20, R58 (newest first, paging, states as stored, unseen equals unknown). Dropped (about 81): ops, declared ops, wording and catalog rows, facts and listeners, project creation, forks, reopening, counsel, release signatures, gate version stamps, the grammar slot, snap keys (R4) and `FILES_DROPPED` (R7; see decisions).
- Shown passing on the old code: `promote.test.mjs` (29/29) and `bundlehistory.test.mjs` (9/9). `write-path.test.mjs` cannot run there: it imports `miniflare`, which the read-only copy does not have installed.
- Added: 64 cases covering every contract item and every refusal code: `binding` 6, `promote` 24, `state` 10, `lifecycle` 9, `reads` 8, `audit` 3 (in workerd), and `types.test.ts` 4 (in Node). No assertion was weakened.
- `tools/workers-test` was not changed: one object per case and the `CASES` binding were enough.

## Contract changes (raise to users)

1. Added `RECORD_PACKAGE: EveryScopeDeclaration`. No item gave the declaration that `bindEveryScope` needs. The composition root binds it.
2. Added `onProject(hold, project)`. A project-scoped hold cannot reach a project otherwise: `joinTransaction` needs the same project, and statements must be keyed by project. Mirrors `projectStore`.
3. Added `file_oversize` to `promote` and `INLINE_MAX` (1,048,576 bytes). The platform refuses a value over 2,098,176 bytes, and an expected refusal must be a code (`19f91f`). The doc comment on `path_malformed` now also lists absolute paths, `.` or `..` segments and backslashes.
4. `auditPage` now takes `projects`: project scopes cannot be listed without naming a project. Its order is team-wide scopes first, then the projects given. It returns `next: null` when nothing is left.
5. `recordReevaluation`'s refusals now carry `{ live?, findings? }`, as `changeState`'s do.
6. Every declaration is now bound as `export const x: <type> = xImpl`. No other signature changed.

## Decisions (technical, taken)

- A revision carries forward every file it does not name. The old code refused a dropped file (`FILES_DROPPED`). Tradeoff: nothing is removed by mistake, but no write can drop a file.
- Every write except a replay rewrites `bundle.md` in the canonical layout. The record writes `id`, `created` (kept from the creation), `last_updated`, `group`, `annotations_open` and `reeval_pending`, so a writer may leave those fields out. A replay is stored verbatim, and its instants are not judged.
- The classifier compares `bundle.md` by its fields and body, leaving out the fields the record computes. Otherwise every branch would overlap on `last_updated`.
- An edge to a bundle removed by gated deletion still resolves, because its history keeps it. Otherwise every dependent would be blocked from writing.
- A flag keeps the first event that set it until a re-evaluation clears it. Aging counts from that first event. `agedFlags` counts a flag as "older" only when strictly older.
- Version keys are `<id>#<n>`. Feed positions are the feed table's `write_order`. Ids are allocated and recorded through the caller's transaction, because the store checks the kind against the writing package.
- Own checks also cover invariant 3 (declared headings present) and a mechanical creation not at its lowest state. The own audit check asks the probe whether each large file's bytes exist (invariant 12).
- A replay needs no team reader. A creation, revision or migration does. An accretive add keeps every field: a list may only grow, and the body and each inline file may only gain text at the end.
- `bundleHistory` pages revisions newest first by offset, and returns states (from the document's `state_history`) and branches whole on every page.

## Questions (none raised; recommendation followed meanwhile)

1. `nczn54` / `ckmj2n` (technical): which project, if any, a team-wide bundle is recorded under. No core field carries one. Recommend: `null` for every team-wide bundle, so every caller sees it. Followed.
2. `gse9ge`, `tnxf4b`, `cqpe2q` with `3w3fb6` (technical): `dependentsOf`, the retirement refusal and the cascade read edges in their own scope and project, plus each team-wide scope. They do not reach citers held in project scopes (a case citing a corpus note), because the record cannot list projects. Recommend: a citations read model fed by the change feed (`pksm4g`). Until then this is a stated limitation.
3. `mht3h3` (technical): what "one sentence" means. Decided as: not empty, on one line, at most 500 characters. A gated deletion's reason only needs to be stated. No state-history entry is written at creation.
4. `04ms2j` (technical): an annotation id needs the author's name as a slug, but an `Actor` is any non-empty string. Recommend: the store's `parseActor` should require a slug. Meanwhile a non-slug actor annotating is a defect, and it throws.

## Notices

`n75d0t5mz` (FrontMatterMap) is met: every walk over front matter allows a list inside a map, and comparisons go through `canonicalJson`. `n4wp90x79` (the store's rules) is met: every append-only row goes through `append`, migrations touch only their own table and indexes, and inline values stay under the limit. The coordinator closes both.

## Fixes

From the blind verification (`record-verify.md`). Checks after: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-record` (86 node:test entries, all pass) and `npx biome check packages/kernel/record` (clean). Each fix has a case that fails on the code before it, except V12 (the test clock stands still within a call) and the coverage findings.

- V1 fixed: the gate runs first under a placeholder id; the id is allocated (or a replay's recorded) only once it passes, then the write is prepared again under that id, so a refusal spends no id even if the caller commits.
- V2 fixed: new own check `retirement_uncited` (code `retirement_cited`) refuses entering a retired state through any write while a live edge cites the bundle.
- V3 fixed: the record writes the instant and the caller into each state-history entry a write adds; `state_legal` refuses a transition with no new entry (`state_entry_missing`), with no one-sentence reason (`state_reason_missing`), or naming another author or instant (`state_entry_unattributed`).
- V4 partly fixed, rest open: team-wide citers (any team-wide scope) refuse retirement, tested; citers in project scopes cannot be read without a cross-scope read model (p832q6, pksm4g), so the limit is stated in the contract and raised as question `qfw8h7f2x` on gse9ge.
- V5 partly fixed, rest open: dependents seen in another scope are no longer dropped silently but named in `Deleted.unreached`; project-scope dependents are the same open question `qfw8h7f2x`.
- V6 fixed: `member_authored` is sticky (`max` of held and new), so no machine landing lifts the guard; the contract's wording now matches wy73wr ("a member's bundle").
- V7 fixed: the correction guard applies to authored revisions and migrations, not accretive adds.
- V8 fixed: `ReevaluationFlag.later` lists every event that reached a flagged bundle after the one that set the flag, from its feed rows.
- V9 fixed: an edge to a bundle removed by gated deletion resolves only if held before; a new one is refused with `edge_target_deleted`.
- V10 fixed: every registration (packages, team reader, checks, audit checks, edge kinds, operations) throws once the record has served a read or a write (a defect, 19f91f), stated once in `createRecord`'s doc.
- V11 fixed: a base that is not a version of the bundle is refused with the new code `base_unknown`; `judge` passes over it.
- V12 fixed: `changeState` reads the clock once; the entry's instant is the version's, to the second.
- V13 rejected in substance, wording fixed: the log entry of invariant 13 is the version row the write path adds to history in the same commit, not something a check over the document can see; `write_complete` judges the refreshed last-updated instant, and `createRecord`'s doc now says so.
- V14 fixed: a case commits the caller's work after a refused creation and a refused replay.
- V15 fixed: the assertion is kept and labelled as the stated limit; cases added for retirement and deletion of material cited from another team-wide scope.
- V16 fixed: a case shows a write through a transaction in another scope, or on another project, throws.
- V17 fixed: a case shows an owner refusing after a landed `promote` leaves no version, history or feed row.
- V18 fixed: cases show a flag kept and written pending through a revision, an annotation and a state change, and `recordReevaluation` refusing `type_not_owned` and `checks_failed`.
- V19 fixed: the stray spaces removed and the overlong comment lines wrapped (citation lines keep their full titles).

Contract changes (no other package's contract uses these items; `kernel/provenance` uses only `Edge` and `RecordHold`):

1. `BaseUnknown` (`base_unknown`) added to `promote`'s refusals (V11).
2. `Deleted.unreached` added; `deleteBundle`'s doc states which dependents its cascade reaches (V5).
3. `ReevaluationFlag.later` added (V8).
4. Doc only: `CorrectionUnauthored` (V6, V7), `RetirementCited` (V2, V4), `createRecord` (own checks, the log entry, registrations at startup; V3, V9, V10, V13), and the typos (V19).
