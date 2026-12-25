cd /home/user/w5-publication; pnpm exec turbo run typecheck --continue > /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/tc.txt 2>&1
grep -oE "[^ ]+: error TS.*" /tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/tc.txt | sed -E "s,^(\.\./)+,," | cut -c1-400 | sort -u | head -${N:-60}
