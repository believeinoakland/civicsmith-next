#!/usr/bin/env bash
# waits for the types, then the new files by once-list.mjs, then the one list; stops at the first failure
S=/tmp/claude-0/s/176718746820/scratchpad; U=$S/p19/units/br-1399; W=/home/user/br-joint-1399
node --no-warnings $S/p18/runs/once-list.mjs $W $U/first $U/first.txt; tail -3 $U/first/progress.txt
[ "$(tail -1 $U/first/progress.txt | cut -d' ' -f2)" = ended ] || { grep FAILED $U/first/progress.txt; exit 1; }
bash $S/p18/runs/list.sh $W br-1399 groups.txt
