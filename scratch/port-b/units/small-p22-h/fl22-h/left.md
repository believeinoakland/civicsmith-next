# fl22-h: ready to land, when the coordinator says

- Branch claude/sm-22-h, worktree /home/user/sm-22-h, at d52fc68cd: committed, clean and pushed. No pull request opened.
- Seen on 26 December: origin/main (01001c3ed) held nothing the branch lacks, so nothing was merged in. No pull request was open at all (407 and 410 are closed).
- The description is ready: body.md beside this file. Title: "kernel/store, kernel/record and kernel/record-forms: only a document that is unlawful to hold is destroyed in what is published, and no edition is deleted".
- `canon package-keys --check --since origin/main`: 3 lists right. `canon merged --dry-run`: no notice. `canon notices --below` on the three packages: only the seven this unit closes. Each was read and is met whole.
- No test was run in this pass, and none was needed.

## What the lander does
1. `git fetch`; look once at the open pull requests, and wait only for one that changes the same files (`git diff --name-only origin/main...HEAD`).
2. Merge origin/main in if it moved. Then grep again: a caller of `deletePublishedFile` giving a court's order, a caller of `expunge` or `expungeHistory` in the published scope, a new citation of `mtb4xp`. The "Must act: nobody" lines rest on there being none. Run `pnpm check <folder>` only for packages both sides changed; `pnpm typecheck` only after conflicts.
3. Run the package-keys check, the dry run and `notices --below` again; correct body.md where an answer differs (commit names, notices, any new one passed under item 533).
4. Push, open the pull request with `gh api`, unsubscribe from its notices, and stop: no merge, no auto-merge.
