import { browser, say, can, end, on, docs, flat, P, main, doing, after, event } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
const begin=async()=>{await ann.go("/app/timeline/ENT-2027-0013"); await ann.press("Record an event"); await p.getByLabel("What happened").selectOption({label:"Award"}); await p.getByLabel("What became of it").selectOption({index:1}); await p.getByText("A document",{exact:true}).first().click(); await ann.quiet();};
await begin();
await p.getByLabel("Words the document uses").fill("sitting of 14 September 2026"); await p.getByRole("button",{name:"Look",exact:true}).first().click(); await ann.quiet(); await say(ann,"header passages","Choose one",900);
await p.getByLabel("Words the document uses").fill("board approved contract 2026-14 with Dray"); await p.getByRole("button",{name:"Look",exact:true}).first().click(); await ann.quiet(); await say(ann,"passages","Choose one",1200);
await p.locator("label:visible",{hasText:/minutes-2026-09-14/}).first().click(); await ann.quiet();
await ann.fill("The day it gives","2026-09-14"); await p.getByLabel("Which date it is").selectOption({label:"Adopted"}); await doing(ann,"date",()=>ann.press("Record this date"),2000); await ann.shot("e6"); await can(ann,"s",/select/);
await end();
