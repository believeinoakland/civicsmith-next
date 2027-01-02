# NOW (27 Dec 2026, 03:45 UTC, for Port #25): read this first; what stands below is older
**Branch** claude/six-plan-replies at 8e462ccce, pushed, no pull request. It holds claude/six-plans 0cdce2f06 (with counsel-packets, filings and 935 as of 40016e4f8) and origin/main at c894f4be1 (991).
**Passed on it:** type-check; `pnpm check` of slice/plan-replies, app/plane, edge/words, slice/restore, substrate/norms (192 tasks, `.turbo/check-1798342822222.log`); Biome; package-keys.
**Nothing here uses `changeLimits`** of substrate/obligations, so its new answer asks nothing.
## Conflicts, and how they were settled: for whoever reads them
- **substrate/norms contract.ts and src/kept.ts, not trivial:** 935 against 965. Both sides were byte for byte those that claude/sm-b5-s4 joined in 9cf1e803d, so its two files are taken as they stand there. Nobody read them here; whoever reads that merge reads this. They come clean once 935 lands with the same text.
- app/plane src/compose.ts: packets start before plans; feeds, rebuilds and resting readers hold both sides (scripts, filings, packets, plans, planReplies, signingCases). CLAUDE.md: rows of both. Every line of main's compose.ts that is gone was compared: they are 935's changes alone.
- edge/words test/say.test.ts: both.
- slice/plan-replies test/workers/world.ts, my mend: `passagesRemoved: () => null` for the actions, `withholding` for filings.
## Left for the landing
1. Once 935 and slice/plans are on main: merge origin/main, look at app/plane's compose.ts again, `pnpm check` only what that changed. Filings will have changed for 935's newer head (`forgetAsItCame`, `came` that may be `null`).
2. pr.md: the three it closes (nxccyyr9q, n4y7ew6m4, n81m164bb) are open still. Many that it lands past were closed since, and new ones came: run `notices --below` and correct that list.
---
# six-plan-replies: what is left (first lander, 26 December, 22:05 UTC): WAITS TO LAND

- **Branch** claude/six-plan-replies at f84bc35e4, pushed: the reader's mend over 38eda65e2, which is 373dbfdb4 with origin/claude/six-plans at af98c9243 merged in, no conflict. Only slice/plan-replies was type-checked after that merge: it passes. No test was run after it.
- **Waits for** claude/six-plans to be on main (which waits for claude/six-filings, not on main; 940 and 949 are). No pull request is open for either.
- **Open pull requests** 935, 941, 946, 951, 956 share with this only compose.ts, pnpm-lock.yaml, edge/words/test/unmet-types.ts and, 946 alone, edge/words/src/words/refusals.ts. Of these only 946 could hold this back (its ci passed or running, and no conflict with main); look again.
- **Then the lander:** merge origin/main; read the whole diff of app/plane/src/compose.ts against main; `pnpm check packages/slice/plan-replies packages/app/plane packages/edge/words packages/slice/restore`, once; `canon package-keys --check --since origin/main` and `canon merged --dry-run` (both clean now, 16 lists, no notice raised); `canon notices --below slice/plan-replies,app/plane,edge/words,slice/restore`: compare with pr.md and read only the new ones (the 54 of now are read; none bears on this).
- **pr.md** in this folder is the description, whole. Its first sentence of "How it was checked" becomes true only with the check above. n4y7ew6m4 and n81m164bb stand on slice/plans and are closed by this one; n4tscx3jk, n2t9pdhcp and n8r7adkta by slice/plans' own.
- No flaw was found in slice/plans.
- Tests over tools/world need `registerEntityRows` and `projectMarks`, which test/workers/world.ts has.
- **373dbfdb4 was read by another session (26 December):** all 11 findings of check/findings.md are met. One fault in it: with line breaks, `why` and an expunging's reason had let in every control character; mended in f84bc35e4, with one line of test. `pnpm check packages/slice/plan-replies` passed on f84bc35e4, so over the merge of six-plans too.
