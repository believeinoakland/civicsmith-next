import { browser, say, can, end, on, docs, flat, P, figure, doing, bringFrom } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/money/MNY-2027-y4o30hs7dzeu70f3"); await doing(ann,"row opened",()=>p.locator("main button",{hasText:/^\s*Spending/}).first().click(),3500); await can(ann,"f",/withdraw|document|Why|button/i); await ann.shot("b9");
await ann.go("/app/money/MSR-2027-0002"); await doing(ann,"again",()=>bringFrom(ann,"Harbour fair",/budget-2026/));
await end();
