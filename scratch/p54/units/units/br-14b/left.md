# Left of 12b (item 1269), 13 (item 1278) and 14b (item 1282): they land together from claude/br-14b
**Head on GitHub: f2e5019fd. No pull request is open yet. No program runs.** (30 December, 09:20 UTC; the lander stopped here, Port #37 goes on.)

## In it
All of claude/br-joint-36 (7e041101a, pull request 1313) and of claude/br-joint-37 up to a594e4cf6 (1314). Both are on main now (58849fa3e). Of main it lacks only 17505f158 (ui/shell test/chromium.ts) and merge commits.
Whole typecheck, biome (508 files) and package-keys (43 lists) passed at c4289b200; after it only four test files changed.

## The runs, lowest first
Passed whole (`pnpm check`), each kept in the shared record under its hash:
| Package | On commit |
|---|---|
| slice/case-facts, slice/case-words, slice/case-document, slice/case-judging | c4289b200 |
| tool/case-checker | bea1d5b6a |
| slice/case-drafts, slice/review-copies, slice/case-check-forms | 779caba04 |
| slice/case-checks | f2e5019fd |

NOT yet, in this order, each one's files by `pnpm -w once` directly before its one `pnpm check`:
1. slice/case-preparation (its file agreeing passed by `once` at f2e5019fd; the check ran nothing, see below)
2. slice/success-records: act-told, whole
3. slice/case-signing
4. edge/words
5. ui/case: agreeing, agreeing-moved, ceremony, against, timeline-out, confirming, duty-ended, record-not-shown, marking, docket, review
6. ui/published: duty-ended, two-kinds, left-out, published
All else that changed (app/plane test/names, for one) goes by ci.

**Main isn't to be taken in before this list is through** (the coordinator's word). But since 1313 and 1314 merged, the gate stops each check before anything runs: "main has changed what these rest on ... Take main in first ... To test what stands here all the same: --behind-main" (09:17:53, slice/case-preparation; no test ran). Whoever goes on has to settle that first; the lander used neither way. A trial merge of main (git merge-tree, nothing written) changes one file alone, ui/shell test/chromium.ts, so in it no package of this list has other code.

## What failed, with its cause (mended everywhere it was found)
1. tool/case-checker program: its list of the pure packages lacked slice/case-words. bea1d5b6a.
2. slice/case-drafts states: an assistant's proposal in an older case was stated as an opinion, by the helper's default. 779caba04.
3. slice/case-checks cut-rules: a made-up `Making`, cast past its type, had no `events`. f2e5019fd.
4. slice/case-preparation check: the gate, as above; no test ran.

## Avoidable runs: 3 so far
The three failed files (1 to 3), each run once more after its mend. No whole suite ran twice. The refused check of 4 counts for none.

## Mended before any run, by reading (2bacc5c15)
"content", a word Civicsmith avoids, twice in edge/words; slice/case-words in edge/words' package.json and its test's lists, and in app/plane test/names; exploring and suggested_version, what the case says of a suggestion set aside (`case-checks.aside`) and of an event left out (`case-checks.event`) as codes with words, ui/case and its tests with them.

## Read by nobody but the lander
2bacc5c15, bea1d5b6a, 779caba04, f2e5019fd; and the merge 41de990a2, settled by hand in edge/words src/words/screens.ts and ui/case src/ceremony-left-out.ts (the merge c4289b200 was clean).

## Then
Main in, for ci, with no run here after it; the pull request by the description below, ready, no auto-merge, unsubscribed, with the count of avoidable runs in it; don't merge it.

## At landing
- body.md is the one description, ids-final.txt the one line of 47 ids. n0p9zqa7s (`cg6zej`, slice/case-check-forms), taken out by 13, is in again: `suggestion_aside` tells the owner which set-aside suggestions the case names. Still out: nme2dn68p (`1xppq4`).
- ng6dx70pb and nj37jcfw6 (ui/case, item 1261) aren't of these units.
- The hold "a project with several active owners can publish nothing" ends with it.

## Left, not small
- Flaw nypft64td (`CarriedInCase`, slice/case-checks): br-13/left.md tells why.

## Doubtful, left as it is
- Before the prepared cases are read, a second owner sees the preparer's page for a moment.
- The preparer's page doesn't show a new agreement by itself: it is read anew after an act, "Check again" or opening it.
- Two contradictions with a record not shown on one finding: where the reader can't see the other sides, the team's words on both stand beside each.
- The pages were drawn by the writer before these mends, with plain buttons and fields; not drawn again, and the real interface wasn't run.
- Those of 12b and 13: br-13/left.md.

## Next
Part C of 13 (a law's open words, design-13 §3), by a fresh worker, after this lands or by itself.
