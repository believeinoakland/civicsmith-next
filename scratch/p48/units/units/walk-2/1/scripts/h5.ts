import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any; const Q="/app/question/INQ-2027-jobltkzrol4fgmto";
await ann.go(Q); for(const s of ["Work on this","More you can do with this question","Plan a step"]) { const d=await fold(ann,s); await inner(d,s,1800);} 
console.log(await p.evaluate("[...document.querySelectorAll('main h2,main h3,main h4')].map(e=>e.innerText).join(' | ')"));
await end();
