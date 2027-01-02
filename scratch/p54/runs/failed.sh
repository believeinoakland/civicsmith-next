#!/usr/bin/env bash
# failed.sh <unit>: what passed last, and the heart of each failure of the unit's once list
U=/tmp/claude-0/s/176718746820/scratchpad/p19/units/$1; tail -${2:-6} $U/runs/progress.txt
for f in $(grep FAILED $U/runs/progress.txt | awk '{gsub("/","-",$2);print $2"."$3}'); do l=$(ls -t $U/runs/$f*.txt | head -1); echo "== $l"; grep -n -A400 'failing tests' "$l" | grep -vE "node:internal|generatedMessage|durableObjectId|remote: true|\[cause\]|diff: " | cut -c1-260 | head -90; done
