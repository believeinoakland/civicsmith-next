import {browser,say,end,D} from "./lib.ts";
const a=await browser.as("ann");
for (const k of ["empty","infected","zip","told"] as const) { await a.go("/app/document/"+D[k]); await say(a,k,"",k==="told"?6000:2600); await a.shot("a4-"+k); }
await a.go("/app/archive/"+D.zip); await say(a,"archive","",2500); await a.go("/app/file/"+D.infected); await say(a,"file","",2500); await a.shot("a4-file"); await end();
