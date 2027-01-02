import { browser, can, end, duty, say, event, after, passage, reasoned, on } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Link a decision to what it interprets");
const s = p.getByLabel("The decision",{exact:true}); await s.selectOption({index:1}); await p.getByLabel("What the decision does").selectOption({label:"Says what it means"});
await (await after(ann,"The law or rule it reads","input[type=text]")).fill("1241"); await (await after(ann,"The law or rule it reads","button")).click(); await ann.quiet(); await say(ann,"look law","The law or rule it reads",500); await p.locator("label:visible",{hasText:/Bylaw No. 1241/}).first().click(); await ann.quiet();
await say(ann,"law chosen","The law or rule it reads",700); 
await passage(ann,"The passage of the decision that does so","power in clause 5 of Bylaw No. 1241 to lease a pier",/second-order/);
const b = p.getByRole("button",{name:/Link a decision to what it interprets/}).last(); await b.click(); await ann.quiet(); const t=p.locator("textarea[data-first]:visible"); if(await t.count()){ await t.fill("Paragraph 4 says that the power to lease stays as it is."); await p.getByRole("button",{name:"Link a decision to what it interprets",exact:true}).last().click(); await ann.quiet(); }
await say(ann,"linked","DECISIONS AND ORDERS",1800); await ann.shot("case-linked");
await ann.go("/app/standard/"+on.standard[0]); await say(ann,"bylaw","",1000); await say(ann,"bylaw","HOW IT STANDS TO OTHER RULES",900); await ann.shot("bylaw-linked");
await p.getByRole("link",{name:/Order of 14 December/}).first().click().catch(()=>console.log("no link to the order")); await ann.quiet(); await say(ann,"order","HOW IT STANDS TO OTHER RULES",700);
await end();
