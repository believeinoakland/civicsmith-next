cd /home/user/w5-document-deletion; T=/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-document-deletion/tc.txt
pnpm exec turbo run typecheck --continue "$@" > $T 2>&1
grep -oE "[^ ]+: error TS.*" $T | sed -E "s,^(\.\./)+,," | cut -c1-300 | sort -u | head -80; tail -5 $T
