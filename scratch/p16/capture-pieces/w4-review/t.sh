# t.sh <cases file name> [lines]: runs one cases file
cd /home/user/w4-review/packages/intake/review
D=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-review
printf 'import { workersSuite } from "@civicsmith/workers-test";\nworkersSuite(new URL("./workers/%s.cases.ts", import.meta.url));\n' $1 > test/one.test.ts
NODE_NO_WARNINGS=1 node --test --test-reporter=spec test/one.test.ts > $D/out.txt 2>&1
rm test/one.test.ts
grep -E "✔|✖|ℹ (pass|fail)" $D/out.txt | sed '/failing tests/,$d'
sed -n '/failing tests/,$p' $D/out.txt | grep -vE "durableObjectId|generatedMessage|operator:|remote:|ERR_ASSERT|^\s*$|^  }|tools/workers-test" | head -${2:-70} | cut -c1-260
