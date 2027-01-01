import { browser, say, can, end, on, docs, flat, P, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await ann.press("Read a figure"); await say(ann,"form","Read a figure",5000); await fields(p.locator("main")); await ann.shot("b2-form");
await end();
