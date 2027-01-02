#!/usr/bin/env bash
# land-unfound.sh: main into sm-b23-unfound (tie-item, subjects-1 in it), types, edge/words, format, "who must act", pull request, landing
S=/tmp/claude-0/s/003111130468/scratchpad; R=$S/p18/runs; cd /home/user/sm-b23-unfound || exit 1
[ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 1; }
git fetch -q origin main; git merge -q --no-edit -m "main taken in

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018BhcecL7iAcuTd7mCjezAG" origin/main || { echo CONFLICT; exit 1; }
pnpm install --frozen-lockfile >/dev/null 2>&1 || { echo INSTALL; exit 1; }
rm -f $S/u1 $S/u2 $S/u3
(pnpm turbo run typecheck --concurrency=3 --continue '--filter=...[origin/main]' > $S/types-unfound.log 2>&1 || echo TYPES > $S/u1) &
(pnpm exec biome ci --changed --since=origin/main --no-errors-on-unmatched > $S/biome-unfound.log 2>&1 || echo FORMAT > $S/u2) &
(NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs merged --dry-run 2>&1 | grep 'not stated' > $S/u3) &
wait; cat $S/u1 $S/u2 $S/u3 2>/dev/null | grep . && { grep 'failed:\|error TS' $S/types-unfound.log | head; exit 1; }
[ -n "${SKIP_WORDS:-}" ] || pnpm check packages/found/ai-jobs packages/edge/words > $S/words-unfound.log 2>&1 || { echo WORDS; grep -E '✖|failed:' $S/words-unfound.log | head; exit 1; }
git push -q origin claude/sm-b23-unfound || exit 1; n=$(bash $R/open23.sh unfound) || exit 1; echo "PR $n"; sleep 60
bash $R/land6.sh "$n" "$(tr -d ' \n' < $S/p19/b23-unfound/ids.txt)" > $R/land-$n.log 2>&1; tail -1 $R/land-$n.log
