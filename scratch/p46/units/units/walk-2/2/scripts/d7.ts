import { browser, say, can, end, event, on, fold, fields, inner, after, flat } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/timeline/ENT-2027-0007"); await p.getByRole("link",{name:"Signing",exact:true}).click(); await ann.quiet();
await ann.press("Say who it was instead"); await say(ann,"instead","WHO TOOK PART",900); await can(ann,"instead",/text|select|button|radio/);
await p.getByLabel("A name").first().fill("Fenn"); await (await after(ann,"Look","button",0,"first")).click().catch(()=>{}); await ann.quiet();
if (!(await p.locator("label:visible",{hasText:/Harbour Master, from/}).count())) { await p.getByRole("button",{name:"Look",exact:true}).first().click(); await ann.quiet(); }
await p.locator("label:visible",{hasText:/Harbour Master, from/}).last().click(); await ann.quiet(); await say(ann,"instead chosen","WHO TOOK PART",900);
if (!(await p.locator("textarea[data-first]:visible").count())) { await p.getByRole("button",{name:/Correct who took part/}).first().click(); await ann.quiet(); }
const t=p.locator("textarea:visible").first(); await t.fill("The contract says Harbour Master; I chose the wrong one of two."); await ann.shot("correct-who"); await p.getByRole("button",{name:"Correct who took part",exact:true}).last().click(); await ann.quiet(); await say(ann,"after","",1500);
await ann.go("/app/person/ENT-2027-0015"); await say(ann,"sign maker","WHAT THEY DECIDED",300);
await ann.go("/app/person/ENT-2027-0007"); await say(ann,"harbour master","WHAT THEY DECIDED",900);
await ann.press("Signing").catch(()=>{}); await say(ann,"event","WHO TOOK",700);
await end();
