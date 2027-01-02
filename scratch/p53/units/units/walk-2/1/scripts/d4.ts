import { browser, say, can, end, on, docs, flat, P, main, bringFrom, doing, inOut, openRow } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); for(const i of [0,1]) await p.locator("main table input[type=checkbox]").nth(i).check(); await ann.press("Compare the two");
await doing(ann,"one",async()=>{await p.getByRole("button",{name:"They are one amount, told more than once"}).last().click(); await ann.quiet(); const t=p.locator("textarea:visible"); if(await t.count()){console.log("asks a reason");await t.first().fill("The minutes approve this very contract at this price."); await t.first().locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click();}},3500);
await ann.go("/app/money/MSR-2027-0001"); await say(ann,"after","Only those",2500); await ann.shot("d4");
const ben = await browser.as("ben"); const q=ben.page as any; await ben.go("/app/money/MSR-2027-0001"); for(const i of [0,1]) await q.locator("main table input[type=checkbox]").nth(i).check(); await doing(ben,"ben compares",()=>ben.press("Compare the two"),2500); await doing(ben,"ben row",()=>openRow(ben,/^\s*Payment/,0),2500);
await end();
