lo-1 is whole: committed and pushed (claude/lo-1 at f32ae1f24, origin/main at 75dbbb626 merged in). No pull request is open. Six packages change: found/jurisdictions, found/register-files, found/calc, tool/case-checker, fleet/ai-tester, slice/review-copies.

FOR THE LANDER, one thing the coordinator hasn't ruled on: `nzp6r9we3` (requirement `vkn739`, items 756 and 769) stands open on `slice/review-copies`, which this unit now changes (telephone numbers in one test, nothing else). It was there before. The code already does what the entry says (src/cover.ts read whole; owed/bob-25-dec-late.md line 100 says "stands as built"). What it asks is the entry's new title at four citations and one comment on `compose`. I left them, since the grant was for the test alone and they would change two contract items. Recommended: land past it by name, as with nc4b9vc1x and nht6agymd on tool/case-checker (item 533).

DONE
- (a) `found/jurisdictions`: `PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`, `contactCutter` (with its type `ContactCutter`), `hasLeftOut`.
- (b) `found/register-files` passes the two marks on, and `wordsCut` uses the cutter after it has looked for an address alone. The assertions of its tests are as they were.
- (c) `found/calc`: `valueless` in src/evaluate.ts stands in the place of `empty` everywhere: `readCell` (so a row's period too), the axes of a sum, a join's key, both ends of a crosswalk. An axis whose column a grouping dropped keeps why it can't be told.
- (d) The specification says it, for both grammars.
- (e) One test in found/jurisdictions, one in found/calc.
- The coordinator's points, in `contactFinder` alone, with cases in its test:
  - ten digits that can't be a North American number are left (first session);
  - seven digits written 3-4 that a dash or a point joins to more digits before or after are left (this session): 024-0481-012, 024-0481-12, 024-0481-012-00.
- outside.patch is applied: the image of `fleet/ai-tester` copies `found/jurisdictions`; the telephone numbers in `slice/review-copies`' test/workers/covering.cases.ts are 555-555-01...
- (f) The owed page, its two met lines taken out.

TESTS
- `pnpm check` of the six packages, once, after the last change of code: passed, 114 tasks, none failed. Biome: nothing on the changed folders.
- The other users of `contactFinder` were run once in the first session, before today's narrower rule and before main was merged in. `slice/registers` stopped on a storage timeout then and passed run again. They weren't run again: by grep, no test case of theirs has such a run of digits (their Legistar JSON fixtures too). `substrate/analysis` is a user since cw-1 and wasn't run here either: `ci` runs it.

CONTRACT CHANGES
- `found/jurisdictions`: five additions; the comment of `contactFinder` says which digits are no telephone number. Must act: none.
- `found/calc` `UndeterminedCode`: the comment of `cell_mistyped`. Users edge/words, slice/case-document, slice/case-facts: none must act.
- `found/register-files`: the two constants come from beneath; the title of `vkn739` as it now reads.
- `canon merged --dry-run`, on the last commit: no contract notice would be raised.

NOTICES: none taken. `ntrh36ef9` is lo-2's. Open on changed packages, all from before: nc4b9vc1x, nht6agymd, nzp6r9we3 (above).

DECISIONS, each with its tradeoff
- The coordinator's rule on seven digits is taken as it is worded, so two telephone numbers joined by a dash and written without area codes ("555-0100-555-0101") are found no more, nor is a range "555-0100-0107", nor one with a figure right after its full stop ("555-0100.12"). Tradeoff: numbers written so would stand in a table. main finds a number in each of the three today. A blank between ("555-0100. 12") is judged as before, and so is "555-0107/0108".
- The test's text that is cut twice is now "510-555-0100-555-0101", since the one before is no longer found.
- A number parted 3-7 ("(510) 5550100", "510-5550100") is still found. Tradeoff: a case number written 415-2231234 is marked.
- Ten digits parted 3-4-3 by blanks are left only if they begin with 0 or 1, since "555 0100 123 copies" can be a number and a count. Tradeoff: a parcel written "555 0100 123" is marked.
- "Suite 100 555-0100" gives its seven digits as the number. A number with "+" and a country code is judged as before.
- `found/calc` now brings `found/jurisdictions` into whatever bundles it (78 KB minified before, 318 KB now, measured in the first session). That follows from the marks having one holder. Neither its notes nor tool/case-checker's name a size or digest held in a file; tools/ was not searched whole for one.

FOR lo-2: take `contactCutter` and `hasLeftOut` from found/jurisdictions and `headingReads` from found/register-files. A cell with a mark is `cell_mistyped` in found/calc; `sameCell` still compares text as it does, so its users must refuse a range that holds a mark. The members' text on parcels (design, 6) is out of date: `024-0481-012` is kept now, while ten digits run together that could be a telephone number are still marked.

QUESTIONS FOR BOB: none.
