cd /home/user/w5-document-deletion/packages/$1; shift; T=/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-document-deletion/t.txt
node --test "$@" > $T 2>&1
grep -nE "^\s*not ok|error: |^\s+(expected|actual|code):|cases.ts:[0-9]+|src/[a-z-]+.ts:[0-9]+|^# (pass|fail)" $T | cut -c1-260 | head -${N:-90}
