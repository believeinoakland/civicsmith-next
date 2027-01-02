#!/bin/bash
# go.sh "<folder> [files...]" ... : one after the other; stops at the first package that fails
D=/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-joint-39/runs; R=/home/user/br-joint-39
for one in "$@"; do set -- $one; p=$1; shift; n=${p//\//-}; bad=0
  for f in "$@"; do cd $R/packages/$p; s=$(date +%s)
    NODE_NO_WARNINGS=1 pnpm -w once test/$f.test.ts > $D/$n.once.$f.log 2>&1; c=$?; [ $c = 0 ] || bad=1
    echo "$(date +%T) once $p $f exit $c $(( $(date +%s)-s ))s" | tee -a $D/runs.log; done
  [ $bad = 0 ] || { echo "$p STOPPED"; exit 1; }
  cd $R; s=$(date +%s); NODE_NO_WARNINGS=1 pnpm check $p > $D/$n.check.log 2>&1; c=$?
  echo "$(date +%T) check $p exit $c $(( $(date +%s)-s ))s" | tee -a $D/runs.log
  [ $c = 0 ] || { echo "$p STOPPED"; tail -40 $D/$n.check.log; exit 1; }
done
echo DONE
