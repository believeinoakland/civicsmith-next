#!/usr/bin/env bash
# carry.sh: once the run of ci on 1154c1ed27b878d5489324b495ee0771d110da02 has ended green, pushes br-10e's joined head and ends when that one's ci has a conclusion
r=repos/believeinoakland/civicsmith-next; c=""
until [ -n "$c" ]; do c=$(gh api "$r/commits/1154c1ed27b878d5489324b495ee0771d110da02/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null) || c=""; [ -n "$c" ] || sleep 30; done
echo "run before: $c"; [ "$c" = success ] || exit 1
cd /home/user/br-10e && git push -q origin claude/br-10e 2>/dev/null; echo "pushed $(git rev-parse --short HEAD), GitHub has $(git ls-remote origin claude/br-10e | cut -c1-9)"; sleep 60
bash /tmp/claude-0/s/176718746820/scratchpad/p18/runs/ciwait.sh 1115
