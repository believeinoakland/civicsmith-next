# act-named, part A: points 1 to 3 (29 December 2026)

- Taken in: origin/main with 1244 and 1242, before the first runs that count.
- Passed by `pnpm check`, on the code as pushed: substrate/time, slice/determinations, slice/import-keeping, slice/action-keeping, slice/filings, slice/action, slice/success-records, app/plane, edge/words.
- Failed first, and mended: edge/words (two new types without words), slice/success-records (one assertion with the old words). One run of edge/words' bound.test.ts was killed for lack of memory, and run again by the check.
- Not run here, for ci: found/rule-questions and found/jurisdictions (not changed since they passed), slice/action-dates, slice/counsel-packets, slice/plans, and all else above the changed contracts.
- Not tested by anything: `casesAccepted` of app/plane (src/prepared.ts), read and type-checked alone. No imported case can settle an act before B, so nothing real comes through it; B's unit should prove it from an imported file to a letter. `another_teams_case` is proved in a letter's file, not on an action's page.
- Read by nobody but the writer: every commit of this branch since main.
