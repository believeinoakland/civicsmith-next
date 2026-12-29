# Verification of `found/readers-civic` (blind)

Verified against the canon entries the package implements (`xbvcy6`, `a5aw7m`, `22pzh2`, `xr3nvb`, `3wzjv4` and their members), the entries `contract.ts` cites (`v4vvtc`, `cfje48`, `gadwf3`, `vkn739`, `k96jgc`, `e7asd4`, `4633p7`, `sg26r9`, `6sesx5`, `q12cj6`, `xpkmpa`, `x05tda`, `0tsxa5`, `p3dmzw`, `qh1ezg`, `pww726`), the dependency contracts (`found/id-spaces`, `found/jurisdictions`, `found/runtime-limits`), and the standards groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-readers-civic` passes (5 of 5 tasks, 88 tests); `pnpm exec biome check packages/found/readers-civic` is clean; `canon stale` finds no stale citations. No TODOs, old ids or process text were found in `src/` or `contract.ts`.

The probe scripts are in `/tmp/claude-0/s/637556212764/scratchpad/readers-civic/` (`p1.ts` to `p6.ts`).

Severities: **defect** means the code breaks a canon entry or a contract promise. **gap** means something is untested, unbounded or only weakly held. **standard** means a departure from a standards group.

## Findings

### V1 — defect — `src/compare.ts:22`
`compareLegistar` reports every row that has gone as `delisted`, whether or not either reading holds the whole list. The contract (`contract.ts:52-55`) keeps `delisted` for the case where both readings hold the whole list, and otherwise requires `possibly_delisted`.
Evidence: two full pages (`mayContinue: true`, so neither holds the whole list) give `delisted` for `legistar:matter:1`. A `LegistarJoined` with `complete: false` does the same. The code `possibly_delisted` is never produced on this path.
Source: `contract.ts:52-55` and `299-301`; canon `k96jgc` (it never says what a change means); the old reader's own "a further page may exist".

### V2 — defect — `src/budget/index.ts:146,155,190`
`compareFinancialTables` and `compareBudgetLines` report only `delisted`, including when a reading is partial: its `pagesUnread` or `unread` images are not empty, or for line items it has `unread` sheets and rows.
Evidence: a table on page 2 is present in the earlier reading. The later reading lists page 2 under `pagesUnread`, and the table is reported `delisted` (`p6.ts`).
Source: `contract.ts:52-55` (`possibly_delisted`).

### V3 — defect — `src/court/markup.ts:354-385`, `src/court/courtlistener.ts:31-43`
Hostile markup makes `element()` and `elements()` take quadratic time. Each element whose tags do not balance rescans the rest of the page, and `headerFields`' lazy `([\s\S]*?)</span>` rescans the same way.
Evidence: a CourtListener header followed by n unclosed `<div id="entry-1">` takes 200 ms at 36 KB, 511 ms at 72 KB and 1,754 ms at 144 KB (`p2.ts`). That is well inside `MAX_REGISTER_CHARS` (8 MiB), which by extrapolation would take hours of CPU. Unclosed `meta-data-header` spans also grow faster than linear (13, 37 and 178 ms).
Source: the task's rule that untrusted inputs are bounded; the Worker CPU budget of `found/runtime-limits` (`platformFigures.cpuMs`); `kr2j97`.

### V4 — defect — `src/legistar.ts:397-403`
`scrub` recurses on every nested fact value. A value nested 5,000 deep (about 10 KB, far under `limit.json.bytes`) makes `readLegistar` throw `RangeError: Maximum call stack size exceeded`. `JSON.parse` itself accepts 200,000 levels.
Evidence: `p4.ts` and `p5.ts`; the stack is inside `scrub`. `canonical()` in `src/shared.ts:118` recurses in the same way.
Source: `19f91f` (a refusal is a code, and an exception means a defect).

### V5 — defect — `src/roster/lines.ts:161-169`, used at `src/roster/staff-roster.ts:103,146`
The contact recognizers cover only North American phone numbers with a `-` or `.` separator and English street suffixes. Any other contact point stays in a roster row that is kept whole.
Evidence (`p1.ts`) — rows come back as:
- `"Jane Smith +44 20 7946 0958"`
- `"John Doe 555 1234"`
- `"Alice Brown (510) 555 1234"`
- `"Mary Major, 12 Calle Mayor, Madrid"`

Each is `name_not_divided` with the phone number or address still in it. The same code serves `readRosterTable` cells (`src/roster/tables.ts:284`) and `directoryPersonRefs`.
Source: `contract.ts:393` ("A contact point is never read"); canon `vkn739`.

### V6 — defect — `src/roster/lines.ts:354-392`
`statedDate` returns dates that are not calendar dates, and it fixes month/day order in code.
Evidence (`p1.ts`):
- `13/45/2024` gives `"2024-13-45"` at precision `day`.
- `February 31, 2024` gives `"2024-02-31"`.
- `03.12.2024` is always read as March 12. That is a local convention (most of the world reads it as 3 December), and the jurisdiction does not supply it.

Source: `contract.ts:403-410` (`YYYY-MM-DD`); `ytteas` (every local fact comes from a jurisdiction profile, never from code); `xbvcy6`'s `CLAUDE.md` ("every local word … comes from the jurisdiction given").

### V7 — defect — `src/roster/tables.ts:288-303`
`readRosterTable` gives a row whenever any role has a value. A row with a title but no name and no employee id is still read.
Evidence: rows `["", "Director"]` and `[null, "Chief"]` come back as `{title:"Director",row:0}` and `{title:"Chief",row:1}` (`p1.ts`).
Source: `contract.ts:554-556` ("a row with no value in a roster column gives nothing"). The roster columns are the ones named in `contract.ts:502` (`name` or `employee_id`). If a different reading was meant, the contract's wording needs fixing.

### V8 — defect — `src/roster/tables.ts:239,282`
A column's `header` is stored with its white space collapsed and trimmed. An object row is then looked up by that normalized text, not by the header as written, so a header such as `" Name "` never finds its cell.
Evidence: header `[" Name ", "Title"]` with row `{ " Name ": "Ann Lee", Title: "Analyst" }` reads `{title:"Analyst"}`, and the name is lost (`p1.ts`).
Source: `contract.ts:521-522` ("an object keyed by header text").

### V9 — defect — `src/court/index.ts:12,24-26`
The register page is measured in UTF-16 code units (`text.length`) against `limit.monitoring.docket_read_bytes`, which is a byte limit. The refusal then states a character count as `size` against a byte `limit`.
Evidence: 8,388,608 `é` characters (16 MiB in UTF-8) are read rather than refused (`p4.ts`). The contract's own wording (`contract.ts:620`, "most characters … the docket-read limit") hides the mismatch. Compare `src/legistar.ts:122-148`, which counts UTF-8.
Source: `s3h044` (a size is stated in the same unit as its limit); `contract.ts:38-45`.

### V10 — defect — `src/legistar.ts:171-173`
At a one-record address, `record_mismatch` is checked only when the JSON holds exactly one object. An array of several objects, none with the record id, is read as rows.
Evidence: `…/matters/5` with `[{MatterId:6},{MatterId:7}]` gives `ok: true` with 2 rows (`p1.ts`).
Source: `contract.ts:173-180` (`not_object` and `record_mismatch`); `contract.ts:252-262` (`record`).

### V11 — defect — `src/compare.ts:18`
`compareLegistar` checks endpoint and client but not `record`. A one-record reading compared with the list reading of the same endpoint therefore gives 999 changes instead of `readings_differ`.
Evidence: `p1.ts` ("one vs list true 999").
Source: `contract.ts:93-94` (readings of different lists), `contract.ts:299` ("two readings of one address").

### V12 — defect — `src/budget/index.ts:181-183`
`compareBudgetLines` compares amounts with `String()`. As a result:
- Any two object values compare equal, since both read `[object Object]`.
- A number and the same digits as a string compare equal.
- A change to the amount's `type` or `declared` is never reported.

Evidence: amounts `{x:1}` and `{x:2}` give no change (`p4.ts`).
Source: `contract.ts:957-976` (the amount "as the cell holds it"), `contract.ts:1032-1033` ("an amount changed").

### V13 — defect (minor) — `src/budget/lines.ts:159-170`
`rowKey` joins fund, org, program, project, account, period and phase with an unescaped `|`. Codes that contain `|` collide. `keyed()` then numbers the colliding keys (`#2`), so lines can be paired wrongly across two readings.
Source: `contract.ts:957-958` (the key is the fields as written).

