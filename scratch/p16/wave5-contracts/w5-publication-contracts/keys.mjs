import { readFileSync } from "node:fs";
const T = new Map(JSON.parse(readFileSync("titles.json","utf8")).map((e)=>[e.key,e]));
const imp = ["22ezgr","d9hd76","m6fqwb","yp24rn","5mwm51","fp4kz9","jc4gqp"];
const res = {};
for (const p of ["slice-public-docket","slice-publication"]) { const s=readFileSync(p+".ts","utf8"); const by=new Map(); const blocks=s.split(/\n\n/); for (const b of blocks){ const ks=[...b.matchAll(/canon:([0-9a-z]{6})/g)].map(m=>m[1]); const n=(b.match(/^export (?:declare )?(?:const|type) (\w+)/m)||[])[1]; for (const k of ks){ const e=T.get(k); const under=[k,...(e?.path??[]).map(x=>x.key)]; const top=imp.filter(i=>under.includes(i)); for (const t of top.length?top:["elsewhere"]) { (by.get(t)??by.set(t,new Map()).get(t)).set(k,(by.get(t).get(k)??0)+1);} } } res[p]=by; }
for (const [p,by] of Object.entries(res)) for (const [t,m] of by) console.log(p,t,t==="elsewhere"?[...m.keys()].map(k=>k+" < "+(T.get(k)?.path?.at(-1)?.title??"")).join("; "):[...m].map(([k,n])=>k+"x"+n).join(" "));
