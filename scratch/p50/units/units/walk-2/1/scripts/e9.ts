import { browser, say, can, end, on, docs, flat, P, main, doing, bringFrom, withdrawRow, openRow } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await bringFrom(ann,"total price of the works",/contract-2026-14/); await say(ann,"b","Choose another",900); const a=await p.locator("main a",{hasText:"£72,000"}).evaluateAll((x:any)=>x.map((y:any)=>y.innerText+" "+y.getAttribute("href"))); console.log(a);
await end();
