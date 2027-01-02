WAITS TO LAND: claude/w6-family (not on main; no pull request opened for claude/w6-after).

Branch claude/w6-after, worktree /home/user/w6-after, pushed. It holds claude/w6-family (with claude/fd-text) and origin/main as of 25 December, 16:45 UTC. The page is docs/engineering/slices/port/owed/w6-after.md.

Done
- (a) slice/content: `readInPart` on `ContentShown` and `Content` (a column of `piece`, asked anew for the current reading), `not_read` in `WordsAbsent`, the fact `reason` (`no_text` or `not_read`, owner slice/content) on `place_without_text`. slice/contradiction: `SideShown.readInPart`, `JudgedSide.inPart`, `KeyReport.unread`; a side without words is judged by nobody (`pairsToJudge` answers null, asking and proposing answer `pair_unformed`). slice/find: a held passage of which nothing was read is `untold`, never `same`.
- (b) The contracts of find and content say that `hidden: false` never means that all words show. No screen says so.
- (c) slice/find: an item is found and opened at its place, `leftOut` is passed on, things alike at one place have keys of their own. The case that told the index itself was already replaced by claude/w6-family.
- (d) slice/operations: a version judged `undetermined` is compared anew when met again, and flagged once until the source is found to serve the version judged against.
- (e) ui/document: the AI, who receives the pictures (provider and host) and the estimate stand before the act, which isn't there until all are read. Looked at against made-up answers at 1280 and 390 wide; the design's drawing has the act's button alone (ui-drawings.md says so).
- (f) Done already by w6-users-content.
- (g) Five tests, as asked: (a) in content, contradiction and find, (c), (d). An expectation in content's surviving.cases.ts changed: a scan no engine read is `there_unread`, and a blank page is `there_without_text`.

Checks: `pnpm check` of the six packages. All passed but slice/find's tests, where two cases died of "storage operation exceeded timeout" with the machine at load 13 to 17; those files then passed alone and the package passed whole. After merging main and the family, find, content, ui/document and edge/words passed again; contradiction and operations and the users of the changed items were type-checked only.

Not shown by a test: a thing whose key is null (no reader reached from find's tests gives one a key that holds a telephone number); and a version first `undetermined` and later judged `changed`, which is flagged as that (operations' tests have no OCR worker to read the missing text).

Contract changes and users: w6-after.md, "Must act". ui/find alone must act (`FoundAs`: say that something was left out; `ContentShown.readInPart`).

Notices
- To close with this pull request: `nvjy63jwf`, and what the family's landing raises on find, content, contradiction, operations and ui/document.
- Left with their own jobs, and still standing in the way by `canon notices --below`: of item 714 (docs/engineering/slices/port/owed/rulings-figures.md, step 4) `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `nd2ht9d8p`, `nnak31929`; of item 715 `n9n9mf0br`; `n3a0ys94d` (item 712); wave 9's `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`; wave 7's `nnvqx8dy3` and operations' five flaws. `n2atpcpzj` and `nr2m970fa` reword package entries only. Notices of today's items 716 to 724 were not read.

Technical decisions, each with its tradeoff
- A region of a page nobody read is refused as the page is. Such a region could be cited before; typing it still works.
- The judge's instructions gained one line on `inPart`: their digest changed, so a measurement made under the old text wouldn't count (none is known here).
- An `undetermined` version met again is compared at every look: more work, but it settles once the text is read. Several such versions in a row raise one item, of the first.
- A copy that says the same as the version judged against now writes that one's source as `unchanged`; it stayed `modified` before.
- `readInPart` is asked of intake/text for each piece shown: one more question a piece, so that a picture read later settles it.
- A name the list of AIs lacks is shown by its id, so that who receives the pictures is never unsaid.
- operations: test/workers/time.ts is gone and `intake-acquisition` left `dependsOn`; content's time.ts stays (wave 7), and slice/following's `dependsOn` with wave 8.

Questions for Bob: none.

For whoever lands it: wait until claude/w6-family has merged, merge origin/main, run `pnpm check` on what that changed, open the pull request, settle the notices above, and tell the coordinator of slice/following's line, which w6-family.md names for this unit though it isn't among this task's packages.
