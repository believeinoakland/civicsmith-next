# usage: go.sh <folder> <file>...   two at once at most
R=/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-cover/runs
cd /home/user/br-cover/packages/$1; P=$(echo $1|tr / -); shift
printf '%s\n' "$@" | xargs -P2 -I{} sh -c "pnpm -w once test/{}.test.ts > $R/$P-{}-${N:-1}.txt 2>&1"
grep -hE "^ran and|^✖|^ℹ (pass|fail) |refus" $R/$P-*-${N:-1}.txt
