import { browser, say, can, end, on, fold, inner, flat, reasoned } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/document/INFO-2027-ghs088347eqi6f9t"); await say(ann,"order 2","",2600); await can(ann,"v",/ouch|name/);
const v = p.getByRole("button",{name:/[Vv]ouch/}).first(); if (await v.count()) { await v.click(); await ann.quiet(); await say(ann,"vouch","",1200); await can(ann,"v2",/ouch|text|radio|check/,1500); }
await ann.shot("order2");
await end();
