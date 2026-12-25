S=/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w13-case-preparation-contracts; cd $S; export NODE_NO_WARNINGS=1
node build.mjs $1 > build.out 2>&1; grep -E 'bound|unknown|long|taken|Error|title|none:' -A1 build.out | cut -c1-420
cp out/*.ts beneath/; node tc.mjs beneath && cd tc && (./node_modules/.bin/tsc -p tsconfig.json > ../tc.out 2>&1; true); grep -E '(slice-case-(evidence|checks|preparation)|use)\.ts\(' ../tc.out | sort -u | cut -c1-300 | head -30; echo tc done
