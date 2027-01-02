import { browser, say, can, end, on, docs } from "./lib.ts";
const ann = await browser.as("ann");
await say(ann,"home","",1500);
await ann.go("/app/guides"); await say(ann,"guides","",3500); await can(ann,"guides",/money|claim/i);
await ann.go("/app/projects"); await ann.press("Pier 7"); await say(ann,"pier","",2500); await can(ann,"pier");
await end();
