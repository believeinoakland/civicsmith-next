#!/usr/bin/env bash
# watch.sh <unit>: ends when the unit's runner has ended or stopped, and says how
D=/tmp/claude-0/s/176718746820/scratchpad/p19/units/$1/runs
until tail -1 $D/progress.txt | grep -qE ' (stopped|ended)$'; do pgrep -f "run-$1-run.mjs" >/dev/null || { echo "runner gone"; break; }; sleep 10; done
tail -12 $D/progress.txt
