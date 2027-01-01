import { browser, can, end, say, on, fold, after, event, inner, docs, reasoned, choose } from "./lib.ts";
const ann = await browser.as("ann"); const ben = await browser.as("ben"); const p = ann.page as any;
await ann.go("/app/people"); await p.getByLabel("Show").selectOption({label:"Contracts"}); await ann.quiet(); const e=await fold(ann,"Add something the record follows");
await e.locator("input[type=text]").first().fill("Contract No. 2026-14"); const s=e.locator("select"); if(await s.count()) await s.first().selectOption({label:"A contract"}); else await e.getByText("A contract",{exact:true}).click(); await e.getByRole("button",{name:/Follow them/}).click(); await ann.quiet(); await say(ann,"contract entity","",900);
const f=await fold(ann,"Follow from here"); await f.getByRole("link",{name:"Timeline"}).click(); await ann.quiet();
await event(ann,{kind:"Signing",words:"Signed on 1 September 2026",paper:/contract-2026-14/,known:/Signed/},"contract timeline signing");
// wrong match taken back by Ben
await ben.go("/app/person/ENT-2027-0007"); await reasoned(ben,(ben.page as any).getByRole("button",{name:/Report this match as wrong/}).first(),"Testing the way back: I was not sure which Fenn."); await say(ben,"match reported","WHAT THE TEAM SAYS",1500);
await ann.go("/app/document/"+docs["contract-2026-14.pdf"]); await say(ann,"document after","PEOPLE AND ORGANIZATIONS IT NAMES",700);
await end();
