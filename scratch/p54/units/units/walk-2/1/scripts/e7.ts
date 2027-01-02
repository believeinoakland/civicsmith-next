import { browser, say, can, end, on, docs, flat, P, main, doing, after, event } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0013"); await ann.press("Record an event"); await p.getByLabel("What happened").selectOption({label:"Award"}); await p.getByLabel("What became of it").selectOption({index:1}); await p.getByText("A document",{exact:true}).first().click(); await ann.quiet();
await p.getByLabel("Words the document uses").fill("board approved contract 2026-14 with Dray"); await p.getByRole("button",{name:"Look",exact:true}).first().click(); await ann.quiet(); 
await p.locator("label:visible",{hasText:/minutes-2026-09-14/}).first().click(); await ann.quiet(); const s=p.getByLabel("The date read in it"); console.log(await s.evaluate((x:any)=>[...x.options].map((o:any)=>o.text))); await s.selectOption({index:1});
await doing(ann,"recorded",()=>p.getByRole("button",{name:"Record an event"}).last().click(),2500); await ann.shot("e7"); await ann.go("/app/timeline/ENT-2027-0013"); await say(ann,"tl","",1500); await can(ann,"l",/^a/);
await end();
