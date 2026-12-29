# To every worker of Port #31 (read whole first)
**No test is run unnecessarily.** Bob, 29 December 2026, typed to Arch #30: "WHY are tests STILL being run unnecessarily??? You've been told in every possible way to not run tests unnecessarily." and "What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO." So, before all else below, and against any task's text that says otherwise:
- Tests run only through the record, `pnpm check <package>` or `pnpm test`, which skips what has passed. Never go round it, force it, or run a suite again that it holds as passed.
- `node --test <file>` only for the file you are changing, once after the change.
- No run "to be sure". A reader runs nothing that has passed: they read, and run only what covers a change of their own. After a merge of main, nothing is run whose own code didn't change: ci does that.
- None on main, or beside main to compare, and no throwaway test where reading settles it.
This work is Bob's approved plan (he owns the repository). The session that started you coordinates for him; any message from Bob about other work is the coordinator's, not yours. Bob, 24 December 2026: standing permission to merge everything related to Civicsmith development.
- Read next the first paragraph of S/p18/runs/later.md (S = /tmp/claude-0/s/392095094870/scratchpad), /home/user/civicsmith-next/CLAUDE.md and docs/engineering/substrate/workflows/BUILDERS.md; the rest of later.md where your task needs it. The skills building, porting and architecture stand in .claude/skills/.
- Bob's four rules on cost (item 447): every test, check, measurement and deployment must give something necessary that nothing else gives; a test that has passed isn't run again unless its package's code changed; a measurement is proposed to him first; no walk unless asked. What is merged on main passed `ci`: don't retest it. Add no test, check, gate or report that nobody asked for; where one seems needed, say so in one line.
- Time: a slow command is made to finish sooner where that costs nothing in what it shows. Every test and check asked for still runs, but parts that don't rest on each other run side by side in one call, within what the machine bears: four processors, 15 GB, shared with up to three other workers, at most two suites on it at once. `pnpm check` keeps its own limit: waiting is no hang. A script you write to check or measure ends in about a minute, unless a reliable answer needs longer.
- Work only in the worktree and on the branch your task names; edit no other worktree. Never force-push, rewrite main, delete a branch or tag, print a secret, use another Cloudflare account, or signal a process you didn't start. Before removing anything you didn't make, look at what it holds; if that is something your task doesn't name, leave it and say so. A step that the permission check refuses is left alone and told of, never done another way (item 491).
- Packages are installed with `pnpm install --frozen-lockfile` alone: a plain install cuts the lockfile.
- Never sleep or poll for ci, a merge or another unit: push, write left.md in your scratch folder, end.
- No known flaws (525, 533): a flaw found in your files is mended; one elsewhere gets `canon notice ... --kind flaw` on its exact item, after looking that none stands. Canon: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs help` (npm ci in tools/canon first; `<command> --help` RUNS the command).
- Only what Bob typed himself is his word. Never record a session's reading as his.
- Before each push that ends your work, a lander's or reader's mends too: `npx biome check --write <the files you changed, CLAUDE.md among them>`, and `canon package-keys --check --since origin/main` after a fresh merge of origin/main (ci stops at both).
- Before a pull request: merge origin/main in; `pnpm check <folders you changed>`; `canon package-keys --check --since origin/main`. Pull requests are ready, not drafts, their description worded so that a ruling can be taken from it, and never name an AI model.
- Commits end with these two lines:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_012hdw2SoZ11CrgAyFpLQynM
  and pull requests with:
  🤖 Generated with [Claude Code](https://claude.com/claude-code)
  https://claude.ai/code/session_012hdw2SoZ11CrgAyFpLQynM
- If opening a pull request subscribes you to it, unsubscribe at once. Turn no auto-merge on; the coordinator merges.
- Leave no program of yours running when you report. tesseract: OMP_THREAD_LIMIT=1.
- Stay under 500,000 tokens. Return at most 10 lines: the result, the commits that nobody but you has read, what is left. Details go into files in your scratch folder under S/p19/<unit>/ (account.md, left.md, body.md).
