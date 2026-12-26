# six-filings: waits to land (26 December 2026, 18:15 UTC)
Worktree /home/user/six-filings, branch claude/six-filings, pushed at e97e6d03c. No pull request opened. account.md is the builder's account.
## What it waits for
1. claude/w14-action-dates: not on main, and no pull request yet. By the coordinator this unit lands after it.
2. Pull requests that change the same files (packages/app/plane/src/compose.ts, pnpm-lock.yaml): 906 (claude/sm-22-k) and 888 (claude/sm-22-s;
   tools/world/src/substrate-policies.ts too). 904 shares no file.
## Done by the first lander
- origin/claude/w14-action-dates (16dfb332e, a fast-forward of the local branch) merged in; the one conflict, in compose.ts's imports, keeps both.
- slice/projects' test/workers/world.ts gives slice/network `actions` and `dates`: whoever merges w14-action-dates with main meets the same line.
- app/plane, slice/projects and all beneath type-check (178 tasks); no test was run, since main isn't in. The 25 key lists agree.
- `canon merged --dry-run`: nothing on slice/filings; `slice/case-checks: who must act is not stated` came of its branch, on main since by 895.
- The question for Bob is raised: qnje2dew5, on 0c0fxw. Don't raise it again. If he agrees, fold "or that a document holds" into the entry.
- The notices were read. pr-body.md, beside this, is the description, ready but for what is marked FILL.
## Left
1. When the three have merged: merge origin/main in once. origin/main was NOT merged now. Conflicts met by a trial of w14-action-dates with main:
   slice/network src/tables.ts and test/workers/seal.cases.ts, tools/world-drafts/src/drafts.ts; its own landing settles those.
2. `pnpm check` only the folders both sides changed or that you change (slice/filings, app/plane, slice/projects where it conflicts).
3. After 906: a norm's words go once its document is expunged. The blank `norms` (src/blanks.ts) copies a norm's citation; look whether that
   citation can be among what goes, and if so whether the fill goes too (`fill.through` holds the documents a value is known by).
4. `canon package-keys --check --since origin/main`; `canon merged --dry-run`; `canon notices --below <packages>` anew (tools/template has no
   package entry, so give the folders of packages/ alone; then slice/filings alone gives its own list).
5. Open the pull request with pr-body.md, unsubscribe from it, and stop: the workflow merges.
6. claude/six-escalation changes app/plane, edge/words and slice/restore's test too: whichever is second merges the first.
