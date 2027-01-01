import { browser, say, can, end, on, docs, flat, P, figure } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002");
const again=async(l:string)=>{await p.getByRole("button",{name:"Read a figure"}).last().click(); await ann.quiet(); const t=flat(await ann.words()); console.log("\n==",l, t.match(/Refused.{0,900}/)?.[0] ?? t.slice(t.indexOf("Money trail · fig"),t.indexOf("Money trail · fig")+3000), ann.troubles(), browser.logged()); };
const f={words:"Harbour fair",paper:/budget-2026/,figure:"£9,000",kind:"Spending",phase:"Proposed",fiscal:"2031-32"};
await figure(ann,f,"x",false);
await again("2031-32"); await ann.fill("Its fiscal year, as printed","Year 1"); await again("Year 1"); await ann.fill("Its fiscal year, as printed","Harbour fair"); await again("Harbour fair");
await ann.fill("Its fiscal year, as printed","2026-27"); await again("2026-27"); await can(ann,"l",/button|money/); await ann.shot("b4");
await end();
