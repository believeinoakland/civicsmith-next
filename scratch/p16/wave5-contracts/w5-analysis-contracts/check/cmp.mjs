import fs from "fs";
const D="/home/user/w5-analysis-contracts/docs/engineering/slices/splits/contracts/";
const C="/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-analysis-contracts/check/";
function parse(f){const L=fs.readFileSync(f,"utf8").split("\n");const items={};let buf=[],cur=null,i=0;
 // skip imports: start at first section
 let s=L.findIndex(l=>/^\/\/ ---- /.test(l));const head=L.slice(0,s).join("\n");let sec="";
 let block=[];for(let k=s;k<L.length;k++){const l=L[k];if(/^\/\/ ---- /.test(l)){sec=l;if(block.filter(x=>x.trim()).length)flush();block=[];continue}
  if(/^(\/\*\*|\/\/ canon)/.test(l)&&block.some(x=>/^export /.test(x)))flush();
  if(/^export /.test(l)&&block.some(x=>/^export /.test(x)))flush();
  block.push(l)}flush();
 function flush(){const t=block.join("\n").trim();block=[];if(!t)return;const m=t.match(/^export (?:declare )?(?:const|type|function|class|interface) (\w+)/m);items[m?m[1]:"??"+t.slice(0,40)]={sec,t}}
 return{head,items}}
const S=parse(C+"source.ts");const P={};for(const n of["datasets","analysis","patterns"])P[n]=parse(D+"substrate-"+n+".ts");
console.log("source",Object.keys(S.items).length);
const out=[];
for(const[n,p]of Object.entries(P)){console.log(n,Object.keys(p.items).length,"new:",Object.keys(p.items).filter(k=>!S.items[k]).join())}
for(const k in S.items){const w=Object.keys(P).filter(n=>P[n].items[k]);if(w.length!=1)console.log(k,w.join()||"MISSING")
 for(const n of w){if(P[n].items[k].t!==S.items[k].t){fs.writeFileSync("/tmp/a.txt",S.items[k].t.replace(/\n \*  /g,"\n").replace(/ +/g,"\n")+"\n");
  out.push("=== "+k+" in "+n+"\n--- src\n"+S.items[k].t+"\n--- paper\n"+P[n].items[k].t+"\n")}
  if(P[n].items[k].sec!==S.items[k].sec)out.push("SEC "+k+" "+S.items[k].sec+" -> "+P[n].items[k].sec)}
 const sc=[...S.items[k].t.matchAll(/canon:\w+/g)].map(x=>x[0]);const pc=w.flatMap(n=>[...P[n].items[k].t.matchAll(/canon:\w+/g)].map(x=>x[0]));for(const c of sc)if(!pc.includes(c))console.log("canon lost",k,c)}
fs.writeFileSync(C+"diff.txt",out.join("\n"));console.log(out.length);
fs.writeFileSync(C+"head.txt",S.head.split("import ")[0]);
