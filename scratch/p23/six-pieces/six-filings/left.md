# six-filings: waits to land (26 December 2026, 19:00 UTC)
Worktree /home/user/six-filings, branch claude/six-filings, clean and pushed at fb3be57e3. No pull request opened. Two units are in it:
- slice/filings written whole (account.md, beside this; page docs/engineering/slices/port/owed/six-filings.md);
- fl23-d on top, 01a7dc317, 6c0588921, fb3be57e3: `act` filled from a document's passage, which goes with that document (xr88q9, ej45e4, 0c0fxw; items 899
  and 905). Page docs/engineering/slices/port/owed/fl23-d.md; account and blind check in p19/small-p23-d/fl23-d (account.md there is of the first
  two commits alone; check/findings.md has V1 to V9 and A1 to A3, which fb3be57e3 answers).
pr-body.md, beside this, is the description of both, ready but for what is marked FILL.
## What it waits for
1. claude/w14-action-dates: not on main, no pull request. Its three commits after the merge here (c2a5f15e8, 9965fe766, 1e21eb581) and f2c1e07f2 aren't in this branch.
2. THE KNOWN FAULT (V2): the document that holds the bytes sent keeps the passage. Flaw notices nesz30c95 (intake/withholding `giveWayToCopy`) and
   n4fh9ga3g (slice/action `EntryShown`). Until both are mended, and `filings-expunged` calls the new item for each document sent, xr88q9 and
   ej45e4 fail for that document, and nothing merges with a fault open (481, 525).
3. fb3be57e3 (contract, two tables, a new read) was read by no second checker.
4. Open pull requests that change the same packages: 919 (claude/sm-23-a: app/plane, edge/words) and 913 (claude/sm-b2-c2: edge/words;
   auto-merge on). Look again. 906, 888, 904 and 895 are merged.
5. claude/six-escalation changes app/plane, edge/words and slice/restore's test too: whichever is second merges the first.
## Left, in order
1. With w14-action-dates on main, merge origin/main in once. NOT done now. V6 needs it (906, `wholeExpunging` of kernel/record): before it, a
   document purged before the consumer's first run leaves its passage in the tables, shown to nobody. Trials today:
   - with main, 11 conflicts: app/plane src/compose.ts and src/own.ts; slice/network CLAUDE.md, contract.ts, src/feeds.ts, src/tables.ts,
     test/workers/seal.cases.ts; slice/projects test/workers/world.ts; slice/success-records src/for-cases.ts; tools/world-drafts src/drafts.ts;
     tools/world-stances src/reevaluating.ts. Most are w14-action-dates' own to settle.
   - with w14-action-dates, 5, all in found/jurisdictions (contract.ts, src/languages/en.ts, src/lists.ts, src/phone-runs.ts,
     test/localities.test.ts): it has that package "as main has it", so take its side, then main's.
   - compose.ts: neither stub of case-checks belongs, since dates.ts fills `registerOutwardActs`. `SlotMoved` of case-checks (895) wants
     `expunged` from slice/action-dates and slice/success-records: type-check app/plane after the merge.
   - slice/projects' world gives slice/network `actions` and `dates`.
2. app/plane's notices, on a package this branch changes, all read: n05sr445d, neghax7v9, nyadcsz8p (give `normsExpungedUnderHold`,
   `judgmentsExpungedUnderHold` and `contractsExpungedUnderHold` to slice/litigation-holds, in src/holds.ts: small, once main is in) and nskt0cra0
   (register the expunging consumers of entities, people and money in compose.ts, and ties' feed; look whether main has done it by then).
   edge/words nh596912c ("Corrects", "Follows"): 913 has the norms' side; look whether it closes it.
3. `pnpm check` only the folders both sides changed or that you change. Passed before the merge at fb3be57e3: slice/filings, app/plane, edge/words.
4. NOT TESTED in fl23-d: a machine-read or hidden passage leaves the blank open; the feed under a hold for this path; `compareCopy` answering
   `withheld`; `exhibitsFor` of a purged piece; a purge right after the expunging, with 906 (it passed once in a throwaway merge; no case is kept).
5. `canon package-keys --check --since origin/main`; `canon merged --dry-run` (today: nothing unstated of slice/filings; `slice/case-checks: who must
   act is not stated` and the notices on slice/escalation, slice/action-dates and slice/litigation-holds come of the branches beneath);
   `canon notices --below slice/filings,app/plane,edge/words` and what else is changed (today 79 open; pr-body.md has the packages).
6. Open the pull request with pr-body.md and its FILLs, unsubscribe from it, and stop: the workflow merges.
## For other branches
- The tests' worlds of claude/six-counsel-packets and claude/six-plans give slice/filings `scheduler: own.scheduler`; six-plans' tests that call
  `prepareText` state `given: null`.
- contract.ts of slice/filings is 97,349 bytes: little room is left.
## For Bob
Nothing to raise. qnje2dew5 (899) and q8f71a654 (905) are answered. His to overturn, and in the description: three words in a row make a member's own
account a change of the passage.
