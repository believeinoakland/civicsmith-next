#!/usr/bin/env bash
# land-money.sh: once 1418 has merged: main into money (reads in it), types, format, "who must act", pull request, landing
S=/tmp/claude-0/s/003111130468/scratchpad; R=$S/p18/runs; cd /home/user/sm-b22-money || exit 1
until grep -qE '^(MERGED|CI FAILED|CONFLICT|CLOSED)' $R/land-1418.log; do sleep 20; done; grep -q '^MERGED' $R/land-1418.log || { echo "1418: $(tail -1 $R/land-1418.log)"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 1; }
git fetch -q origin main; git merge -q --no-edit -m "main taken in: replies, the guides and the small form of a table

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5enP5jFdVedtms9pbW8" origin/main || { echo CONFLICT; exit 1; }
pnpm install --frozen-lockfile >/dev/null 2>&1 || { echo INSTALL; exit 1; }
rm -f $S/m1 $S/m2 $S/m3
(pnpm turbo run typecheck --concurrency=3 --continue '--filter=...[origin/main]' > $S/types-money.log 2>&1 || echo TYPES > $S/m1) &
(pnpm exec biome ci --changed --since=origin/main --no-errors-on-unmatched > $S/biome-money.log 2>&1 || echo FORMAT > $S/m2) &
(NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs merged --dry-run 2>&1 | grep 'not stated' > $S/m3) &
wait; cat $S/m1 $S/m2 $S/m3 2>/dev/null | grep . && { grep 'failed:\|error TS' $S/types-money.log | head; exit 1; }
git push -q origin claude/sm-b22-money || exit 1; n=$(bash $R/open22.sh money) || exit 1; echo "PR $n"; sleep 60
bash $R/land6.sh "$n" "$(tr -d ' \n' < $S/p19/b22-money/ids.txt)" > $R/land-$n.log 2>&1; tail -1 $R/land-$n.log
