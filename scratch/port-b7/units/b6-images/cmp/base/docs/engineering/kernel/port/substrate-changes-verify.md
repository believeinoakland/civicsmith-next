# Verification: kernel contract changes for the substrate (harvest map §6 item 272)

Blind, read-only verification of `git diff origin/main -- packages` on `claude/kernel-substrate-changes` (commit c3cf140), formed before reading `substrate-changes.md`. Probes: `/tmp/claude-0/s/991876535917/scratchpad/kv/probe.cases.ts`, run in workerd through `tools/workers-test` from `packages/kernel/record` (`node --test /tmp/claude-0/s/991876535917/scratchpad/kv/probe.test.ts`). Fixtures: ann sees PRJ-A; bo sees PRJ-B, with PRJ-A only as a skeleton. `secret` is a meaning-scope term restricted to [PRJ-A].

Gates: `pnpm turbo run typecheck test` passes, 34/34 tasks; forced again for kernel-record (95 pass, 0 fail) and kernel-dimension (42 pass, 0 fail). `npx biome check packages` reports nothing to fix (368 files).

The canon that governs the restriction is jppjc8 ("A policy captured from confidential material keeps that material's sight, and to others is answered as absent": "answered exactly as an absent norm, and is counted nowhere"; "an owner of that project may release it to the team, with a reason; a release is never undone") and hkb7fs. The change cites only ckmj2n.

## Defects

**V1. A write's gate is an existence oracle for a restricted bundle.** Severity: defect.
- Where: `packages/kernel/record/src/write.ts:186` (`readerFor`) and `:224` (`ownContext.resolves`) apply no sight. They are read by `src/own-checks.ts:255` (`edge_targets_resolve`) and by every registered check. `judge` (`write.ts:1041`) exposes the same answers without writing anything.
- What: if bo, who cannot see `secret`, cites it, the write is accepted. If bo cites an id that is not held, the write is refused. The gate's answer also tells whether the bundle is retired or deleted. A domain check's reader returns `secret`'s full view to an unrestricted writer, so its findings can carry what it read. This breaks jppjc8 ("answered exactly as an absent norm") and the contract's own claim that the citations a write names are seen only within the restriction (`contract.ts:588-594`).
- Evidence (probe 1):
  - Citing `secret`: `ok`. Citing TERM-2026-0099: `checks_failed:["edge_target_unresolved"]`.
  - `judge` citing `secret`: `{"ok":true,"value":[]}`. `judge` citing an unknown id: `[edge_target_unresolved]`.
  - Citing a retired `secret`: `edge_target_retired`. Citing a deleted `secret`: `edge_target_deleted`.

**V2. A retirement tells an unrestricted caller that an unseen bundle cites the target.** Severity: defect.
- Where: `packages/kernel/record/src/state.ts:74`; `src/own-checks.ts:199` (`citers()` is unfiltered).
- What: bo tries to retire a bundle that only a restricted bundle cites. `changeState` refuses with `retirement_cited` and an empty `citedBy`. `promote` into the retired state refuses with `checks_failed` and `retirement_cited`. Both tell bo that a citer exists that it cannot see. The test codifies this (`test/workers/restriction.cases.ts:258`). Canon gse9ge requires the refusal, so the conflict with jppjc8 needs a ruling rather than a quiet leak.
- Evidence: probe 4 returned `checks_failed:["state_entry_missing","retirement_cited"]`. The case's own assertion is `["retirement_cited", []]`.

**V3. The contract forbids the release that the canon requires.** Severity: defect.
- Where: `packages/kernel/record/contract.ts:591` ("never widened or narrowed"); `src/tables.ts` (`RESTRICTIONS` is append-only).
- What: jppjc8 lets an owner of the project release the policy to the team, with a reason, and a release is never undone. The record offers no release and forbids one. The only path left is a new bundle with a new id, which breaks y3v11t and the policy's citers. Separately, jppjc8 also covers "a source's material", but the restriction can name only projects.
- Evidence: the canon text of jppjc8; no release item exists in `contract.ts`.

## Gaps

**V4. A replayed creation is an existence oracle.** Severity: gap.
- Where: `packages/kernel/record/src/write.ts:976-981`.
- What: a replay of a held restricted id is refused with `id_held`. A replay of an id that is not held is accepted.
- Evidence (probe 2): replaying `secret`'s id gave `id_held`; replaying TERM-2026-0050 gave `ok`.

**V5. Counts and timing of restricted writes show through ids and positions.** Severity: gap.
- Where: `packages/kernel/record/src/reads.ts:245-251` and `src/cascade.ts:144`, which filter in JS after `LIMIT`; sequential id allocation in `assignId`.
- What: bo's first creation takes TERM-2026-0002, which shows that 0001 is hidden. Feed positions skip the hidden rows. `agedFlags.next` runs ahead of the flags returned. ckmj2n says sight is applied "in its own SQL", but here it is a JS post-filter, so a page can come back short or empty. jppjc8 says such a policy is "counted nowhere".
- Evidence (probe 2): bo's feed positions were `2,4` with next=4. The id was `TERM-2026-0002`.

