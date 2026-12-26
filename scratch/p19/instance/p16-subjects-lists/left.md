# p16-subjects-lists: what is left

All code, words, tests and pages are done, committed as one commit on origin/main b55dd8e01 (543 merged in) and pushed. `pnpm check packages/ui/subjects packages/edge/words` passed on it; biome too; nothing to rerun unless a merge conflicts.

It waits for 544 (claude/w3-fetch-rest, auto-merge on), which changes code in packages/edge/words (refusals.ts, two codes files, unmet-types.ts; not screens.ts).

Then:
1. Look once more at the open pull requests (step b): w4-interest-checks or w4-captured-files' followers may have opened one on ui/subjects or edge/words.
2. `git fetch && git merge origin/main`, `pnpm install`; `pnpm check packages/edge/words` (both sides changed it), and packages/ui/subjects if main changed it.
3. `canon package-keys --check --since origin/main`.
4. `canon merged --dry-run` (raised none).
5. `canon notices --below ui/subjects,edge/words`: compare with the list in pr.md, and change pr.md's list to what stands.
6. Push, open the pull request with pr.md as its body and the title of the commit, by `gh api`; unsubscribe the session from it (mcp__claude-code-remote__unsubscribe_pr_activity). Leave it unmerged, without auto-merge.
7. `canon notices-done nkxa7ztyb,nfq6f06ha,nrv8vw3e6 --by <number>`: the task says the coordinator's shell closes the notices a merge met, so name them in the answer.

To draw a screen: `node see/see.mjs <oak|differ|none|unread> <address> <desktop|phone> <out.png> [click:text]...` in this folder.
