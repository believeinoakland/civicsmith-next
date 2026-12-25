cd /home/user/w4-gathering/packages/intake/gathering; F=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-gathering
NODE_NO_WARNINGS=1 node --test --test-reporter=spec test/$1.test.ts > $F/out-$1.txt 2>&1
grep -E "✔|✖|ℹ (pass|fail)" $F/out-$1.txt | sed '/failing tests/,$d' | cut -c1-170
sed -n '/failing tests/,$p' $F/out-$1.txt | grep -vE "durableObjectId|generatedMessage|operator:|diff:|remote:|cause|ERR_ASSERT|^\s*$|^  }|tools/workers-test" | head -110 | cut -c1-260
