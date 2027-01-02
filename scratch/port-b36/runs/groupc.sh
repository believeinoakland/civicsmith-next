#!/usr/bin/env bash
# after group B: the four suites that failed by the overload, by themselves
cd /home/user/sm-b18-joint; L=/tmp/claude-0/s/003111130468/scratchpad/p19/b18-joint
while pgrep -f "runs/groupb.sh" >/dev/null; do sleep 5; done
pnpm check '--again=the storage timed out while two groups of suites ran the memory out' packages/slice/assistant packages/slice/counsel-packets packages/slice/plan-replies packages/slice/plans > $L/suites-c.log 2>&1
c=$?; echo "group C exit $c"; grep -E "failed:|Passed|FAILED|ran,|not kept" $L/suites-c.log | head -20; exit $c
