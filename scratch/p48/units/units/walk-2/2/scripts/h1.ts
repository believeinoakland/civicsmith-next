import { browser, say, can, end, on, fold, inner, flat, reasoned, after, passage } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Hold an order as an obligation"); await p.getByLabel(/^A decision or an order made/).click(); await ann.quiet(); await say(ann,"hold","HOLD AN ORDER",2800); await can(ann,"hold",/select|text|radio|check/);
for (const s of await p.locator("select:visible").all()) console.log(await s.evaluate((x:any)=>x.labels[0]?.innerText+": "+[...x.options].map((o:any)=>o.text).join(" ; ")));
await end();
