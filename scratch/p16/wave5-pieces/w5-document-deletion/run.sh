#!/bin/bash
# runs the named case files of a package alone: run.sh slice/publication deletion …
P=/home/user/w5-document-deletion/packages/$1; shift; cd $P
T=/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-document-deletion/t.txt
{ echo 'import { workersSuite } from "@civicsmith/workers-test";'; for c in "$@"; do echo "workersSuite(new URL('./workers/$c.cases.ts', import.meta.url));"; done; } > test/zz-tmp.test.ts
node --test test/zz-tmp.test.ts > $T 2>&1; rm test/zz-tmp.test.ts
grep -nE "^\s*not ok|error: |^\s+(expected|actual|code):|cases.ts:[0-9]+|src/[a-z-]+.ts:[0-9]+|^# (pass|fail)" $T | cut -c1-260 | head -${N:-90}
