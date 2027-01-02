import { browser, say, can, end, doing, reason, main, flat, P, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/calculation"); await ann.press("Declare the table"); await ann.fill("Words the document uses","R-0001 Ropewalk"); await ann.press("Look"); await p.locator("label:visible",{hasText:/pothole-reports/}).first().click(); await ann.quiet(); await say(ann,"src","DECLARE THE TABLE",1800);
await ann.press("Go on to the columns"); await say(ann,"cols","DECLARE THE TABLE",3500); await fields(p.locator("main")); await ann.shot("g4");
await end();
