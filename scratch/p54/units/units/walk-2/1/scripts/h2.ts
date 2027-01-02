import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any; const Q="/app/question/INQ-2027-jobltkzrol4fgmto";
await ann.go(Q); await doing(ann,"cite",()=>p.getByRole("button",{name:"Cite a passage"}).first().click(),1800); await can(ann,"c",/input|select/);
await ann.go(Q); const d=await fold(ann,"More you can do with this question"); await inner(d,"more",3000); await fields(d); const k=p.locator("summary",{hasText:/calculation|worked out|check/i}); console.log(await k.allInnerTexts()); await ann.shot("h2");
await end();
