import { browser, say, can, end, on, docs, flat, P, figure, main, bringFrom, doing } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002");
await figure(ann,{words:"Harbour fair",paper:/budget-2026/,figure:"£90,000",kind:"Spending",phase:"Proposed",buys:"Harbour fair",fiscal:"FY2026-27"},"90,000",true); await p.locator("main button",{hasText:/^\s*Spending/}).first().click(); await ann.quiet(); const t=await main(ann); console.log(t.slice(t.indexOf("PICK |"))); await ann.shot("c2");
await end();
