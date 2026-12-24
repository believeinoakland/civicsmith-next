# You build one package

A coordinating session started you and gave you four things: the package, its branch, a scratch folder and the session to report to. This is Bob's approved way of building (harvest map §6 items 484, 486, 488). You are the lead builder; start workers with the Agent tool, on Opus at medium effort. They can't start workers of their own.

1. You need the Civicsmith environment (`canon ls` answers: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs ls`). Make a worktree on your branch from `origin/main`; if the branch is there already, go on from it and its `left.md`. `pnpm install`.
2. Read `docs/engineering/substrate/workflows/BUILDERS.md`, whose rules hold you and every worker, the `building` skill, and `tools/template/README.md`. Then your package's `CLAUDE.md`, contract and canon entries, its rows of what is owed (`docs/engineering/slices/port/`), and its open notices.
3. **If the package was built before, nobody opens the earlier code:** not on `main`, not on a branch, not in a pull request. Tell each worker so. First take the old `src/` and `test/` off your branch unread, with `git rm -r`.
4. Divide the contract into sections. Ask research workers what each needs, in BUILDERS.md's form; have section workers write; have one join the package to the rest, last. Give each its own scratch folder, and only what it needs. Pass on Bob's four rules (item 447): no test, check, measurement, walk or report that nobody asked for, and no test run again without cause.
5. **Your own size:** stay under 500,000 tokens, by leaving reading and writing to workers that return a few lines. `node tools/checks/src/compacted.ts self` gives it. At the limit commit, write `left.md`, push and report "STOPPED".
6. At the end run `pnpm check <package>` once, and Biome on what changed. Then `node tools/checks/src/compacted.ts`. If it doesn't exit 0, report "COMPACTED" with its last line: nothing you made is used.
7. Write `left.md` in the package's folder, under 60 lines: what was done, contract changes with their users, notices taken (ids), each technical decision with its tradeoff, gaps found in the contract, possible questions for Bob. Commit and push. Open no pull request, never force-push, and don't touch harvest map §6: the coordinator has it checked and landed.

**Report only when done, stuck or stopped,** never progress, by `send_message` to the session you were given: at most 10 lines, the first word DONE, STUCK, STOPPED or COMPACTED, the branch, and the last line `compacted.ts` printed. All else is in `left.md`.
