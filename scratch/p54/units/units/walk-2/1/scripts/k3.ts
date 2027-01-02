import { browser, say, can, end, doing, fields, flat, main, reason, P, fold, inner } from "./lib.ts";
const ann=await browser.as("ann"); const p=ann.page as any;
const ex=async()=>{await ann.go("/app/explore/ENT-2027-0009"); await p.getByLabel("Ties",{exact:true}).check(); await ann.press("Explore");};
await ex(); await doing(ann,"question",()=>ann.press("Open a question from this chain"),900);
await ex(); await doing(ann,"attach",()=>ann.press("Attach a source"),900); await p.getByLabel("Words the document uses").first().fill("nothing to do with the Harbour Office").catch(()=>{}); await can(ann,"a",/input|textarea|button \| button \| (Look|Att)/); await ann.shot("k3");
const l=p.getByRole("button",{name:/^Look/}).last(); await l.click(); await ann.quiet(); const q=p.locator("label:visible",{hasText:/letter-kettle/}); console.log(await q.count()); if(await q.count()){ await q.first().click(); await ann.quiet(); await can(ann,"a2",/textarea|button \| button \| (Look|Att)/);
 const why=p.locator("main textarea:visible"); if(await why.count()) await why.first().fill("The letter is about both."); await p.getByRole("button",{name:/^Attach/}).last().click(); await ann.quiet(); const w2=p.getByLabel("Your reason"); if(await w2.count()&&await w2.first().isVisible()){await w2.first().fill("The letter is about both."); await w2.first().locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click(); await ann.quiet();}
 await say(ann,"after","EVERY CHAIN",1500); await ann.shot("k3-after"); }
await ann.go("/app/person/ENT-2027-0009"); const t=await main(ann); const i=t.indexOf("Connections that a member states"); console.log("PERSON",t.slice(i,i+700)); const j=t.indexOf("HOW IT STANDS"); console.log(t.slice(j,j+300)); 
await end();
