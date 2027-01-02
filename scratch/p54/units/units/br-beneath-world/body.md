`pnpm check` refused to run suites because "main has changed what these rest on", though main had changed nothing of theirs. This happened to the 40 suites, of 35 packages, that declare `tools/world/**` among their inputs, whenever main was ahead by a file that counts for a test and twelve packages or fewer were asked for.

**Cause.** Turborepo counts what Git ignores in a folder that is declared whole, so these suites' hashes hold `tools/world/.turbo/beneath`. In the checkout every package's list is written. In the merged copy, where the hashes are compared, `hashesIn` wrote only the lists of the packages asked for, so that file was missing and the hash was always another. Above twelve packages it wrote all of them, and the fault didn't show.

**Mend.** `listsCounted` (`src/beneath.ts`) tells which lists count from what the packages themselves declare in their `turbo.json`. `hashesIn` uses it, and so does the lookup of a whole suite's pass for `pnpm once`, which left out the same list: in a checkout where no `pnpm check` had written it, or where it was old, a suite's pass or failure wasn't found.

**What it makes due.** One suite, `tools/build-cache`'s own. The hashes of all other tasks are the same before and after.

**Tested.** The case for a branch behind main in `test/cli.test.ts` now has a package that declares `tools/world/**`. That file passed.

Owes: none (no canon entry changed).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
