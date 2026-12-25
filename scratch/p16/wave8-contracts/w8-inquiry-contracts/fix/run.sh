cd /tmp/claude-0/s/952222146101/scratchpad/wave8-contracts/w8-inquiry-contracts/fix; export NODE_OPTIONS=--no-warnings
node fix.mjs 2>&1; cd ..; node verify.mjs | grep -o "^.* formatted.*\|^items.* not by"; node check.mjs; N=$PWD; cd /home/user/w8-inquiry-contracts; pnpm exec tsc -p $N/check/tsconfig.json | cut -c1-300
