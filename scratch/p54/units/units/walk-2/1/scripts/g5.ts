import { browser, say, can, end, doing, reason, main, flat, P, fields } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/calculation"); await ann.press("Declare the table"); await ann.fill("Words the document uses","R-0001 Ropewalk"); await ann.press("Look"); await p.locator("label:visible",{hasText:/pothole-reports/}).first().click(); await ann.quiet(); 
await doing(ann,"empty",()=>ann.press("Go on to the columns"),500); console.log("focus", await p.evaluate("document.activeElement?.outerHTML.slice(0,200)"));
await ann.fill("The names of its columns","Report\nStreet\nReported\nMended\nDays"); await doing(ann,"cols",()=>ann.press("Go on to the columns"),3500); await fields(p.locator("main")); await ann.shot("g5");
await end();
