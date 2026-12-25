# Runs a cases file over the stand-ins for capture and the record's sight, then puts the links back.
cd /home/user/w4-gathering/packages/intake/gathering
N=node_modules/@civicsmith; F=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-gathering
back() { ln -sfn ../../../capture $N/intake-capture; ln -sfn ../../../../kernel/record $N/kernel-record; cp $F/world.keep test/workers/world.ts; }
cp test/workers/world.ts $F/world.keep; trap back EXIT
ln -sfn $F/fake $N/intake-capture; ln -sfn $F/fake-record $N/kernel-record
sed -i 's/holds(CAPTURE_PACKAGE, \[INFORMATION\])/holds(CAPTURE_PACKAGE, [])/' test/workers/world.ts
node --test --test-reporter=spec test/gathering.test.ts > $F/out.txt 2>&1
grep -E "✔|✖|ℹ (pass|fail)" $F/out.txt | head -60
sed -n '/failing tests/,$p' $F/out.txt | head -${1:-80} | cut -c1-260
