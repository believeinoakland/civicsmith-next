import { browser, can, end, say, after, passage, reasoned, on, fold, fields, inner } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/standard/"+on.standard[0]); const d = await fold(ann,"Enter a provision");
await p.getByLabel("Its number, as the rule prints it").fill("5"); await passage(ann,"The passage that holds it","may lease a pier for up to ten years",/Clause 5\./); await p.getByLabel(/^Does that passage say/).selectOption({label:"No, or it can't be told"});
const b = d.getByRole("button",{name:/Enter a provision/}).last(); await b.click(); await ann.quiet(); const t=p.locator("textarea[data-first]:visible"); if(await t.count()){ await t.fill("Clause 5 is what the order speaks of."); await d.getByRole("button",{name:/Enter a provision/}).last().click(); await ann.quiet(); }
await say(ann,"provision","WHAT EACH",900);
await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Link a decision to what it interprets");
await p.getByLabel("The decision",{exact:true}).selectOption({index:1}); await p.getByLabel("What the decision does").selectOption({label:"Says what it means"});
await (await after(ann,"The law or rule it reads","input[type=text]")).fill("1241"); await (await after(ann,"The law or rule it reads","button")).click(); await ann.quiet(); await p.locator("label:visible",{hasText:/Bylaw No. 1241/}).first().click(); await ann.quiet(); await say(ann,"law chosen","The law or rule it reads",400);
for (const s of await p.locator("select:visible").all()) console.log(await s.evaluate((x:any)=>x.labels[0]?.innerText+": "+[...x.options].map((o:any)=>o.text).join(" ; ")));
const part=p.getByLabel(/[Ww]hich part|The part/); if(await part.count()) await part.first().selectOption({index:1});
await passage(ann,"The passage of the decision that does so","power in clause 5 of Bylaw No. 1241 to lease a pier",/second-order/);
const r=p.locator("textarea:visible");
await p.getByRole("button",{name:/Link a decision to what it interprets/}).last().click(); await ann.quiet(); if(await p.locator("textarea[data-first]:visible").count()){ await p.locator("textarea[data-first]:visible").fill("Paragraph 4 says that the power to lease stays as it is."); await p.getByRole("button",{name:"Link a decision to what it interprets",exact:true}).last().click(); await ann.quiet(); }
await say(ann,"foot","The passage of the decision",600);
await ann.go("/app/proceeding/ENT-2027-0016"); await say(ann,"case","DECISIONS AND ORDERS",900); await ann.shot("case-linked");
await ann.go("/app/standard/"+on.standard[0]); await say(ann,"bylaw","WHAT EACH",700); await say(ann,"bylaw","HOW IT STANDS TO OTHER RULES",900); await ann.shot("bylaw-linked");
await p.getByRole("link",{name:/Order of 14 December/}).first().click().catch(()=>console.log("no link to the order")); await ann.quiet(); await say(ann,"order","HOW IT STANDS TO OTHER RULES",700);
await end();
