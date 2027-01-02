import { browser, say, can, end, doing, fields, flat, main, reason } from "./lib.ts";
const ann = await browser.as("ann"); const p=ann.page as any; const C="CALC-2027-lb8vmw8xygnmsx89";
await ann.go("/app/calculation/"+C); const d=p.locator("summary",{hasText:"Each of them"}).first(); await d.click(); await ann.quiet(); const t=await main(ann); const i=t.indexOf("Each of them"); console.log(t.slice(i,i+300),"…",t.slice(t.indexOf("What went in")-500,t.indexOf("What went in")));
await reason(ann,"accept",()=>p.getByRole("button",{name:/^Accept this calculation/}).click(),"I counted a page of them by hand."); await can(ann,"after",/button|summary|check/); await ann.shot("g9");
const dan=await browser.as("dan"); const q=dan.page as any; await dan.go("/app/calculation/"+C); await can(dan,"dan",/button|summary|radio|text/); await say(dan,"dan","What went in",1500); await dan.shot("g9-dan");
await end();
