The case "in a copy put back what was cleared of a project's thinking is judged again" failed `ci` twice, at 1052 and 1060, with "Durable Object storage operation exceeded timeout" and no assertion failing. This mends the test. No program code changes.

- **The cause:** the case signs, takes its copy, starts every package again and puts the copy back without once giving the runtime a turn, so all of it is one write. That took some 8 s of the case's 13 s on a busy machine here; the runner at 1052 needed 63 s for the case, and the platform gives up a write after 30 s.
- **It isn't the program grown slow:** the same commit's part of the suite failed after 280 s beside other suites and passed in 56 s alone, and nothing of `slice/case-signing`, `slice/case-preparation`, `kernel/store` or the tests' world changed between 1048 and 1052.
- **The mend:** the suite's own `pause()` now stands between those steps, as between two requests in production. The longest write of the case is under 3 s here. Every assertion is as it was.
- **Its neighbour:** the case in `publishing.cases.ts` that puts a copy back has the same shape and gets the same. The others have none of it.

`pnpm check packages/slice/case-signing` passes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
