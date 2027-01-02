import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any; const Q="/app/question/INQ-2027-jobltkzrol4fgmto";
await ann.go(Q); await p.getByRole("button",{name:"Cite a passage"}).last().click(); await ann.quiet(); await ann.fill("What to look for","Share of potholes"); await doing(ann,"found",()=>ann.press("Look for it"),1500); await can(ann,"c",/radio|Cite|Choose/);
const l=p.locator("label:visible, main button:visible",{hasText:/Share of potholes/}); console.log(await l.count()); if(await l.count()){await doing(ann,"chosen",()=>l.first().click(),1500); await can(ann,"c2",/radio|button/); const b=p.getByLabel(/^Cuts against/); if(await b.count()) await b.first().check(); await ann.shot("h3");}
await end();
