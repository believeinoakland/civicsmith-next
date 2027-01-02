#!/usr/bin/env bash
# land-two.sh: lands the lasting key (1389), then takes main into the held words, opens their pull request and lands it
S=/tmp/claude-0/s/003111130468/scratchpad; R=$S/p18/runs
sleep 60; bash $R/land6.sh 1389 "$(tr -d ' \n' < $S/p19/br-lasting-key/ids-final.txt)" > $R/land-1389.log 2>&1 || { tail -2 $R/land-1389.log; exit 1; }
tail -1 $R/land-1389.log
cd /home/user/sm-b20-kept || exit 1; [ -z "$(git status --porcelain)" ] || { echo "kept not clean"; exit 1; }
git fetch -q origin main && git merge -q --no-edit -m "main taken in: the lasting key

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5enP5jFdVedtms9pbW8" origin/main || { echo "kept CONFLICT"; exit 1; }
pnpm exec biome ci --changed --since=origin/main --no-errors-on-unmatched >/dev/null 2>&1 || { echo "kept: FORMAT"; exit 1; }
NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs merged --dry-run 2>&1 | grep 'not stated' && { echo "NOT STATED"; exit 1; }
git push -q origin claude/sm-b20-kept || exit 1
n=$(bash $R/open20.sh kept) || exit 1; echo "PR kept $n"; sleep 60
bash $R/land6.sh "$n" > $R/land-$n.log 2>&1; tail -1 $R/land-$n.log
