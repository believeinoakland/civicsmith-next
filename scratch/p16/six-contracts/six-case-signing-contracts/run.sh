S=/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-case-signing-contracts; W=/home/user/six-case-signing-contracts
python3 $S/build.py && cd $W && NODE_NO_WARNINGS=1 pnpm -s exec biome format --stdin-file-path=packages/x/contract.ts < $S/paper.raw.ts > $S/paper.ts 2>$S/fmt.err; wc -c < $S/paper.ts
