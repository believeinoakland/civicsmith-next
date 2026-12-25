#!/bin/bash
# runs the named case files alone
cd /home/user/w5-publication/packages/slice/publication
T=/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/t1.txt
cp test/publication.test.ts test/.keep.txt
python3 - "$@" <<'P'
import sys,re
p='test/publication.test.ts'; s=open(p).read()
s=re.sub(r'for \(const cases of \[.*?\]\)', 'for (const cases of '+str(sys.argv[1:]).replace("'",'"')+')', s, flags=re.S); open(p,'w').write(s)
P
node --test test/publication.test.ts > $T 2>&1
mv test/.keep.txt test/publication.test.ts
grep -nE "^\s*not ok|error: |^\s+(expected|actual|code):|cases.ts:[0-9]+|src/[a-z-]+.ts:[0-9]+|^# (pass|fail)" $T | cut -c1-260 | head -${N:-110}
