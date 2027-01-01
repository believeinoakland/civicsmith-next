import { browser, can, end, duty, say, fold, fields, inner, flat, hear } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0008"); const d = await fold(ann,"Add who holds it, or another fact"); await fields(d);
await ann.go("/app/person/ENT-2027-0005"); const e = await fold(ann,"Add a fact about this organization"); await fields(e);
const f = await fold(ann,"Record what kind it is"); await p.getByLabel("What kind of organization it is").selectOption({label:"Government"}); await p.getByText("My own word, from what I know",{exact:true}).first().click(); await ann.quiet(); await inner(f,"own word");
const t=f.locator("textarea"); if(await t.count()) await t.first().fill("It is the town's own government: its Selectboard makes its bylaws."); await f.getByRole("button",{name:/Record what kind it is/}).click(); await ann.quiet(); await say(ann,"sector said","",900);
await end();
