Unit bl-match-withdrawn. Branch claude/bl-match-withdrawn, worktree /home/user/bl-match-withdrawn, one commit on main at 4e0d98116 (#737). Not pushed, no pull request. It rests on no unmerged branch, and merges into origin/main at ac38638f4 without a conflict (tried with git merge-tree, not merged).

DONE
- intake/review: the act `withdrawMatch` (`withdraw_match`): authored, a member's own session, holding contribute, rung reasoned. It withdraws the edge as the caller's own act. Sight and reason are judged by the same code as `corroborateCopy` (`pairOf`, `reasonKept` in src/matches.ts). New code `not_matched`. How either document stands refuses nothing.
- intake/review: the look `matchesRecorded` (`matches_recorded`), a member's session, by pages. Each recording of a match, on either side of the document: both documents, by, at, reason, and `withdrawn` (by, at, reason) or null. Standing ones first, the latest first. One with a document the caller can't see is left out.
- Table `match_act`. No read of the record tells who did what: `Revision` names no edge, `readFile` reads the live version alone, and the edge drops its words when the match is recorded again. The edge alone says whether a match stands, the table alone who, when and why (src/state.ts, table 7). Its reasons are cut by the function that cuts the edge's (`cutMatchActs`), its rows go when either document is expunged, are exported and purged as the package's other reasons are.
- ui/document: the matches listed where one is recorded; on a document that can't be matched from here, under "What it was matched with", and nothing where there are none. The act stands beside each that counts; those taken back stand below with by whom, when and why. Looked at in Chrome at 1280 and 390 px, with made-up answers, by a script since removed; pictures desktop.png, phone.png and posted.png in the scratchpad folder.
- edge/words: the act, the refusal, four sentences of the screen. ui-drawings.md has its line; bob-25-dec-late.md has its one line, which names the branch: put the pull request's number there.
- Tests: two cases in said.cases.ts, one in document.test.ts. `pnpm check` of the three packages: 163 tasks, 0 failed. biome clean. Key lists are as the canon says. After it only a line of the owed page changed.

CONTRACT CHANGES (intake/review)
- New: `withdrawMatch`, `NotMatched`, `MatchRecorded`, `matchesRecorded`. Users: ui/document, edge/words, both in step here.
- Comments alone: `corroborateCopy`, `corroborationOf`, `cutReviewed`, `forgetReviewed`. Users: intake/withholding, nothing to do. Must act: none; `canon merged --dry-run` says that no contract notice would be raised.
- `corroborateCopy` now says that a match that stands already stays as recorded and nothing is added. The code always did so while the comment promised to record the act: a flaw in the words, mended here.
- Not changed: `REVIEW_PACKAGE`'s comment lists what is exported and doesn't name the matches, since claude/tc-names-words rewrites those lines; `matchesRecorded` says that they go along in either kind of copy. Whoever lands second may add "who recorded and withdrew a match".

NOTICES
- Met: nertrs32t, nnkdsm40d. Close with `canon notices-done nertrs32t,nnkdsm40d --by <number>`.
- Left, other jobs': n7n3ysmtm and ncryymspt (claude/tc-names-words); nd2ht9d8p, nnak31929 and nwyqa6qhe on ui/document.
- Open on ui/document and not named in the task: n4sm33qp9 (show `useLimit` beside a translation and a picture), raised at 18:30 by the merge of 737. w7-content.md gives it to the job after that landing, claude/w7-content-after. Not touched here.

TECHNICAL DECISIONS
1. `match_act` is a mutable table to which the code only adds, as `verdict` is: with the hold's answer for the posted copy alone, the store removes no append-only row filed under the document in hand. Tradeoff: the store doesn't enforce that rows are only added, and what goes with an expunged posted copy, or is cut, leaves no tombstone in this table.
2. The look answers each recording and not each pair, so one withdrawn and recorded again is two items. Tradeoff: a longer list, and no history lost.
3. It reads every act on the document, then applies sight and cuts the page. Tradeoff: more read for a copy matched very often; `repeatsOf` does the same.
4. `not_matched` tells no facts: the caller gave both documents, and nothing else is known. Its words send the member to the list of matches.
5. In ui/document, a document by its name or by its link alone is now one helper (`documentAmong` in parts.ts), which tied.ts uses too.

FOR WHOEVER LANDS IT
- packages/intake/review/CLAUDE.md: the list of the contract's items is one long line. If claude/tc-names-words adds to it, that line conflicts; keep both.

QUESTIONS FOR BOB: none. Item 754 settles who may withdraw and what is kept.
