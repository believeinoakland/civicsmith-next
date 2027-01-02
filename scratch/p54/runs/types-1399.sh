#!/usr/bin/env bash
U=/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-1399; W=/home/user/br-joint-1399
while for p in $(pgrep -f 'cli.ts run typecheck'); do readlink /proc/$p/cwd; done | grep -qx $W; do sleep 5; done
echo "types ended $(date -u +%T)"; grep -E 'Tasks:|Failed:|error TS' $U/runs/types.txt | head -20; tail -4 $U/runs/types.txt
