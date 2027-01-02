import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann=await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/people"); await p.locator("main a",{hasText:"Dray and Sons"}).first().click(); await ann.quiet(); await say(ann,"dray","",1800); await ann.press("Explore connections"); console.log(p.url()); await say(ann,"explore","",3500); await fields(p.locator("main")); await ann.shot("j1");
await end();
