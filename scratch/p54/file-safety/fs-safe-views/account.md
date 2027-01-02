fs-safe-views: intake/safe-views is built, and intake/file-safety draws no view any more. Committed on claude/fs-safe-views (worktree /home/user/fs-safe-views), with origin/main merged at #766. Not pushed and no pull request, since the task doesn't ask for either.

DONE
- /home/user/fs-safe-views/packages/intake/safe-views: contract from its paper, word for word and bound; src/view.ts, src/kinds.ts and the views' cases moved with git mv; its own store, derived files, consumers `file-view` and `view-clear`, and forgetter.
- file-safety: `fileToView`, `viewedFiles`, `viewMade` (src/viewing.ts); `file-copy` makes the copies; `file-clear` clears copies alone; the `view` table and the found/images dependency are gone; contract as "The state between the two landings" gives it.
- app/plane, edge/words and ui/intake take the moved items from the new package. The papers' folder lost intake-safe-views.ts; fs-contracts.md and splits/file-safety.md say it is built.
- The unit's page is docs/engineering/slices/port/owed/fs-safe-views.md. `canon merged --dry-run`: "The merge would raise no contract notice."

SIZES: safe-views 23,136 bytes; file-safety 91,074 bytes, OVER 90,000. Nothing more goes into it before claude/fs-file-tools.

RUN: `pnpm typecheck` whole passed, before origin/main was merged in. `pnpm check` of the five packages, after the merge: edge/words failed once (its shared list needed `words_malformed: []`), was mended, and then all 170 tasks passed. Biome is clean on the five.

CONTRACT CHANGES AND USERS
- file-safety: 20 items moved out (users app/plane, edge/words, ui/intake, all changed here; ui/settings uses none). Five new, for safe-views alone. Comments changed on FILE_SAFETY_PACKAGE, FileSafetyStart, startFileSafety, readForUse, forgetDocument, WordsMalformed. No test world was opened.
- WordsMalformed is the one change not in the paper: a reason that begins with a web address is refused by releaseHold and takeBackRelease.
- app/plane FileAskedOf: its comment alone.

NOTICES to close once the pull request has a number (`canon notices-done <ids> --by <number>`): n15ayfpy1 (built, asserted in holds.cases.ts) and nnsm5g149 (jz11mv reworded, asks no more). nn2np0016 is no longer listed as open, and asked nothing. n3dq9nmbv stays open for claude/fs-file-tools.

TECHNICAL DECISIONS, each with its tradeoff
1. A row that met other bytes has the state `doubted`, with the instant in `doubted_from`, written before judgeBytes is asked, so a run cut short asks with the same one. Tradeoff: one state and one column more.
2. While judgeBytes says `under_way`, it is asked again each minute. Tradeoff: up to about 15 small asks for a large file.
3. A view that ends while its file is held as altered isn't kept. Tradeoff: one drawing may be lost.
4. A file found to be of another kind as its view is made counts as other bytes, and is judged. Before, an altered file over 50 MB would have been "too large" for good. Tradeoff: one judging more.
5. A derived file put while the same one was being removed is now found missing whichever answers first (`loose_from` 0, `isPut`). It is mended in file safety's copies too, with no change of a table's shape. Tradeoff: a needless redrawing where the bytes had in fact stayed. No test shows the order in which the removal answers first; the other order has a case in views.cases.ts. The copies' mend has no test of its own.
6. A view of a document the record holds no more is dropped as its making is taken up. Tradeoff: it must be asked for again.
7. edge/words has one vocabulary `safe-views` where file safety had two. The English is unchanged.
8. The cases begin with tools/world, but start capture and file safety themselves: tools/world's list of forgetters is fixed and doesn't have the new package. Tradeoff: about 100 lines of world of its own, and small makers of files written in both.

TESTS
- Replaced: "a file found to be other bytes as it is drawn goes out of use" rested on the scanner's word alone. The walk of a view's states now covers it: small and large files, captured, storage failing, held, sound again, counted once.
- The task said "no more" than one new case. Beside the walk stands one for bytes removed while a view was being made, which the contract's table has and nothing showed. The two other added cases carry what stood in file safety's copies.cases.ts and bytes.cases.ts, and one of them also shows that a view whose document is expunged while it is drawn isn't kept.
- No case for fileToView in file safety: the moved cases show document_unknown for a member who may not see the document.
- file-safety's expunge and purge cases now prove it by a copy.

FOR WHOEVER GOES ON
- Two comments of others still name file safety for the views: intake/inbox's three lines, and registerDocumentForgetter of intake/withholding. Both are on the unit's page.
- claude/fs-file-tools: where its paper of file-safety differs from main (WordsMalformed), main holds.

QUESTIONS FOR BOB: none.
