# Left: w4-capture-users-watch (25 December 2026, 06:45 UTC)

**Waits for:** pull request 554 (claude/p16-subjects-order): it changes code in `packages/edge/words` (src/words/remedies.ts, src/words/screens.ts), as this unit does (codes/intake-capture.ts, codes/slice-operations.ts, items.ts). It was green, clean and without auto-merge. No other pull request held the unit; claude/w4-capture-starts is in main (546).

**Done.** origin/main (e5e45535c) is merged in and pushed: d4dedb677. Conflicts were only in slice/following (package.json, test/workers/support.ts and tsconfig.json, turbo.json) and pnpm-lock.yaml: both starters, `world-capture` and `world-norms`, are kept. After it, `pnpm typecheck` of everything: 158 tasks, 0 failed. Key lists current. `canon merged --dry-run` raises no contract notice.

**To do, once 554 is in main**
1. `git fetch`, look once more at the open pull requests, merge origin/main. No overlap of files with 554.
2. `pnpm check` of what both sides changed, not yet run since the merge (left so that it runs once): slice/following, app/plane, edge/words, slice/import, slice/registers. Also `canon package-keys --check --since origin/main` and `canon merged --dry-run`.
3. `canon notices --below app/plane,dist/bundler,edge/words,intake/capture,intake/gathering,intake/sources,slice/following,slice/operations,slice/import,slice/registers`; compare with notices-now.txt here, and read only new ids.
4. Open the pull request (title in the task), unsubscribe from its notices, then `canon notices-done <ids> --by <number>` for those it closes, if any.

**Notices, all read on the packages the branch changes (read.txt). None waits for this unit; no known fault of its own.**
- For the description, as asking nothing of what the branch touches:
  - item 556, a team's copy of two kinds (wave 5): n3np5ve7y nb9q994hh n2ajsad55 npkpqvx27 npf3wx2xw nbaka9n47 nwjcac1yq nsrappgfp n4hm1vaqs nrpr2h3xh nttfhpd3y nth26ce81
  - item 558 (b), how near an archive's copy must be: n59vp8q4c n37hemscx n881bme8q n5vv9hhyn nv2rxb2e6 (the unit doesn't touch how a link's version is known)
  - item 606, a document destroyed alone: nwyam7e8z nz2svs4qt
  - capture's family by its contracts, met by its new code: nee07ts06 n9n5sk9q0 njh20b4hs n08atcwr5 n16sk35x1 n25pk42h3 nbdg78tnw newcerc1j nn8bgz41h ntrkq2gwa nvqj8gnc4 nvrs040ge n262pyq6z
  - sources' family (item 618, wave 5): n26n7j3pj n3zybwmx0 nr7txvtgv
  - item 596, streets in the lists of what agendas name: nxgkhyfaz nfzqbqfc9 nnzb0y2g2
  - slice/following's flaws, wave 8: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
  - slice/registers' flaws, wave 9 (only its tests' world changes here): n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y
  - packages it only uses: the rest of notices-now.txt.
- The earlier account would close n3np5ve7y, nb9q994hh, n59vp8q4c, n2ajsad55, npkpqvx27 "with a glance". The task's later word gives the 556 ones to item 556's own job, so they stay open and are named as passed.

**For the description:** `armCapture` in intake/sources src/paid.ts was looked at after the merge: it stands after the committed transaction and before the answer. No test fails if it is lost.
The rest of the account is in account.md here and in the unit's page.

**Later (landing worker):** all of "To do" is done; pull request 569 is open, neither merged nor on auto-merge. Known faults none; it closes no notice.
