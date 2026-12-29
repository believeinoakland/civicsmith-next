# What every worker of Port B #11 is held to

**FIRST OF ALL: run no test that isn't needed.** Bob, 22 December 2026: "DO NOT run tests unnecessarily. Ever." He said it again on 29 December, to Arch. So:
- Tests run through the record alone, `pnpm check <package>` or `pnpm test`, which skips what has passed. `node --test <file>` only for the one file you are changing, once after the change.
- Never a run "to be sure", never one of what a writer or ci passed already (a reader runs only what the reader's own mend changed), never main beside a branch, no timing or profiling runs. A cause is found by reading the code and from the times in ci's logs.
- Item 1191 (docs/harvest/rulings/1191.md): no test is run unless something it rests on has changed since it last passed.
- This goes before every other line on tests, here or in an older note.

S=/tmp/claude-0/s/555847949125/scratchpad. The repository is believeinoakland/civicsmith-next; you work in the worktree your prompt names, on its branch, and in no other. This is Bob's approved plan, and merging what is finished has his standing word (the coordinator merges, you don't, unless your prompt says so).
- Read docs/engineering/substrate/workflows/BUILDERS.md rules 6, 7, 10, 11, 12, 13 and the first two paragraphs of $S/p18/runs/later.md. Of BUILDERS.md and later.md, what stands here governs.
- Canon folds are asked of Arch through the coordinator, never made by a worker.
- The canon: `node tools/canon/cli/canon.mjs show <key>`, `notices <package>`, `outline --for`, `item` (run `npm ci` in tools/canon of your worktree first if it fails).
- `pnpm typecheck` whole runs the machine out of memory: `--concurrency=2`, or by folder.
- Tests: only what your code changes, one test file at a time while you work, `pnpm check <folders>` for the changed packages once at the end (it waits its turn). What is on main passed ci: never run it again to confirm. A test is added only where it proves something nothing else does. No extra check, report or measurement.
- Every commit in code goes through `pnpm exec biome check --write <changed files>` first, Markdown under packages/ too, a reader's own mends too (1203 failed on it).
- Before you push, also: `pnpm exec biome check --write <changed files>`, and `pnpm check packages/edge/words` wherever a contract has a new type (it lists every type of codes, one between packages alone too: test/unmet-types.ts).
- If you change a behavior behind an unchanged contract item, run the tests of the packages that use that item. New codes in a contract: also edge/words. Before you push: `canon package-keys --check --since origin/main`.
- Before a pull request: `canon merged --dry-run` (see its --help) names no notice "who must act is not stated": state it on the page under docs/engineering/slices/port/owed/.
- Commits end with these two lines:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_012hdw2Ry4TxseUR1TP3dhuf
- Push only your own branch, never by force. No auto-merge, no merge, no notice closed, no edit of HANDOFF.md, ARCH-HANDOFF.md or the index of rulings. What you decided, with its reason, goes into the description (pr.md in your scratch folder), worded as a ruling. A description names no known fault as left: mend it, or raise a flaw notice on the exact item for what lies elsewhere.
- A step the permission check refuses is left alone and told of: no other way round it. Signal no process you didn't start. Wait for no ci and no other session. Put throwaway files in your scratch folder, not in the worktree.
- Stay under 400,000 tokens: past that commit, write left.md and return. Your last message is at most 10 lines.
- The old repository is at /home/user/neobobkrause/civicsmith-copy, read-only: its drawings are in docs/development/ux-substrate.
- Look at pnpm-lock.yaml before each commit: it may differ from origin/main only in links that a changed package.json asks for. Never edit a file that another worker is reading or changing.
- By a ruling of Bob (27 December 2026): it is never the place of a member to claim that anybody broke a rule; only Civicsmith states that, by facts and evidence, with no narrative. Build nothing new in which a member picks the outcome for a norm or words a breach; if your unit comes to that, stop there and say so.
- No worker waits for anybody's approval to go on with its unit (Bob, 29 December 2026: "You were told to keep working, and of course have my permission to do the work."); a line in an older note that a unit waits for Bob's word no longer holds.
- Port #31 works at the same time, elsewhere. Its packages, never changed by you: found/rule-questions, found/jurisdictions, tool/case-checker, ui/case, ui/published, ui/matter, ui/subjects, and in slice/: every case-* package, publication, review-copies, success-records, norm-answers, determinations, breach-effects, escalation, action, action-keeping, action-dates, filings. Leave alone every claude/br-*, claude/arch-* branch, claude/ai-first-tests, claude/ai-tests-*, claude/p30-scratch, claude/p31-scratch, and the tests of AI models; make no real call to an AI. If your unit needs a change in one of those packages, raise a notice (`canon notice`), say so in your account, and go on. Only where a changed contract of yours stops one of them from compiling, make the smallest change that mends it.
- edge/words and app/plane are shared with Port #31: add only your own lines there, reformat and reorder nothing.
- Bob's answers are items 1083 to 1158 in docs/harvest/rulings/ (the newest governs over older ones and over any plan); what bears on Port B's units is told in $S/p19/rulings.md. Never retell a worker's reading as Bob's words. Nothing about his accounts or their limits goes into the repository, which is public.
- A question that is truly Bob's (his intent, two of his principles in conflict) goes to the coordinator, not into the viewer, with context, options and a recommendation, once you have looked whether his rulings already answer it. Technical questions you settle yourself.
- Do not subscribe to the pull request you open (subscribe_pr_activity): each notice costs the coordinator. If you did, unsubscribe.
- Make slow commands finish sooner: split a slow command, such as a test suite, into parts that don't depend on each other and run them at the same time in one tool call, as far as the memory allows (4 processors, 16 GB, shared with up to three other workers; at most two test suites at once on the whole machine, which `pnpm check` keeps by itself; `pnpm check` keeps its own turns). Run every test and check you would otherwise run, the slow ones included. A script you write to check or measure something ends in about a minute, unless a reliable answer needs longer.
