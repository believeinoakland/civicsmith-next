# fl22-v: what is left to land it

State, 26 December: branch claude/sm-22-v at 6575fb0cb, pushed, tree clean, no pull request opened. The unit's account: account.md beside this file.

**Waits for** claude/sm-22-s (pull request 888): not in origin/main; its ci failed on the pushed head 8038dd14f, it conflicts with main, and its local worktree is at 31151e636 (already merged in here) with uncommitted mends by its own worker. No claude/sm-22-m exists on origin or here. claude/sm-22-g2 is in main. No other pull request was open.

**Done now, nothing to redo unless the code moves:**
- `git merge-tree` of this branch with origin/main (19efe2625) and with origin/claude/sm-22-s: no conflict. Not merged, as main has to be taken in once after 888.
- `canon merged --dry-run`: no contract notice. `canon package-keys --check --since origin/main`: in step.
- All seven notices read, and those on every package changed; the description is drafted in pr-body.md.

**Then, once 888 is in main:**
1. Merge origin/main in once. Keep 888's mends of the shared files (it is changing docs/.../fl22-s.md, intake/file-safety's test support and tools/world-docket/src/beneath.ts). `pnpm check` only on packages both sides changed.
2. Run `canon package-keys --check --since origin/main` and `canon merged --dry-run` again; commit and push.
3. Run `canon notices --below app/plane,edge/words,intake/gathering,intake/interpretation,intake/review,intake/text,slice/citing,slice/contradiction,slice/determinations,substrate/datasets,substrate/organisations,ui/document,ui/find,ui/intake` (tools/world has no entry, and stops the command). Compare with the lists in pr-body.md; add what is new. slice/content, slice/find and substrate/norms were 888's packages; if this branch still differs from main there, add those too.
4. In pr-body.md replace @@AFTER-THE-LANDING-MERGE@@ with what was checked after the merge. Check that no known fault of this unit's own is named (none is now), and open the pull request with the title in the task; unsubscribe from its notices.
5. No merge and no auto-merge.

**For the coordinator:** n6zrg9fhd (substrate/organisations) is met whole by this branch but isn't on the list to close. Decision 1 differs from fl22-s's page on the words a document says of its data's standing.
