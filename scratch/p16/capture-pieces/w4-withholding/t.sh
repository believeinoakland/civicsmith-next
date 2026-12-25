# t.sh <cases file name> [lines]: runs one cases file. While `forgetReviewed` and `cutReviewed` of intake/review are not
# written, STUB=1 makes `later` answer a function that does nothing for the run, and puts the file back.
R=/home/user/w4-withholding; cd $R/packages/intake/withholding
D=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-withholding
if [ -n "$STUB" ]; then
  trap "git -C $R checkout -- packages/intake/review/src/later.ts" EXIT
  printf 'export const later = <T>(item: string): T => (() => { if (!["forgetReviewed","cutReviewed","fitLinks"].includes(item)) throw new Error(item); }) as unknown as T;\n' > ../review/src/later.ts
fi
printf 'import { workersSuite } from "@civicsmith/workers-test";\nworkersSuite(new URL("./workers/%s.cases.ts", import.meta.url));\n' $1 > test/one.test.ts
NODE_NO_WARNINGS=1 node --test --test-reporter=spec test/one.test.ts > $D/out.txt 2>&1
rm test/one.test.ts
grep -E "✔|✖|ℹ (pass|fail)" $D/out.txt | sed '/failing tests/,$d'
sed -n '/failing tests/,$p' $D/out.txt | grep -vE "durableObjectId|generatedMessage|operator:|remote:|ERR_ASSERT|^\s*$|^  }|tools/workers-test" | head -${2:-70} | cut -c1-260
