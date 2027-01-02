import {readFileSync,existsSync,realpathSync} from "node:fs";
const [root,U]=process.argv.slice(2);const words=f=>readFileSync(f,"utf8").trim().split(/\s+/);
const now=new Set(words(U+"/groups-now.txt"));const all=words(U+"/groups.txt").filter(x=>!now.has(x));
const done=JSON.parse(readFileSync(U+"/runs/first53/state.json"));
const pend=new Set(readFileSync(U+"/first-p53.txt","utf8").trim().split("\n").filter(l=>!done[l]).map(l=>"packages/"+l.split(" ")[0]));
const memo=new Map();function rests(d){const r=realpathSync(d);if(memo.has(r))return memo.get(r);const s=new Set();memo.set(r,s);const j=JSON.parse(readFileSync(r+"/package.json"));
for(const id of Object.keys({...j.dependencies,...j.devDependencies}))if(id.startsWith("@civicsmith/")){const n=r+"/node_modules/"+id;if(existsSync(n)){s.add(realpathSync(n).slice(root.length+1));for(const x of rests(n))s.add(x)}}return s}
for(const p of all){const r=rests(root+"/"+p);const b=[...pend].filter(x=>r.has(x)||x===p);console.log(p, b.length?"waits: "+b.length:"FREE", b.slice(0,3).join(" "))}
