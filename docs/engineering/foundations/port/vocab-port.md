# Document words out of code: `found/readers-civic` and `found/recognisers` (harvest map §6 item 306 (b))

Decided by the coordinator under Bob's delegation (items 208, 243), on `kgbb6h`, `ytteas` and `twx33c`; closes readers-civic V19 and recognisers V10.

## What was done

- **Office words** (what a jurisdiction's clerks, staff and systems write) are new `found/jurisdictions` vocabulary keys, each entry `{use, pattern, basis}`: `agenda_words`, `minutes_words`, `report_words`, `calendar_words`, `law_words`, `policy_words`, `directory_words`, `financial_words`, `register_words` (a register word may also name the `system` printing it, validated as `system_unknown`). The uses are a closed, documented list (`documentWordUses`); an unknown use is `value_invalid`. Each entry is exactly a pattern the code held.
- **Language words** are one shared list per language, `src/languages/en.ts`, held once and cited once; 27 kinds (`languageWordKinds`: months, weekdays, number words, function and connector words, not-name words, unit words, name particles and suffixes, street, address-unit and extension words, "reports to", abbreviations, totals, scales, currency signs, time units, limits, frequencies, relative periods, date blanks). A profile names its `language` (`{value, basis}`, a primary subtag) and may add `language_words` by kind; combine withholds disagreeing languages (conflict `language`) and unions additions. `languageWords(view)` gives the shared list then the additions, or `no_language`.
- Both shipped profiles name `en` and hold every office key. Oakland's entries rest on `NOT_YET_REREAD`; the test profile copies them with `TEST` and adds one language word (`Sept.`). There is no base profile, so the words the old code applied everywhere sit in both.
- Neither package keeps a word of either kind in `src`; what stays is vendor shape (Legistar ids and API field names, APEX item ids, HTML), numerals and measured floors.

## Contract changes and their users

- `found/jurisdictions` (additive): `documentWordUses`/`DocumentWordKey`, `languageWordKinds`/`LanguageWordKind`, `LanguageWord`, `LanguageWords`, `LanguageWordsCode`, `LanguageWordsResult`, `languageWords`; `ConflictCode` gains `language`; sections `language`, `language_words`. Users: readers-civic and recognisers (`src`); the substrate packages that combine profiles see the new sections only as data.
- `found/readers-civic`: `sealingOf(text)` became `sealingOf(text, jurisdiction)` (no other package uses it; grep of `packages/*/*/contract.ts` and `src`); `RosterNoMatchCode` gains `no_language`; `RegisterNoMatchCode` gains `no_register_words`; the header and `CLAUDE.md` no longer state the limit.
- `found/recognisers`: `DetectWhy` gains `no_agenda_words`, `no_minutes_words`, `no_report_words`, `no_calendar_words`, `no_law_words`; `codePatterns` reads the part word from `law_words.code_part` (none without it). No other package uses this contract.

## Tests

- Kept, unchanged in assertion: all of readers-civic (104), recognisers (106, the oracle file and recording untouched, 168 readings and 85 assessments still equal), jurisdictions (210). They passed on the old code when ported; they pass here on the shipped profiles.
- Inputs changed, not assertions: recognisers `fixtures.ts` gives Port Alder and Lakemont the language and the first profile's office words, and `EMPTY` is now a profile with no local fact but the language and office words (what the old code held in code), with `NONE` the true empty view; readers-civic `roster-views.ts` gives FIRST, HARBOR and EMPTY the language and adds `NONE`; `court.test.ts` passes the jurisdiction to `sealingOf`. In `shape-and-combine.test.ts` the test profile's "different values in every vocabulary key" excepts the document-word keys, which must instead give every use the first gives: a system's labels are the same wherever it prints.
- Added 13: jurisdictions 7 (key and use validation and every refusal code, the shipped profiles, a profile without the new keys validates, `language`/`language_words` refusals, the English list compiles and validates, addition order and unheld language, the `language` conflict); recognisers 3 and readers-civic 3 (other office words read and the first words not; an added language word read; a lacking key gives `no_*_words`, `no_register_words`, `no_language`).

## Notices taken

None open for these three packages (`canon notices`).

## Decisions (technical)

- One key per reader family with closed uses, not one key per word kind: fewer keys, each documented by its uses; a use whose groups are read says which.
- Entries of a use are read as one alternation (flags united) where only a match matters, each apart where groups are read. Tradeoff: a use mixing case-sensitive and insensitive entries reads all insensitive.
- Language words are patterns with an optional value, like profile patterns; a reader composes them. Plain words are looked up in a set in the roster reader to keep its allocation bound.
- A type or reader lacking words answers its code only where it cannot match; a staff directory still matches on address density alone without a language (its month-date guard is weaker).
- `language` is judged apart from `locale` (cross-checking them broke an existing locale-conflict test and they answer different questions).
- Field labels are matched whole (`^…$`); eCourt's proceeding source is now the field the number was read from, not only "Case Number".
- Legistar Web API field names (`CONTACT_NAME`) are kept as the vendor's schema, like the stack recognizers' shapes.

## Questions

- `twx33c` lists vendor encodings as profile data; whether a vendor API's field names (Legistar `PersonEmail`…) are such an encoding or a stack shape is open. Technical; recommendation: stack shape, kept in code, as `kgbb6h` treats stacks.
- `kgbb6h` speaks of a content type; a base profile for words every English profile shares would avoid copying office words into each profile. Technical; recommendation: no base profile until a second real jurisdiction is added, then decide.

## Fixes

From the blind verification in `vocab-verify.md`. Decided by the coordinator's delegation (items 208, 243); each fix carries a test that fails on 873880c.

- **V1 fixed.** `detectFinancialDocument` answers `no_language` / `no_financial_words` and `readFinancialTables` returns the new `WordsLacking` refusal, never a reading by fewer words (`words.test.ts`: a24 under no language, an unheld language, no caption words).
- **V2 fixed.** `readStaffRoster`, `readOrgChart`, `readRosterTable` and `directoryPersonRefs` refuse with `no_language`, as detection already did.
- **V3 fixed.** `languageWords` answers the new `language_not_held` for a language with no shared list (an addition is never a whole language), so every reader's language check refuses it; `held` is dropped from `LanguageWords`.
- **V4 fixed.** `detectRegister` and `readRegister` check every `register_words` use the system's reader reads (and the language, for eCourt and CourtListener prices) before reading; lacking one gives `no_register_words` / `no_language`, never a null field or `no_pagination`.
- **V5 fixed.** The check is per use, not on `sign_in`: lacking `register_heading` is `no_register_words`, and `sealingOf` returns `no_register_words` when a sealing use is lacking instead of `null`; its contract doc no longer states the guess.
- **V6 fixed.** `DetectWhy` gains `no_language`, `no_policy_words`, `no_directory_words`; every content type checks every use it reads (and the law words a policy's definitions and a report's citations read) and its language up front, at detection and at `parse`, which returns `{entities: [], why}` (`Reading.why`).
- **V7 partly fixed.** A profile's `language_words` entry the shared list or the profile already holds is refused (`duplicate_word`), and `languageWords` holds each word once across profiles. Rejected: `register_words` sign-in, error, search, granted, purchase and `page_of` are what a publishing system prints on its pages (`kgbb6h` names systems' words as profile data), and `law_words.defines` "means"/"includes" is the drafting voice of a code; policy `abbreviation` No/Nos is the narrower set a policy header stops on, measured, and reading it from the language's list would change where a header block starts (task: read identically).
- **V8 partly fixed.** The test profile's agenda, minutes, report, calendar, law, policy, directory and financial words are now its own and differ from the first's in every entry (restored check in `shape-and-combine.test.ts`; its comment corrected); recognisers gain a test that every type, under other words of every use of its key, reads its document otherwise, so a reader holding words in code fails. Rejected: `register_words` stay the same, being the system's print; the made-up places Port Alder and Lakemont keep the first profile's words (`CLERKS`) since their documents were written after the first profile's and rewriting them would change the oracle.
- **V9 fixed.** `LanguageWord` carries `basis`: the shared list's own (`NOT_YET_REREAD`, `wenq8a`), and a profile's addition keeps the basis it gave.
- **V10 fixed.** Every new test cites the requirement it proves.
- **V11 fixed.** Tests now cover every read function with words lacking, a language named but not held, each single use lacking, and the financial readers without a language; recognisers `words.test.ts` asserts the refusal under `NONE`, not `date: null`.
- **V12 fixed.** Agenda and minutes furniture read a dated line by its old shape: the month is any capitalized word again (`Tuesday, Sept 3, 2026` is furniture) and the bare month-day-year line holds no word; the weekday is the language's list, which is narrower than the old `[A-Z][a-z]+day` only for a capitalized non-weekday ending in "day".
- **V13 fixed.** The calendar address signal reads `calendar_words.address_word` (new use; the first profile gives `\bcalendar\b`); `Calendar.aspx` stays as the vendor's page name.

Contract changes: `found/jurisdictions` `LanguageWord.basis`, `LanguageWords` without `held`, `LanguageWordsCode` + `language_not_held`, `ValidationCode` + `duplicate_word`, `documentWordUses.calendar_words` + `address_word` (users: readers-civic, recognisers, in `src`; no other contract uses them); `found/readers-civic` `WordsLacking`/`WordsLackingCode`, `| WordsLacking` on `readStaffRoster`, `readOrgChart`, `readRosterTable`, `directoryPersonRefs`, `readRegister`, `readFinancialTables`, `sealingOf`, `RegisterNoMatchCode` + `no_language`, `FinancialNoMatchCode` + `no_language`, `no_financial_words` (no other package uses this contract); `found/recognisers` `DetectWhy` + `no_language`, `no_policy_words`, `no_directory_words`, `Reading.why` (no other package uses this contract).
