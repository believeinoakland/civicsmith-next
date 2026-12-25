import {K} from "./k.mjs";import {A} from "./a.mjs";import {Hh} from "./h.mjs";import {D} from "./d.mjs";import {SRC,used,edited,newItems} from "./lib.mjs";import fs from "node:fs";
const out={k:K(),a:A(),h:Hh(),d:D()};
const multi=Object.entries(used).filter(([,v])=>v.length>1).map(([n,v])=>n+": "+v.join());const miss=Object.keys(SRC).filter(n=>!used[n]);
console.log("not placed",miss);console.log("in several",multi);
const same=Object.keys(used).filter(n=>!edited[n]);console.log("placed",Object.keys(used).length,"unchanged",same.length,"changed",Object.keys(edited).length);
const by={};for(const [n,v] of Object.entries(used))for(const p of v)by[p]=(by[p]??0)+1;console.log(by,"new",Object.fromEntries(["K","A","H","D"].map(p=>[p,Object.values(newItems).filter(v=>v.includes(p)).length])));
// unchanged text check
for(const n of same){const p=used[n][0].toLowerCase();const norm=s=>s.replace(/\s+/g,"").replace(/,(?=[)}\]>])/g,"").replace(/=\|/g,"=").replace(/\(\|/g,"(");if(!norm(out[p]).includes(norm(SRC[n].text)))console.log("text differs",n)}
fs.writeFileSync(new URL("./edited.json",import.meta.url).pathname,JSON.stringify(edited,null,1));fs.writeFileSync(new URL("./newitems.json",import.meta.url).pathname,JSON.stringify(newItems));fs.writeFileSync(new URL("./used.json",import.meta.url).pathname,JSON.stringify(used));
