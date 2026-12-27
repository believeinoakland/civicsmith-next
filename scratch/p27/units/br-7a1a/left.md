# br-7a1a: left (7a-1a and 7a-1b)
- Built, pushed, `pnpm check` of the five packages passed after the merge of main at 8d4dd883f. No pull request; body.md is ready.
- Read by nobody but the writer: every commit of claude/br-7a1a that isn't on main. Most worth reading: `languages/en-followed.ts`, the "whether" part of `languages/en-accusing.ts`, `src/accuse.ts` and `standAmong` in `src/phrases.ts`.
- `foldedTexts` in phrases.ts keeps the folded texts by the array `given()` returns (a WeakMap), so that a case doesn't fold them again for each sentence. A caller must give a new array when its texts change.
- `LOOKED_THROUGH` in case-judging is 2^30 now (was 2^33): not measured on a case of that size.
- Meets claude/br-3b (1060) in case-judging `answer-words.ts` (not touched here), and in edge/words `slice-case-judging.ts` and `programs.ts` (one line each here).
- slice/norm-answers (claude/br-3b) asks `accusingWords`; its fixtures may hold sentences that say a rule was followed: whoever merges second looks.
- Sentences not sure of: "the bidder met the requirements", "the protest followed the court's order", "as required by the charter" (passes), "plaintiff complied with section 911" (passes, as the writer's own side), "the clerk will act in accordance with the charter" (passes), "Asked whether the vote stands the mayor broke the law" (passes: no comma).
- Notices: nj1f83zzg is stated in owed/br-1b.md, to close with the merge. nggt5vc7n (`m8t6ry`, on rule-questions) stays open: it asks who is told why a case states no outcome, which nothing in this package says; whoever closes it checks that.
- try.mjs, try2.mjs: about 200 sentences tried; time.mjs: the times.
