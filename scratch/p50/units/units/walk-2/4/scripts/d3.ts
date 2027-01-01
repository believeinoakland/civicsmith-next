import {browser,say,end,PP,I,can} from "./lib.ts";
const a=await browser.as("ann"); await a.go("/app/inbox"); await a.press("knock-decking.txt"); await say(a,"item","",4000); await can(a,"item",/input|select|textarea|button/); await a.shot("d3-item");
const s=PP(a).getByText(/this sender's other|other material/i); console.log(await s.count()); if(await s.count()){ await s.first().click(); await a.quiet(); await say(a,"others","",4000);} 
await a.go("/app/inbox"); await a.press("reply-refusing-letter.pdf"); await say(a,"the letter","",1800); await end();
