# br-8c: left (27 December 2026)
Code, tests and docs are pushed on claude/br-8c (origin/main as of 269aa87c3 merged in, claude/br-8a as of 0b7500fe8 beneath). No pull request: 3b-3 and 8a land first.
1. The blind reader read db74bf613, cc2813ae6, 4b57041cf and the merges, found three faults and mended them (findings.md). The reader's own commit is read by nobody: see below. 82645997e and e16e4aece are another session's to read.
2. When 8a is on main: merge origin/main, `pnpm check packages/slice/action-dates packages/slice/norm-answers packages/slice/action-keeping`, one or two suites at once: three together starved each other (Durable Object timeouts, one kill for memory).
3. **From claude/sm-b8-runs (pull request 1100) I took** 82645997e and e16e4aece whole, by cherry-pick, after taking my own version of the same out again (commit "whose a run's proposal is comes from claude/sm-b8-runs"). By a trial merge slice/action-dates merges with that branch without conflict. Merging main (269aa87c3) I mended a conflict in packages/edge/words/test/read.ts: `not_an_office` stands in norm-answers and obligations alone now; its tests passed after. slice/filings is theirs.
4. Another worker's file, test/workers/lasting.cases.ts of slice/norm-answers, is untouched.
5. Settled by the reader: such a limit is refused now (`72kdx3`, `normAnswersResting`), so the state doesn't arise.
6. On a loaded machine "a prepared case that an action rests on" (action-dates, readers) can pass the runtime's 30 seconds; its acts are stored one by one now.

## Notices to close when this is on main (by hand)
slice/action-dates:
- contract nv6r4x9fw.
- n1ghvrgcg, n1wnpnnkz, n9ab94bzq, n0xr0kkac, n56vm5mz8, ncmhzn4eq, neb5gtv45, nky7ksvj7, nmgfvafnn, np2d1y759, ntm5tzmys, nvb5m7gw5, nx416f1zc, nyp4sbr5d, n0d0sks0m, n9ke0p6b2, ngkqg8xff, nq0z19mgh, ntxt13qg5, nxtm63xmy, nzkhee6vz, n4zxb8ags, nr2daz4ce, nbxh1r00x.
  What each asked: titles of 4vgeqc, e2accy, kcwkwe brought up; cites of c1m51v and mdja54 out; the rest read and nothing in the package says otherwise.
- NOT n9j6hn2zq: pull request 1100 closes it.
slice/norm-answers:
- flaw n06b9qf4c.
- NOT n4qt4bmk6 (7tkt9r: a case may count how often a policy was followed): it changes nothing there, its title in the cites may be brought up by whoever opens those files; I left it, since lasting.cases.ts's worker is in the package.

## The reader's commit (another must still read it)
023ecbdf5 What the blind reading of 8c found: a breach told outlives a purge, a copy of what was left ends no hold, and a paper laid here is limited nowhere else
Beneath it, run on this code: slice/norm-answers whole (59 passed); slice/action-dates whole (one case ran into the runtime's 30 seconds with three jobs on the machine, and passed when its file ran alone); app/plane program.test.ts and typecheck. origin/main merged in after; it touched slice/filings alone, not run again here. Not run: suites of slice/action, action-keeping, determinations (no code of theirs changed).
