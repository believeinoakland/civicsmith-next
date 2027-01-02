import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); console.log(await p.locator("main a[href*='INQ-']").evaluateAll((x:any)=>x.map((y:any)=>y.innerText+" -> "+y.getAttribute("href"))));
await ann.press("Open it"); console.log(p.url()); const b=p.locator("main summary",{hasText:/Ask for a check/}).first(); console.log(await b.count()); if(await b.count()){ await b.click(); await ann.quiet(); const q=p.getByLabel(/field/i).last(); const d=b.locator("xpath=.."); await fields(d); await inner(d,"form",900);
 await d.locator("input[type=text]").first().fill("accounting"); await d.locator("textarea").first().fill("Is 124 of 200 a fair count of what the Town claims?"); await doing(ann,"asked",()=>d.getByRole("button").last().click(),900); await say(ann,"q","Checks asked for",700); await ann.shot("h7");}
const dan=await browser.as("dan"); const q=dan.page as any; await dan.go("/app/queue"); await say(dan,"dan queue","",2500); await can(dan,"dq",/check|INQ|PROJ|button/); await dan.shot("h7-dan");
await end();
