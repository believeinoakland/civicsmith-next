cd /tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w14-action-contracts
node --no-warnings tc.mjs w13b && cp package.json tc/ && node --no-warnings users.mjs && cd tc && ./node_modules/.bin/tsc -p tsconfig.json > ../tc.out 2>&1
grep -E '(slice-(action|litig|filings|plans|escalation)[^(]*|use)\.ts\(' ../tc.out; echo tc done; wc -l ../tc.out
