WAITS: for the coordinator's word on two small mends in packages this unit was told not to change (`fleet/ai-tester`, `slice/review-copies`). Without them `ci` fails. All else is done, committed and pushed (claude/lo-1, two commits on origin/main at eaa702a1c); no pull request is open.

Both mends are in one patch, which applies to the branch: /tmp/claude-0/s/095118760139/scratchpad/p19/small-p20-3/lo-1/outside.patch (`git apply`, from /home/user/lo-1).
1. `fleet/ai-tester`: `found/calc` now takes `hasLeftOut` from `found/jurisdictions` as it runs, and the tester's image copies `found/calc` but not `found/jurisdictions`. I laid the image's files out as the Dockerfile says: without the patch the program stops with ERR_MODULE_NOT_FOUND, with it the program starts. The patch adds two COPY lines and a link to `container/Dockerfile`, and three lines to its `.dockerignore`. Its own test (`test/image.test.ts`) was not run.
2. `slice/review-copies`: `test/workers/covering.cases.ts` uses numbers such as 555-010-0143. No exchange begins with 0, so they are found no more, and one test fails. The patch writes 555-555-01.. in their place. The test was not run with it.
After applying: `pnpm check packages/fleet/ai-tester packages/slice/review-copies`, take the first two lines of "Owed by others" out of docs/engineering/slices/port/owed/lo-1.md, commit.

DONE
- (a) `found/jurisdictions`: `PHONE_LEFT_OUT`, `ADDRESS_LEFT_OUT`, `contactCutter` (with its type `ContactCutter`), `hasLeftOut`.
- (b) `found/register-files` passes the two marks on, and `wordsCut` uses the cutter after it has looked for an address alone. The assertions of its tests are as they were.
- (c) `found/calc`: `valueless` in src/evaluate.ts stands in the place of `empty` everywhere: `readCell` (so a row's period too), the axes of a sum, a join's key, both ends of a crosswalk. An axis whose column a grouping dropped keeps why it can't be told, so a later sum says `cell_mistyped` there too.
- (d) The specification says it, for both versions.
- (e) One test in found/jurisdictions, one in found/calc.
- The coordinator's (2): ten digits that no North American number can be WERE read as one: `024-0481-012` lost its first seven digits, and `0240481012` and `024-048-1012` went whole. They are left now, in `contactFinder` alone, so for all its users. No ruling asks otherwise (644, 646, 653, 696, 741, 769 read). Cases were added to the existing `contactFinder` test; no new test for it.

TESTS
- `pnpm check` of the four packages passed whole; tool/case-checker passed again after its last change of words.
- The 12 other packages that use `contactFinder` were run once: all passed but the review-copies test above and `slice/registers`' "more rows than one kept file holds", which stopped on a storage timeout with everything running side by side. Run again with little else it passed (53 s).

CONTRACT CHANGES
- `found/jurisdictions`: five additions; the comment of `contactFinder` says what ten digits are no number. Must act: none.
- `found/calc` `UndeterminedCode`: the comment of `cell_mistyped`. Users edge/words, slice/case-document, slice/case-facts: none must act.
- `found/register-files`: the marks come from another place. No comment changed but the title of `vkn739`, which `canon stale` lists as old and 2807jn has rewritten with a package's next change (in found/jurisdictions too).
- `canon merged --dry-run`, on the first commit, whose contracts are unchanged since: no contract notice would be raised.

NOTICES: none taken. Two requirement notices stand open on `tool/case-checker`, nc4b9vc1x and nht6agymd (item 756). They were there before, and the owed pages give them to the job of bob-25-dec-late.md. By item 440 an open notice on a changed package holds a merge, so the lander decides on them. `ntrh36ef9` is lo-2's.

DECISIONS, each with its tradeoff
- A number parted 3-7 ("(510) 5550100", "510-5550100") is still found, though the coordinator's words "grouped otherwise than 3-3-4" could take it in: it can be a telephone number, is written so, and vkn739 forbids keeping it. Tradeoff: a case number written 415-2231234 is marked.
- "555-0100-123" is left as it is, as ten digits parted 3-4-3 by dashes or points. Parted by blanks it is left only if it begins with 0 or 1, since "555 0100 123 copies" can be a number and a count. Tradeoff: a parcel written "555 0100 123" is marked.
- Nine digits, "024-0481-12", still lose their first seven, and seven are judged as before: the instruction speaks of ten. Tradeoff: such a parcel is marked; the member's word on the column (design, 5) keeps it.
- "Suite 100 555-0100" gives its seven digits as the number. Before, "100 " went with them.
- A number with "+" and a country code is judged as before.
- `found/calc` now brings `found/jurisdictions` into whatever bundles it: 78 KB minified before, 318 KB now. That follows from the marks having one holder; `dist/ai-list` and `dist/ai-scorer` are the ones that may not have held it already (not checked). Neither their notes nor tool/case-checker's name a size or digest held in a file; the folder tools/ was not searched whole for one.
- The finder takes about 2.7 microseconds a cell where it took about 2 (one rough run).

QUESTIONS FOR BOB: none.
