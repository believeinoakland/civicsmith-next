#!/usr/bin/env bash
# land-1418.sh: after Port's joint: main into replies (tables piece A in it), types, format, "who must act", push, text, landing
S=/tmp/claude-0/s/003111130468/scratchpad; R=$S/p18/runs; cd /home/user/sm-b22-replies || exit 1
[ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 1; }
git fetch -q origin main; git merge -q --no-edit -m "main taken in: what the first walk found

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RAN5enP5jFdVedtms9pbW8" origin/main || { echo CONFLICT; exit 1; }
pnpm install --frozen-lockfile >/dev/null 2>&1 || { echo INSTALL; exit 1; }
(pnpm turbo run typecheck --concurrency=3 --continue '--filter=...[origin/main]' > $S/types-1418.log 2>&1 || echo TYPES > $S/f1) & 
(pnpm exec biome ci --changed --since=origin/main --no-errors-on-unmatched > $S/biome-1418.log 2>&1 || echo FORMAT > $S/f2) &
(NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs merged --dry-run 2>&1 | grep 'not stated' > $S/f3) &
wait; cat $S/f1 $S/f2 $S/f3 2>/dev/null | grep . && { grep 'failed:\|error TS' $S/types-1418.log | head; exit 1; }
python3 /tmp/claude-0/s/003111130468/scratchpad/p18/runs/avoid.py /home/user/sm-b22-replies
(cd packages/app/plane && node /tmp/claude-0/s/003111130468/scratchpad/p19/b22-guides/digests.mjs) | grep . && { echo DIGESTS; exit 1; }
pnpm check packages/ui/wizards packages/ui/home packages/edge/words > /tmp/claude-0/s/003111130468/scratchpad/suites-1418.log 2>&1 || { echo SUITES; grep -E '✖|failed:|STOPPED' /tmp/claude-0/s/003111130468/scratchpad/suites-1418.log | head -20; exit 1; }
pnpm once packages/app/plane/test/library.test.ts >> /tmp/claude-0/s/003111130468/scratchpad/suites-1418.log 2>&1 || { echo LIBRARY; exit 1; }
git push -q origin claude/sm-b22-replies || exit 1; bash $R/open22.sh replies 1418; sleep 60
bash $R/land6.sh 1418 "$(tr -d ' \n' < $S/p19/b22-replies/ids.txt)" > $R/land-1418.log 2>&1; tail -1 $R/land-1418.log
