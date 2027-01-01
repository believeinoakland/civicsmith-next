import { browser, say, can, end, on, docs, flat, P, figure, main, bringFrom, doing } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await bringFrom(ann,"Harbour fair",/budget-2026/); console.log((await main(ann)).match(/Choose another.*Figures that/)?.[0]);
const act=async(fig:string,b:string,why:string)=>{ const link=p.locator("main a",{hasText:fig}).first(); const row=link.locator("xpath=ancestor::*[.//button[starts-with(normalize-space(.),'Include')]][1]"); await row.getByRole("button",{name:new RegExp("^"+b)}).first().click(); await ann.quiet(); await p.locator("textarea:visible").first().fill(why); await doing(ann,fig+" "+b,()=>p.locator("textarea:visible").first().locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click(),2500); };
await act("£90,000","Leave out","I typed a zero too many.");
console.log(await p.locator("main a",{hasText:"£9,000"}).evaluateAll((a:any)=>a.map((x:any)=>x.href)));
const l=p.locator("main li, main [class*=row]",{hasText:"FY2026-27"}).filter({hasText:"£9,000"}); console.log(await l.count());
await ann.shot("c3");
await end();
