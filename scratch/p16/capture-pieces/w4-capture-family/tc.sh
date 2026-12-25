cd /home/user/w4-capture-family
for p in "$@"; do (cd packages/$p; [ -f test/tsconfig.json ] && t=test || t=.; echo "== $p"; pnpm exec tsc -b $t 2>&1 | grep -v UNDICI | cut -c1-420 | head -30); done
