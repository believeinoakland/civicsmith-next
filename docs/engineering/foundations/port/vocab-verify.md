# Blind verification: document words out of code (`found/jurisdictions`, `found/readers-civic`, `found/recognisers`)

Verified against commit 873880c on `claude/found-vocab`. Read: canon `xcvweq`, `rvfa3c`, `1613vb`, `twx33c`, `kgbb6h`, `ytteas`, `sqnf2v`, `rzcxsc`, `dt1s1b`, `wenq8a`, `e9s7mm`, `0qst79`, `6dcx6m`, `kr2j97`, and the groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`; the three contracts; the changed `src/` and `test/`. Probes are in `/tmp/claude-0/s/637556212764/scratchpad/vocab/` (`rc1.ts` to `rc5.ts`, `rg1.ts`, `rg2.ts`). They are run from the package folder with `node --no-warnings <probe>`.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-jurisdictions` passes (60 of 60 tasks, all cached). `pnpm exec biome check` is clean for `packages/found/jurisdictions`, `readers-civic` and `recognisers`.

What holds:
- No common office word or language word is left in either package's `src` (searched for month and weekday names, "total", "million", "Agenda", "Minutes", "Roll Call", "Subject", "SECTION", "Register", "sealed" and street words), apart from V13.
- A profile without the new keys still validates.
- Profiles that disagree on `language` conflict, and the view then has none.
- A profile can add language words, and they are read.
- The Oakland and Alameda County profile reads every fixture as before: the old assertions and the oracle are unchanged and pass.
- Workers safety holds: the only module-level state is the frozen shared list and stateless patterns, there are no promises, and no clock or randomness is used.
- No old ids, `TODO`s or process text appear in the changed code.

## Findings

### V1: defect. The financial readers read without the language or `financial_words` and give no code
- Where: `packages/found/readers-civic/src/budget/figures.ts:40-54`; `packages/found/readers-civic/contract.ts:880` (`FinancialNoMatchCode`) and `:932` (`UnusableCode`). Neither type has a code for missing words.
- What: if the view names no language, every language piece becomes `(?!)`, and the reader carries on and returns a different reading. There is no code to say so.
- Evidence (`rc3.ts`): a24 is detected `certain` both ways. With the language, 7 tables are scaled and there are 236 rows. Without it, 0 are scaled and there are 241 rows. For bb23 the tables drop from 5 to 2 and the rows from 203 to 141. For a19 they drop from 3 to 2. Without `financial_words`, a24 has 6 titled tables instead of 8, and still no code.
- Breaks: readers-civic `contract.ts:8-9` ("A reader whose words the jurisdiction lacks answers its stated code"); `documentWordUses`' promise (jurisdictions `contract.ts:417-420`); `kgbb6h`; `19f91f`; the task ("answers a stated code, never a guess from code").

### V2: defect. `readStaffRoster` and `readOrgChart` read with no language
- Where: `packages/found/readers-civic/src/roster/staff-roster.ts:326`, `src/roster/org-chart.ts:170`, `contract.ts:449`, `:479`. Only the detectors check `hasLanguage` (`staff-roster.ts:242`, `org-chart.ts:143`). The readers' return types hold no `no_language`.
- Evidence (`rc4.ts`, view `NONE`): `readStaffRoster(roster_committee)` returns 74 rows against 60 with the language, including the name "Committee Membership Committee Membership". `readOrgChart(chart_opd)` returns 0 units against 43. Neither carries a code.
- Breaks: readers-civic `contract.ts:8-9`; `RosterNoMatchCode.no_language` is given at detection but not when reading; `19f91f`; the task.

### V3: defect. A language with no shared list counts as having one
- Where: `packages/found/readers-civic/src/shared.ts:130-131` (`hasLanguage` checks only `ok`); `packages/found/jurisdictions/src/languages/words.ts:20-35` (returns `ok: true, held: false` with empty lists); `validate.ts:657` (any 2-3 letter subtag passes); recognisers `src/content/vocab.ts` (`languageEntries` ignores `held`).
- Evidence (`rc5.ts`): the first roster view with `language: {value: "fr"}` validates. `detectStaffRoster` then answers `certain` (79 lines, 72 named), and `readStaffRoster` returns 73 rows, the "Committee Membership Committee Membership" name among them, all read with no words at all.
- Breaks: the same promise as V2. `LanguageWordsCode` says no language means `no_language`, but an empty, unheld language reads as if it had words. Task: "a guess from code".

