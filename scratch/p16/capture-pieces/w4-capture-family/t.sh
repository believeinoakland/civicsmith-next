# t.sh <package folder under packages/> <cases file name> [lines] : runs one cases file of a package
cd /home/user/w4-capture-family/packages/$1 || exit 1
D=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture-family; O=$D/out-$(basename $1)-$2.txt; T=test/one-$2.test.ts
printf 'import { workersSuite } from "@civicsmith/workers-test";\nworkersSuite(new URL("./workers/%s.cases.ts", import.meta.url));\n' $2 > $T
NODE_NO_WARNINGS=1 timeout 540 node --test --test-reporter=spec $T > $O 2>&1
rm $T
grep -E "✔|✖|ℹ (pass|fail)" $O | sed '/failing tests/,$d' | cut -c1-200
sed -n '/failing tests/,$p' $O | grep -vE "durableObjectId|generatedMessage|operator:|remote:|ERR_ASSERT|^\s*$|^  }|tools/workers-test" | head -${3:-60} | cut -c1-260