### V14 — defect (minor) — `src/court/courtlistener.ts:127`
`statusAsWritten` is put together as `` `Date Terminated: ${value}` ``: a label typed in code joined to a field value. That is not a value as the page writes it. The field is already present in `fieldsAsWritten`.
Source: `contract.ts:661-663` ("every value as written").

### V15 — gap — `src/budget/index.ts:36-44`, `src/budget/tables.ts:370-409`, `src/roster/tables.ts:275-286`, `src/budget/lines.ts`
Several inputs are not bounded:
- **Supplied material:** OCR regions and their text, the `pages` and `images` arrays, and `undetermined` markers have no limit. `markers()` also removes duplicate image rectangles in O(n²) time (`tables.ts:374-377`).
- **Single cells:** no `limit.sheet.cell_chars` check is made on any one roster-table or sheet cell.
- **Roster table count:** `readRosterTable` counts cells as `rows × header.length`, so a row array longer than the header is never counted.
- **Directory lines:** the length of a directory entry's `line` is not limited.

Source: the package `CLAUDE.md` ("Every input is bounded by a limit of `found/runtime-limits`"); the task's limits rule.

### V16 — gap — `src/budget/lines.ts:80-83`, `src/budget/words.ts:93-113`, `src/budget/words.ts:45-65`
`readCode` calls `codeForms` for every cell, which compiles every form and one `RegExp` per listed code each time. `matchIn` likewise recompiles every pattern of a key on every line.
Evidence: a jurisdiction listing 500 fund codes takes 2.0 s for 10,000 rows and 5.2 s for 40,000 rows (`p3.ts`). At the 1,000,000-cell limit (about 333,000 rows) that is tens of seconds of Worker CPU.
Source: the Worker CPU budget (`found/runtime-limits` `platformFigures.cpuMs`); the limits rule.

