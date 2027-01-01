import { browser, say, can, end, on, docs, flat, P, main, bringFrom, doing, inOut, openRow } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await doing(ann,"picked",async()=>{for(const i of [0,1]) await p.locator("main table input[type=checkbox]").nth(i).check();});
await can(ann,"t",/compare|together|picked|one/i); const c=p.getByRole("button",{name:/Compare/}); console.log(await c.allInnerTexts()); if(await c.count()){await doing(ann,"compare",()=>c.first().click(),3500);} await can(ann,"c",/button|radio|select|input/); await ann.shot("d3");
await end();
