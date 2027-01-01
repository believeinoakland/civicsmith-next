import { browser, say, can, end, on, docs, flat, P, main, openRow, doing, event } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await openRow(ann,/^\s*Payment/,0); await ann.press("Contract No. 2026-14"); await say(ann,"contract page","",1800); await can(ann,"c",/timeline|event|button/i);
await ann.shot("e2");
const t=p.locator("main a",{hasText:/timeline/i}).first(); if(await t.count()){await t.click(); await ann.quiet();} await say(ann,"timeline","",1500);
await ann.press("Record an event"); await can(ann,"form",/select|input/); console.log(await p.getByLabel("What happened").evaluate((x:any)=>[...x.options].map((o:any)=>o.text).join("; ")));
await end();
