import { browser, say, can, end, on, docs, flat, P, main, bring, doing } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await doing(ann,"cap",()=>ann.press("Committed against paid")); await can(ann,"c",/input|select|radio|Look/);
const f=p.getByLabel("A name").first(); await f.fill("2026-14"); await ann.press("Look"); await p.locator("label:visible",{hasText:/2026-14/}).first().click(); await ann.quiet(); await say(ann,"chosen","COMMITTED AGAINST",2500); await can(ann,"c2",/button/); await ann.shot("e1");
await end();
