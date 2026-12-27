#!/usr/bin/env bash
# carry.sh: once 1115's run on 1154c1ed2 has ended green, pushes the joined head and ends when its own ci has a conclusion
r=repos/believeinoakland/civicsmith-next; c=""
until [ -n "$c" ]; do sleep 30; c=$(gh api "$r/commits/1154c1ed2ebe/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null || true); [ -z "$c" ] && c=$(gh api "$r/commits/claude/br-10e/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null); done
echo "run before: $c"; [ "$c" = success ] || exit 1
cd /home/user/br-10e && git push -q origin claude/br-10e 2>/dev/null; echo "pushed $(git rev-parse --short HEAD)"; sleep 60
bash "$(dirname "$0")/ciwait.sh" 1115
