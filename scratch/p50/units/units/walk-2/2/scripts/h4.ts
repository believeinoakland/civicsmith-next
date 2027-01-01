import { browser, can, end, duty, say, fold, fields, inner, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0005"); await p.getByText("Record what kind it is").first().click(); await ann.quiet(); await say(ann,"sector form","WHAT KIND OF",1800); 
await can(ann,"sec",/radio|select|text/,1500);
for (const s of await p.locator("select:visible").all()) console.log(await s.evaluate((x:any)=>x.labels[0]?.innerText+": "+[...x.options].map((o:any)=>o.text).join(" ; ")));
await end();
