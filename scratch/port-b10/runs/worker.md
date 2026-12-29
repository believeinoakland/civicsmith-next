# What every worker of Port B #10 is held to

S=/tmp/claude-0/s/545018884073/scratchpad. The repository is believeinoakland/civicsmith-next; you work in the worktree your prompt names, on its branch, and in no other. This is Bob's approved plan, and merging what is finished has his standing word (the coordinator merges, you don't, unless your prompt says so).
- Read docs/engineering/substrate/workflows/BUILDERS.md rules 6, 7, 10, 11, 12, 13 and the first two paragraphs of $S/p18/runs/later.md.
- Canon folds are asked of Arch through the coordinator, never made by a worker.
- The canon: `node tools/canon/cli/canon.mjs show <key>`, `notices <package>`, `outline --for`, `item` (run `npm ci` in tools/canon of your worktree first if it fails).
- `pnpm typecheck` whole runs the machine out of memory: `--concurrency=2`, or by folder.
- Tests: only what your code changes, one test file at a time while you work, `pnpm check <folders>` for the changed packages once at the end (it waits its turn). What is on main passed ci: never run it again to confirm. A test is added only where it proves something nothing else does. No extra check, report or measurement.
- Before you push, also: `pnpm exec biome check --write <changed files>`, and `pnpm check packages/edge/words` wherever a contract has a new type (it lists every type of codes, one between packages alone too: test/unmet-types.ts).
- If you change a behavior behind an unchanged contract item, run the tests of the packages that use that item. New codes in a contract: also edge/words. Before you push: `canon package-keys --check --since origin/main`.
- Before a pull request: `canon merged --dry-run` (see its --help) names no notice "who must act is not stated": state it on the page under docs/engineering/slices/port/owed/.
- Commits end with these two lines:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_012hdw2V9yPUx14YRWPPheyQ
- Push only your own branch, never by force. No auto-merge, no merge, no notice closed, no edit of HANDOFF.md, ARCH-HANDOFF.md or the index of rulings. What you decided, with its reason, goes into the description (pr.md in your scratch folder), worded as a ruling. A description names no known fault as left: mend it, or raise a flaw notice on the exact item for what lies elsewhere.
- A step the permission check refuses is left alone and told of: no other way round it. Signal no process you didn't start. Wait for no ci and no other session. Put throwaway files in your scratch folder, not in the worktree.
- Stay under 400,000 tokens: past that commit, write left.md and return. Your last message is at most 10 lines.
- The old repository is at /home/user/neobobkrause/civicsmith-copy, read-only: its drawings are in docs/development/ux-substrate.
- By a ruling of Bob (27 December 2026): it is never the place of a member to claim that anybody broke a rule; only Civicsmith states that, by facts and evidence, with no narrative. Build nothing new in which a member picks the outcome for a norm or words a breach; if your unit comes to that, stop there and say so.
- Do not subscribe to the pull request you open (subscribe_pr_activity): each notice costs the coordinator. If you did, unsubscribe.
- Make slow commands finish sooner: split a slow command, such as a test suite, into parts that don't depend on each other and run them at the same time in one tool call, as far as the memory allows (16 GB, shared with up to four other workers; `pnpm check` keeps its own turns). Run every test and check you would otherwise run, the slow ones included. A script you write to check or measure something ends in about a minute, unless a reliable answer needs longer.
