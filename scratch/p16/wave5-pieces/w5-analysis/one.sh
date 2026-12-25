#!/bin/bash
# one.sh <cases name>... : runs those cases files alone
cd /home/user/w5-analysis/packages/substrate/analysis
{ echo 'import { workersSuite } from "@civicsmith/workers-test";'; for n in "$@"; do echo "workersSuite(new URL(\"./workers/$n.cases.ts\", import.meta.url));"; done; } > test/one.tmp.test.ts
node --test test/one.tmp.test.ts > /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-analysis/one.txt 2>&1
rm test/one.tmp.test.ts
grep -E "^# (tests|pass|fail)" /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-analysis/one.txt
grep -E "^    not ok" -A60 /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-analysis/one.txt | grep -vE "^    ok|# Subtest|duration_ms|type:|location|failureType" | head -${L:-150} | cut -c1-240
