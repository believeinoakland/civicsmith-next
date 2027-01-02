import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any; const Q="/app/question/INQ-2027-jobltkzrol4fgmto";
await ann.go(Q); await p.getByRole("button",{name:"Cite a passage"}).last().click(); await ann.quiet(); await ann.fill("What to look for","Share of potholes"); await ann.press("Look for it"); await doing(ann,"chosen",()=>ann.press("Choose this"),1500); await can(ann,"c2",/radio|button \| button \| Cite/); const b=p.getByLabel(/^(Cuts against|It cuts against)/); console.log(await b.count()); if(await b.count()){ await b.first().check(); await p.getByRole("button",{name:/^Cite (this|it)/}).first().click(); await ann.quiet(); }
await say(ann,"q","WHAT EACH OF THESE",3000); await ann.shot("h4");
await end();
