# w7-operations-after: waits its turn to land (25 December, 18:54 UTC)

Waits for: pull request 739 (claude/fg-interpretation, open, its ci running, auto-merge off). It changes a FILE this branch changes: packages/edge/words/src/words/refusals.ts. No other open pull request does (727, 741 and 746 are on main and merged in here).

State: claude/w7-operations-after at 035dd1994, pushed, clean. No pull request opened yet.
Done: main merged in up to 746, no conflict; `pnpm check packages/edge/words` passed after it (the other two packages weren't changed by main, so were not rerun); key lists match; `canon merged --dry-run` raises no notice; the unit's page now says where the pause on one act's page comes from.
Notices: those on the packages the branch changes, and those that slice/sweeps and ui/intake bring up, were read; of the rest (brought up by edge/words) the title and, for a flaw, its opening. None bears on what the branch changes. The two on slice/sweeps (nsaxvydfe, nsxbrsmdh) ask nothing of the code: close them by this pull request. The older ones in account.md are closed already.

What is left, once 739 is on main:
1. Merge origin/main in. If main changed edge/words, `pnpm check packages/edge/words` (and slice/sweeps or ui/intake only if main changed them). `canon package-keys --check --since origin/main`.
2. `canon notices --below packages/slice/sweeps,packages/ui/intake,packages/edge/words`, compared with below.new in this folder; read only the new ones, and bring the list in body.md up to date.
3. Look once at the open pull requests for one that changes the same files (mine.txt).
4. Push; open the pull request by REST with body.md, titled "slice/sweeps answers one sweep and a project's slate, and ui/intake opens an act by its id"; unsubscribe from its notices. Neither merge nor turn on auto-merge.
