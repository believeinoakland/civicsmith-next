#!/usr/bin/env bash
# list.sh <worktree> <unit> <groups file>: runs each line by one `pnpm check`, lowest first; stops at a failure. What passed isn't run again (the record).
S=/tmp/claude-0/s/275176971560/scratchpad; D=$S/p19/units/$2/runs; mkdir -p $D; cd $1 || exit 2; n=0
while read -r g; do n=$((n+1)); [ -f $D/g$n.ok ] && [ "$(cat $D/g$n.ok)" = "$g" ] && continue
  o=$D/g$n.$(date -u +%H%M%S).txt; echo "$(date -u +%T) group $n begins: $(wc -w <<<"$g") packages" >> $D/progress.txt
  # main ahead, but by nothing that a package's suite rests on: the gate says "behind" falsely (tools/world/.turbo/beneath is missing in its merged copy)
  f=; git fetch -q origin main; git diff --quiet "$(git merge-base HEAD origin/main)" origin/main -- packages tools ':!tools/canon' package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json tsconfig.json .github && f=--behind-main
  if pnpm check $f $g > $o 2>&1; then echo "$g" > $D/g$n.ok; echo "$(date -u +%T) group $n passed" >> $D/progress.txt; else echo "$(date -u +%T) group $n FAILED: $o" >> $D/progress.txt; tail -40 $o; exit 1; fi
done < $S/p19/units/$2/$3
echo "$(date -u +%T) ended" >> $D/progress.txt; tail -5 $D/progress.txt
