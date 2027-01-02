#!/bin/bash
# one.sh <package folder> <file without .test.ts>
R=/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-case-words/runs
cd /home/user/br-case-words/packages/$1 || exit 1
o=$R/$(echo $1 | tr / -)-$2${3}.txt
pnpm -w once test/$2.test.ts > $o 2>&1
echo "$1 $2 exit $? $(date -u +%H:%M:%S)" | tee -a $R/list.txt
