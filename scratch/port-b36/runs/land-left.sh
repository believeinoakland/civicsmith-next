#!/usr/bin/env bash
# land-left.sh: types, the one list, the checks before a pull request, then lands sm-b21-left (with sm-b21-hidden in it)
S=/tmp/claude-0/s/003111130468/scratchpad; R=$S/p18/runs; cd /home/user/sm-b21-left || exit 1
pnpm install --frozen-lockfile >/dev/null 2>&1 || { echo INSTALL; exit 1; }
pnpm turbo run typecheck --concurrency=2 --continue '--filter=...[origin/main]' > $S/types-left.log 2>&1 || { echo TYPES; grep 'failed:' $S/types-left.log; exit 1; }
pnpm check packages/slice/following packages/slice/filings packages/slice/sweeps packages/found/redaction > $S/left-check.log 2>&1 || { echo SUITES; grep -E '✖|failed:|STOPPED' $S/left-check.log | head -20; exit 1; }
grep ' ran, ' $S/left-check.log
pnpm exec biome ci --changed --since=origin/main --no-errors-on-unmatched >/dev/null 2>&1 || { echo FORMAT; exit 1; }
NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs merged --dry-run 2>&1 | grep 'not stated' && { echo "NOT STATED"; exit 1; }
git push -q origin claude/sm-b21-left || exit 1
cp $S/p19/b21-left/pr-both.md $S/p19/b21-left/pr.md
n=$(bash $R/open21.sh left) || exit 1; echo "PR $n"; sleep 60
bash $R/land6.sh "$n" nezh5pfq5,nv39mc0m0 > $R/land-$n.log 2>&1; tail -1 $R/land-$n.log
