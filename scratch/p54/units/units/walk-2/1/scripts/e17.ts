import { browser, say, can, end, doing, openRow, main } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any;
await ann.go("/app/money/MSR-2027-0001"); const rows=p.locator("main table tr:visible",{hasText:"£36,000.00"}); console.log(await rows.count()); for(const i of [0,1]) await rows.nth(i).locator("input[type=checkbox]").check(); await doing(ann,"compare two",()=>ann.press("Compare the two"),2000);
await ann.go("/app/money/MNY-2027-4ypoo60oaxjhtqvd"); await openRow(ann,/^\s*Payment/,0); const t=await main(ann); console.log(t.slice(t.indexOf("PICK |"))); await ann.shot("e17");
await ann.go("/app/money/MSR-2027-0001"); await ann.press("Work out a total of these figures"); await say(ann,"calc","",4500); await can(ann,"calc"); await ann.shot("e17-calc");
await end();
