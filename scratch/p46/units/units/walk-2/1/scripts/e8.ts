import { browser, say, can, end, on, docs, flat, P, main, doing, after, figure, whom, bring } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await ann.press("Read a figure");
await p.getByLabel("Words the document uses").first().fill("total price of the works is £72,000"); await p.getByRole("button",{name:"Look",exact:true}).first().click(); await ann.quiet(); await p.locator("label:visible",{hasText:/contract-2026-14/}).first().click(); await ann.quiet();
await ann.fill("The figure, as printed","£72,000"); await p.getByLabel("What kind of money is it?").selectOption({label:"Payment"}); await ann.quiet(); await p.getByLabel("Planned, or did it happen?").selectOption({label:"Actual"}); await ann.quiet();
await can(ann,"stage",/select/); const st=p.locator("main select"); for(let i=0;i<await st.count();i++) console.log(await st.nth(i).evaluate((x:any)=>(x.labels?.[0]?.innerText??"")+": "+[...x.options].map((o:any)=>o.text).join("; ").slice(0,300)));
const k=p.locator("main select",{hasText:/Committed/}).filter({hasText:/Paid/}).first(); await k.selectOption({label:"Committed"}); await ann.quiet();
await p.getByLabel("How settled does its source call it?").selectOption({label:"Its source doesn't say"}); await p.getByLabel("Accounting basis").selectOption({label:"Undetermined"}); await ann.fill("Period from","2026-09-01"); await ann.fill("Period until","2026-09-01");
await whom(ann,"From whom does the money come?","Port Ellery",/^City of Port Ellery/); await whom(ann,"To whom does the money go?","Dray",/Dray and Sons/); await whom(ann,"What it is about","2026-14",/2026-14/);
await say(ann,"event","What it is about",1500); await ann.shot("e8");
const e=p.locator("main select",{hasText:/Award/}).first(); console.log(await e.count()); if(await e.count()){ const o=await e.evaluate((x:any)=>[...x.options].map((o:any)=>o.text)); console.log(o); await e.selectOption({index:o.findIndex((t:string)=>/Award.*2026-14/.test(t))}); await ann.quiet(); await p.getByRole("button",{name:"Read a figure"}).last().click(); await ann.quiet(); await say(ann,"read","Recorded by",2500); const t=await main(ann); console.log(t.match(/Refused.{0,400}/)?.[0]); }
await end();
