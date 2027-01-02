import { browser, say, can, end, on, docs, flat, P, figure } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await say(ann,"trail","figures included",2500); await can(ann,"t",/./,3000); await ann.shot("b5-trail");
await end();
