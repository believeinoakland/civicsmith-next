import {browser,end,PP,fold,files,say} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a); const L="/app/document/INFO-2027-6ui0prlx56slntdf";
for (const i of [0,1]) { await a.go(L); const d=await fold(a,"Make a copy with parts covered"); await d.getByRole("link",{name:"Look at the copy"}).nth(i).click(); await p.waitForTimeout(1500); await a.quiet();
await p.getByLabel(/^I will open it on my own/).check(); await p.getByLabel(/^I will not switch/).check(); await a.press(/^Go on, accepting/); await a.quiet(); await files(a,"ivo-"+i); } await end();
