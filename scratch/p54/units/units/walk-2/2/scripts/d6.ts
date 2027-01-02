import { browser, say, can, end, event, on, fold, fields, inner, after, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0007"); await p.getByRole("link",{name:"Signing",exact:true}).click(); await ann.quiet();
await ann.press("Add who took part"); await say(ann,"who on event","Add another source",500);
const we = p.getByLabel("Which event"); if (await we.count() && await we.evaluate((x:any)=>x.tagName==="SELECT")) { console.log(await we.evaluate((x:any)=>[...x.options].map((o:any)=>o.text))); if (!(await we.inputValue())) await we.selectOption({index:1}); await ann.quiet(); }
await p.getByLabel("A name").first().fill("Fenn"); await (await after(ann,"Who took part","button",0,"last")).click(); await ann.quiet(); 
await p.locator("label:visible",{hasText:/Kettle Lane Signs, from/}).last().click(); await ann.quiet();
await p.getByLabel("In which part").selectOption({label:"Signed it"}); await p.getByLabel("What says so").selectOption({index:1}); await ann.quiet();
await p.getByRole("button",{name:"Add who took part"}).last().click(); await ann.quiet(); await say(ann,"added","",1800);
await can(ann,"event",/./); await ann.shot("event-signed");
await ann.press("Say what became of it"); await say(ann,"became","WHO TOOK PART",1500); await can(ann,"became",/select|radio|textarea|button/);
await end();
