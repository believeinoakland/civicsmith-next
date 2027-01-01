import { browser, say, can, end, on, docs, flat, P, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go(P); await ann.press("Money trail"); await ann.fill("Name of the trail","The harbour's money, 2026-27"); await p.getByRole("button",{name:/^Start a money trail/}).click(); await ann.quiet(); await say(ann,"begun","",2500); await can(ann,"begun");
const t=p.locator("textarea:visible"); if(await t.count()){await t.first().fill("To see what was promised and what was paid for the harbour."); await p.getByRole("button",{name:/^Start a money trail/}).last().click(); await ann.quiet(); await say(ann,"begun2","",2500); await can(ann,"begun2");}
await end();
