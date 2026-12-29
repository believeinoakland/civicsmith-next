**May Port B begin `slice/plans` and `slice/plan-replies` now?**

*Where it stands.* Your prompt of 29 December told Port B to stop after its list, and said that `slice/plans`, `slice/plan-replies` and unit C of `slice/counsel-packets` wait for your word. All of that list is on main, except pull request 1153, which is being finished.

- Everything that `slice/plans` rests on is on main now (3b-3, 3b-4, 8a and 8b).
- `slice/plan-replies` comes after it, and brings the assistant's part in plans.
- Unit C waits for 9b, which is Port #30's, and can't begin yet whatever you answer.

*What it is.* Plans are written in part, on branches that have drifted from main: a trial merge conflicts in about 90 files, so the first step is to bring them up to date. Then the missing part is written, and all of it is read by two others before it merges.

*Options*

1. **Begin both, plans first.** Port B then has work while Port #30 goes on with the main chain. *Cost:* both sessions add to `edge/words` and `app/plane`, so whoever lands second takes main in, as now.
2. **Wait until Port #30's chain is done.** Nothing meets anything. *Cost:* the branches drift further, and Port B has nothing on your list to do.

*Recommendation:* option 1.

*Meanwhile* nothing of either is begun.
