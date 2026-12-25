cd /tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-publication-contracts; S=$PWD; R=/home/user/w5-publication-contracts
node cut.mjs 2>&1 | grep -v -i warn > cut.log || true; head -2 cut.log; grep -A3 Error cut.log
for p in slice-public-docket slice-publication; do (cd $R && pnpm exec biome format --stdin-file-path=packages/x/contract.ts < $S/$p.raw.ts > $S/$p.ts); wc -c $p.ts; done
