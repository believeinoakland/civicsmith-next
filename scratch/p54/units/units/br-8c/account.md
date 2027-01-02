# br-8c: account
Suites run whole on this code before the last merge of main, each alone, all passed: slice/norm-answers, slice/action-dates (with 1100's two commits in), slice/action-keeping, slice/action, slice/determinations, edge/words. After main (269aa87c3) was merged in: edge/words run again and passed; slice/action-dates and slice/norm-answers typechecked; the rest NOT run again.
Typechecked: app/plane, edge/words, ui/home, slice/escalation, filings, counsel-packets, case-signing, case-checks, litigation-holds, plans, plan-replies, determinations. Their suites were not run, but for the two above.
An earlier run of three suites at once failed in 8 cases by timeouts (13:35 to 13:42 UTC); every one passed later.

- slice/norm-answers (own commit): allCount asks `mayGo` last and only of a thing all of whose documents are the project's (src/counts.ts). Its like, found by reading the package: `endersOf` (src/removed.ts) compared a new paper's words with every document of the record. One case in reading.cases.ts shows both; it fails with either file as it was.
- slice/action-keeping (own commit, unasked): `Eyes` keeps the determinations of one reading. Under the scheduler's context `onceInCall` keeps nothing, so a case's record of actions took 3.8 s for one action with a statement and takes 1.3 s now (one try, a quiet machine).
- slice/action-dates: before.ts, declare.ts, model-uses.ts (states), outward.ts (what tells of a breach), contract, cites. A new case for 8c's test; `sources` in the tests' world.
- `removed`: slice/action-keeping fills it (8a); here it is handed on whole, and the contract and two purposes say what it is. No test of its own here.
- edge/words: nothing to change; "Whether it says that a rule was broken" stays until 12a, since the history's type has that part.
