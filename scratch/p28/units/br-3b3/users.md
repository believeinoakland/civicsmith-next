# Users of 3b-3, at 77140dbe5 (27 December 2026)
Nothing had to be mended: no test went, no promise went, no src changed.
- Typecheck: all packages above slice/determinations, norm-answers, breach-effects and tools/world-determinations, in one run (216 tasks).
- Who depends, by package.json at any depth (dep.mjs here lists it): beside those run by others, slice/action-dates, litigation-holds, filing-templates, case-signing, app/plane, edge/words, ui/case, ui/home, dist/bundler, and the other ui packages through edge/words alone. slice/plans, plan-replies and assistant have no code or tests on this branch. slice/case-checks, case-preparation, case-judging, project-journal, projects and reevaluation don't depend on them (they stand beneath); checked all the same, by the cache.
- First run, 14 packages at once: only storage timeouts, in action-dates (5 cases), litigation-holds (3) and app/plane (1). Each package alone then passed whole (r-check1.txt, r-check2.txt, r-check3.txt).
- Not walked: e2e/journeys, which depends on app/plane (a walk, only when asked).
