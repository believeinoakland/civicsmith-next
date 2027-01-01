import { browser, say, can, end, doing, reason, main, flat, P } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/calculation/MSR-2027-0003");
await ann.fill("What is worked out","Paid to Dray and Sons, last quarter of 2026"); await p.getByLabel("From",{exact:true}).fill("2026-10-01"); await p.getByLabel("To",{exact:true}).fill("2026-12-31"); await ann.fill("What counts","Payments on Contract No. 2026-14");
await p.getByLabel("Over which period are they taken?").selectOption({label:"A period you name, such as an election cycle"}); await ann.quiet(); await ann.fill("The first day of the period","2026-10-01"); await ann.fill("The last day of the period","2026-12-31"); await p.getByLabel(/made one/).first().selectOption({label:"Add up"});await ann.quiet();
await ann.fill("How you worked it out","Payments of the last quarter alone."); await p.getByRole("button",{name:/^Work it out/}).first().click(); await ann.quiet(); await can(ann,"now",/textarea|button/); const u=()=>p.url(); console.log(u());
const ts=p.locator("main textarea:visible"); console.log(await ts.count()); if(/MSR/.test(u())){ const r=p.getByLabel("Your reason"); await r.fill("To see what the last quarter cost."); await r.locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click(); await ann.quiet(); }
console.log(u()); await say(ann,"calc","",4500); await can(ann,"c",/button|summary/); await ann.shot("f5-2"); await end();
