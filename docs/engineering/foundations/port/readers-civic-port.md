# `found/readers-civic`: port report

22 December 2026 (harvest map §6 items 207, 271; the foundation port in parallel with the substrate). New package, LIFT from the old `legistar-reader`, `roster-reader`, `court-doctypes` and `budget-doctypes`. The contract was written first (no earlier one existed), then the code. Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-readers-civic` (88 tests pass; no package depends on this one yet) and `biome check` clean.

## What was done

- `contract.ts`: Legistar Web API capture (address, detection, rows, paging, joining pages, body names, comparison); staff rosters and organization charts (detection, reading, comparison), roster columns, roster tables, directory references; proceeding registers of three publishing systems (detection, reading, comparison, sealing); financial reports, budget books and budget line-item tables (detection, tables, lines, comparison). Every refusal and every "why" is a code; every input is bounded by a `found/runtime-limits` limit.
- Dependencies through their contracts only: `found/jurisdictions` (the view), `found/id-spaces` (`recognize`, `systemOf`), `found/runtime-limits` (`readBounds`).
- Fixtures copied unchanged under `test/fixtures/` (3.9 MB, provenance READMEs kept).

## Tests

All 96 old tests were run on the old code first and passed (legistar 18, roster 27, court 24, budget 27).

| Module | Old | Kept (ported) | Dropped | Added | Now |
|---|---:|---:|---:|---:|---:|
| legistar-reader | 18 | 17 | 1 | 2 | 19 |
| roster-reader | 27 | 17 | 10 | 2 | 19 |
| court-doctypes | 24 | 23 | 1 | 1 | 24 |
| budget-doctypes | 27 | 25 | 2 | 1 | 26 |

- Dropped: the four registration-seam tests and roster's seam test (the content-type registry is `found/recognisers`'); roster's six `rosterSource` tests (store composition, superseded by `substrate/analysis`' roster source; its table reading is ported as `readRosterTable` with a new test); roster's fixture-provenance test (tests fixtures, not the contract); one big-text test duplicated by the roster suite; budget's "every no says why" test, whose cases are now code assertions in the other tests.
- Changed without weakening: English `why` assertions became code assertions; old significance and `meaningful` checks dropped with the grading itself (see decisions). The roster cost test keeps its allocation bound (32 B a byte) and drops its wall-clock bounds (`56px7a`: no test depends on load). The pinned verdicts are compared as verdict codes, each old refusal's words mapped to its code; their English signals and the parse digests of the old shape are not comparable.
- Added: size refusals for each reader family, roster table reading, refusal codes of the Legistar comparison.

## Contract changes

None to an existing contract: the package is new. No package's contract or code uses it yet (`grep packages/*/*/contract.ts src`).

## Notices

None open (`canon notices found/readers-civic`).

## Decisions (technical, under the delegation)

1. No dependency on `found/recognisers` (not yet ported): readers offer detect/read/compare functions; recognisers registers them. *Tradeoff:* a thin wrapper there, against a cycle or a wait.
2. Comparisons report changes by code and field, ungraded; significance stays with the event catalogue (`k96jgc`). *Tradeoff:* the caller grades.
3. Limits: Legistar `limit.json.bytes` (UTF-8 bytes) and `limit.json.rows`; roster and financial text `limit.content.held_text_chars`; register pages `limit.monitoring.docket_read_bytes`, measured in characters; `limit.sheet.columns`, `limit.table.cells`, `limit.text.rows`. *Tradeoff:* a character count can sit under a byte figure for non-ASCII pages.
4. Module caches dropped (`kr2j97`): regex, phrase and decode memos and the old "legacy view" fallback. Shared global regexes stay, their `lastIndex` reset before and after each use; detection still allocates within the old bound.
5. eCourt's "member's own capture" is a boolean `memberCapture`, not an origin string; its row shape stays provisional.
6. Legistar keeps the old wider contact drop (e-mail, fax, web as well as home address and phone, beyond `vkn739`).
7. CourtListener's `docket_number_core` (always null) is not carried; a budget line's unread row carries its first cell's position.

## Questions (not raised; followed as recommended meanwhile)

| Entry | Kind | Question | Recommended |
|---|---|---|---|
| `r41vrc` | technical | Open "budgets, datasets and financial reports have no reader" contradicts `xbvcy6` and settled `qh1ezg`, which describe this reader | fold `r41vrc` as superseded: the reader reads and writes nothing |
| `mbwqzp` | technical | Whether reading a roster for staffing is targeted extraction | no: it is reading as content (`4633p7`, `q12cj6`), writing nothing |
| `gj1hca` | for Bob (information only he holds) | The finance portal's export format and vendor-payment ledgers are unmeasured | measure before a reader for them is added; none is here |
