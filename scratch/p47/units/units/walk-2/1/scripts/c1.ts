import { browser, say, can, end, on, docs, flat, P, figure, main } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002");
const base={words:"Harbour fair",paper:/budget-2026/,figure:"£9,000",kind:"Spending",phase:"Proposed",buys:"Harbour fair"};
await figure(ann,{...base,fiscal:"Year 1"},"Year 1",false);
for(const l of ["Harbour fair","Year 2026-27","FY2026-27","2026/27"]){ await ann.fill("Its fiscal year, as printed",l); await p.getByRole("button",{name:"Read a figure"}).last().click(); await ann.quiet(); const t=await main(ann); const i=t.indexOf("Refused."); console.log("\n##",l,i<0?"RECORDED? "+t.slice(-900):t.slice(i,i+400)); if(l==="Year 2026-27") await ann.shot("c1-year"); if(i<0)break; }
await end();
