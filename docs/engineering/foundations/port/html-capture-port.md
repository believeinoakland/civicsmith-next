# Port report: `found/html-capture`

Mode LIFT, from the old `bio-plane/src/subresources.mjs` (harvest map §4 row `subresources`: pure over fetched bytes; §6 items 207, 271, 303, 306); branch `claude/found-html-capture`. A new package: contract first, then code. Pure; tests in plain Node.

## What was done

- Scaffolded `packages/found/html-capture` (package.json, tsconfig referencing `found/recognisers` and `found/runtime-limits`, test tsconfig, `CLAUDE.md` with keys from `canon package-keys`: `hcyygp`, `9ya2x2`); added to the root `tsconfig.json`; `pnpm install`.
- Wrote `contract.ts`. The old `captureSubresources` fetched, hashed and stored as it planned; here it is a step machine the caller drives: `beginCapture` (reads the page with `scanPage`, orders its references), `nextFetch` (takes them up, recording every refused, skipped, capped, over-budget and held-back one), `settleFetch` (the caller's outcome: fetched, reused, failed, platform limit), `resumeCapture`, `finishCapture` (records, links, counts, completeness, the render companion), `manifestOf`, `planJson`/`readPlan` (the stored plan, read back as data from outside). Pure helpers kept as items: `srcsetCandidates`, `classifyReference`, `normalizeAddress`, `normalizeCitation`, `fragmentOf`, `originOf`, `fetchPolicy`, `fetchPriority`, `reusableKinds`, `reuseDecision`, `partFetchSpread`, `linkTypes`, `linkWrapper`, `readLinkWrapper`, `captureLimits`, `pageBounds`.
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-html-capture` (7 tasks, 47 tests pass); `biome check` clean; `canon stale --local` none.

## Not brought, and where it belongs

- The fetch itself, digests, the store, the host governor, the work meter, the platform-limit message match, `siteLookup`/`readBack`, renditions and site observations: the caller's (`intake/acquisition`). Each record now carries `addressNorm` beside `url` (`1aq6vs`), from which the site observations are read.
- Every English word: the banner and `detail` texts are gone; the companion's label is a machine label (`civicsmith:derived render-companion of=… at=…`), every reason a code.

## Tests

Old tests: 42 in `test/m/subresources/subresources.test.mjs`, all shown passing on the old code (`node --test test/m/subresources/subresources.test.mjs`: 42 pass, 0 fail). Acquisition's `subresources-walk.test.mjs` tests acquisition, not this module.
- Kept 41, ported through the contract (a driver in `test/support.ts` plays the caller): R1-R15, R17-R26, R27 with R35, R28-R34, R36, the quoted-`>` test and the three linear-time tests. R16 is kept for buckets, completeness and the spread.
- Dropped 1 whole and parts of 3: "Errors" (missing callbacks: there are none now; the defect of settling with no step is tested); R16's old output keys, renditions and site observations, and R12's site-observation count (the caller's); R18's `normalizeAddress(null)` (the compiler forbids it).
- Adapted, not weakened: codes are lower case; the banner assertion reads the machine label; the many-references test uses 9,000 images, under the new references bound (a page over it is refused, tested).
- Added 12 cases: `srcsetCandidates`, `scanPage`'s furniture links, the three page refusals, `limit_invalid` and `base_invalid`, the pending step and its defect, the stored plan and `plan_unreadable`, `srcset` narrowing, `classifyReference`, `readLinkWrapper`, `fetchPolicy`/`fetchPriority`, `reuseDecision`'s six reasons, `partFetchSpread`.
- Defect found and fixed: a `style` attribute's rewritten `url("…")` ended the attribute early (the old code too); the placeholder now takes the other quote (asserted).

## Contract changes

None to an existing contract. Nothing imports `found/html-capture` yet (`grep` of `packages/*/*/contract.ts` and `src`: no users).

## Notices taken

None open (`canon notices`: none for any package).

## Decisions (technical)

- **A step machine, not callbacks**: purity by construction (`6dcx6m`, `kr2j97`); the plan is plain data stored by `planJson`. *Tradeoff:* the caller writes the fetch loop (about 30 lines).
- **`NotFetched` imported from `found/recognisers`** so `fidelity` reads exactly the codes written here. *Tradeoff:* a sibling dependency for one type; the owner of the codes is arguably this package.
- **Bounds**: page bytes by `limit.scan.html_normalize` (UTF-8), references and links each by `limit.archive.members` (10,000), one part by `limit.acquisition.large_fetch_bytes` (the old 8 MiB). A stylesheet's references past the bound are counted (`referencesOverBound`) and make the capture incomplete. *Tradeoff:* borrowed rows; see question 1.
- **Fetch count 400, budget 64 MiB, CSS depth 2** kept as the package's frozen `captureLimits`; a caller may lower, never raise them.
- **Cap per invocation**, as the old: `attempted` restarts on resume.
- **`truncated`/`budgetExhausted` read from the records**, so they survive a resume (the old reset them).

## Questions (none raised; followed as recommended meanwhile)

1. Technical, `63h1kb`: runtime-limits has no rows for a capture's parts. Recommend rows `capture.part_count` (400), `capture.part_budget_bytes` (64 MiB), `capture.page_references` (10,000) in `found/runtime-limits`, then a notice here.
2. Technical, `9ya2x2`/`dm07e0`: reuse of furniture bytes (24-hour window, two distinct pages, never evidence kinds) is the old code's product choice with no canon entry. Recommend an entry keeping it, with the old rule that a capture ratified as evidence re-fetches reused parts.
3. Technical, `61jach`: the canon names completeness but not its conditions. Recommend the old reading kept here: no cap, budget, deferral, outstanding part or uncounted reference.
4. Technical, `6zw72x`: furniture by landmark element or role, body winning, is a mechanical proxy for the presentational region. Recommend the canon state it as the default where no stack handler names a boundary.
