import { browser, say, can, end, on, docs, flat, P, figure } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await ann.press("Read a figure"); console.log(flat(await p.evaluate("[...document.querySelectorAll('main label, main legend, main p, main h2, main h3')].filter(e=>e.checkVisibility()).map(e=>e.innerText).join('\\n')")));
const f={words:"Harbour fair",paper:/budget-2026/,figure:"9000",kind:"Spending",phase:"Proposed",fiscal:"2031-32"};
await figure(ann,f,"false year"); await ann.shot("b3-false");
for(const l of ["2026-27"]){ await ann.fill("Its fiscal year, as printed",l); await p.getByRole("button",{name:"Read a figure"}).last().click(); await ann.quiet(); await say(ann,"label "+l,"",3500); await can(ann,"l",/button|money/); await ann.shot("b3-"+l);}
await end();
