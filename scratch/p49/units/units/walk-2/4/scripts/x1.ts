import {browser,end,PP,say,can,fold,inner,fields,D} from "./lib.ts";
for (const w of ["ben","ann","fay"]) { const a=await browser.as(w); await a.go("/app/document/"+D.told); const d=await fold(a,"Remove it for good").catch(()=>null as any); if(!d){console.log(w,"no fold");continue;} await inner(d,w,2200); if(w==="ben") await fields(d); await a.shot("x1-"+w); }
const c=await browser.as("cleo"); await c.go("/app/notes"); await say(c,"notes","",1500); await can(c,"notes",/input|textarea|select|button/); await end();
