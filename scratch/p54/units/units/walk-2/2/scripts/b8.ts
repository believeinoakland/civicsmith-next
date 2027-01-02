import { browser, say, can, end, fold, inner, fields, flat, reasoned, passage } from "./lib.ts";
const ann = await browser.as("ann"); const ben = await browser.as("ben");
const names = async (h: any, open: () => Promise<void>, what: string, a: [string,RegExp], b: [string,RegExp], why: string, label: string) => {
  const p = h.page; await open();
  await p.getByText(what,{exact:true}).last().click(); await p.getByText("Their names, in two passages",{exact:true}).click(); await h.quiet();
  await passage(h,"The passage that names this person",a[0],a[1]); await passage(h,"The passage that names the other",b[0],b[1]);
  await p.getByLabel("The grade you give it").selectOption({label:"C"}); await p.getByLabel("Why, in your own words").fill(why);
  await p.getByRole("button",{name:/Record what I say/}).click(); await h.quiet(); await say(h,label,"SAME PERSON?",1700); await say(h, label+" foot","The grade you give it",600);
};
await ann.go("/app/person/ENT-2027-0007");
await names(ann, async()=>{ await (ann.page as any).getByRole("button",{name:/Say whether they are the same/}).click(); await ann.quiet(); }, "Claimed not the same person", ["closed Pier 7 on 3 August",/letter-scanned/], ["nothing to do with the Harbour Office",/kettle/], "The sign maker writes that the two are not one.", "not the same");
await ann.shot("same-not");
await ben.go("/app/person/ENT-2027-0007");
await names(ben, async()=>{ const d = await fold(ben,"Say whether another record is this person"); await d.getByLabel("A name").fill("Fenn"); await d.getByRole("button",{name:"Look"}).first().click(); await ben.quiet(); await d.locator("label",{hasText:/T\. Fenn/}).first().click(); await ben.quiet(); }, "Claimed the same person", ["closed Pier 7 on 3 August",/letter-scanned/], ["Signed on 1 September 2026",/contract-2026-14/], "The name is the same in both papers.", "same by name");
// Ann takes her own back
await ann.go("/app/person/ENT-2027-0007");
const mine = (ann.page as any).locator("li,article,div").filter({hasText:/claimed by ann/}).filter({hasText:/T\. Fenn signs as/}).filter({has:(ann.page as any).getByRole("button",{name:/Withdraw this claim/})}).last();
await reasoned(ann, mine.getByRole("button",{name:/Withdraw this claim/}), "I can't say where I saw it.");
await ben.go("/app/person/ENT-2027-0007"); await say(ben,"Ben after","SAME PERSON?",2600); 
for (const s of await (ben.page as any).locator("summary",{hasText:/Withdrawn/}).all()) { await s.click(); } await ben.quiet(); await say(ben,"Ben, withdrawn open","SAME PERSON?",2600); await ben.shot("same-after");
await ben.go("/app/people"); await say(ben,"people","PEOPLE AND",700);
await end();
