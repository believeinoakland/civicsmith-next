import {browser,say,end,PP,D,fold,files} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a);
await a.go("/app/document/"+D.letter); const d=await fold(a,"Make a copy with parts covered"); await d.getByRole("link",{name:"Look at the copy"}).click(); await p.waitForTimeout(2000); await a.quiet();
await p.getByLabel(/^I will open it on my own/).check(); await p.getByLabel(/^I will not switch/).check(); await a.press(/^Go on, accepting/); await a.quiet(); await files(a,"draft"); await end();
