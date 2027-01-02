import { browser, say, can, end, on, docs, flat, P, figure, doing, bringFrom } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MNY-2027-y4o30hs7dzeu70f3"); await say(ann,"fig","",3000); await can(ann,"f"); await ann.shot("b8");
await ann.go("/app/money/MSR-2027-0002");
const base={words:"Harbour fair",paper:/budget-2026/,figure:"£9,000",kind:"Spending",phase:"Proposed",buys:"Harbour fair"};
await figure(ann,{...base,fiscal:"Year 1"},"Year 1");
for(const l of ["Harbour fair","26","2026","Year 2026-27"]){ await doing(ann,l,async()=>{await ann.fill("Its fiscal year, as printed",l); await p.getByRole("button",{name:"Read a figure"}).last().click();}); if(!(await p.getByRole("button",{name:"Choose another"}).count())){console.log("RECORDED as",l);break;} }
await ann.shot("b8-2");
await end();
