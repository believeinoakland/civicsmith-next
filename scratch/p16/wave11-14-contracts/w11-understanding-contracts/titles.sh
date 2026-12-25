cd /home/user/w11-understanding-contracts; S=/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w11-understanding-contracts
K=$( (grep -ohE 'canon:[a-z0-9]{6}' $S/*.mjs $S/source.ts | cut -c7-; echo "0ww3af
693q64
f0w48t
rmtb4v
arfayn
m3nb22") | sort -u | paste -sd,)
NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs show $K --json > $S/show.json 2>$S/show.err
node -e 'const fs=require("fs");let j=JSON.parse(fs.readFileSync(process.argv[1]+"/show.json","utf8"));const o={};(function w(x){if(Array.isArray(x))x.forEach(w);else if(x&&typeof x=="object"){if(x.key&&x.title)o[x.key]??=x.title;Object.values(x).forEach(w)}})(j);fs.writeFileSync(process.argv[1]+"/titles.json",JSON.stringify(o));console.log(Object.keys(o).length)' $S
