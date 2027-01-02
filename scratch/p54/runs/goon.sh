#!/usr/bin/env bash
# goon.sh <worktree> <unit> <list>: lets a unit's once list go on after a mend, and waits for its end
S=/tmp/claude-0/s/176718746820/scratchpad; U=$S/p19/units/$2; [ -f $U/runs/progress.txt ] && { cat $U/runs/progress.txt >> $U/runs/progress-all.txt; rm $U/runs/progress.txt; }
AT_ONCE=${AT_ONCE:-2} node --no-warnings $S/p18/runs/once-list.mjs $1 $U/runs $U/$3 > $U/runner.log 2>&1
cat $U/runner.log; bash $S/p18/runs/failed.sh $2 4
