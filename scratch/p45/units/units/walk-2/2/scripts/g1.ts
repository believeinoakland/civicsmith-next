import { browser, say, can, end, on, fold, inner, flat, reasoned, after, passage } from "./lib.ts";
const ann = await browser.as("ann"); const p = ann.page as any;
// Nell Orrin is followed by nobody yet
await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Add a party by role"); 
await p.getByLabel("A name").first().fill("Orrin"); await (await after(ann,"The party","button",0,"last")).click(); await ann.quiet(); await say(ann,"look Orrin","ADD A PARTY",900);
await ann.go("/app/people"); const e = await fold(ann,"Add someone the record follows"); await e.locator("input[type=text]").first().fill("Nell Orrin"); await e.getByText("A person",{exact:true}).click(); await e.getByRole("button",{name:/Follow them/}).click(); await ann.quiet();
const party = async (name: string, pick: RegExp, role: string) => {
  await ann.go("/app/proceeding/ENT-2027-0016"); await ann.press("Add a party by role");
  await p.getByLabel("A name").first().fill(name); await (await after(ann,"The party","button",0,"last")).click(); await ann.quiet(); await p.locator("label:visible",{hasText:pick}).first().click(); await ann.quiet();
  await p.getByLabel("Its role").selectOption({label:role}); await passage(ann,"The passage that says so","plaintiff, against the City of Port Ellery, defendant",/complaint/);
  await p.getByRole("button",{name:"Add a party by role"}).last().click(); await ann.quiet(); await say(ann,"party "+name,"PARTIES",900);
};
await party("Orrin",/Nell Orrin/,"Plaintiff"); await party("City of",/City of Port Ellery/,"Defendant"); await ann.shot("case-parties");
await end();
