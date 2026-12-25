set -e
S=/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-escalation-contracts
cd $S; python3 make.py; cd /home/user/six-escalation-contracts
pnpm exec biome format --stdin-file-path=packages/x/contract.ts < $S/paper.raw.ts > $S/paper.ts 2>/dev/null
wc -c $S/paper.ts; awk 'length>120 && !/^\/\/ (canon|\|)/' $S/paper.ts
