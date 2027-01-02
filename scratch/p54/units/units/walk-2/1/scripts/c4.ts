import { browser, say, can, end, on, docs, flat, P, main, bringFrom, doing, inOut, openRow } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MSR-2027-0002"); await bringFrom(ann,"Harbour fair",/budget-2026/); await inOut(ann,"MNY-2027-p8zx82zqo1wxsv1t","Include","The town's fair is on the harbour's ledger.");
await inOut(ann,"MNY-2027-y4o30hs7dzeu70f3","Leave out","The year was a slip of mine.");
await ann.go("/app/money/MNY-2027-y4o30hs7dzeu70f3"); await openRow(ann,/^\s*Spending/); await doing(ann,"withdraw",async()=>{await p.getByRole("button",{name:/^Withdraw this figure/}).click(); await ann.quiet(); await p.locator("textarea:visible").first().fill("I gave the wrong year."); await p.locator("textarea:visible").first().locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click();});
await ann.go("/app/money/MSR-2027-0002"); await say(ann,"trail","figures included",3000); await ann.shot("c4");
await end();
