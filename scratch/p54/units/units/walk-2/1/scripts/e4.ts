import { browser, say, can, end, on, docs, flat, P, main, doing, after } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0013"); await p.locator("summary",{hasText:"Follow from here"}).click(); await p.locator("main a:visible",{hasText:/^\s*Timeline/}).first().click(); await ann.quiet(); await say(ann,"tl","",1500);
await doing(ann,"form",()=>ann.press("Record an event"),2500); await can(ann,"form",/select|input/); console.log(await p.getByLabel("What happened").evaluate((x:any)=>[...x.options].map((o:any)=>o.text).join("; ")));
await end();
