# w3-fetch-users: all is built, checked and pushed; only landing is left

Worktree /home/user/w3-fetch-users-2, branch claude/w3-fetch-users-2 (made from claude/w2-authority 6e1c07cf). No pull request is open.

Done: the task whole, the unit's page (docs/engineering/slices/port/owed/w3-fetch-users.md), `pnpm typecheck` whole, `pnpm check` of all 22 changed folders (70 ran, 0 failed), biome, the key lists of the two packages. Rerun none of it but what a merge changes.

Waits for: claude/w2-members and claude/w2-authority to be in origin/main; and pull request 501 (claude/w2-passages), which changes app/plane as this does.

Then:
1. `git fetch`, merge origin/main once, `pnpm install`. If main has a new world that calls `startCapture(`, or a new user of a moved handle, `pnpm typecheck` names it: it gets `attesting` and `signIns` as the others. `pnpm check` only for folders both sides changed.
2. `canon package-keys --check --since origin/main`. On 25 December it also named fleet/keyholder and substrate/time, only because this branch lacked main: after the merge they should be gone. The two of this unit are written.
3. `canon merged --dry-run`: "Must act" is written for all five contracts this unit changes. The kernel/authority items it lists are of claude/w2-authority and go once that is on main.
4. Open the pull request with /tmp/claude-0/s/818204523521/scratchpad/wave3/w3-fetch-users/pr.md (title as the task gives), after filling its line FILL from `canon notices --below <packages>`; the packages are in /tmp/claude-0/s/818204523521/scratchpad/wave3/w3-fetch-users/mine.txt. Of each notice named on 25 December (below.txt, texts in n.txt) the kind, item and first lines were read, not every text whole: none seems to bear on what the branch changes. Unsubscribe from the pull request at once. No question for Bob.
5. Once it has a number: `canon notices-done n6yfm99cx,nqravg87p,njdm40nh2,nsswkhgnh,n2my9c2kt,nfn8vnh0q --by <number>`.
6. Neither merge nor turn on auto-merge.
