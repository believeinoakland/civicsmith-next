import {browser,end,PP,fold,say,C,files} from "./lib.ts";
const a=await browser.as("gil"); const p=PP(a);
for (const k of ["nell","ivo"] as const) { await a.go("/app/document/"+C[k]); await say(a,k,"",2300); await a.shot("f6-"+k); const all=await a.words(); for (const w of ["Bollard","Orrin","orrin","Tamblyn","tamblyn","Lantern"]) if (all.includes(w)) console.log("ON PAGE:",w, all.slice(Math.max(0,all.indexOf(w)-60),all.indexOf(w)+40).replace(/\n/g,"|")); 
 await a.go("/app/file/"+C[k]); await say(a,"file "+k,"",500); const c=p.getByLabel(/^I will open it on my own/); if(await c.count()){await c.check(); await p.getByLabel(/^I will not switch/).check(); await a.press(/^Go on, accepting/); await a.quiet();} await files(a,"gil-"+k); }
await end();
