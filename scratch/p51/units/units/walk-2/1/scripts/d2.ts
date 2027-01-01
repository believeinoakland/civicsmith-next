import { browser, say, can, end, on, docs, flat, P, main, bringFrom, doing, inOut, openRow } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); await doing(ann,"row1",()=>openRow(ann,/^\s*Payment/,0),3000); await doing(ann,"row2",()=>openRow(ann,/^\s*Payment/,1),3000); await can(ann,"t",/button|source|compare/i); await ann.shot("d2");
await end();
