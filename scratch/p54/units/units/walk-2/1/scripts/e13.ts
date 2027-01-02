import { browser, say, can, end, on, docs, flat, P, main, doing, withdrawRow, openRow, whom, reason, bringFrom, inOut, bring, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MNY-2027-poe7qka7z0123o8u"); await withdrawRow(ann,0,"Read in again, tied to the award.");
await bring(ann,"invoice-marlow-rope-works.pdf"); await p.getByLabel(/^Somebody sent it to me/).check(); await ann.quiet(); await fields(p.locator("main")); await p.getByLabel(/^B: they could/).check(); const w=p.getByLabel("Who or where it came from"); if(await w.count()) await w.first().fill("Ada Brill, Marlow Rope Works"); await ann.press("Add this file"); await p.waitForTimeout(2500); await ann.quiet(); await say(ann,"invoice","Captured",500); await can(ann,"i",/Open it/);
await end();
