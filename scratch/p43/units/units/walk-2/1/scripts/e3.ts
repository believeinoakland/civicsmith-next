import { browser, say, can, end, on, docs, flat, P, main, openRow, doing, event } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0013"); await p.locator("summary",{hasText:"Follow from here"}).click(); await ann.quiet(); await can(ann,"f",/^a|Follow/);
await p.locator("main a:visible",{hasText:/money/i}).first().click(); await ann.quiet(); await say(ann,"its money","",1800);
await ann.go("/app/person/ENT-2027-0013"); await ann.press("Explore connections"); await say(ann,"explore","",2500);
await end();
