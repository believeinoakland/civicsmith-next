import {browser,say,end,PP,D,fold,keep} from "./lib.ts";
const a=await browser.as("ben"); const p=PP(a); await keep(a,"draft");
await a.go("/app/document/"+D.letter); const d=await fold(a,"Make a copy with parts covered"); await d.getByRole("link",{name:"Look at the copy"}).click(); await p.waitForTimeout(2000); await a.quiet(); await say(a,"safe view","THE SAFE",500); await a.shot("e6-safe");
await p.getByLabel(/^I will open it on my own/).check(); await p.getByLabel(/^I will not switch/).check(); await a.press(/^Go on, accepting/); await p.waitForTimeout(2000); await a.quiet(); await say(a,"accepted","OR OPEN",900);
for (const b of await p.locator("main").getByRole("link").all()) console.log(await b.innerText(), await b.getAttribute("href"), await b.getAttribute("download"));
const o=p.locator("main").getByRole("button",{name:/^(Open|Save|Get)/}); if(await o.count()){ console.log("press", await o.first().innerText()); await o.first().click(); await p.waitForTimeout(2500); } await end();