### V17 — gap — `src/roster/tables.ts:325`
`directoryPersonRefs` silently drops any entry that is not an object or whose key is empty. The output then has fewer entries than the input, with no code saying why.
Evidence: `[null, {key:"",line:"x"}, {key:"a@b.c",line:"Jane Smith"}]` gives one reference (`p4.ts`).
Source: `contract.ts:596-597` ("returns each as a person reference"); `19f91f`.

### V18 — gap — `test/`
Contract codes and promises that are untested or tested weakly:
- **Untested codes:** `no_header_text` (`RosterColumn`), `no_card_or_report`, `no_register_table` (`RegisterFailureCode`), `no_figure_rows` (`UnusableCode`), and the `limit.json.rows` and `limit.text.rows` refusals.
- **Delisting:** no test shows `possibly_delisted` for `compareLegistar`, `compareFinancialTables` or `compareBudgetLines`, which is how V1 and V2 got through.
- **Contact points:** no test removes a contact point outside the NANP-with-separator form (V5).
- **Dates:** no test refuses an impossible stated date (V6).
- **Nesting:** no test feeds nested JSON to `readLegistar` (V4).
- **Markup:** no test bounds the work on unbalanced markup (V3).

Source: `2nzkzj` (a test proves each promise the contract makes); `xh1y8s`.

### V19 — gap — `src/roster/lines.ts:12-39,349-353`, `src/budget/figures.ts:128-221`, `src/roster/staff-roster.ts:60-61`, `src/roster/org-chart.ts:49`, `src/court/common.ts:45-56,84-99`, `src/court/ecourt.ts:38-44`, `src/court/markup.ts:418-421`
English words are written into the code:
- **Roster:** unit words, function words, month names, `reports to`.
- **Financial tables:** scale words (`in thousands`), captions (`table|schedule|exhibit`), `total`.
- **Registers:** sealing words, sign-in, search and error words, eCourt column words, `buy|purchase`, and `$` as the only currency.

The package `CLAUDE.md` and the module header call these "place-free". The `CLAUDE.md` also says every local word comes from the jurisdiction given, and `ytteas` places every local fact in a profile. A jurisdiction in another language gets no recognition from these readers, and nothing in the jurisdiction can change that. This is either a contract claim to narrow or words to move into the profile. Either way it needs an architecture decision; it is not the builder's call.
Source: `ytteas`; `xbvcy6` `CLAUDE.md`.

### V20 — standard — `contract.ts:238, 511, 638, 955`
Refusal codes are written inline, with no doc comment on each code:
- `endPlannedWhy?: "capture_date_unknown"`
- `{ ok: false; code: "no_header" }` in `RosterColumns`
- `RegisterAddressCode = "no_address" | "address_other_system" | SystemUnknown`
- `why: "no_form_matches" | "no_forms"` in `BudgetCode`

Source: `xh1y8s` (each code's meaning is a doc comment on that code's own declaration).

### V21 — standard — `src/court/index.ts:22-26`, `src/court/common.ts`, `src/roster/staff-roster.ts:211,293`, `src/budget/index.ts:37-44,412-413`
Null checks are partial and inconsistent. `readRegister(kind, null, j)`, `readStaffRoster(null, j)` and `readFinancialTables(kind, null, j)` throw `TypeError`. Each guards `page?.text` or `doc?.text`, then dereferences the same value unguarded (`p4.ts`). The comparisons, by contrast, guard null and return a code.
Source: `z4kz1j` (data from outside is checked where it enters); `19f91f`.

### V22 — standard — `test/legistar.test.ts:675,683,697,717`, `test/court.test.ts:456,732`, `test/roster.test.ts:443,477`, `test/budget.test.ts:456,526`
These tests prove canon entries but carry no citation above them:
- No mass delisting: `k96jgc`
- Purity, no clock or network: `6dcx6m`
- Nothing inferred or corrected: `cfje48`
- No place in code: `ytteas`
- No document emptied: the reading entries

Source: `jjnbmj` (a test cites the requirement it proves); `c5whws`.

### V23 — standard (nit) — `contract.ts:205-211,412-416`, `src/legistar.ts:212-271`, `test/support.ts:14`
- **Spelling:** the contract's prose says "organization", but its identifiers are `NamedOrganisation`, `BodyName.organisation` and the reading fact `organisation`. Item 180 puts Civicsmith's own words in American English. The British spelling follows the profile key `organisation` of `found/jurisdictions`, so a fix would cover both packages.
- **`any` in the test kit:** `fixture` returns `any` in `test/support.ts`. The strict standard bans it only in a contract; it is noted here for consistency.

Source: harvest map item 180 (via the canon change log); `z4kz1j`.
