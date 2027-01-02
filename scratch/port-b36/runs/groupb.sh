#!/usr/bin/env bash
# after group A: format, the mended file once, then group B alone on the machine
cd /home/user/sm-b18-joint; L=/tmp/claude-0/s/003111130468/scratchpad/p19/b18-joint
while pgrep -f "cli.ts check packages/substrate/office-acts" >/dev/null; do sleep 5; done
f=packages/slice/case-checks/test/workers/rule-not-shown.cases.ts
pnpm exec biome check --write $f 2>&1 | grep -v -i undici | tail -3
pnpm once packages/slice/case-checks/test/rule-not-shown.test.ts > $L/once-b2.log 2>&1 || { echo "rule-not-shown FAILED"; grep -A14 "failing tests" $L/once-b2.log | cut -c1-240; exit 1; }
echo "rule-not-shown passed"
pnpm check packages/substrate/time packages/substrate/norms packages/substrate/norm-binding packages/slice/norm-answers packages/slice/determinations packages/slice/case-words packages/slice/case-document packages/slice/case-check-forms packages/slice/docket-signing packages/slice/case-checks packages/ui/published packages/ui/case > $L/suites-b.log 2>&1
c=$?; echo "group B exit $c"; grep -E "failed:|Passed|FAILED|ran," $L/suites-b.log | head -20; dmesg | grep -c "Killed process"; exit $c
