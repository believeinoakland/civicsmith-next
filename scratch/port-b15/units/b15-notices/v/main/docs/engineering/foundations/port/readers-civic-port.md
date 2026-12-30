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

## Fixes

From the blind verification (`readers-civic-verify.md`). 21 fixed, 2 rejected or deferred; 104 tests pass (88 before).

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | `compareLegistar` gives `delisted` only when both readings hold the whole list (a one-record reading, a first page that is short, or joined pages with `complete`); otherwise `possibly_delisted`. Test added. |
| V2 | fixed | `compareFinancialTables` gives `possibly_delisted` when either reading has `pagesUnread` or `unread` image tables; `compareBudgetLines` when either has `unread` sheets or rows. Tests added. |
| V3 | fixed | Elements are balanced once per tag name with a stack (`Markup`); a tag never spans a `<`; lazy `open…close` patterns run only up to the last close; paired cells (`dt`/`dd`, `th`/`td`) cannot run across a tag of their own name; `meta-data-header` fields and CPUC card items are found through one index. A 2 MiB hostile page of each of 13 shapes reads in well under a second (test, guarded by a timeout far above that). |
| V4 | fixed | `scrub` and `canonical` use their own stack, not recursion; a fact nested 100,000 deep is read, scrubbed and compared (test). |
| V5 | fixed (phones) | A phone number in any numbering plan (`+` and groups, or three and four digits by a space, with or without an area code) is removed. Street addresses outside English street words stay unrecognised: those words are part of the V19 question. Test added. |
| V6 | fixed | A stated date is given only where it is a day of the calendar; a numeric date is read in the order of the jurisdiction's `locale` (the runtime's data for it, from a fixed instant), none where no locale is stated. Contract doc of `StatedDate` widened. Test added. |
| V7 | fixed | A table row is read only where `name` or `employee_id` holds a value, as the contract says. Test added. |
| V8 | fixed | A column's `header` is kept as written (it is matched with white space closed up), so an object row is read by it. Test added. |
| V9 | fixed | A register page is measured in UTF-8 bytes against `limit.monitoring.docket_read_bytes`; `MAX_REGISTER_CHARS` renamed `MAX_REGISTER_BYTES`. Test added. |
| V10 | fixed | At a one-record address every entry must carry the record's id; the first that does not is `record_mismatch` with its index. Test added. |
| V11 | fixed | `compareLegistar` refuses readings whose `record` differs as `readings_differ`. Test added. |
| V12 | fixed | An amount compares by its JSON (`canonical`), so objects and a number against a string differ; its `type` and `declared` changes are `item_changed` on `amount.type` / `amount.declared`. Test added. |
| V13 | fixed | `rowKey` escapes `|` and backslash inside a field. Test added. |
| V14 | fixed | `statusAsWritten` is the page's own text of the `Date Terminated` label and value, never a label typed in code. Test changed to the real page layout and a case that tells the two apart. |
| V15 | fixed | Bounded: supplied pages (`limit.document.pages`), markers, images and OCR regions together (`limit.text.rows`), document text and OCR text together (`limit.content.held_text_chars`), each sheet and roster cell and header (`limit.sheet.cell_chars`), a roster table's cells counted row by row (`limit.table.cells`), directory lines together (`limit.content.held_text_chars`); a repeated image rectangle is dropped by its key, not by searching those held. Test added. |
| V16 | fixed | `Words` compiles each key's patterns and each column's code forms once per reading; a listed code is found by its text in a map. Test counts `RegExp` constructions, equal for 10 and 2,000 rows. |
| V17 | fixed | `directoryPersonRefs` returns one reference per entry, in order; an entry with no key is `{ contactKey: null, why: "no_key" }`. Contract changed. Test added. |
| V18 | fixed | Tests added for `no_header_text`, `no_card_or_report`, `no_register_table`, `limit.json.rows`, `limit.text.rows`, possibly delisted, non-NANP phones, impossible dates, nested JSON, unbalanced markup. `no_figure_rows` could never be returned (a region without two rows of two figures is dropped before it is a table), so it was removed from `UnusableCode`. |
| V19 | rejected here, raised | Moving the structural English words (units, months, scale, captions, register page words, street words) into the jurisdiction profile needs new vocabulary keys in `found/jurisdictions`: an architecture question for the coordinator. The overclaim is narrowed meanwhile: the package `CLAUDE.md`, the contract's header and the comments that said "place-free" now say these words are English and held in code. |
| V20 | fixed | Each inline refusal code now has its own type with a doc comment per code: `EndPlannedUnknownCode`, `RosterHeaderCode`, `CodeFormlessCode`, and per-code comments on `RegisterAddressCode`. |
| V21 | fixed | `readRegister`/`detectRegister`, `readStaffRoster`/`readOrgChart` and the four financial readers take anything that is not a page or document as an empty one, never a `TypeError`. Tests added. |
| V22 | fixed | Citations added above the tests that prove `k96jgc`, `6dcx6m`, `ytteas` and `cfje48`. |
| V23 | fixed in part | Under harvest map §6 item 180 (American spelling), `NamedOrganisation` is `NamedOrganization` and the `organisation` fields of `BodyName`, `StaffRosterReading`, `OrgChartReading` and Legistar body and event facts are `organization`; the profile's own `organisation` key is still read as `found/jurisdictions` spells it. The test kit's `fixture()` keeps `any`: `z4kz1j` bars `any` from a contract, and a fixture is the test's own held data. |

### Contract changes

No package uses this contract yet (`grep -l readers-civic packages/*/*/contract.ts` finds only this one), so none is affected.

- `MAX_REGISTER_CHARS` renamed `MAX_REGISTER_BYTES`, measured in UTF-8 bytes (V9).
- `DirectoryReference` gains `{ contactKey: null; matchGrade: null; why: DirectoryEntryCode }`, with `DirectoryEntryCode = "no_key"` (V17).
- `UnusableCode` loses `no_figure_rows`, which no reading could carry (V18).
- `NamedOrganisation` renamed `NamedOrganization`; `BodyName.organisation`, `StaffRosterReading.organisation`, `OrgChartReading.organisation` renamed `organization`, and the Legistar fact key with them (V23, item 180).
- New named code types, same values: `EndPlannedUnknownCode`, `RosterHeaderCode`, `CodeFormlessCode` (V20).
- Doc comments only: `StatedDate` (when its date is null), `readRosterTable` (roster columns, headers as written), `compareLegistar`, `compareFinancialTables`, `compareBudgetLines` (when a row gone is delisted), the contract's header (which words are held in code).

Decision 3 above is superseded for register pages: they are now measured in bytes.
