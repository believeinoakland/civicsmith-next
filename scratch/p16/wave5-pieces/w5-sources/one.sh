cd /home/user/w5-sources/packages/intake/inbox; echo 'import { workersSuite } from "@civicsmith/workers-test";' > test/tmp.test.ts
for c in "$@"; do echo "workersSuite(new URL(\"./workers/$c.cases.ts\", import.meta.url));" >> test/tmp.test.ts; done
R=/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-sources/run.txt
node --test test/tmp.test.ts 2>&1 | grep -v UNDICI > $R; rm test/tmp.test.ts
grep -E "^# (pass|fail)" $R; grep -A44 -E "^    not ok" $R | cut -c1-200
