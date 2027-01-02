import { browser, say, can, end, readIn, cap, doing, bringFrom, main, inOut } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await cap(ann,"2026-14",/2026-14/,"x"); await doing(ann,"over year",()=>ann.press("Add them up over this period"),2500); await can(ann,"x",/figures that were/i); const d=p.locator("summary",{hasText:"The figures that were counted"}).first(); if(await d.count()){await doing(ann,"counted",()=>d.click(),1500);} await ann.shot("e16");
await ann.go("/app/money/MSR-2027-0001"); await bringFrom(ann,"Pier 7 decking, second half",/payments-2026/); await say(ann,"b","Choose another",1500); const a=await p.locator("main a[href*='MNY-']").evaluateAll((x:any)=>x.map((y:any)=>y.getAttribute("href").split("/").pop())); console.log(a); await ann.shot("e16b");
for(const i of a.slice(0,3)){ await inOut(ann,i,"Include","Paid on the decking."); await bringFrom(ann,"Pier 7 decking, second half",/payments-2026/);}
await ann.go("/app/money/MSR-2027-0001"); await ann.shot("e16c"); await say(ann,"trail","THE MONEY",2500);
await end();
