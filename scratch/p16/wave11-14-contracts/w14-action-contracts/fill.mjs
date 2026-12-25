import {execSync} from "node:child_process";import fs from "node:fs";
const S="/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w14-action-contracts",F="/home/user/w14-action-contracts/docs/engineering/slices/port/owed/w14-action-contracts.md";
const o=execSync(`node --no-warnings ${S}/run.mjs 2>/dev/null`).toString();console.log(o);const v={};for(const [k,n] of [["K","slice-action-keeping"],["A","slice-action"],["H","slice-litigation-holds"],["D","slice-action-dates"]]){const m=o.match(new RegExp(`^${n}\\.ts formatted (\\d+) bound ~ (\\d+)`,"m"));v[k]=+m[1];v[k+"B"]=+m[2];}
let t=fs.readFileSync(F,"utf8");const c=n=>n.toLocaleString("en-US");for(const k of ["K","A","H","D"]){t=t.replace(`@${k}B |`,c(v[k+"B"])+" |").replace(`@${k} |`,c(v[k])+" |");const l=k.toLowerCase();t=t.replace(`(@${l}b bound)`,`(${Math.round(v[k+"B"]/1000)} bound)`).replace(`(@${l}b)`,`(${Math.round(v[k+"B"]/1000)})`).replace(`@${l} (`,`${Math.round(v[k]/1000)} (`)}
fs.writeFileSync(F,t);
