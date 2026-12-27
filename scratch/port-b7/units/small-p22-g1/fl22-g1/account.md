fl22-g1: done, committed as bcf284f2 on claude/sm-22-g1 (worktree /home/user/sm-22-g1). Not pushed; no pull request. Nothing is waited for.

DONE
- (a) np7wpnqy5, found/jurisdictions, src/contacts.ts: digits of a parcel's shape (3-4-2, 3-4-3, 3-4-3-2 by one sign) are found whole, unless the first is 0 or 1, or a word for a parcel stands right before them on their line (blanks, ":" or "#" between) or before the first of their list (",", ";", "&", the language's words for "and" and "or"). `cut` goes by it; no user's code changes.
- The words are a new kind, `parcel_words` (src/lists.ts, src/languages/en.ts): APN(s), parcel(s), with id/no./nos./num/number(s) after. "Assessor's parcel number" is met by its end. No language, no words.
- (b) nw709wcjr: the comment of `needsLawyerReview` says what a kind and a template of a view hold, read against src/validate.ts and src/combine.ts (`templates` may be empty or missing; `purpose` is in `templates` alone; `name` may be missing from one given alone; the values of a review's `kind` and `outcome`; `bases`). No behavior changes.
- (c) nrwqxkb0h: `SeededOffice` says that `rule.entry` is `counterparties/<role>/<body>` and stays so. That contract is 97,286 bytes, so no other word was shortened.
- docs/engineering/slices/port/owed/fl22-g1.md, with "Must act" (none for all).

CONTRACT CHANGES
- `contactFinder`: comment, and more is found. Users: readers-civic, recognisers, register-files, intake/interpretation, and the slice and substrate packages the dry run lists. None must act.
- `languageWordKinds`, and by it `LanguageWordKind` and `LanguageWords`: one kind more. recognisers and readers-civic name the type; both type-check.
- `needsLawyerReview`, `SeededOffice`: comments alone. `canon merged --dry-run`: no notice would be raised.
- found/jurisdictions' contract stands at 50,579 bytes (was 48,501).

NOTICES TAKEN: np7wpnqy5, nw709wcjr, nrwqxkb0h. All three still stand open: whoever lands the unit closes them (`canon notices-done <id> --by <pr>`). No other notice stands in the way of the two packages.

CHECKS
- `pnpm check` on both packages: 29 tasks passed, 0 failed. Biome is clean on both folders.
- Tests: rows in localities.test.ts only; no assertion was taken out or weakened.
- No user's tests were run: a search of packages/ and tools/ found no such run of digits in a test of a package that uses the finder (only in found/jurisdictions' own, and found/id-spaces, which doesn't use it).

THE LIKE OF THE FLAW (rule 10), looked for in the finder's other exceptions; nothing else mended
- "100-555-0100" (3-3-4, area code beginning 0 or 1) is still not found, as the contract said before. I judged it no fault: digits parted so are one whole number, whose area code no number has. A checker may look at this: with a blank ("Suite 100 555-0100") or with two digits before ("12-555-0100") the seven are found.

TECHNICAL DECISIONS, each with its tradeoff
1. In doubt it is a number. Tradeoff: a parcel's number beginning 2 to 9 that nothing names is marked, one under a column's heading too, unless a member's word keeps the column (item 833).
2. A first digit 0 or 1 lets the shape go unnamed. Tradeoff: a number of another country written 3-4-3 with a leading 0 and no country code isn't found, as before.
3. The word must be right before the digits, on one line. Tradeoff: after a full stop, a comma, a parenthesis or a line's end the digits are marked, so a list that wraps loses its later numbers.
4. A range ("225-0110-045 to 225-0110-049") is no list. Tradeoff: its second end is marked where it begins 2 to 9.
5. A named parcel's digits are set aside before numbers are looked for. So in "APN 225-0110-510 555-0101" only 555-0101 is found, where both were before. Tradeoff: a telephone number of that shape written right after such a word is let go, as the task's rule has it.
6. `parcel_words` stands last in the list and carries `UNMEASURED`, not beside `extension_words`, since the kinds up there say they were measured on documents. Tradeoff: none known.
7. A comment for (b), not a type: a type would be a new item, and `needsLawyerReview` takes any JSON value. Tradeoff: a reader still writes its own type, as slice/filings does.

QUESTIONS FOR BOB: none. The rule follows vkn739 and his words in item 756.

FOR WHOEVER LANDS IT: harvest map items 833 and 840 call this unsettled; it is settled here, and the pull request's description should say so. No canon fold is needed.
