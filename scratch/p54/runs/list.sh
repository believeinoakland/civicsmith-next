#!/usr/bin/env bash
# list.sh <worktree> <unit> <groups file>: runs each line by one `pnpm check`, lowest first; stops at a failure. What passed isn't run again (the record).
S=/tmp/claude-0/s/176718746820/scratchpad; D=$S/p19/units/$2/runs; mkdir -p $D; cd $1 || exit 2; n=0
while read -r g; do n=$((n+1)); [ -f $D/g$n.ok ] && [ "$(cat $D/g$n.ok)" = "$g" ] && continue
  o=$D/g$n.$(date -u +%H%M%S).txt; echo "$(date -u +%T) group $n begins: $(wc -w <<<"$g") packages" >> $D/progress.txt
  if pnpm check $g > $o 2>&1; then echo "$g" > $D/g$n.ok; echo "$(date -u +%T) group $n passed" >> $D/progress.txt; else echo "$(date -u +%T) group $n FAILED: $o" >> $D/progress.txt; tail -40 $o; exit 1; fi
done < $S/p19/units/$2/$3
echo "$(date -u +%T) ended" >> $D/progress.txt; tail -5 $D/progress.txt
