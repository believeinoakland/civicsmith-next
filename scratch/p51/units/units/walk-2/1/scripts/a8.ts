import { browser, say, can, end, on, docs, flat, guide, rung, bring, tab } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
for (const f of ["budget-2026-27.xlsx","press-release-potholes.pdf"]) { await bring(ann,f);
 if(f[0]==="b"){await ann.press("Add this file"); await say(ann,"pressed without choices","How you got it",1500);}
 await p.getByLabel(/^I downloaded it from a website/).check(); await p.getByLabel(/^B: they could/).check(); await ann.quiet(); await can(ann,"after",/^input|select/);
 const u=p.getByLabel(/address|site|from/i); for(let i=0;i<await u.count();i++) if((await u.nth(i).getAttribute("type"))==="text"){console.log("text field",i, await u.nth(i).evaluate((x:any)=>x.labels?.[0]?.innerText)); await u.nth(i).fill("https://www.port-ellery.example/"+f);}
 await ann.press("Add this file"); await p.waitForTimeout(2500); await ann.quiet(); await say(ann,"added "+f,"",3500); await can(ann,"now",/document|file|held/); await ann.shot("a8-"+f);}
await end();