### V4: defect. A register is read with no `register_words` and no code
- Where: `packages/found/readers-civic/src/court/cpuc.ts` (field labels and `page_of` at `:176`); `src/court/courtlistener.ts:183-184`; `contract.ts:805` (`readRegister` has no code for missing words).
- Evidence (`rc1.ts`, `rc2.ts`):
  - CPUC card without `register_words`: `detectRegister` says `certain`. `readRegister` returns caption, forum, kind, status and filed all `null` and 0 parties (4 with the words). `failed` is null and there is no code.
  - CourtListener page 2 of 4 without `register_words`: `page` is `{n: null, of: null, mayContinue: false}` and `incomplete` is `"no_pagination"`. This blames the page for a word the jurisdiction lacks, and tells the caller to stop paging.
- Breaks: readers-civic `contract.ts:8-9`; `documentWordUses`' promise; `19f91f`; the task.

### V5: defect. Lacking one use of `register_words` gives a wrong answer, not `no_register_words`
- Where: `packages/found/readers-civic/src/court/common.ts:97-103`; `common.ts:141-148`; `contract.ts:661-663` and `:818-822`.
  - `detection` returns `no_register_words` only when the `sign_in` use is missing.
  - Any other missing use is silent. `sealingOf` with no sealing uses answers `null`, which means "states neither".
- Evidence (`rc1.ts`):
  - A profile lacking only `register_heading` gives `{match: false, code: "not_register"}` on the eCourt register itself, and the reading fails `no_register_table`.
  - A profile lacking the `sealed`, `under_seal` and `unsealed` uses reads 0 sealed rows instead of 2, with no code.
  - The contract doc of `sealingOf` ("a jurisdiction giving no such words finds neither") writes the guess into the contract.
- Breaks: jurisdictions `contract.ts:417-420` ("A reader asked for a use the view lacks answers its own stated code"); `no_register_words`' own doc ("gives no `register_words` for the system"), since a profile with every other use but `sign_in` gets it, and one lacking only the heading does not; the task.

### V6: defect. Recognisers read without the language, and without `policy_words`, and give no code
- Where: `packages/found/recognisers/contract.ts:196` (`DetectWhy` has no `no_language` and no `no_policy_words`, `no_directory_words` or `no_financial_words`); `src/content/policy.ts:516-525`; `src/content/policy-header.ts:40`; `src/content/dates.ts:1-2`; `src/content/types/staff-directory.ts:38`.
- Evidence:
  - `rg1.ts`: the test profile without `language` still matches the policy `certain`. All 4 timeframes are lost, and the header's effective date with them (`header_fields` 9 to 7). Agenda and minutes come out `date: null`. No code anywhere.
  - `rg2.ts`: the test profile without `policy_words` gives definitions 2 to 0, applicability 1 to 0 and responsibilities 4 to 0, with `headerWhy` and `sectionsWhy` null.
  - `test/words.test.ts:117-118` asserts the silent `date: null` as correct.
- Breaks: the recognisers contract preamble (`contract.ts:4-6`: "a type whose words the view lacks answers no with its stated code"); jurisdictions `contract.ts:417-420`; `19f91f`; the task.

### V7: gap. Language words sit in office keys and are duplicated against the shared list
- Where:
  - `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:814-815` (`policy_words.abbreviation` "No", "Nos") against `src/languages/en.ts:398-399` (`abbreviations` "No", "Nos").
  - `oakland-alameda.ts:912`, `:920`, `:947` (`register_words.page_of` "of", three times) against en `connectors` and `unit_joiners` "of".
  - Generic English or web words filed as a jurisdiction's own: `register_words` `error` (404, "not found", "error"), `sign_in` ("sign in", "log in"), `search`, `granted`, `purchase` ("buy", "purchase"); `law_words.defines` ("means", "includes", `:744-749`). The test profile repeats every one of them.
  - Duplicates can also arrive in data: `languageWords` (`words.ts:33`) and `validate.ts:665-686` accept a profile word the shared list already holds. In `rc5.ts`, adding "January" gives 13 months.
