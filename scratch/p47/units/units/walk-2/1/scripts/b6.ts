import { browser, say, can, end, on, docs, flat, P, figure, doing, after } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await doing(ann,"bring",()=>ann.press("Bring in a figure you hold")); await can(ann,"b",/input|select|button/);
const d=p.getByLabel(/document/i); console.log(await d.count());
await end();
