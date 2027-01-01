import {browser,say,end,PP,D,fold,can} from "./lib.ts";
import { writeFileSync } from "node:fs";
const a=await browser.as("ben"); const p=PP(a);
// Every answer that carries a file's bytes is kept.
let n=0; p.on("response",async(r:any)=>{const t=(r.headers()["content-type"]||"");if(/octet|pdf|image/.test(t)&&!/svg/.test(t)){const b=await r.body().catch(()=>null); if(b){const f=`../own/look-${n++}`;writeFileSync(f,b);console.log("BYTES",r.status(),r.url().slice(0,160),JSON.stringify(r.headers()).slice(0,300),(r.request().postData()||"").slice(0,200),f,b.length);}}});
p.on("download",async(d:any)=>{console.log("DOWNLOAD",d.suggestedFilename());await d.saveAs("../own/dl-"+(n++)+"-"+d.suggestedFilename());});
await a.go("/app/document/"+D.letter); const d=await fold(a,"Make a copy with parts covered"); await d.getByRole("link",{name:"Look at the copy"}).click(); await p.waitForTimeout(2500); await a.quiet(); await say(a,"look","",3000); await can(a,"look",/button|main|link/,1500); await a.shot("e5-look");
for (const w of [/^Open the (copy|original)/,/Save|Download|take it/i,/^Show/]) { const b=p.locator("main").getByRole("button",{name:w}); if(await b.count()){console.log("press",await b.first().innerText()); await b.first().click(); await p.waitForTimeout(2500); await a.quiet(); await say(a,"after","THE ",1500); await a.shot("e5-"+w.source.replace(/\W/g,"")); } }
await end();
