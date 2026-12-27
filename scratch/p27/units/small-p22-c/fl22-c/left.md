# fl22-c: waits to land. Pull request 871, branch claude/sm-22-c at 189a11321, worktree /home/user/sm-22-c

Done: origin/main (01001c3ed) merged in, package-keys clean, dry-run raises nothing, page of what is owed brought up to date,
pull request opened, session unsubscribed from it. Auto-merge is off. No open pull request (868, 869, 870) changes a file of this branch.

Waits for: nzga4vztz, slice/network `WorkCounted`. This branch makes that fault reachable, so it must be mended first or in 871.
Not mended here: the task says that notices on packages the branch doesn't change stay with their own jobs, and that 871 closes
only the three named. On 26 December no worktree or open pull request changed slice/network.
The mend: `writtenSince` in packages/slice/network/src/gather.ts, the comment of `WorkCounted`, one case in
test/workers/seal.cases.ts. The notice has the text (also notice-network.md beside this file).

Next worker, once it is mended:
1. If in another pull request: merge origin/main in, run package-keys --check. If in 871: also `pnpm check packages/slice/network`,
   state "Must act" for WorkCounted in the page, and add nzga4vztz to what 871 closes.
2. Take "KNOWN FAULT" out of 871's description (body.md beside this file is its text) and the slice/network row out of the page.
3. Read `canon notices --below` again.

nmk948zbq is met by half only: a second report (what stays of an expunged document) was added to it on 26 December. Don't close it with 871.
