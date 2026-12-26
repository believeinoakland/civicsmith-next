# w13-case-preparation: waits for claude/w13-case-checks to be on main
Pushed at e2f289213. origin/main is merged in to 319ee9eb5 (876), claude/w13-case-checks to 6bc6539d3. No pull request yet.
Done after the merge: whole typecheck passes; pnpm check of slice/network and slice/restore passes; key lists current; the merge would raise no contract notice. slice/restore's test failed on main since 873, mended here (one line, whole.cases.ts).
claude/w13-case-checks was at 469128f9c, "the first half" of its mends, with its second fixer writing: not merged, since half of it.
Left:
1. Once it is whole and on main: merge origin/main in. Expect one conflict, app/plane/src/compose.ts at registerOutwardActs: keep this branch's comment (determinations slot stays empty); take case-checks' new form of the outward-acts stand-in (its unmoved/unseen helpers), and leave out its registerDeterminations.
2. pnpm check of what both changed: slice/case-preparation, app/plane, edge/words, slice/review-copies, tools/world-drafts. app/plane, edge/words, review-copies and world-drafts were NOT run after the merge of main (only type-checked), to run them once.
3. canon package-keys --check --since origin/main; canon merged --dry-run; canon notices --below (list of 16:00: below.txt). n7n0bjs54 and ng67xycf6 are met by slice/case-checks, by its page; nothing here to do.
4. Look at the open pull requests' files again (mine.txt has this branch's); 883 and 886 were open at 16:10.
5. Open the pull request with description.md (fill the two passages in brackets), unsubscribe from its notices.
   883 (claude/sm-22-g2) changes tools/world/src/substrate-policies.ts, which this branch changes too: it holds this unit back until merged.

Landing: pull request 903 is open from 98753420d, main to 898 merged in. The workflow merges it. Nothing else is left but closing its notices.
