import {parse} from "./parse.mjs";const P="/home/user/w14-action-contracts/docs/engineering/slices/splits/contracts/slice-";
const src=parse("/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w14-action-contracts/source.ts");const all=["action-keeping","action","litigation-holds","action-dates"].flatMap(f=>parse(P+f+".ts"));
const n=s=>s.replace(/^\s*(\/\*\*|\*)\s?/gm,"").replace(/\s+/g,"").replace(/,(?=[)}\]>])/g,"").replace(/=\|/g,"=").replace(/\(\|/g,"(").replace(/^export/,"");
const by={};for(const i of all)(by[i.name]??=[]).push(i);let same=0,ch=[],gone=[];for(const i of src){if(!by[i.name]){gone.push(i.name);continue}if(by[i.name].some(x=>n(x.text).replace("export","")===n(i.text).replace("export","")))same++;else ch.push(i.name)}
const sn=new Set(src.map(i=>i.name));console.log(src.length,"same",same,"changed",ch.length,"gone",gone,"new",[...new Set(all.map(i=>i.name))].filter(x=>!sn.has(x)).length);
import e from "./edited.json" with {type:"json"};console.log("newly changed",ch.filter(x=>!e[x]),"edited but same",Object.keys(e).filter(x=>!ch.includes(x)));
