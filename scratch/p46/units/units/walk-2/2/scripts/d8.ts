import { browser, say, can, end, event, on, fold, fields, inner, after, flat, hear, reasoned, passage } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any; hear(ann,"unreached");
await ann.go("/app/timeline/ENT-2027-0007"); await ann.press("Link events");
const link = async (a: string, how: string, b: string, own: boolean, label: string) => {
  const pick = async (f: string, t: string) => { const s = p.getByLabel(f,{exact:true}).last(); const o = await s.evaluate((x:any)=>[...x.options].map((y:any)=>y.text)); await s.selectOption({index:o.findIndex((x:string)=>x.startsWith(t))}); await ann.quiet(); };
  await pick("This event",a); await pick("How it relates",how); await pick("The other event",b); 
  await say(ann,label+" form","What says so",500);
  const r = p.getByText(own?"My own word, from what I know":"A document",{exact:true}).last(); if (await r.count()) { await r.click(); await ann.quiet(); } else console.log("no such choice", own);
};
await link("Vote","Authorizes","Signing",true,"authorizes"); const t = p.locator("textarea:visible"); if (await t.count()) await t.first().fill("The minutes' item 5 approves that contract.");
await p.getByRole("button",{name:"Say how these events are related"}).click(); await ann.quiet(); await say(ann,"authorizes done","WHAT THEY",1800);
await link("Communication","Is given as the cause of","Vote",true,"cause own"); 
await say(ann,"cause own","What says so",600); await p.getByRole("button",{name:"Say how these events are related"}).click(); await ann.quiet(); await say(ann,"cause own pressed","What says so",600);
await link("Communication","Is given as the cause of","Vote",false,"cause doc"); await passage(ann,"The passage that says so","asked which vote had approved the lower rent",/minutes-2026-09-14/); await say(ann,"cause doc","What says so",800);
await p.getByRole("button",{name:"Say how these events are related"}).click(); await ann.quiet(); 
await ann.go("/app/timeline/ENT-2027-0007"); await say(ann,"anew","WHAT THEY",2200); await ann.shot("tl-linked");
await end();
