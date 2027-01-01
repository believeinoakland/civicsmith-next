import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const dan=await browser.as("dan"); const q=dan.page as any; await dan.go("/app/queue"); const s=q.locator("main summary",{hasText:"What this rests on"}).first(); await doing(dan,"rests",()=>s.click(),900); await doing(dan,"take",()=>dan.press("Take this check"),1200); await can(dan,"t",/textarea|radio|select|Say|check/i); await dan.shot("h8");
await end();
