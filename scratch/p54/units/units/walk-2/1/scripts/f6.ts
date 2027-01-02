import { browser, say, can, end, doing, reason, main, flat, P } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go(P); await ann.press("Calculations"); await say(ann,"list","",1500); await can(ann,"c",/calculation/); const l=p.locator("main a[href*='CALC-']"); console.log(await l.count()); await l.first().click(); await ann.quiet(); await say(ann,"calc","",4500); await can(ann,"c",/button|summary/); await ann.shot("f6");
await end();
