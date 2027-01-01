import { browser, say, can, end, on, docs, flat, P, figure, doing, bringFrom } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await doing(ann,"brought",()=>bringFrom(ann,"Harbour fair",/budget-2026/),2500); await can(ann,"b",/button|money\//); await ann.shot("b7");
await end();
