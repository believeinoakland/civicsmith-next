cd /home/user/w4-gathering/packages/intake/gathering; export NODE_NO_WARNINGS=1; pnpm exec tsc -b test test/workers 2>&1 | grep -v UNDICI | cut -c1-700 | head -${1:-60}
