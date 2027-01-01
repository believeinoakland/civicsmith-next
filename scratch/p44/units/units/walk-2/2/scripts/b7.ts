import { browser, say, can, end, fold, inner, fields, flat, reasoned } from "./lib.ts";
const ann = await browser.as("ann"); const ben = await browser.as("ben"); const p = ann.page as any;
await ann.go("/app/person/ENT-2027-0007");
await p.getByRole("button",{name:/Say whether they are the same/}).click(); await ann.quiet();
await p.getByText("Claimed not the same person",{exact:true}).last().click(); await p.getByText("Their names, in two passages",{exact:true}).click(); await ann.quiet();
await say(ann,"names form","What your claim rests on",1500); 
const look = async (n: number, w: string, x: RegExp) => { const f = p.getByLabel("Words the document uses"); console.log("fields", await f.count()); const el = f.nth(n); await el.fill(w); await el.press("Enter"); await ann.quiet(); await p.locator("label",{hasText:x}).first().click(); await ann.quiet(); };
// the first two "Words" boxes of this form are those after the chosen basis
const n = await p.getByLabel("Words the document uses").count();
await look(n-2, "nothing to do with the Harbour Office names", /kettle/); 
await say(ann,"after one","What your claim rests on",1500); await ann.shot("same-names");
await end();
