import { browser, say, can, end, on, docs, flat, guide, rung, tab } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/project/"+on.project[0]); await ann.press("Add a document"); await tab(ann,"A file or photo"); await say(ann,"file","",1800); await can(ann,"file",/input|select|button/);
await ann.give("/home/user/walk-2-data/to-bring-in/budget-2026-27.xlsx"); await p.waitForTimeout(1500); await ann.quiet(); await say(ann,"given","",2500); await can(ann,"given",/input|select|button|document/); await ann.shot("a7-given");
await end();
