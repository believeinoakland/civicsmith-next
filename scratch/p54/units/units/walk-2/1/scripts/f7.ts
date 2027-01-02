import { browser, say, can, end, doing, reason, main, flat, P } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/find"); await can(ann,"find",/input|select|button|tab/); const q=p.locator("main input[type=text], main input[type=search]").first(); await q.fill("Paid to Dray and Sons, last quarter"); await q.press("Enter"); await ann.quiet(); await say(ann,"found","",1800);
await ann.go("/app/money/MSR-2027-0003"); await can(ann,"trail links",/calculation/i); await ann.go(P); await can(ann,"proj",/CALC/);
await ann.go("/app/calculation/CALC-2027-439wdm9earlkccr3"); await reason(ann,"accept",()=>p.getByRole("button",{name:/^Accept this calculation/}).click(),"I checked both rows against the town's list."); await ann.shot("f7");
await end();
