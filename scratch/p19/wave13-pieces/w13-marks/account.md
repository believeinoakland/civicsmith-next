Account of w13-marks, second part: worktree /home/user/w13-marks, branch claude/w13-marks, commit 3ee115c96 on top of 2f34e2f86 (main at 8f7efb324 is in it; nothing newer was on main). NOT pushed. Pull request 798 stays the one, open and held.
What the first part did (tiesMark, standingMark, originsMark) stands in 798's description and is unchanged but where said here.

Done
- substrate/organisations, new `linesAboveMark(organisations, body) => string` (src/above.ts): a mark of the lines that put one body under another (`part_of`, `acts_for`). It is a digest of the body's id, each such line from it with whether it was withdrawn, and the id of every line from it since expunged. Worked out at once, no table, no migration. All it reads is only ever added to, so it never comes back to an earlier mark. Its contract is 96208 bytes on disk, under the 100,000; no other item of it changed.
- slice/question-reading: `QuestionReadingStart.organisations`; `movesOf` (src/origins.ts) adds the mark of every body that issued a law beneath the legs and every body above one. `originsMark`'s comment, and that of `QuestionReadingStart`, say so. The known fault is closed.
- The handle is given by app/plane, tools/world-questions (`QuestionFamilyGiven.organisations`; package.json, tsconfig, lockfile), and so by every world that starts by it: tools/world, tools/world-docket, slice/review-copies, import, steps, case-drafts, contradiction; and by the tests' worlds of slice/question-reading and slice/citing. One line each.
- The page docs/engineering/slices/port/owed/w13-marks.md: the fault's line is gone, the table and "Must act" have the new item.

A failure met, not of this change: 798's `ci` (run 51863902155) failed on slice/question-reading, "a count is marked in a published case by a withheld source's paper beneath it ...". It came in with main, by all signs with 796 (ds-1): the documents behind a frozen table of uses are told now, and the case's rule stood in a withheld source's paper, so the leg is rightly marked and lowered. (Reasoned from the code and contract; the case was not run on main by itself. main's own `ci` passed after 796; I didn't look into whether it ran this case.) Mended in the case alone: the rule stands in a paper nobody gave, the act is a testimony's word, so its papers still can't all be told. The assertion is unchanged.

Checks
- One new case, substrate/organisations above.cases.ts: a line recorded and withdrawn between two looks moves the mark; its expunging does again; a line of another kind, or one leading to the body, doesn't. The one case of `originsMark` (conditions.cases.ts) got the same line over a law.
- `pnpm check` of substrate/organisations and slice/question-reading: passed. Typecheck of app/plane, slice/citing, tools/world, tools/world-docket and the five worlds: passed; their tests are left to `ci`. biome passed on what changed. The key lists are what the canon says. No new code, so edge/words wasn't run.

Contract changes and who must act: `linesAboveMark` new -> none. `QuestionReadingStart` has one field more -> none: each giver is in step here. `canon merged --dry-run`: no notice would be raised.
Notices: none taken; none are open on the two packages.

Decisions, each with its tradeoff
1. Lines of the two kinds alone, fixed in organisations, not kinds given by the caller. Tradeoff: another kind that puts a body under another must be added there as well as in `ABOVE` of origins.ts.
2. What is kept of an expunged line doesn't say its kind, on purpose (d5kpaf), so expunging ANY line that led from the body moves the mark. Tradeoff: such a case is void, or its check run again, once without need. Keeping the kind would say more of a removed line.
3. `originsMark` moves with a line though the legs share what they did, as with an issuer. Same tradeoff as (5) of the description.
4. The mark takes no caller and applies no sight, as the others; no caller is ever given one. Whoever held a mark with the body's id could find by trial whether the body has any line, and the contract says so. A secret would hide that, but would change every mark in a copy put back.
5. In a copy put back the mark is the same, but where the copy left out what is kept of expunged lines (`line_removed`, administrators only). Reasoned from the tables' classes, not tested.

Questions for Bob: none.

For whoever checks: commit 3ee115c96 alone, with the marks it touches.
For whoever lands: push the branch; in 798's description (pr.md here) take out "A known fault, open", add `linesAboveMark` and `QuestionReadingStart` with the lines above, decisions 1 to 5, the mended case, and the new packages touched; (5) and "Left open" there name an issuer or a calculation, now also a line.
