import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { refusal } from "./tests-once.mjs";

const HERE = "/home/user/repo";

test("the ways past the record are refused, however they are wrapped", () => {
  for (const command of [
    "node --test test/a.test.ts",
    "node --no-warnings --test --test-reporter=spec",
    "cd packages/x/y && node --no-warnings --test test/*.test.ts 2>&1 | tail -5",
    'for f in test/*.test.ts; do node --test "$f"; done',
    "if true; then FOO=1 timeout 60 node --test x; fi",
    "ls test/*.test.ts | xargs -P4 -n1 node --test",
    "ls | xargs -P4 -L1 sh -c 'timeout 170 node --test $0 > $0.out'",
    "(cd tools/canon; node --test) &",
    'echo "$(node --test x 2>&1 | tail -3)"',
    "find test -name '*.test.ts' -exec node --test {} +",
    "timeout -s KILL 5m nohup node --test",
    "bash <<'E'\nnode --test x\nE",
    "node test/a.test.ts",
    "npx turbo run test",
    "pnpm exec turbo run test",
    "node_modules/.bin/turbo run test",
    "pnpm test test/a.test.ts",
    "pnpm test:all",
    "pnpm run test:all | tail",
    "pnpm -w walk --anyway",
    "pnpm turbo run walk",
    "BOB_ASKED_FOR=walk pnpm test:all",
    "node tools/build-cache/src/cli.ts all",
    "cd tools/canon && npm test",
    "npm --prefix tools/canon test",
    "node --no-warnings tools/ai-first-tests/checks.ts",
    "cd tools/ai-first-tests && node store-checks.ts",
    "cd $T/tools/ai-first-tests; node --no-warnings trial.ts --poor",
    "node /home/user/ait/tools/ai-first-tests/model-checks.ts --part=3 > /tmp/3.out 2>&1 &",
    "node tools/ai-first-tests/run.ts --only=limit",
    "node /home/user/ait/tools/ai-first-tests/run.ts",
    "cd $T/tools/ai-first-tests && node run.ts",
    "cd $T && node trial.ts --poor",
  ])
    assert.ok(refusal(command, HERE), command);
});

test("a script is read for them", (t) => {
  const folder = mkdtempSync(join(tmpdir(), "hook-"));
  t.after(() => rmSync(folder, { recursive: true }));
  writeFileSync(join(folder, "proof.sh"), "#!/bin/bash\ncd $1/tools/ai-first-tests\nnode trial.ts --poor\n");
  assert.match(refusal("bash proof.sh /home/x", folder), /trials\.ts.*in the script proof\.sh/);
  assert.ok(refusal(`${folder}/proof.sh`, HERE));
  assert.equal(refusal("bash gone.sh", folder), null);
});

test("what goes through the record, and every ordinary command, is let through", () => {
  for (const command of [
    "pnpm check packages/x/y",
    "pnpm once tools/ai-first-tests/checks.ts",
    "cd packages/x/y && pnpm test",
    "pnpm -w once test/a.test.ts",
    "pnpm turbo canon",
    "BOB_ASKED_FOR=walk pnpm walk",
    "export BOB_ASKED_FOR=test:all; pnpm test:all",
    "env BOB_ASKED_FOR=test:all pnpm test:all",
    "node tools/ai-first-tests/run.ts --real-ai",
    "node tools/ai-first-tests/run.ts --new-ledger",
    "node tools/ai-first-tests/trials.ts --dry",
    "node tools/ai-first-tests/model.ts --model=x --store=y --dry",
    'grep -rn "node --test" docs | head',
    "git commit -m 'no node --test; pnpm test:all is for Bob'",
    "cat > notes.md <<'E'\nnode --test x\npnpm walk\nE\nls",
    "sed -n 1,20p tools/ai-first-tests/checks.ts",
    "node -e 'console.log(1)' -- --test x.test.ts",
    "node server.ts --test",
    "cd $T && node run.ts",
    "cat test/a.test.ts # node --test",
    "find . -name '*.test.ts' | wc -l",
    "find . -name '*.test.ts' -exec grep -l once {} +",
    "echo it\\'s fine && pnpm install --frozen-lockfile",
    "command grep -rn node --test docs",
    "find . -name walk.sh | xargs rm",
    "bash -lc 'ls && git status'",
    "npx biome check --write tools",
    "",
    "echo 'unclosed",
    "cat <<E",
  ])
    assert.equal(refusal(command, HERE), null, command);
});