- Breaks: the task ("ONE shared word list keyed by language … held once"; "Neither … in two places"); `kgbb6h` (office keys are what a jurisdiction's own clerks, staff and systems write).

### V8: gap. The test profile may not differ in office words, and its test calls them language words
- Where: `packages/found/jurisdictions/test/shape-and-combine.test.ts:1950-1957`; `packages/found/recognisers/test/fixtures.ts:21-29` (`CLERKS` copies the Oakland words into Port Alder, Lakemont and `EMPTY`).
- What: the check that the test profile differs from the first in every vocabulary key now skips the document-word keys. It asserts instead that the test profile gives the same uses. Its comment says these words are "the words of the language … the same in any place writing that language", which is the opposite of the split.
- Effect: a reader that hard-coded Oakland's office words would pass every suite except one agenda case (recognisers `words.test.ts:56`) and one CPUC case (readers-civic `words.test.ts:41`). Minutes, reports, calendars, law, policy, directory, financial words, and eCourt and CourtListener labels have no test that uses different words.
- Breaks: `kgbb6h`; `gjgwft` (fixtures complete at module level); the old purpose of the test profile, which was to catch first-profile values in code.

### V9: gap. The shared English list carries no basis, and the basis of a profile's added words is dropped
- Where: `packages/found/jurisdictions/src/languages/en.ts:1-15` (one code citation, no basis on the list or on any entry); `src/languages/words.ts:31` (an addition is mapped to `{pattern, value}`, which drops its `basis`); the `LanguageWord` type in `contract.ts:432-439` has no basis.
- What: language words are vocabulary in a shipped layer, yet no entry can say where it was read or how current it is. Also, `languageWords` loses even the basis a profile gave for the words it added.
- Breaks: `twx33c` (vocabularies are data "each with its citation"); `e9s7mm` (each entry of a shipped layer shows how current it is); `dt1s1b`; the task ("held once … cited once").

### V10: standard. New tests carry no citation
- Where: `packages/found/jurisdictions/test/document-words.test.ts:57`, `:70` (the additive-validation requirement), `:111`, `:135`, `:177` (the language conflict, `0qst79`); `packages/found/readers-civic/test/words.test.ts:84`; `packages/found/recognisers/test/words.test.ts:94`.
- Breaks: `c5whws`; `jjnbmj` ("A test cites the requirement it proves").

### V11: gap. The refusal paths are tested only at detection, and one test asserts the guess
- Where: `packages/found/readers-civic/test/words.test.ts:84-102`; `packages/found/recognisers/test/words.test.ts:94-127`.
- What is not tested:
  - any read function (`readStaffRoster`, `readOrgChart`, `readRegister`, the financial readers, recognisers `parse`) with words lacking;
  - a language that is named but not held (`held: false`);
  - a view lacking a single use;
  - the financial readers with no language.
- Also, recognisers `words.test.ts:117-118` asserts `date === null` under `NONE` as correct behaviour. That writes V6 into the test.
- Breaks: `2nzkzj` and `gjgwft` (a contract promise without the test that proves it); the task ("add cases showing … a profile lacking … gives a stated code").

### V12: gap. Date furniture is narrower than the old shape
- Where: `packages/found/recognisers/src/content/dates.ts:7-12`, used as print furniture at `src/content/types/meeting-agenda.ts:30` and `meeting-minutes.ts:31`.
- What: the old furniture lines were shapes: `/^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}$/` and `/^[A-Z][a-z]+ \d{1,2}, \d{4}$/`. The new ones require a full month name from the list, so a printed date line such as "Tuesday, Sept 3, 2026", or one with any other capitalized word, is no longer furniture under the shipped profiles. That changes the item and furniture split outside the fixtures.
- Breaks: the task ("exactly the words the code held"; the shipped profiles read as before).

### V13: standard. An English word is left in recognisers' `src`
- Where: `packages/found/recognisers/src/content/types/meeting-calendar.ts:135`: `/\bcalendar\b/i.test(loc)` sets the `calendar_address` signal from the English word "calendar" in an address. (`Calendar.aspx` beside it is a vendor shape.)
- Breaks: the task ("Neither package keeps a word of either kind in its src"); `kgbb6h`.
