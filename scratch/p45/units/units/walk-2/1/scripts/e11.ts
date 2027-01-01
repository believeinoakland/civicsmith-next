import { browser, say, can, end, on, docs, flat, P, main, doing, withdrawRow, openRow, whom, reason, bringFrom, inOut } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const cap=async(l:string,no:RegExp)=>{await ann.go("/app/money/MSR-2027-0001"); await ann.press("Committed against paid"); await p.getByLabel("A name").first().fill(l); await ann.press("Look"); await p.locator("label:visible",{hasText:no}).first().click(); await ann.quiet(); const t=await main(ann); const i=t.indexOf("Choose another"); console.log("\n## "+l, t.slice(i,t.indexOf("What is noticed")));await ann.shot("e11-"+l);};
await cap("2026-14",/2026-14/); await cap("2025-31",/2025-31/);
await ann.go("/app/money/MSR-2027-0001"); await bringFrom(ann,"total price of the works",/contract-2026-14/); const a=await p.locator("main a",{hasText:"£72,000"}).evaluateAll((x:any)=>x.map((y:any)=>y.getAttribute("href").split("/").pop())); console.log(a); if(a.length) await inOut(ann,a[0],"Include","The price, now tied to its award.");
await end();