**V6. `changesAfter` fails open when no context is passed.** Severity: gap.
- Where: `packages/kernel/record/contract.ts:1153` (`ctx?: CallContext`).
- What: the sight is optional, and a caller that leaves it out gets every restricted change. The same holds for `auditPage`'s `AuditFinding.restrictedTo` (`contract.ts:1188`), which leaves every consumer to filter. Nothing stops a member-facing caller from forgetting. A separate, explicitly named projection read would close this.
- Evidence: `reads.ts:251` returns `rows` unfiltered when `ctx === undefined`.

**V7. The restriction list's contents are not judged.** Severity: gap.
- Where: `packages/kernel/record/src/write.ts:946-959`.
- What: the restriction accepts any trimmed string, so a list can name ids that are no project. It also accepts projects that the creator does not see, after which the creator cannot read their own creation.
- Evidence (probe 3): a restriction to `"not-a-project"` was accepted, and so was one to `"prj-2026-0001"`. bo created a bundle restricted to [PRJ-A] and then got `bundle_unknown` reading it.

**V8. The view shows every project on the restriction list.** Severity: gap.
- Where: `packages/kernel/record/contract.ts:329` (`BundleView.restrictedTo`).
- What: a caller who sees one listed project is shown the ids of every project on the list, including projects it may not see.
- Evidence (probe 3): ann read `["PRJ-2026-0001","PRJ-2026-0002"]`.

**V9. A derivation's method no longer accepts the old record's methods.** Severity: gap.
- Where: `packages/kernel/dimension/contract.ts:189`; `src/neighbours.ts:106` and `:241` (`CODE`).
- What: the method must be a code of the form `[a-z0-9_]`. The old record's methods are free text, so the claim that a leg written in the old form still names the same relationship (`src/derived.ts`) fails for every old method. The old `derived.inputs` field is also dropped.
- Evidence: civicsmith-copy `bio-plane/src/duties/index.mjs:1687` has the method `"duties/met-by/1: a member's match of the event to the occurrence, governing as of the date"`, and `contradiction/index.mjs:2029` uses `as_of: row.at`.

**V10. Ranking undetermined below D rests on no settled canon entry.** Severity: gap.
- Where: `packages/kernel/dimension/src/grades.ts:12`.
- What: undetermined ranks below D, so "undetermined governs". nvqmnn, the entry cited, says only that derivation weakens. No settled entry was found that orders undetermined against D. Raise a question.
- Evidence: `canon find undetermined` turns up no such rule.

**V11. Judging skips the restriction checks.** Severity: gap.
- Where: `packages/kernel/record/src/write.ts:748`.
- What: `judge` lets `restriction_malformed` and `restriction_misplaced` pass, but neither is a refusal that only a landing write can earn (compare `prepare`'s doc). A writer can be told by `judge` that a write passes, and then have `promote` refuse it.
- Evidence: `restriction.cases.ts`, in the case "a restriction is asked only of a team-wide creation", where `judge` with `restrictedTo: []` returns ok.

## Standards

**V12. The restriction cites the wrong canon.** Severity: standard.
- Where: `packages/kernel/record/contract.ts:597`, `:733`, `:1148` and `:1184`; `src/rows.ts`; `src/tables.ts`.
- What: every restriction item cites ckmj2n, which is about the project recorded on each bundle. None cites jppjc8 or hkb7fs, which are what the restriction implements. ckmj2n does not state a restriction, and no canon entry records one.

**V13. Two sentences in the dimension package's CLAUDE.md are missing a comma.** Severity: standard.
- Where: `packages/kernel/dimension/CLAUDE.md:18`.
- What: "…a kind not registered is refused) its read for traversal" is missing a comma before "its read". "…list what is registered `neighbours` runs…" is missing a comma (or "and") before `` `neighbours` ``.

## Checked and found sound

- No widening path: a revision that asks for a restriction is ignored, and none is stored (probe 3). A replay of a deleted id is `id_held`, so the restriction row is written only once.
- A project-scoped creation is refused with `restriction_misplaced`.
- A gated deletion keeps the restriction. Purge clears the restriction table in the same transaction, after the version tables.
- Writes by a caller who may not see the bundle are refused as `bundle_unknown`: revise, annotate, changeState, delete, cascade, judge and classifyDivergence. `addressAnnotation` on a hidden bundle's annotation gives `annotation_unknown`, the same as for an unknown id.
- `dependentsOf`, the cascade's `flagged` and `unreached` lists, and `agedFlags` all apply the restriction.
- The dimension changes keep every existing item's meaning:
  - An absent class defaults to evidenced if graded, or to hunch if not.
  - `grade: null` keeps its meaning for a hunch.
  - The derived id matches the old `derivedId` form: SHA-256 of the canonical JSON of `{kind, from, to, as_of, method}`.
  - The search levels match xv7by1.
