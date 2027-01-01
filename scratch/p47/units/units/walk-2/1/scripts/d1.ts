import { browser, say, can, end, on, docs, flat, P, main, bringFrom, doing, inOut, openRow } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await say(ann,"trail","",3500); await can(ann,"t",/money|button|document/); await ann.shot("d1"); const phone=await browser.as("ann","phone"); await phone.go("/app/money/MSR-2027-0001"); await phone.shot("d1-phone");
const n=await p.locator("main table tbody button").count(); console.log(n);
for(const r of await p.locator("main table button").allInnerTexts()) console.log("btn",flat(r));
await end();
