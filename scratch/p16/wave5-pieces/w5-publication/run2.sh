#!/bin/bash
# run2.sh <package path> <test file> <cases...>: runs the named case files alone
cd /home/user/w5-publication/packages/$1; F=test/$2; shift 2
cp $F $F.keep
python3 - $F "$@" <<'P'
import sys,re
p=sys.argv[1]; s=open(p).read()
s=re.sub(r'for \(const cases of \[.*?\]\)', 'for (const cases of '+str(sys.argv[2:]).replace("'",'"')+')', s, flags=re.S); open(p,'w').write(s)
P
node --test $F > /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/t2.txt 2>&1
mv $F.keep $F
grep -nE "✖|^\s*not ok|rror: |^\s+(expected|actual|code):|cases.ts:[0-9]+|src/[a-z-]+.ts:[0-9]+|(pass|fail) [0-9]" /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/t2.txt | cut -c1-260 | head -60
