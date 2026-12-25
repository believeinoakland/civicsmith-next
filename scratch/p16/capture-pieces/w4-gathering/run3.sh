# Runs a test file over the real capture, with registerWake and armCapture stood in for while they are `later`.
cd /home/user/w4-gathering/packages/intake/gathering
N=node_modules/@civicsmith; F=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-gathering
trap 'ln -sfn ../../../capture $N/intake-capture' EXIT
ln -sfn $F/shim $N/intake-capture
NODE_NO_WARNINGS=1 node --test --test-reporter=spec ${2:-test/gathering.test.ts} > $F/out.txt 2>&1
grep -E "✔|✖|ℹ (pass|fail)" $F/out.txt | sed '/failing tests/,$d' | head -60
sed -n '/failing tests/,$p' $F/out.txt | grep -vE "durableObjectId|generatedMessage|operator:|diff:|remote:|cause|ERR_ASSERT|^\s*$|^  }|tools/workers-test" | head -${1:-60} | cut -c1-300
