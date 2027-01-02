import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); const row=p.locator("main a",{hasText:"Did the Town repair 90%"}).first().locator("xpath=ancestor::*[.//button][1]"); await doing(ann,"draw",()=>row.getByRole("button",{name:"Draw on it"}).first().click(),900); await p.locator("main a",{hasText:"Did the Town repair 90%"}).first().click(); await ann.quiet(); console.log(p.url()); await can(ann,"q",/check|expert/i); const s=p.locator("main summary",{hasText:/check/i}); console.log(await s.allInnerTexts()); await say(ann,"q","Checks asked for",600);
const b=p.locator("main summary, main button",{hasText:/Ask for a check/}).first(); if(await b.count()){ await doing(ann,"ask check",()=>b.click(),900); await can(ann,"f",/select|input \| text|textarea|check/); await ann.shot("h6"); }
await end();
