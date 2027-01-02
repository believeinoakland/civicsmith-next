fl23-b2: built on claude/sm-23-b2 (worktree /home/user/sm-23-b2), one commit on origin/main (ebe363b2). Not pushed, no pull request.

DONE
- `AgainstOffice.criteria` is `OfficePart | "none_cited"`. A finding with criteria reads, is signed and is checked as before.
- slice/case-document: shape, `writeFinding`, `officeForm`, a new fixed word `office.criteria_none_cited`, and evidence.
- slice/case-judging: `office_finding_unsupported`. ui/published: findings.ts. tool/case-checker: specification, two lines. edge/words: a code word and a screen word.
- Owed page: docs/engineering/slices/port/owed/fl23-b2.md, with "Must act".
- Checked once, all passing: `pnpm check` of case-facts, case-document, case-judging, ui/published, tool/case-checker, edge/words (192 tasks, 77 ran, 0 failed). Biome is clean on the changed files. Dependents docket, case-checks, review-copies, publication, public-read and renditions typecheck.
- One failure on the way, mended: the edition test "nothing the document states is left out" met `none_cited` as if it were text. Its list of code fields now has `criteria`, as it has `cause`.

CONTRACT CHANGES AND USERS (`canon merged --dry-run`)
- case-facts `AgainstOffice` (type): users edge/words and case-document, both changed here. The merge raises one notice, to slice/case-checks: state `none_cited` where the answer names no leg for what the office had to do.
- case-facts `HomeDetail`, `officeTexts` (comments): asks nothing of anyone.
- case-document `FixedWordKey`: one word more, no other user.
- case-judging `DocumentCheck` (comment on `office_finding_unsupported`): asks nothing of case-checks or review-copies.

NOTICES
- Taken: nzpfy7hjd, npry4jngr, n3fd68j9k, nrny9qgf5 (nh6ewp on case-facts, case-document, case-judging, ui/published). The entry's title is unchanged, so no citation was rewritten.
- Taken: n5bvm445r (vkn739, case-facts): `HomeDetail` now says that a number written just as a figure may stand unseen.
- Asks nothing: ny0rka9bc (vkn739, case-judging): `home_detail_told` is of a number already known to be covered.
- NOT taken: n43xr942b (`checkCaseDocument`, case-judging). claude/sm-23-e already mends it, in the same files at other lines. It stands open until that branch lands, and item 440 holds this merge until then. `canon notices --below` also named many notices on packages underneath, which I did not go through.
- Left to its unit: nnp66pceb and njtd3tgv7 (slice/case-checks).

DECISIONS
1. A code, `none_cited`, not `null`: `null` means "not stated" elsewhere in this form. Tradeoff: one more code to word.
2. Printed: "this finding cites no rule or duty that the office had to meet", true also where only a benchmark is cited. Tradeoff: longer.
3. `office_finding_unsupported` also finds `none_cited` where the finding's own leg states a standard that binds an office of that same name, or a duty it owes. This goes past widening the shape; I added it so the page can't print something its own legs disprove. Tradeoff: a member who holds that such a rule had no bearing must name it as criteria or drop the leg. A rule only quoted from a document isn't found. A blind check should look at this one first.
4. A sentence citing such a finding may now rest on the printed words for no rule cited, and for cause not established. The second is new for the existing shape too: evidence given to sentence checks grows by that one fixed line; the signed text does not change.

FOR WHOEVER COMES NEXT
- claude/sm-23-b1 (slice/basis, slice/project-stances) had no code when I looked. Its "yes" with no rule legs should map to `none_cited`, and it does well to ask again where a leg is of the kind in decision 3; otherwise the case is held back later.
- ui/published has no test of its own for the new line; the compiler forces the branch.

QUESTIONS FOR BOB: none.
