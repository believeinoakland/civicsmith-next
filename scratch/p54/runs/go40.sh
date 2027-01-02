#!/usr/bin/env bash
# go40.sh: lets joint 40's list go on, and ends when a file fails, or the list does
cd /tmp/claude-0/s/176718746820/scratchpad/p18/runs; D=../../p19/units/br-joint-40/runs
[ -f $D/progress.txt ] && cat $D/progress.txt >> $D/progress-all.txt && rm $D/progress.txt
node --no-warnings run-br-joint-40-run.mjs > ../../p19/units/br-joint-40/runner.log 2>&1; cat $D/progress.txt
