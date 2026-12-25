F=/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture
cd /home/user/w4-capture/packages/intake/capture
pnpm exec biome check --write . 2>&1 | grep -vE "Warning|trace" | tail -40
npx tsc -b test test/workers 2>&1 | grep error
for t in "$@"; do node --test test/$t.test.ts > $F/fix/$t.out 2>&1 & done; wait
for t in "$@"; do echo "=== $t"; grep -E "^# (pass|fail)" $F/fix/$t.out; grep -A25 "^    not ok" $F/fix/$t.out | grep -vE "duration|stack|node:"; done
