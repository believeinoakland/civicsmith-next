cd /tmp/claude-0/s/952222146101/scratchpad/wave9-contracts/w9-registers-contracts; node build.mjs 2>&1 | grep -v 'UNDICI\|trace-warn' | grep -v '^ *at \|^$\|Node.js\|for(const\|\^' | head -${1:-30}
