import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const dan=await browser.as("dan"); const q=dan.page as any; await dan.go("/app/queue"); await q.locator("main a",{hasText:/90%/i}).first().click(); await dan.quiet(); await say(dan,"dan question","",1500); await q.locator("main a",{hasText:/Share of potholes/}).first().click().catch((e:any)=>console.log("no link to calc")); await dan.quiet(); console.log(q.url());
await dan.go("/app/queue"); const d=await fold(dan,"Say what you found"); await fields(d); await dan.shot("h9");
await dan.go("/app/projects"); await say(dan,"projects","",700);
await end();
