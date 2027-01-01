import { browser, say, can, end, doing, reason, main, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await ann.press("Work out a total of these figures");
await ann.fill("What is worked out","Paid to Dray and Sons, last quarter of 2026"); await p.getByLabel("From",{exact:true}).fill("2026-10-01"); await p.getByLabel("To",{exact:true}).fill("2026-12-31"); await ann.fill("What counts","Payments on Contract No. 2026-14"); await doing(ann,"quarter",()=>p.getByLabel("Over which period are they taken?").selectOption({label:"Quarter"}));
const s=p.locator("main select:visible"); for(let i=0;i<await s.count();i++) console.log(await s.nth(i).evaluate((x:any)=>x.labels?.[0]?.innerText+" : "+[...x.options].map((o:any)=>o.text).join("; ")));
const m=p.getByLabel(/made one/); console.log(await m.count()); if(await m.count()){ await m.first().selectOption({label:"Added up"}).catch(async()=>m.first().selectOption({index:1})); await ann.quiet();
await doing(ann,"look first",()=>ann.press("Look at its figures first"),2500); await ann.shot("f1");
await reason(ann,"worked out",()=>p.getByRole("button",{name:/^Work it out/}).first().click(),"To see what the last quarter cost.",4000); console.log(p.url()); await ann.shot("f1-2");}
await end();
